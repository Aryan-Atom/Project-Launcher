import { invoke } from "@tauri-apps/api/core";

// Typed invoke() wrappers — commands are added here as each phase implements them.
// Example (Phase 05+):
// export const launchProject = (id: number, ideOverride?: string) =>
//   invoke<void>("launch_project", { id, ideOverride });

export async function healthCheck(): Promise<string> {
  return invoke<string>("health_check");
}
