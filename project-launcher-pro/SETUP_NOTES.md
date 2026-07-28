# Setup Notes — What Was Installed and Why

This document records everything installed during the **initial project scaffold** (Phase 01–02). Use it as a reference when setting up a fresh machine or debugging environment issues.

---

## System Tools (not in package.json / Cargo.toml)

These must be installed globally on the developer machine.

| Tool | Version (at setup) | Why |
|------|-------------------|-----|
| **Rust (rustup)** | stable `x86_64-pc-windows-msvc` | Tauri's backend is Rust. All filesystem, DB, git, and process-launch logic lives here. |
| **Visual Studio 2022 Build Tools** | Desktop dev with C++ workload | Provides the MSVC linker and Windows SDK that Rust/Tauri need to compile native code on Windows. |
| **Node.js LTS** | v24.x | Runs Vite, TypeScript, and the React frontend toolchain. |
| **pnpm** | latest | Fast, disk-efficient package manager for the frontend. Chosen over npm/yarn in the project spec. |
| **Tauri CLI** (`cargo-tauri`) | v2.x | Builds and runs the desktop app (`pnpm tauri dev`, `pnpm tauri build`). Installed via `cargo install tauri-cli --version "^2.0.0"`. |
| **WebView2 Runtime** | (preinstalled on Win11) | Tauri renders the React UI inside the OS WebView2 control instead of bundling Chromium (unlike Electron). |

### Install commands used

```powershell
winget install Rustlang.Rustup
rustup default stable-x86_64-pc-windows-msvc
winget install OpenJS.NodeJS.LTS
npm install -g pnpm
cargo install tauri-cli --version "^2.0.0"
```

---

## Frontend Dependencies (`package.json`)

Installed with `pnpm add` / scaffolded by `create-tauri-app`.

| Package | Why |
|---------|-----|
| **react**, **react-dom** | UI framework — dashboard, cards, settings pages. |
| **typescript** | Type safety; catches mismatches between Rust JSON payloads and frontend types. |
| **vite** | Dev server and bundler; fast HMR during development. |
| **@vitejs/plugin-react** | JSX/TSX support in Vite. |
| **@tauri-apps/api** | Frontend bridge to call Rust commands via `invoke()`. |
| **@tauri-apps/cli** | Invoked by `pnpm tauri dev` / `pnpm tauri build`. |
| **@tauri-apps/plugin-opener** | Opens URLs/files with the system default app (used in default scaffold). |
| **tailwindcss**, **@tailwindcss/vite** | Utility-first styling for the Steam/JetBrains-style dark UI. Tailwind v4 uses the Vite plugin instead of PostCSS. |
| **framer-motion** | Card hover animations, page transitions, modal enter/exit (used in later UI phases). |
| **react-router-dom** | In-app routing: `/`, `/project/:id`, `/settings`, `/stats`. Uses `HashRouter` for Tauri compatibility. |
| **@tanstack/react-query** | Caches `invoke()` results (projects, git status, IDE list), handles refetch and loading states. |
| **zustand** | Lightweight client state: active filter, search query, grid size, sidebar collapsed. |
| **@types/node** | TypeScript types for Node APIs used in `vite.config.ts`. |
| **@types/react**, **@types/react-dom** | React type definitions. |

---

## Backend Dependencies (`src-tauri/Cargo.toml`)

Added with `cargo add` — present in the repo but **not yet used in code** (stub modules only). They are pre-installed so later phases don't require dependency churn.

| Crate | Why |
|-------|-----|
| **tauri** | Desktop shell: native window, `invoke` command bridge, bundling. |
| **tauri-plugin-opener** | System "open with default app" helper. |
| **serde**, **serde_json** | Serialize Rust structs ↔ JSON for the frontend. |
| **rusqlite** (`bundled`) | SQLite driver with bundled libsqlite3 — local project index DB. Rust equivalent of an ORM layer for this scale. |
| **refinery** (`rusqlite`) | Versioned SQL migrations (e.g. `V1__init.sql`). Runs on app start. |
| **git2** | libgit2 bindings — read branch, dirty state, last commit without shelling out to `git.exe`. |
| **notify** | OS folder watcher (`ReadDirectoryChangesW` on Windows) for live project add/remove detection. |
| **tokio** (`full`) | Async runtime for background scanning and file-watcher tasks. |
| **image** | Thumbnail generation and PNG caching for project cards. |
| **windows** | Win32 API access — registry IDE detection, shell icons, process launching edge cases. |

### Version note: rusqlite vs refinery

The spec originally suggested `rusqlite` latest with `refinery`. **refinery 0.9.x requires rusqlite ≤ 0.39**, so this project pins `rusqlite = "0.39"` to avoid a native `libsqlite3-sys` link conflict. This does not affect functionality for a local SQLite index.

---

## What Was Scaffolded (code, not packages)

| Item | Purpose |
|------|---------|
| Tauri + React + TypeScript app | Base project from `pnpm create tauri-app@latest` |
| Tailwind v4 theme tokens | Dark base UI (`#0e0f13`, glass surfaces, accent `#5b8cff`) |
| `HashRouter` + 4 stub pages | Dashboard, ProjectDetails, Settings, Statistics |
| Zustand `uiStore` | UI state skeleton |
| React Query `QueryClientProvider` | Server-state cache skeleton |
| `services/tauriApi.ts` | Typed invoke wrapper stub + `healthCheck()` |
| `src-tauri/src/commands/*.rs` | Empty module stubs for each backend concern |
| `src-tauri/src/models/project.rs` | Rust `Project` struct matching future DB schema |
| `src-tauri/src/db/migrations/V1__init.sql` | Placeholder migration (implement in Phase 03) |

---

## Recommended VS Code Extensions

Not installed automatically — install manually:

- **rust-analyzer** — Rust IDE support
- **Tauri** — Tauri config/schema helpers
- **Tailwind CSS IntelliSense** — Tailwind class autocomplete
- **ESLint** / **Prettier** — JS/TS formatting (optional)

---

## Verify Your Setup

```powershell
cd project-launcher-pro
pnpm install
pnpm tauri dev
```

Expected: a native window titled **Launcher Pro** with a dark sidebar (Dashboard / Settings / Statistics) and stub page content.

Backend sanity check (from browser devtools console once wired, or via a future UI call):

```ts
import { healthCheck } from "./services/tauriApi";
await healthCheck(); // → "Launcher Pro backend is running"
```

---

## Next Steps (for you to implement)

Follow the phased docs starting at Phase 03:

1. **Phase 03** — Database layer (`rusqlite` + `refinery`, real `V1__init.sql`)
2. **Phase 04** — Folder scanner + project type detection
3. **Phase 05** — IDE detection + launch
4. **Phase 06+** — Dashboard UI, search, git status, file watcher, settings, stats

Index: `../project-launcher-pro-docs/docs/00-INDEX.md`
