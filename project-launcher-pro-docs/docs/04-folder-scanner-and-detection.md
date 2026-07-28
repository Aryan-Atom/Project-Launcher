# Phase 04 — Folder Scanner & Project Detection

**Goal:** Point the app at real root folders (e.g. `D:\Projects`) and have it recursively discover and classify real projects into the database.

**Depends on:** [03 — Database Layer](03-database-layer.md)

---

## Steps

### 1. Add `root_folders` management
Simple CRUD against the `root_folders` table (schema already exists from Phase 03):
- `add_root_folder(path)`
- `remove_root_folder(id)`
- `get_root_folders()`

### 2. Define the ignore list
```rust
const IGNORE_DIRS: &[&str] = &[
    "node_modules", "build", "bin", "obj", "dist", "out",
    ".git", ".vscode", ".idea", "target", "__pycache__",
];
```

### 3. Implement the recursive walker
Use the `walkdir` crate (`cargo add walkdir`). Skip any directory in `IGNORE_DIRS` — do this at the `WalkDir` filter level so it doesn't even descend into them (critical for performance on large trees like `node_modules`).

```rust
use walkdir::WalkDir;

pub fn scan_folder(root: &str) -> Vec<PathBuf> {
    WalkDir::new(root)
        .into_iter()
        .filter_entry(|e| !IGNORE_DIRS.contains(&e.file_name().to_string_lossy().as_ref()))
        .filter_map(|e| e.ok())
        .filter(|e| e.file_type().is_dir())
        .map(|e| e.into_path())
        .collect()
}
```

### 4. Implement project type detection
For every candidate folder, check for marker files in priority order (first match wins per folder):

| Project Type | Marker |
|---|---|
| Visual Studio | `*.sln` |
| Qt | `CMakeLists.txt` or `*.pro` |
| Rust | `Cargo.toml` |
| Node | `package.json` |
| Python | `requirements.txt` or `pyproject.toml` |
| Flutter | `pubspec.yaml` |
| Unity | `Assets/` folder present |
| Godot | `project.godot` |
| Android/Java | `build.gradle` or `pom.xml` |
| VS Code (generic) | `.vscode/` folder (lowest priority fallback) |

```rust
pub fn detect_project_type(dir: &Path) -> Option<ProjectType> {
    if glob_exists(dir, "*.sln") { return Some(ProjectType::VisualStudio); }
    if dir.join("Cargo.toml").exists() { return Some(ProjectType::Rust); }
    if dir.join("package.json").exists() { return Some(ProjectType::Node); }
    // ... remaining checks in priority order
    None
}
```
A folder with **no** marker match is not a project — skip it, don't insert.

### 5. Make scanning multi-threaded
Use `rayon`'s `par_iter()` over the list of candidate folders so marker-file checks (disk I/O) run in parallel across cores:
```rust
cargo add rayon
```
```rust
use rayon::prelude::*;
let detected: Vec<_> = candidates.par_iter()
    .filter_map(|dir| detect_project_type(dir).map(|t| (dir.clone(), t)))
    .collect();
```

### 6. Emit scan progress to the frontend
```rust
app_handle.emit("scan-progress", ScanProgress { scanned: n, found: m })?;
```
Listen on the frontend with `@tauri-apps/api/event` and show a progress toast/bar.

### 7. Upsert results into the DB
`INSERT ... ON CONFLICT(path) DO UPDATE SET ...` so re-scanning doesn't duplicate rows or wipe user-set flags (pinned, favorite, notes, tags stay untouched on re-scan — only structural fields update).

### 8. Wire the "Add Root Folder" UI
- Settings page (stub exists from Phase 02): folder picker (Tauri's `@tauri-apps/plugin-dialog` → `open({ directory: true })`) → calls `add_root_folder` → triggers `scan_root_folders`.

---

## Definition of Done

- [ ] Adding a real root folder (e.g. a drive with dozens of mixed projects) populates the `projects` table correctly
- [ ] `node_modules`/`.git`/etc. are never descended into (verify scan time is reasonable on a folder with large `node_modules`)
- [ ] Each detected project has a correct `project_type`
- [ ] Re-running the scan doesn't duplicate rows or clear `pinned`/`favorite`/`notes`
- [ ] Scan progress is visible in the UI during a large scan

**Next:** [05 — IDE Detection & Launch](05-ide-detection-and-launch.md)
