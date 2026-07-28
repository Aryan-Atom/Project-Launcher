# Phase 09 — Favorites, Pinned, Tags & Notes

**Goal:** Full organization layer — toggle favorite/pin, manage tags, write per-project notes with markdown/checklist support.

**Depends on:** [08 — Project Details & Git](08-project-details-and-git.md)

---

## Steps

### 1. Favorite / Pin toggles
Columns already exist (`favorite`, `pinned` on `projects` from Phase 03).
```rust
#[tauri::command]
fn toggle_favorite(id: i64, db: State<DbPool>) -> Result<bool, String> { /* flip + return new value */ }
#[tauri::command]
fn toggle_pinned(id: i64, db: State<DbPool>) -> Result<bool, String> { /* flip + return new value */ }
```
Wire to the star icon (card + detail page) and pinned badge with optimistic updates via React Query's `onMutate`.

### 2. Tag system
Tags are many-to-many (`tags` + `project_tags` tables from Phase 03).
```rust
#[tauri::command]
fn get_all_tags(db: State<DbPool>) -> Result<Vec<Tag>, String> { ... }
#[tauri::command]
fn set_project_tags(project_id: i64, tag_names: Vec<String>, db: State<DbPool>) -> Result<(), String> {
    // upsert any new tag names into `tags`, then replace project_tags rows for this project
}
```
UI: multi-select combobox (type to filter existing tags, `Enter` on a non-matching value creates a new tag) — suggested starter tags from the spec: Office, Client, Learning, Personal, Open Source, AI, Computer Vision, Backend, Frontend, MFC, Qt, GStreamer.

### 3. Notes with markdown + checklist
Store as plain markdown text in `projects.notes`. Render with `react-markdown` + a checkbox-list plugin (`remark-gfm` supports `- [ ] task` syntax out of the box).
```tsx
<textarea value={draft} onChange={...} />  {/* edit mode */}
<ReactMarkdown remarkPlugins={[remarkGfm]}>{project.notes}</ReactMarkdown>  {/* preview mode */}
```
Debounce autosave (e.g. 800ms after typing stops) calling `update_project` rather than a manual save button, to match the "modern app" feel.

### 4. Collections (workspaces)
Separate from tags — a project can belong to multiple named collections (`collections` + `collection_projects` tables), e.g. "Samsung," "Personal," "AI," "Office," "Freelance" from the spec. Add a lightweight "Collections" section in the sidebar, same interaction pattern as categories.

### 5. Recent Files tracking (lightweight version for v1)
Rather than deep IDE integration (out of scope for v1), track **recently opened projects** (already covered by `last_opened`/`launch_history`) and surface a simple "Recent" list; true "recent files within a project" is a stretch goal noted in Phase 16.

---

## Definition of Done

- [ ] Star/pin toggles update instantly and persist across app restart
- [ ] Creating a new tag inline and assigning it to a project works, and it appears as a filterable sidebar category
- [ ] Notes autosave, support checklists, and render markdown correctly in preview mode
- [ ] A project can belong to multiple collections and appears correctly filtered under each

**Next:** [10 — File Watcher](10-file-watcher.md)
