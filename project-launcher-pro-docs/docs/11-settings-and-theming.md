# Phase 11 — Settings & Theming

**Goal:** A full settings panel for customization — root folders, appearance, defaults, startup behavior.

**Depends on:** [10 — File Watcher](10-file-watcher.md)

---

## Steps

### 1. Settings persistence
```rust
// commands/settings.rs
#[derive(Serialize, Deserialize)]
pub struct AppSettings {
    pub accent_color: String,
    pub grid_size: String,       // "small" | "medium" | "large"
    pub default_ide: Option<String>,
    pub animation_speed: f32,    // multiplier, 0.5–1.5
    pub auto_scan_on_startup: bool,
    pub background_image: Option<String>,
    pub thumbnail_size: String,
}
```
Stored as `settings.json` in `%APPDATA%/project-launcher-pro/`, read on startup and cached in memory (avoid re-reading disk on every settings page render).
```rust
#[tauri::command]
fn get_settings() -> Result<AppSettings, String> { ... }
#[tauri::command]
fn update_settings(settings: AppSettings) -> Result<(), String> { ... }
```

### 2. Root folder management UI
List of currently watched roots (`root_folders` table) with add/remove buttons. Removing a root should prompt: "Also remove indexed projects from this folder?" (yes → delete rows, no → keep as archived/orphaned).

### 3. Accent color picker
Don't re-render Tailwind classes — override a CSS custom property at runtime for instant feedback:
```ts
document.documentElement.style.setProperty("--accent", newColor);
```
```css
/* used throughout components instead of a hardcoded Tailwind color */
.glow { box-shadow: 0 0 24px var(--accent); }
```
Persist the chosen color via `update_settings`.

### 4. Grid size / thumbnail size
Zustand holds the live value for instant UI feedback; persisted to `settings.json` on change (debounced) so it survives restart.

### 5. Default IDE
Dropdown of detected IDEs (from Phase 05's `detect_installed_ides`) — sets the app-wide fallback used when a project has no per-project `default_ide` and only one compatible IDE isn't obvious.

### 6. Startup behavior
Toggle: "Scan for new projects on startup" → if on, trigger `scan_root_folders` after the watcher starts (Phase 10), not instead of it.

### 7. Background image (optional visual customization)
File picker → copy selected image to `%APPDATA%/background/` → store path in settings → apply as a low-opacity backdrop behind the glass panels (keep contrast/readability in mind — cap opacity, add a dark overlay).

### 8. Animation speed
Multiply Framer Motion transition durations by this value app-wide — simplest approach is a Zustand-derived value read by a shared `transition` config object imported wherever `motion.div` is used, rather than prop-drilling.

---

## Definition of Done

- [ ] All settings persist across app restart
- [ ] Accent color change reflects instantly across cards, glows, and buttons
- [ ] Adding/removing a root folder correctly starts/stops its watcher and triggers a scan
- [ ] Default IDE dropdown only lists actually-installed IDEs
- [ ] Background image (if set) doesn't hurt text/card readability

**Next:** [12 — Statistics Dashboard](12-statistics-dashboard.md)
