// TypeScript types mirroring Rust structs — filled in during Phase 03+.

export interface Project {
  id: number;
  name: string;
  path: string;
  language?: string;
  framework?: string;
  projectType?: string;
  thumbnailPath?: string;
  defaultIde?: string;
  pinned: boolean;
  favorite: boolean;
  archived: boolean;
  notes?: string;
  lastOpened?: string;
  totalOpens: number;
  createdAt: string;
}
