# Phase 15 — Testing & Polish

**Goal:** A stable, well-documented v1 release.

**Depends on:** [14 — Packaging & Installer](14-packaging-and-installer.md)

---

## Steps

### 1. Rust unit tests
Prioritize the modules where real bugs live (filesystem/process edge cases), not UI:
```powershell
cargo test
```
Coverage targets:
- `project_detector.rs` — a table-driven test asserting every marker-file combination from the spec's detection table maps to the correct `ProjectType`, plus a folder with *no* markers returns `None`.
- `scanner.rs` — confirms `IGNORE_DIRS` are never descended into (use a temp directory fixture with a fake `node_modules`).
- `launcher.rs` — mock the process spawn (trait + fake implementation) to test argument-building logic per IDE without actually launching anything in CI.
- `database.rs` — CRUD round-trip tests against an in-memory SQLite DB (`Connection::open_in_memory()`).

### 2. Frontend tests
```powershell
pnpm add -D vitest @testing-library/react @testing-library/jest-dom
```
- `useProjects`, `useLaunchProject`, `useSearch` hooks with a mocked `invoke()`.
- `ProjectCard` renders all spec'd fields correctly given a sample `Project` object, including edge cases (no thumbnail, no git branch, archived state).

### 3. Manual QA checklist
Write a `/docs/qa-checklist.md` covering the full spec feature list as a pass/fail sheet — re-run before every release:
- Add root folder → scan → projects appear
- Launch via double-click, right-click "Open With", keyboard `Enter`
- Search, filter by category, combine both
- Pin/favorite/tag/note a project, restart app, confirm persistence
- Disconnect/reconnect a watched drive, confirm no crash
- Settings changes (accent color, grid size, default IDE) all apply and persist

### 4. Error handling & logging pass
- Every Tauri command should return a `Result` with a user-readable error message (already the pattern used throughout) — audit for any `.unwrap()` left in production code paths (these will crash the whole app, not just the command).
- Add a simple file logger (`log` + `tauri-plugin-log`) writing to `%APPDATA%/logs/` for post-crash diagnosis.

### 5. README and docs
- Root `README.md`: what the app does, screenshots, build instructions, contribution notes.
- Keep this docs folder (`00`–`16`) in the repo under `/docs` as the living technical reference for future contributors.

### 6. Changelog
Start a `CHANGELOG.md` from v1.0.0 — useful once the updater (Phase 14) is live.

---

## Definition of Done

- [ ] `cargo test` and `pnpm test` both pass in CI (or locally if no CI set up yet)
- [ ] Full manual QA checklist passes with zero crashes
- [ ] No unhandled `.unwrap()`/panics in any Tauri command path
- [ ] README covers setup, build, and usage clearly enough for a new contributor
- [ ] v1.0.0 tagged and installer artifact attached to the release

**Next:** [16 — Future Extensions](16-future-extensions.md) *(post-v1, optional)*
