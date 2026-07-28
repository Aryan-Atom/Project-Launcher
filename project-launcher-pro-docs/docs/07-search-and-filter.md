# Phase 07 — Search & Filter

**Goal:** Global `Ctrl+K` search across all project metadata, combinable with sidebar category filters.

**Depends on:** [06 — Dashboard UI Core](06-dashboard-ui-core.md)

---

## Steps

### 1. Add SQLite full-text search
For datasets in the thousands, `LIKE '%query%'` is fine, but FTS5 scales better and supports multi-field ranking. Recommended approach:
```sql
CREATE VIRTUAL TABLE projects_fts USING fts5(
    name, path, language, framework, tags, notes, content='projects', content_rowid='id'
);
```
Keep it in sync with triggers on `INSERT`/`UPDATE`/`DELETE` on `projects` (and rebuild tag concatenation when `project_tags` changes).

### 2. Implement the search command
```rust
#[tauri::command]
fn search_projects(query: String, db: State<DbPool>) -> Result<Vec<Project>, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;
    database::search(&conn, &query).map_err(|e| e.to_string())
}
```
Fields covered per the spec: project name, folder name, language, framework, tags, description, git branch, plus recent/pinned as filter toggles (not full-text — handled via sort/filter, not the FTS query).

### 3. Global keyboard shortcut
```ts
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === "k") { e.preventDefault(); openSearch(); }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}, []);
```
Also wire `Ctrl+R` (Recent), `Ctrl+F` (Favorites) per the spec's shortcut table.

### 4. Debounced search hook
```ts
export function useSearch(query: string) {
  const debounced = useDebounce(query, 200);
  return useQuery({
    queryKey: ["search", debounced],
    queryFn: () => invoke<Project[]>("search_projects", { query: debounced }),
    enabled: debounced.length > 0,
  });
}
```

### 5. Search UI
- `Ctrl+K` opens a command-palette-style modal (centered, blurred backdrop) — not just an inline input — matching the "Steam quality" feel requested.
- Results list shows matched field context (e.g. "matched tag: Computer Vision").
- Arrow keys navigate, `Enter` launches, `Esc` closes.

### 6. Combine search + category filter
Search should operate **within** the active sidebar category, not replace it — i.e., searching while "Pinned" is selected only searches pinned projects. Compose the SQL `WHERE` clause accordingly, or filter client-side post-fetch if result sets are small enough.

---

## Definition of Done

- [ ] `Ctrl+K` opens search from anywhere in the app
- [ ] Typing returns relevant results across name/path/language/framework/tags/branch within ~200ms on a few thousand projects
- [ ] Search respects the currently active sidebar category
- [ ] `Ctrl+R` / `Ctrl+F` shortcuts jump to Recent/Favorites
- [ ] FTS index stays in sync after adding/editing/deleting a project (verify with a manual edit + immediate search)

**Next:** [08 — Project Details & Git](08-project-details-and-git.md)
