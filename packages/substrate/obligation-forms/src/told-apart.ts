// By which projects readers are told apart, where limited documents make what is told differ by who may see them: the
// readings that some projects make, and which of these a sight has. A duty's recorded changes and a calculation's
// going stale are both told so.
import type { Id } from "@civicsmith/kernel-grammar";
import { joinedOf, type Sight } from "@civicsmith/kernel-ops";
import type { ProjectsApart } from "../contract.ts";

/** How many projects are told apart one by one: each more doubles the readings. */
export const APART_MAX = 4;

/** The projects that a sight is in, as whoever has it reads the documents limited to them: none that it only reads. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function projectsIn(
  { projects, joint = [] }: ProjectsApart,
  sight: Pick<Sight, "projects" | "keptAway" | "readsOnly">,
): readonly string[] {
  const joined = joinedOf({ skeleton: [], administers: false, ...sight });
  if (joined === "all") return projects;
  const { keptAway = [] } = sight;
  const isKept = (project: string) => keptAway.includes(project as Id<string>);
  return projects.filter(
    (one) =>
      joined.includes(one as Id<string>) &&
      !isKept(one) &&
      !joint.some((limit) => limit.includes(one) && limit.some(isKept)),
  );
}

/** The reading, of the projects given, of whoever is in some of them. */
export const readingAmong = (projects: readonly string[], mine: readonly string[]): readonly string[] =>
  mine.length === projects.length ? mine : mine.filter((one) => projects.indexOf(one) < APART_MAX);

/** The readings that some projects make, the smallest first. */
export function setsOf(projects: readonly string[]): readonly (readonly string[])[] {
  const apart = projects
    .slice(0, APART_MAX)
    .reduce<readonly (readonly string[])[]>((sets, one) => [...sets, ...sets.map((set) => [...set, one])], [[]]);
  return [...apart, ...(projects.length > APART_MAX ? [projects] : [])].sort((a, b) => a.length - b.length);
}
