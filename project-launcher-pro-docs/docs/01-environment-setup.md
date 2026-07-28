# Phase 01 — Environment Setup

**Goal:** Every tool needed to build and run the app is installed and verified. No app code yet.

**Depends on:** nothing (start here).

---

## Steps

1. **Install Rust**
   ```powershell
   winget install Rustlang.Rustup
   rustup default stable-x86_64-pc-windows-msvc
   ```

2. **Install C++ Build Tools** (Tauri's Rust code needs the MSVC linker)
   - Install "Visual Studio 2022 Build Tools" → workload: **Desktop development with C++**.

3. **Confirm WebView2 Runtime** — preinstalled on most Windows 11 machines. If missing, Tauri's installer bundles a fallback; no manual action usually needed.

4. **Install Node.js LTS**
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```

5. **Install pnpm**
   ```powershell
   npm install -g pnpm
   ```

6. **Install Tauri CLI**
   ```powershell
   cargo install tauri-cli --version "^2.0.0"
   ```

7. **Install recommended VS Code extensions**
   - `rust-analyzer`
   - `Tauri`
   - `Tailwind CSS IntelliSense`
   - `ESLint` / `Prettier`

8. **Sanity check with a throwaway scaffold** (delete after verifying — real scaffold happens in Phase 02):
   ```powershell
   pnpm create tauri-app@latest sanity-check
   cd sanity-check
   pnpm install
   pnpm tauri dev
   ```
   A window should open showing the default Tauri+React welcome page.

---

## Verify

```powershell
rustc --version
node --version
pnpm --version
cargo tauri --version
```
All four should return version numbers with no errors.

---

## Definition of Done

- [ ] `rustc --version` succeeds
- [ ] `cargo tauri --version` succeeds
- [ ] `pnpm tauri dev` opens a native window on a throwaway scaffold
- [ ] VS Code has rust-analyzer working (red squiggles under bad Rust syntax in a test file)

**Next:** [02 — Project Scaffold](02-project-scaffold.md)
