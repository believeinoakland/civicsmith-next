// The words of `slice/aspirations`'s codes.

import type * as Aspirations from "@civicsmith/slice-aspirations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** Which text or list is refused, as a fact tells it (`field`). */
type Told = Aspirations.AspirationWordsKept["text"] | "reason" | "entities" | "progressions";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<Aspirations.AspirationScope, "of">
  | Aspirations.AspirationState
  | Aspirations.GoalState
  | At<Aspirations.PursuitEntry, "what">
  | At<Aspirations.AspirationWordsKept, "on">
>;

export const aspirations = vocabulary<Met>()({
  statement: "What it says",
  bounds: "What bounds it",
  why: "Why",
  taught: "What it taught",
  note: "What was tried, and why it led nowhere",
  reason: "Reason",
  entities: "People, bodies and places",
  progressions: "Progressions",
  team: "Your team's",
  project: "A project's",
  member: "A member's own",
  held: "Held",
  retired: "Retired",
  open: "Open",
  closed: "Closed",
  declared: "Declared",
  revised: "Reworded",
  dead_end: "A dead end",
  goal_opened: "A goal was set",
  goal_closed: "A goal was closed",
  objective_linked: "A project began to work toward a goal",
  objective_unlinked: "A project no longer works toward a goal",
  finding_adopted: "Something noticed was taken into a project's objective",
  finding_deferred: "Something noticed was left for later",
  finding_set_aside: "Something noticed was set aside",
  request_made: "A request was made",
  measured: "A measurement was taken",
  aspiration: "What is to be achieved",
  departure: "Whether a project shares it",
  contact: "Whether two contradict each other",
  goal: "A goal",
  objective_link: "Whether a project works toward a goal",
});
