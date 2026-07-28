# Phase 02 — Project Scaffold & Shell

**Goal:** The real app boots, with routing between empty pages, Tailwind styling active, and state management skeletons in place. No real features yet — just plumbing.

**Depends on:** [01 — Environment Setup](01-environment-setup.md)

---

## Steps

### 1. Scaffold the app
```powershell
pnpm create tauri-app@latest project-launcher-pro
# Choose: TypeScript, React, pnpm
cd project-launcher-pro
```

### 2. Install frontend dependencies
```powershell
pnpm add tailwindcss @tailwindcss/vite framer-motion react-router-dom @tanstack/react-query zustand
pnpm add -D @types/node
```

### 3. Install backend (Rust) dependencies — add now even though unused until later phases
```powershell
cd src-tauri
cargo add rusqlite --features bundled
cargo add refinery --features rusqlite
cargo add git2
cargo add notify
cargo add serde serde_json --features serde/derive
cargo add windows
cargo add tokio --features full
cd ..
```

### 4. Configure Tailwind
Add the Vite plugin and design tokens:
```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      base: "#0e0f13",
      surface: "rgba(255,255,255,0.04)",
      surfaceHover: "rgba(255,255,255,0.08)",
      accent: "#5b8cff",
      border: "rgba(255,255,255,0.08)",
    },
    backdropBlur: { glass: "20px" },
    borderRadius: { xl2: "1.25rem" },
  },
}
```

### 5. Create the folder structure
```
src/
├── components/
│   └── ui/
├── pages/
├── hooks/
├── store/
├── services/
└── types/
```

### 6. Stub the four pages
Create empty components that just render a heading:
- `pages/Dashboard.tsx`
- `pages/ProjectDetails.tsx`
- `pages/Settings.tsx`
- `pages/Statistics.tsx`

### 7. Wire up React Router
```tsx
// App.tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/project/:id" element={<ProjectDetails />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="/stats" element={<Statistics />} />
  </Routes>
</BrowserRouter>
```
Note: Tauri apps typically use `HashRouter` instead of `BrowserRouter` to avoid issues with the `tauri://` asset protocol not supporting arbitrary path-based routing.

### 8. Create the Zustand store skeleton
```ts
// store/uiStore.ts
import { create } from "zustand";

interface UIState {
  activeCategory: string;
  searchQuery: string;
  gridSize: "small" | "medium" | "large";
  sidebarCollapsed: boolean;
  setActiveCategory: (c: string) => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeCategory: "all",
  searchQuery: "",
  gridSize: "medium",
  sidebarCollapsed: false,
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
}));
```

### 9. Wrap the app in a React Query provider
```tsx
// main.tsx
const queryClient = new QueryClient();
<QueryClientProvider client={queryClient}>
  <App />
</QueryClientProvider>
```

### 10. Create the typed API service stub (filled in later phases)
```ts
// services/tauriApi.ts
import { invoke } from "@tauri-apps/api/core";
// commands added here as each phase implements them
```

---

## Definition of Done

- [ ] `pnpm tauri dev` opens the app with the dark base theme applied
- [ ] Navigating to `/`, `/settings`, `/stats` shows the correct stub page
- [ ] `src-tauri` compiles with all Phase-later dependencies added (`cargo check` passes)
- [ ] Folder structure matches the layout above
- [ ] Zustand store and React Query provider are active (verify with React DevTools)

**Next:** [03 — Database Layer](03-database-layer.md)
