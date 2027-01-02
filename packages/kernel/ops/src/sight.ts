// What is asked of a sight: the projects in it that its caller takes part in, and the same sight over fewer projects.
import type { Id } from "@civicsmith/kernel-grammar";
import type { AllProjects, Sight } from "../contract.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function joinedOf({ projects, readsOnly = [] }: Sight): AllProjects | readonly Id<string>[] {
  if (projects === "all" || readsOnly.length === 0) return projects;
  return projects.filter((project) => !readsOnly.includes(project));
}

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function sightWithin({ projects, keptAway = [], readsOnly = [] }: Sight, named: readonly Id<string>[]): Sight {
  const within = projects === "all" ? [...named] : projects.filter((project) => named.includes(project));
  const onlyRead = readsOnly.filter((project) => within.includes(project));
  return {
    projects: within,
    skeleton: [],
    administers: false,
    ...(keptAway.length > 0 && { keptAway }),
    ...(onlyRead.length > 0 && { readsOnly: onlyRead }),
  };
}
