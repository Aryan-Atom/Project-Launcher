# Phase 03 — Database Layer

**Goal:** SQLite is wired up end-to-end — schema, migrations, CRUD, and one command callable from the frontend returning real DB data.

**Depends on:** [02 — Project Scaffold](02-project-scaffold.md)

---

## Steps

### 1. Create migration files
```
src-tauri/src/db/migrations/V1__init.sql
```
Paste the full schema from [00-INDEX.md](00-INDEX.md#full-database-schema-reference--used-starting-phase-03).

### 2. Set up the connection + migration runner
```rust
// src-tauri/src/commands/database.rs
use rusqlite::Connection;
use std::sync::Mutex;

pub struct DbPool(pub Mutex<Connection>);

pub fn init_db(app_data_dir: &std::path::Path) -> DbPool {
    let db_path = app_data_dir.join("launcher.db");
    let mut conn = Connection::open(db_path).expect("failed to open db");
    embedded::migrations::runner().run(&mut conn).expect("migration failed");
    DbPool(Mutex::new(conn))
}

refinery::embed_migrations!("src/db/migrations");
```

### 3. Register the DB pool as Tauri app state
```rust
// main.rs
tauri::Builder::default()
    .setup(|app| {
        let data_dir = app.path().app_data_dir()?;
        std::fs::create_dir_all(&data_dir)?;
        app.manage(database::init_db(&data_dir));
        Ok(())
    })
```

### 4. Define the `Project` model
```rust
// src-tauri/src/models/project.rs
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct Project {
    pub id: i64,
    pub name: String,
    pub path: String,
    pub language: Option<String>,
    pub framework: Option<String>,
    pub project_type: Option<String>,
    pub thumbnail_path: Option<String>,
    pub default_ide: Option<String>,
    pub pinned: bool,
    pub favorite: bool,
    pub archived: bool,
    pub notes: Option<String>,
    pub last_opened: Option<String>,
    pub total_opens: i64,
}
```
Mirror this exact shape in `src/types/project.ts` on the frontend — this is the contract between Rust and React.

### 5. Implement CRUD functions
- `insert_project(conn, project) -> Result<i64>`
- `get_projects(conn) -> Result<Vec<Project>>`
- `get_project(conn, id) -> Result<Project>`
- `update_project(conn, project) -> Result<()>`
- `delete_project(conn, id) -> Result<()>`
- `record_launch(conn, project_id, ide) -> Result<()>` (used from Phase 05 onward)

### 6. Expose Tauri commands
```rust
#[tauri::command]
fn get_projects(db: tauri::State<DbPool>) -> Result<Vec<Project>, String> {
    let conn = db.0.lock().map_err(|e| e.to_string())?;
    database::get_projects(&conn).map_err(|e| e.to_string())
}
```
Register in `main.rs`'s `.invoke_handler(tauri::generate_handler![get_projects, ...])`.

### 7. Test with seed data
Manually insert 2-3 rows via a temporary `INSERT` in `init_db` (or a SQLite browser), then call `get_projects()` from a stub button in `Dashboard.tsx` and `console.log` the result.

### 8. Wire the first React Query hook
```ts
// hooks/useProjects.ts
export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () => invoke<Project[]>("get_projects"),
  });
}
```

---

## Definition of Done

- [ ] `launcher.db` file is created in `%APPDATA%` on first run
- [ ] Migrations run without error on a fresh DB and are idempotent on second run
- [ ] `get_projects()` returns real rows to the frontend, visible via `useProjects()` + console log
- [ ] TS `Project` type matches the Rust struct field-for-field
- [ ] Update/delete commands work when called manually (e.g. via a temporary debug button)

**Next:** [04 — Folder Scanner & Detection](04-folder-scanner-and-detection.md)
