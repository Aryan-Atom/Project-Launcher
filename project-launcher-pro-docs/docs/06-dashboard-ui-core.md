# Phase 06 — Dashboard UI Core

**Goal:** The dashboard visually matches the Steam / JetBrains Toolbox / Epic Games Launcher reference — card grid, sidebar categories, hover animations, glassmorphism — using real data from Phase 03-05.

**Depends on:** [05 — IDE Detection & Launch](05-ide-detection-and-launch.md)

---

## Steps

### 1. Build the glass card shell
```tsx
// components/ui/GlassPanel.tsx
<div className="bg-surface backdrop-blur-glass border border-border rounded-xl2
                 hover:bg-surfaceHover transition-all duration-200">
  {children}
</div>
```

### 2. Build `ProjectCard.tsx`
Card contents, per the spec's layout:
- Large thumbnail (fallback: generated folder-color gradient with language initial if no thumbnail yet — Phase not blocked on Phase-later thumbnail generation)
- Project name
- Language icon + framework icon (small icon set — use `lucide-react` generic icons or simple SVG badges keyed by `project.language`)
- IDE icon (`project.default_ide`)
- Git branch (from `useGitStatus`, wired properly in Phase 08 — show placeholder/skeleton for now)
- "Last opened" (relative time, e.g. `date-fns`'s `formatDistanceToNow`)
- Pinned badge (top-left ribbon/icon if `project.pinned`)
- Favorite star (top-right, toggle via `useMutation`, filled if `project.favorite`)
- Project path (small muted text, truncated with `title` tooltip for full path)

### 3. Hover motion
```tsx
<motion.div
  whileHover={{ scale: 1.03, y: -4 }}
  transition={{ type: "spring", stiffness: 300, damping: 20 }}
  className="hover:shadow-[0_0_24px_var(--accent)]"
>
  <ProjectCard project={project} />
</motion.div>
```

### 4. Build the `Sidebar.tsx`
Static category list bound to `useUIStore().activeCategory`:
`All Projects, Favorites, Pinned, Recent, C++, Python, React, Node, Qt, Rust, Java, C#, Unity, Unreal, Archived`.
Language/framework categories should be **derived dynamically** from distinct values actually present in the DB (query `SELECT DISTINCT language FROM projects`) rather than hardcoded, so it scales as new project types appear.

### 5. Virtualize the grid
```powershell
pnpm add @tanstack/react-virtual
```
Render only visible rows; recycle DOM nodes on scroll. Essential once testing with 500+ real projects (full hardening in Phase 13, but build the grid virtualized from the start — retrofitting later is painful).

### 6. Connect to real data
```tsx
const { data: projects } = useProjects();
const filtered = useMemo(
  () => filterByCategory(projects, activeCategory),
  [projects, activeCategory]
);
```

### 7. Empty / loading / error states
- No root folders added yet → friendly empty state with "Add your first folder" CTA (link to Settings).
- Scanning in progress → skeleton cards + progress indicator (from Phase 04's `scan-progress` event).
- Zero results for a filter → "No projects in this category."

---

## Definition of Done

- [ ] Grid renders real scanned projects as cards matching the spec's card layout
- [ ] Hover scale/glow/shadow animation feels smooth (test on a mid-range machine, not just a dev workstation)
- [ ] Sidebar category clicks correctly filter the grid
- [ ] Grid stays responsive scrolling through 500+ dummy/real project cards (virtualization working)
- [ ] Favorite star toggle updates instantly (optimistic update) and persists on reload
- [ ] Empty/loading/error states all render correctly

**Next:** [07 — Search & Filter](07-search-and-filter.md)
