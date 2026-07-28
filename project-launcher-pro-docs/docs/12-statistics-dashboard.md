# Phase 12 — Statistics Dashboard

**Goal:** A stats page giving an overview of the whole project library.

**Depends on:** [11 — Settings & Theming](11-settings-and-theming.md)

---

## Steps

### 1. Aggregate queries
```sql
-- Total projects
SELECT COUNT(*) FROM projects WHERE archived = 0;

-- By language
SELECT language, COUNT(*) FROM projects GROUP BY language ORDER BY COUNT(*) DESC;

-- Most opened
SELECT name, total_opens FROM projects ORDER BY total_opens DESC LIMIT 10;

-- Recently opened
SELECT name, last_opened FROM projects ORDER BY last_opened DESC LIMIT 10;

-- Favorite IDE (most-used across launch history)
SELECT ide_used, COUNT(*) FROM launch_history GROUP BY ide_used ORDER BY COUNT(*) DESC LIMIT 1;
```

### 2. "Hours opened" — set expectations correctly
The spec asks for "hours opened," but the app only knows *when a project was launched*, not how long the IDE session lasted (that would require tracking process exit, which is unreliable for IDEs that spawn child processes and stay running independently of the launcher). Two honest options:
- **v1 approximation**: show "launch count" and "days active" instead of hours — accurate and useful.
- **v1.1 real tracking**: poll whether the launched IDE process is still running at intervals and accumulate session duration — more complex, defer to Phase 16 if wanted.
Recommendation: ship the approximation first, label it clearly (don't fabricate precision the data doesn't support).

### 3. Storage used
Reuse the lazy per-project size calculation from Phase 08; sum across all indexed projects. Compute in a background task and cache — don't block the stats page render on a full disk walk.

### 4. Expose one aggregated command
```rust
#[derive(Serialize)]
pub struct Statistics {
    pub total_projects: i64,
    pub by_language: Vec<(String, i64)>,
    pub by_framework: Vec<(String, i64)>,
    pub most_opened: Vec<ProjectSummary>,
    pub recently_opened: Vec<ProjectSummary>,
    pub favorite_ide: Option<String>,
    pub total_storage_bytes: i64,
}

#[tauri::command]
fn get_statistics(db: State<DbPool>) -> Result<Statistics, String> { ... }
```
One round-trip rather than 6 separate `invoke()` calls — simpler cache invalidation.

### 5. Visualize with `recharts`
```powershell
pnpm add recharts
```
- Bar chart: projects by language.
- Pie/donut chart: by framework.
- Simple list: most opened / recently opened (reuse a compact `ProjectCard` variant).

---

## Definition of Done

- [ ] Stats page loads all metrics from a single `get_statistics` call
- [ ] Language/framework charts render correctly against real scanned data
- [ ] "Most opened" and "Recent" lists match actual launch history
- [ ] Storage total is reasonably accurate and doesn't freeze the UI while computing
- [ ] No fabricated "hours" metric — labeling matches what's actually tracked

**Next:** [13 — Performance Hardening](13-performance-hardening.md)
