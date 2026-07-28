import { create } from "zustand";

interface UIState {
  activeCategory: string;
  searchQuery: string;
  gridSize: "small" | "medium" | "large";
  sidebarCollapsed: boolean;
  setActiveCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setGridSize: (size: "small" | "medium" | "large") => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeCategory: "all",
  searchQuery: "",
  gridSize: "medium",
  sidebarCollapsed: false,
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setGridSize: (gridSize) => set({ gridSize }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
}));
