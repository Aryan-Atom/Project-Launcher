# Phase 10 — File Watcher & Auto-Refresh

**Goal:** New/removed/moved projects are detected live, without the user manually re-triggering a scan.

**Depends on:** [09 — Favorites / Pinned / Tags / Notes](09-organization-favorites-tags-notes.md)

---

## Steps

### 1. Start a watcher per root folder on app startup
```rust
// commands/watcher.rs
use notify::{RecursiveMode, Watcher, recommended_watcher};

pub fn start_watching(app_handle: AppHandle, roots: Vec<String>) {
    std::thread::spawn(move || {
        let (tx, rx) = std::sync::mpsc::channel();
        let mut watcher = recommended_watcher(tx).unwrap();
        for root in &roots {
            watcher.watch(Path::new(root), RecursiveMode::Recursive).unwrap();
        }
        for event in rx {
            handle_event(&app_handle, event);
        }
    });
}
```
On Windows this uses `ReadDirectoryChangesW` under the hood via `notify` — no polling, low overhead.

### 2. Debounce events
Raw filesystem events fire in bursts (a single `git checkout` can trigger hundreds). Buffer events for ~500ms-1s and dedupe by path before acting:
```rust
cargo add notify-debouncer-mini
```

### 3. Classify and react to events
- **New directory matching a project marker** → run `project_detector` on just that path → insert row → emit `project-added`.
- **Directory removed** → don't hard-delete immediately (could be a transient move/rename); mark `archived` after the path is confirmed missing for >1 scan cycle, or soft-flag and let the user confirm removal.
- **Directory renamed/moved** → `notify` reports this as remove+create in some cases; match by matching git remote URL or a stored fingerprint if possible, otherwise treat as new + stale-old (surfaced to user for cleanup).
- **Git changes** (`.git/HEAD`, `.git/refs/**` modified) → emit `project-git-changed` so open detail pages refresh branch/status live without a manual re-fetch.

### 4. Emit events to the frontend
```rust
app_handle.emit("project-added", &project)?;
app_handle.emit("project-removed", project_id)?;
app_handle.emit("project-git-changed", project_id)?;
```

### 5. Listen on the frontend and invalidate cache
```ts
useEffect(() => {
  const unlisten = listen("project-added", () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
  });
  return () => { unlisten.then(f => f()); };
}, []);
```
This is the one place where the frontend reacts to *pushed* backend state rather than pulling via React Query — keep it minimal (just invalidate, let React Query refetch) rather than trying to patch cache state manually.

### 6. Restart watchers when root folders change
When a root folder is added/removed in Settings, tear down and restart the watcher thread(s) rather than trying to dynamically add/remove watch paths mid-flight.

---

## Definition of Done

- [ ] Creating a new project folder (with a valid marker file) under a watched root appears in the UI within a few seconds, no manual rescan
- [ ] Deleting a project folder eventually reflects in the UI (archived or removed) without a crash
- [ ] A `git commit`/branch switch in an open project's detail page updates the branch/status live
- [ ] Adding a new root folder in Settings starts watching it immediately
- [ ] No noticeable CPU spike from the watcher when idle

**Next:** [11 — Settings & Theming](11-settings-and-theming.md)
