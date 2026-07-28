import { HashRouter, NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import ProjectDetails from "./pages/ProjectDetails";
import Settings from "./pages/Settings";
import Statistics from "./pages/Statistics";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "rounded-lg px-3 py-2 text-sm transition-colors",
    isActive
      ? "bg-surface-hover text-white"
      : "text-white/60 hover:bg-surface hover:text-white",
  ].join(" ");

export default function App() {
  return (
    <HashRouter>
      <div className="flex min-h-screen bg-base">
        <aside className="flex w-56 flex-col border-r border-border bg-surface p-4">
          <div className="mb-8 px-2">
            <p className="text-xs uppercase tracking-widest text-white/40">
              Launcher Pro
            </p>
            <h1 className="text-lg font-semibold text-white">Project Hub</h1>
          </div>

          <nav className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/settings" className={navLinkClass}>
              Settings
            </NavLink>
            <NavLink to="/stats" className={navLinkClass}>
              Statistics
            </NavLink>
          </nav>
        </aside>

        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/project/:id" element={<ProjectDetails />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/stats" element={<Statistics />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}
