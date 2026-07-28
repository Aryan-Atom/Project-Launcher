# Phase 16 — Future Extensions (Post-v1)

**Goal:** Not part of v1 — this doc captures design direction so these features can be added without reworking the core architecture.

**Depends on:** [15 — Testing & Polish](15-testing-and-polish.md) (v1 shipped)

---

## Plugin Architecture

Define a trait-based extension point rather than a scripting engine (simpler, type-safe, compiled):
```rust
pub trait LauncherPlugin {
    fn id(&self) -> &'static str;
    fn on_project_scanned(&self, project: &Project) {}
    fn on_project_launch(&self, project: &Project) {}
    fn context_menu_items(&self, project: &Project) -> Vec<MenuItem> { vec![] }
}
```
First-party plugins to prototype the interface against (from the original spec's list): Docker (detect `Dockerfile`/`docker-compose.yml`, add "Start containers" action), GitHub (richer PR/issue info beyond basic git status), Jira/Notion/Slack (link a project to external tickets/docs).
Ship plugins as separate crates loaded via a `plugins.json` manifest + dynamic loading (`libloading`) — or, simpler for v1.x, compile a fixed set in behind feature flags before investing in true dynamic loading.

## Cloud Sync

Sync `projects` (minus `path`, which is machine-specific), `tags`, `notes`, `collections` across machines.
- **Recommended backend**: Turso/libSQL (SQLite-compatible, so the sync layer doesn't require a schema rewrite) or a simple self-hosted REST API over the existing schema.
- **Conflict strategy**: last-write-wins on notes/tags is acceptable for a single-user tool; flag conflicts rather than silently merging if multi-device simultaneous edits become common.
- **What doesn't sync**: `path`, `thumbnail_path`, `default_ide`, `total_opens`, `last_opened` — these are inherently per-machine.

## AI-Assisted Search

- Generate embeddings locally for project name + README + tags (small ONNX model via `ort` crate — no cloud API dependency, keeps the "local-first" philosophy of the app).
- Store as a BLOB column (`embedding`) alongside the existing FTS5 index; combine keyword (FTS5) and semantic (cosine similarity) results, weighted, for queries like "the computer vision project from last month."
- This is meaningfully more complex than Phase 07's search — treat as its own multi-day project once the core app is stable and in daily use, not a "quick add-on."

## Other Deferred Ideas (from QA/usage feedback, prioritize post-v1 based on actual pain points)

- Real "hours opened" via IDE process lifetime tracking (flagged as a simplification in Phase 12).
- Deep per-IDE "recent files" integration (currently only app-level recent projects, not in-IDE file history).
- Light mode (spec explicitly scoped v1 to dark-mode-only; the CSS-variable-based theming from Phase 11 should make this straightforward to add later).
- Multi-monitor-aware window/grid layout persistence.

---

*This phase is intentionally a design sketch, not a build plan — write proper phase docs (following the same format as 01-15) once you're ready to actually implement one of these.*
