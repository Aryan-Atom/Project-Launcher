# Phase 14 — Packaging & Installer

**Goal:** A distributable, installable Windows build.

**Depends on:** [13 — Performance Hardening](13-performance-hardening.md)

---

## Steps

### 1. Configure `tauri.conf.json` bundle settings
```json
{
  "identifier": "com.yourname.projectlauncherpro",
  "productName": "Project Launcher Pro",
  "version": "1.0.0",
  "bundle": {
    "active": true,
    "targets": ["msi", "nsis"],
    "icon": ["icons/32x32.png", "icons/128x128.png", "icons/icon.ico"],
    "publisher": "Your Name",
    "windows": {
      "webviewInstallMode": { "type": "downloadBootstrapper" }
    }
  }
}
```

### 2. Generate app icons
Use `pnpm tauri icon path/to/source-icon.png` — generates all required sizes/formats automatically from one 1024x1024 source image.

### 3. Choose installer format
- **NSIS (`.exe`)**: smaller, more customizable installer UI, widely used.
- **WiX/MSI**: better for enterprise/group-policy deployment scenarios.
Build both if unsure (`"targets": ["msi", "nsis"]`); ship whichever fits your distribution channel.

### 4. Build
```powershell
pnpm tauri build
```
Output: `src-tauri/target/release/bundle/nsis/*.exe` and/or `bundle/msi/*.msi`.

### 5. Code signing (optional but recommended for distribution beyond your own machine)
Without signing, Windows SmartScreen will warn users on first run. Options:
- Purchase a code signing certificate (e.g. from a CA like DigiCert/Sectigo) and configure `tauri.conf.json`'s `windows.certificateThumbprint` / signing command.
- For personal/internal use only, this step can be skipped — just be aware of the SmartScreen prompt.

### 6. Auto-update (optional, sets up future maintenance)
Tauri has a built-in updater plugin (`@tauri-apps/plugin-updater`) — if you plan to ship updates over time, wire this now rather than retrofitting: requires a signing keypair for update artifacts and a hosted `latest.json` manifest (can be as simple as a GitHub Releases-hosted file).

### 7. Test the installer on a clean environment
Use a Windows VM or a secondary machine without your dev toolchain installed — confirms the WebView2 bootstrapper and bundled dependencies actually work standalone, not just "works on my machine."

---

## Definition of Done

- [ ] `pnpm tauri build` produces a working installer with no build errors
- [ ] Installer runs successfully on a machine without Rust/Node installed
- [ ] App icon displays correctly in Explorer, taskbar, and Start Menu
- [ ] (If signed) no SmartScreen warning on install
- [ ] (If auto-update wired) update check succeeds against the hosted manifest

**Next:** [15 — Testing & Polish](15-testing-and-polish.md)
