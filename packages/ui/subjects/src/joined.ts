// Whether the member takes part in a project, for what is made in one: only who does may name it, though every member may
// read what is of one that isn't hidden.

import type { ProjectStanding } from "@civicsmith/kernel-authority";
import { type Choice, called, type Missing, type Reading, type ViewPart } from "@civicsmith/ui-shell";
import { atTimes, note } from "./parts.ts";

type Projects = Reading<readonly ProjectStanding[] | undefined> | undefined;
const TAKES_PART: readonly ProjectStanding["position"][] = ["joined", "owner"];
/** The member's projects to choose from, each by its name. */
export const projectsOf = (all: readonly ProjectStanding[]): readonly Choice[] =>
  all
    .filter(({ position }) => TAKES_PART.includes(position))
    .map(({ project, name }) => ({ value: project as string, words: called(name) }));
/** What a form that is for one of the member's projects, or for none, has of them: those to choose from; what it says where
 *  there are none to show yet; and what its act lacks while they are still being read, since it would then be sent for
 *  none by a member who was never asked. Where they couldn't be read that is said, and it can be sent for none. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function forProjects(projects: Projects): {
  readonly mine: readonly Choice[];
  readonly told: ViewPart;
  readonly lacks: Missing | null;
} {
  const own = atTimes(projects) ?? { is: "waiting" };
  if (own.is === "read") return { mine: projectsOf(own.value), told: null, lacks: null };
  if (own.is !== "waiting") return { mine: [], told: note("screen.calculation.projects-unread"), lacks: null };
  const missing = "screen.calculation.projects-waiting";
  return { mine: [], told: note(missing), lacks: { missing } };
}
/** Whether the member was read to take no part in that project. Until that is read nobody is told so, and a refusal says
 *  it. */
export function isOut(projects: Projects, focus: string | null): boolean {
  const own = atTimes(projects);
  return focus !== null && own?.is === "read" && !projectsOf(own.value).some(({ value }) => value === focus);
}
/** The project that something made from what is of `focus` is made in, as the act is sent: none where the member was read
 *  to take no part in it, since the act would be refused. */
// canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
// canon:7gkfw3 — A trail is a record of the team that may name a project as its focus
export const focusSent = <P extends string>(projects: Projects, focus: P | null): P | null =>
  isOut(projects, focus) ? null : focus;
