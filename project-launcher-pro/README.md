# Launcher Pro

A native Windows desktop app (Tauri + React) that indexes your dev projects and launches them in the right IDE — like Steam for your codebases.

Click a project card → open Visual Studio, VS Code, Rider, or whatever IDE you configured for that project.

## Prerequisites

Before cloning, install these on **Windows 11** (or Windows 10 with WebView2):

| Tool | Purpose |
|------|---------|
| [Rust (stable, MSVC)](https://rustup.rs/) | Backend (Tauri commands, SQLite, git, file watching) |
| [Visual Studio 2022 Build Tools](https://visualstudio.microsoft.com/downloads/) → **Desktop development with C++** | MSVC linker required by Tauri |
| [Node.js LTS](https://nodejs.org/) | Frontend toolchain |
| [pnpm](https://pnpm.io/) | Package manager |
| [Tauri CLI v2](https://v2.tauri.app/) | `cargo install tauri-cli --version "^2.0.0"` |

Verify everything is on your PATH:

```powershell
rustc --version
node --version
pnpm --version
cargo tauri --version
```

> **Note:** After installing Rust, restart your terminal (or IDE) so `cargo` and `rustc` are available.

See [SETUP_NOTES.md](./SETUP_NOTES.md) for a full list of what was installed during initial setup and why each dependency exists.

## Getting Started (after clone)

```powershell
cd project-launcher-pro
pnpm install
pnpm tauri dev
```

This starts the Vite dev server and opens the native Tauri window with hot reload.

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Frontend only (Vite, no Tauri shell) |
| `pnpm tauri dev` | Full app in development mode |
| `pnpm build` | Build frontend to `dist/` |
| `pnpm tauri build` | Production build + Windows installer |

## Project Structure

```
project-launcher-pro/
├── src/                    # React + TypeScript frontend
│   ├── components/ui/      # Shared UI primitives (buttons, modals, …)
│   ├── pages/              # Dashboard, Settings, Statistics, ProjectDetails
│   ├── hooks/              # React Query hooks (useProjects, …)
│   ├── store/              # Zustand client state (filters, theme, …)
│   ├── services/           # Typed invoke() wrappers (tauriApi.ts)
│   └── types/              # TS types mirroring Rust structs
├── src-tauri/              # Rust backend
│   └── src/
│       ├── commands/       # Tauri commands (scanner, launcher, database, …)
│       ├── models/         # Rust structs (Project, …)
│       └── db/migrations/  # refinery SQL migrations
└── SETUP_NOTES.md          # What was installed and why
```

## Development Roadmap

Feature work follows the phased docs in the parent repo:

`../project-launcher-pro-docs/docs/00-INDEX.md`

Current status: **Phase 02 complete** — app shell, routing, Tailwind theme, Zustand + React Query wired up. Backend command modules are stubbed; real logic starts at Phase 03 (database layer).

## Tech Stack

- **Shell:** Tauri 2.x (WebView2, ~3–10 MB binary)
- **UI:** React 19, TypeScript, Tailwind CSS 4, Framer Motion, React Router
- **State:** TanStack Query (server/cache) + Zustand (UI)
- **Backend:** Rust — rusqlite, refinery, git2, notify, tokio, image, windows crate

## License

Open source — license TBD.
