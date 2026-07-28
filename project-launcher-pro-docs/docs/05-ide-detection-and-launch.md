# Phase 05 — IDE Detection & Launch Engine

**Goal:** The app knows which IDEs are installed, and clicking a project card actually launches it in the correct one.

**Depends on:** [04 — Folder Scanner & Detection](04-folder-scanner-and-detection.md)

---

## Steps

### 1. Build the IDE registry table (in-code, not DB)
```rust
pub struct IdeInfo {
    pub id: &'static str,        // "vscode", "vs2022", "clion", ...
    pub display_name: &'static str,
    pub exe_candidates: Vec<PathBuf>,   // known install locations
    pub registry_key: Option<&'static str>,
    pub launch_arg_pattern: LaunchPattern, // e.g. Folder(path) vs SlnFile(path)
}
```

### 2. Detect installed IDEs
Two detection strategies, run both and merge:
- **Registry scan**: read `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\*` and known per-IDE uninstall keys via the `windows` crate.
- **Known-path scan**: check standard install dirs (`%ProgramFiles%\Microsoft Visual Studio\...`, `%LocalAppData%\Programs\Microsoft VS Code\Code.exe`, JetBrains Toolbox shim paths, etc.)

Cover from the spec: Visual Studio 2019/2022, VS Code, Qt Creator, CLion, IntelliJ, PyCharm, Android Studio, Rider, Cursor, Windsurf, Sublime, Notepad++, GitHub Desktop.

```rust
#[tauri::command]
fn detect_installed_ides() -> Vec<IdeInfo> { /* returns only IDEs actually found */ }
```
Cache the result at app startup; add a manual "Refresh IDE list" action in Settings.

### 3. Map project type → compatible IDEs
```rust
fn compatible_ides(project_type: &ProjectType, installed: &[IdeInfo]) -> Vec<&IdeInfo> {
    match project_type {
        ProjectType::VisualStudio => filter(installed, &["vs2022", "vs2019", "vscode"]),
        ProjectType::Rust => filter(installed, &["vscode", "clion", "cursor"]),
        ProjectType::Node => filter(installed, &["vscode", "cursor", "windsurf", "sublime"]),
        // ...
    }
}
```

### 4. Implement the launcher
```rust
#[tauri::command]
fn launch_project(id: i64, ide_override: Option<String>, db: State<DbPool>) -> Result<(), String> {
    let project = database::get_project(&db, id)?;
    let ide_id = ide_override.or(project.default_ide.clone())
        .ok_or("no IDE selected")?;
    let ide = find_ide(&ide_id)?;
    std::process::Command::new(&ide.exe_path)
        .arg(&project.path)   // pattern varies: folder path, .sln path, etc.
        .spawn()
        .map_err(|e| e.to_string())?;
    database::record_launch(&db, id, &ide_id)?;
    Ok(())
}
```
Note per-IDE argument quirks: VS Code/Cursor/Windsurf take a folder path directly; Visual Studio needs the `.sln` file path, not the folder; JetBrains IDEs often accept the folder path too.

### 5. "Ask once, remember" logic
- If `compatible_ides(...).len() > 1` and `project.default_ide` is `None` → show an IDE picker modal on first launch.
- On selection, save via `update_project` (persist to `default_ide` column) so future clicks skip the picker.
- "Open With" (right-click) always shows the picker regardless of saved default, and optionally offers "set as default."

### 6. Wire the frontend
```ts
export const launchProject = (id: number, ideOverride?: string) =>
  invoke<void>("launch_project", { id, ideOverride });
```
```ts
export function useLaunchProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ide }: { id: number; ide?: string }) => launchProject(id, ide),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}
```
Double-click on a card → `launchProject(id)`. Right-click → context menu → `launchProject(id, chosenIde)`.

---

## Definition of Done

- [ ] `detect_installed_ides()` correctly finds every IDE actually installed on your dev machine
- [ ] Double-clicking a single-IDE-compatible project (e.g. a pure Rust project) launches it directly
- [ ] A project compatible with 2+ IDEs shows the picker once, then remembers the choice
- [ ] Right-click → Open With → launches in a non-default IDE without changing the saved default
- [ ] `launch_history` gets a row on every launch, `total_opens`/`last_opened` update on `projects`

**Next:** [06 — Dashboard UI Core](06-dashboard-ui-core.md)
