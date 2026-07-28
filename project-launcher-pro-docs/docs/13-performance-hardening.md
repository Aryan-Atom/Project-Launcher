# Phase 13 — Performance Hardening

**Goal:** The app stays smooth with 10,000+ indexed projects, per the original spec's scale requirement.

**Depends on:** [12 — Statistics Dashboard](12-statistics-dashboard.md)

---

## Steps

### 1. Confirm virtualization is actually working
Revisit Phase 06's `@tanstack/react-virtual` grid — profile with React DevTools Profiler at 5,000+ dummy rows (generate synthetic test data via a script, don't wait to have 10k real projects). Confirm DOM node count stays roughly constant while scrolling, not growing.

### 2. Thumbnail caching
- Generate once, write PNG to `%APPDATA%/thumbnails/<project_id>.png`.
- Frontend loads via `convertFileSrc()` (Tauri's asset protocol), never re-generates on every render.
- Lazy-load thumbnails only for cards currently in/near the viewport (virtualization mostly handles this already; double check no eager `<img>` preloading of the full list).

### 3. Background scanning off the UI thread
Confirm the scanner (Phase 04) runs via `tauri::async_runtime::spawn` or a dedicated thread — verify the UI stays responsive (try dragging the window, clicking buttons) during a full rescan of a large drive.

### 4. SQLite indexing check
```sql
EXPLAIN QUERY PLAN SELECT * FROM projects WHERE language = 'Rust' ORDER BY last_opened DESC;
```
Confirm the existing indexes (`idx_projects_language`, `idx_projects_last_opened`) are actually used (`USING INDEX` in the plan output), not a full table scan. Add composite indexes if a specific filter+sort combination used heavily in the UI shows a scan.

### 5. Debounce watcher event storms
Revisit Phase 10 — confirm the debouncer window (500ms-1s) is enough to collapse a large `git checkout` or `npm install` burst into a handful of DB writes, not thousands.

### 6. React Query cache tuning
- `staleTime` for `get_projects` should be generous (e.g. 60s) since data only actually changes via explicit mutations or watcher-pushed invalidation — no need to constantly refetch on focus.
- `get_git_status` needs shorter `staleTime`/a `refetchInterval` (already set in Phase 08) since it reflects live external state.

### 7. Prevent re-render storms
- Wrap `ProjectCard` in `React.memo` with a custom comparator (only re-render if the specific project's fields changed, not the whole list reference).
- Keep Zustand selectors narrow (`useUIStore(s => s.activeCategory)`, not destructuring the whole store) to avoid unrelated state changes re-rendering the grid.

### 8. Startup time
Measure cold start to "cards visible" — target under ~1.5s on a typical dev machine with an existing populated DB (no rescan needed on every launch, just a `get_projects` read).

---

## Definition of Done

- [ ] Grid scrolls smoothly (no visible jank) with 5,000+ synthetic projects loaded
- [ ] Full rescan of a large drive doesn't freeze the UI
- [ ] `EXPLAIN QUERY PLAN` confirms indexes are used for the app's actual hot-path queries
- [ ] A large git operation in a watched folder doesn't cause a burst of redundant UI updates
- [ ] Cold start to visible dashboard is under ~1.5s with existing data

**Next:** [14 — Packaging & Installer](14-packaging-and-installer.md)
