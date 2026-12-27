// The words of `slice/projects`' codes.

import type { ProjectsLaneKind } from "@civicsmith/slice-project-journal";
import type * as Projects from "@civicsmith/slice-projects";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";
import { IN_THE_LANE } from "./slice-project-journal.ts";

/** What a refusal tells as a fact of its own: which text, day or part of a need it is about. The contract has no type of
 *  it. */
type Told =
  | "reason"
  | "why"
  | "statement"
  | "note"
  | "from"
  | "to"
  | "share"
  | "letter"
  | "capture"
  | "connection"
  | "stages"
  | "through"
  | "of_kind"
  | "amount"
  | "min"
  | "max"
  | "currency"
  | "kind"
  | "phase";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Projects.ClosedAs
  | At<Projects.Life, "is">
  | At<At<AnswerOf<typeof Projects.projectLife>, "history.items">, "is">
  | Projects.Stage
  | Projects.StageNeeds
  | Projects.Readiness
  | Projects.Evaluated
  | Projects.ProgressState
  | Projects.ProgressWhy
  | At<Projects.Need, "needs">
  | At<Projects.NeedProgress, "needs">
  | At<Projects.InstanceRead, "state">
  | At<Projects.InstanceRead, "amount.why">
  | At<Projects.Watched, "sources.why">
  | At<At<AnswerOf<typeof Projects.objectiveHistory>, "items">, "was">
  | At<Projects.FlagShown, "on">
  | At<Projects.WordsKept, "on">
  | At<AnswerOf<typeof Projects.startFrom>, "stayed">
  | At<AnswerOf<typeof Projects.expungeFromProject>, "expunged">
>;

/** A reason progress can't be told is read after how it stands. */
// canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
export const projects = vocabulary<Met | Told | ProjectsLaneKind>()({
  ...IN_THE_LANE,
  resolved: "Its matter was resolved",
  superseded: "Another project took its place",
  abandoned: "Abandoned",
  open: "Open",
  closed: "Closed",
  reopened: "Opened again",
  forming: "Forming",
  investigating: "Investigating",
  matured: "Matured",
  undetermined: "Undetermined",
  question_with_evidence: "A question with something cited to it",
  question_concluded_or_case_published: "A question the project concludes on, or a published case",
  absent: "Nothing written yet",
  draft: "Draft",
  internally_checked: "Internally checked",
  externally_compliant: "Externally compliant",
  distributed: "Distributed",
  passed: "Passed",
  failed: "Failed",
  not_yet_evaluated: "Not yet evaluated",
  met: "Met",
  not_met: "Not met",
  cannot_be_computed: "Can't be worked out",
  no_objective: "because the project has no objective",
  no_condition: "because the objective has no condition",
  nothing_matched: "because nothing of the kind is held",
  some_undetermined: "because some of it can't be read or judged",
  cut_short: "because there is more of it than can be read at once",
  withheld: "because part of the condition is withheld from you",
  flow: "What a flow has to hold",
  evidence: "What a question's evidence has to reach",
  meets: "Has what is asked",
  short: "Lacks something",
  not_addable: "because its amounts can't be added up",
  period_undetermined: "because when one of its amounts falls can't be told",
  too_many: "because there are too many amounts to add up at once",
  not_yet: "Not watched yet",
  no_public_address: "It came from no public address, so there is nothing to watch.",
  address_closed: "A document at this address was removed from the record, so it isn't watched.",
  stopped_by_member: "A member stopped watching it.",
  document_limited: "It is limited to certain projects, so its address isn't watched.",
  document_unknown: "It is not held, or you can't see it.",
  objective: "The objective",
  condition: "The condition",
  work: "What the objective and its condition name",
  selection: "The selection",
  milestones: "The milestones",
  bar: "The bar",
  life: "Closing, opening again or beginning the project",
  stance: "How the project stands on a question",
  conclusion: "A conclusion",
  milestone: "A milestone",
  report: "A status report",
  interview: "An interview",
  shared_note: "A shared note",
  claim: "A claim to find",
  watch: "Watching the work",
  flag: "A look at something that changed",
  version: "The version of a question the project stands on",
  waits_for: "Something a milestone waits for",
  selected: "Something in the selection",
  need: "Part of the condition",
  not_said: "Done. Whether there was anything to remove isn't said.",
  reason: "The reason",
  why: "Why",
  statement: "What it says",
  note: "What you found",
  from: "The first day",
  to: "The last day",
  share: "How many of a hundred are enough",
  letter: "The letter",
  capture: "The letter for capture",
  connection: "The letter for connection",
  stages: "The stages",
  through: "The relation",
  of_kind: "The kind of thing",
  amount: "The amount",
  min: "The least amount",
  max: "The most",
  currency: "The currency",
  kind: "The kind of figure",
  phase: "The phase",
});

/** What a line of a report's draft says happened, or waits. */
export const projectsReportLineSays = vocabulary<Codes<At<Projects.ReportLine, "says">>>()({
  step_ended: "A step was done",
  step_under_way: "A step is under way",
  step_waits: "A step waits for something",
  found: "Something was found",
  leg_added: "Something was cited to a question",
  question_drawn_on: "The project drew on a question",
  concluded: "The project concluded",
  withdrawn: "The project took a conclusion back",
  set_aside: "Set aside",
  question_waits: "A question waits for something",
  milestone_open: "A milestone is ahead",
  milestone_met: "A milestone was met",
  milestone_stuck: "A milestone is stuck",
  gap: "Something is still missing",
});
