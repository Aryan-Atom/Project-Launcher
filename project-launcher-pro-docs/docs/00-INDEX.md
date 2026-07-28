# Project Launcher Pro — Documentation Index

Work through these in order. Each phase is a standalone doc: goal, steps, code/schema references, and a "Definition of Done" checklist. Don't start phase N+1 until phase N's checklist is fully checked.

## Reading Order

| # | Doc | Phase Goal | Est. |
|---|---|---|---|
| 01 | [Environment Setup](01-environment-setup.md) | Toolchain installed & verified | 0.5 day |
| 02 | [Project Scaffold](02-project-scaffold.md) | App boots with routing + empty layout | 1 day |
| 03 | [Database Layer](03-database-layer.md) | SQLite works end-to-end | 1.5 days |
| 04 | [Folder Scanner & Detection](04-folder-scanner-and-detection.md) | Real projects populate DB | 2 days |
| 05 | [IDE Detection & Launch](05-ide-detection-and-launch.md) | Clicking a card opens the right IDE | 2 days |
| 06 | [Dashboard UI Core](06-dashboard-ui-core.md) | Cards + sidebar match Steam/JetBrains look | 3 days |
| 07 | [Search & Filter](07-search-and-filter.md) | Ctrl+K global search works | 1.5 days |
| 08 | [Project Details & Git](08-project-details-and-git.md) | Detail page with live git info | 2 days |
| 09 | [Favorites / Pinned / Tags / Notes](09-organization-favorites-tags-notes.md) | Organization features | 1.5 days |
| 10 | [File Watcher](10-file-watcher.md) | New projects appear without rescanning | 1.5 days |
| 11 | [Settings & Theming](11-settings-and-theming.md) | Customization panel | 1.5 days |
| 12 | [Statistics Dashboard](12-statistics-dashboard.md) | Stats page | 1 day |
| 13 | [Performance Hardening](13-performance-hardening.md) | Smooth at 10,000+ projects | 1.5 days |
| 14 | [Packaging & Installer](14-packaging-and-installer.md) | Distributable `.exe`/`.msi` | 1 day |
| 15 | [Testing & Polish](15-testing-and-polish.md) | Stable release | 2 days |
| 16 | [Future Extensions](16-future-extensions.md) | Plugins / cloud sync / AI search (post-v1) | — |

**Total v1 estimate: ~22 solo-dev days.**

## Ground Rules Across All Phases

- **One git branch per phase**, merged to `main` only when that phase's Definition of Done is fully met.
- **Tech stack deviation from original spec:** Prisma is dropped in favor of `rusqlite` + `refinery` — Prisma is a Node ORM and doesn't run naturally in a Rust/Tauri backend. Everything else in the original stack (React, TS, Tailwind, Framer Motion, React Router, React Query, Zustand, Tauri/Rust, SQLite) is used as specified.
- **All filesystem, DB, process, and OS access happens in Rust.** The React frontend only ever calls `invoke()` — never touches disk directly. This is the core architectural rule; don't break it even for "quick" features.
- **Naming convention** used throughout: Rust modules in `src-tauri/src/commands/`, React state split between Zustand (UI-only state) and React Query (anything from `invoke()`).

## Full Database Schema (reference — used starting Phase 03)

```sql
CREATE TABLE projects (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    path          TEXT NOT NULL UNIQUE,
    language      TEXT,
    framework     TEXT,
    project_type  TEXT,
    thumbnail_path TEXT,
    default_ide   TEXT,
    pinned        INTEGER DEFAULT 0,
    favorite      INTEGER DEFAULT 0,
    archived      INTEGER DEFAULT 0,
    notes         TEXT,
    last_opened   DATETIME,
    total_opens   INTEGER DEFAULT 0,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tags (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name  TEXT UNIQUE NOT NULL
);

CREATE TABLE project_tags (
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    tag_id     INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, tag_id)
);

CREATE TABLE collections (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name  TEXT NOT NULL
);

CREATE TABLE collection_projects (
    collection_id INTEGER REFERENCES collections(id) ON DELETE CASCADE,
    project_id    INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    PRIMARY KEY (collection_id, project_id)
);

CREATE TABLE launch_history (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id  INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    ide_used    TEXT,
    launched_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE root_folders (
    id   INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT UNIQUE NOT NULL
);

CREATE INDEX idx_projects_name ON projects(name);
CREATE INDEX idx_projects_language ON projects(language);
CREATE INDEX idx_projects_last_opened ON projects(last_opened);
```
