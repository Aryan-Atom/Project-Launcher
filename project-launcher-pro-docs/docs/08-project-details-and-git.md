# Phase 08 — Project Details Page & Git Integration

**Goal:** Clicking into a project shows a full detail page with live git status, plus quick actions (open folder/terminal).

**Depends on:** [07 — Search & Filter](07-search-and-filter.md)

---

## Steps

### 1. Route and layout
`/project/:id` (already stubbed in Phase 02). Layout sections per spec:
- Screenshot / large thumbnail
- README preview (render markdown — `react-markdown`, sandboxed, no raw HTML execution)
- Git status panel
- Recent files list
- Notes (full editor wired in Phase 09)
- Tags (full editor wired in Phase 09)
- Launch history (from `launch_history` table)
- Action buttons: Open Folder, Open Terminal, Launch, Open With

### 2. Implement git status reads with `git2`
```rust
// commands/git.rs
use git2::Repository;

#[derive(Serialize)]
pub struct GitStatus {
    pub branch: String,
    pub ahead: usize,
    pub behind: usize,
    pub dirty: bool,
    pub last_commit_msg: String,
    pub last_commit_author: String,
    pub last_commit_date: String,
    pub remote_url: Option<String>,
}

#[tauri::command]
fn get_git_status(path: String) -> Result<GitStatus, String> {
    let repo = Repository::open(&path).map_err(|e| e.to_string())?;
    let head = repo.head().map_err(|e| e.to_string())?;
    let branch = head.shorthand().unwrap_or("HEAD").to_string();
    // ahead/behind via repo.graph_ahead_behind(local_oid, upstream_oid)
    // dirty via repo.statuses(None).map(|s| !s.is_empty())
    // last commit via repo.head()?.peel_to_commit()
    // remote via repo.find_remote("origin")?.url()
    ...
}
```
Non-git folders should return a clear "not a repository" state rather than an error toast.

### 3. Repository size
Compute lazily (not during the initial scan — it's I/O heavy on large repos): sum file sizes under the folder minus ignored dirs, cache the result, refresh on demand via a button rather than automatically.

### 4. Open Folder / Open Terminal actions
```rust
#[tauri::command]
fn open_in_explorer(path: String) -> Result<(), String> {
    std::process::Command::new("explorer").arg(&path).spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn open_in_terminal(path: String) -> Result<(), String> {
    std::process::Command::new("wt").arg("-d").arg(&path).spawn()
        .or_else(|_| std::process::Command::new("cmd").args(["/c", "start", "cmd"]).current_dir(&path).spawn())
        .map_err(|e| e.to_string())?;
    Ok(())
}
```
Prefer Windows Terminal (`wt`) if present, fall back to `cmd`.

### 5. Context menu additions (from the spec's right-click list)
Wire `Git Pull` / `Git Push` / `Git Fetch` (via `git2` or shelling to `git.exe` for these — `git2`'s push/pull auth handling is more complex, shelling out with the user's existing credential manager is often simpler and more reliable) and `Open GitHub` (parse `remote_url`, convert SSH→HTTPS if needed, open in default browser via the `opener` Tauri plugin).

### 6. React Query hook
```ts
export function useGitStatus(path: string) {
  return useQuery({
    queryKey: ["git-status", path],
    queryFn: () => invoke<GitStatus>("get_git_status", { path }),
    refetchInterval: 30_000, // keep branch/dirty state reasonably fresh
  });
}
```

---

## Definition of Done

- [ ] Detail page shows correct branch/ahead/behind/dirty/last-commit for a real git repo
- [ ] Non-git projects show a clean "not a repository" state, no crash
- [ ] Open Folder / Open Terminal both work and target the correct path
- [ ] Git Pull/Push/Fetch context menu actions succeed against a real remote
- [ ] Open GitHub opens the correct repo page in the default browser

**Next:** [09 — Favorites / Pinned / Tags / Notes](09-organization-favorites-tags-notes.md)
