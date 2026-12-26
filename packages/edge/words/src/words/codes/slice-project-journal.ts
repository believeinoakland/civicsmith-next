// The words of `slice/project-journal`'s codes.

import type * as Journal from "@civicsmith/slice-project-journal";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text or day it is about. The contract has no type of it. */
type Told = "name" | "why" | "reason" | "day" | "on" | "text" | "note" | "answers" | "words";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Journal.InterviewQuestion
  | At<Journal.WaitsForShown, "stands">
  | At<Journal.Milestone, "stands">
  | At<Journal.Milestone, "looks">
  | At<Journal.Interview, "is">
  | At<Journal.SharedNote, "is">
  | At<Journal.RecalledClaim, "stands.is">
  | At<Journal.RecalledClaim, "stands.looked">
  | At<Journal.OwnSentence, "as">
  | At<Journal.OwnSentence, "stands">
>;

export const projectJournal = vocabulary<Met | Told>()({
  what_happened: "What happened?",
  which_body_and_where: "Which public body, and where?",
  since_when: "Since when?",
  what_was_promised: "What was promised or expected, and by whom?",
  what_you_have: "What do you already have?",
  what_you_want: "What do you want to come of it?",
  done: "Done",
  not_yet: "Not yet",
  stuck: "Stuck",
  met: "Met",
  open: "Not met yet",
  undetermined: "Undetermined",
  taken_off: "Taken off",
  ahead: "Ahead",
  nearing: "Near",
  overdue: "Its day has passed",
  as_recalled: "As recalled",
  narrative: "Narrative, and never evidence",
  found: "Found",
  looking: "Somebody is looking",
  looked_not_found: "Looked for, and not found",
  fact: "Stated as fact",
  opinion: "An opinion",
  question: "A question",
  own_doing: "What you yourself do",
  supported: "The record bears it out",
  not_supported: "The record doesn't bear it out",
  contradicted: "The record contradicts it",
  name: "Its name",
  why: "Why",
  reason: "The reason",
  day: "Its day",
  on: "The day to be reminded on",
  text: "The words",
  note: "The note",
  answers: "The answers",
  words: "Your words",
});

/** The kinds of the projects' lane of the timeline, whose items name their source `projects` (`projectsTimeline`), and so
 *  find their words among those of `slice/projects`. */
export type InTheLane = "project_concluded" | "project_conclusion_over" | "project_milestone";
export const IN_THE_LANE = {
  project_concluded: "The project concluded",
  project_conclusion_over: "The project concluded, and has since changed or taken it back",
  project_milestone: "The project's own date",
} as const satisfies Readonly<Record<InTheLane, string>>;
