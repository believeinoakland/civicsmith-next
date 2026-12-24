// The words of `slice/projects`'s codes.

import type * as Projects from "@civicsmith/slice-projects";
import { type AnswerOf, type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Projects.ClosedAs
  | At<Projects.Life, "is">
  | At<AnswerOf<typeof Projects.projectLife>, "history.items.is">
  | Projects.Stage
  | At<Projects.StageRead, "stage">
  | Projects.StageNeeds
  | Projects.Readiness
  | Projects.Evaluated
  | At<Projects.Need, "needs">
  | At<Projects.NeedProgress, "needs">
  | Projects.ProgressState
  | Projects.ProgressWhy
  | At<Projects.InstanceRead, "state">
  | At<Projects.InstanceRead, "amount.why">
  | Projects.StanceState
  | At<Projects.WaitsForShown, "stands">
  | At<Projects.Milestone, "stands">
  | At<Projects.Milestone, "looks">
  | At<Projects.Interview, "is">
  | At<Projects.SharedNote, "is">
  | At<Projects.RecalledClaim, "stands.is">
  | At<Projects.RecalledClaim, "stands.looked">
>;

export const projects = vocabulary<Met>()({
  resolved: "Closed · resolved",
  superseded: "Closed · another project took its place",
  abandoned: "Closed · abandoned",
  open: "Open",
  closed: "Closed",
  reopened: "Opened again",
  forming: "Forming",
  investigating: "Investigating",
  matured: "Matured",
  undetermined: "Undetermined",
  question_with_evidence: "It needs a question with evidence cited to it.",
  question_concluded_or_case_published: "It needs a question concluded, or a case published.",
  absent: "Nothing written yet",
  draft: "Draft",
  internally_checked: "Internally checked",
  externally_compliant: "Externally compliant",
  distributed: "Distributed",
  passed: "Passed",
  failed: "Not passed",
  not_yet_evaluated: "not yet evaluated",
  flow: "What each case of a flow must hold",
  evidence: "How strong the evidence on a question must be",
  met: "Met",
  not_met: "Not met",
  cannot_be_computed: "It can't be worked out how far this has come",
  no_objective: "because the project doesn't say what it wants to establish",
  no_condition: "because the project doesn't say what would settle it",
  nothing_matched: "because the record holds nothing yet of what it asks about",
  some_undetermined: "because some of what it reads can't be judged",
  cut_short: "because there is more to read than is read at once",
  withheld: "because something it asks for is withheld from you",
  meets: "It holds what is asked.",
  short: "Something is missing.",
  not_addable: "because its amounts can't be added together",
  period_undetermined: "because it isn't known what period an amount is of",
  too_many: "because it has too many amounts to add at once",
  concluded: "Concluded",
  deferred: "Put off by this project",
  dismissed: "Set aside by this project",
  left: "No longer part of this project",
  done: "Done",
  not_yet: "Not yet",
  stuck: "Stuck, because it was dropped",
  ahead: "Still to come",
  nearing: "Soon",
  overdue: "Past its date",
  as_recalled: "As the member recalls it",
  narrative: "What a member shared, and no evidence",
  found: "Found",
  looking: "Somebody is looking",
  looked_not_found: "Somebody looked and didn't find it",
});

/** What one entry of the history of a project's aims is. */
export const projectsObjectiveHistoryWas = vocabulary<
  Codes<At<AnswerOf<typeof Projects.objectiveHistory>, "items.was">>
>()({
  objective: "What it wanted to establish",
  condition: "What would settle it",
  no_condition: "It no longer said what would settle it.",
});

/** Why words a member wrote are not shown. */
export const projectsWordsGone = vocabulary<Codes<Projects.WordsGone>>()({
  expunged: "These words were removed for good.",
  withdrawn: "Whoever gave these words took them back.",
  source: "Withheld, because it would tell who a source is",
});

/** What was done on a question in a project. */
export const projectsStanceEntryDid = vocabulary<Codes<At<Projects.StanceEntry, "did">>>()({
  drawn_on: "The project began to work on it.",
  set: "Where the project stands was changed.",
  stood_on: "The project chose the account it rests on.",
  applied: "One of the project's own statements was applied or taken off.",
  concluded: "The project concluded.",
  looked_again: "A member looked again, and the conclusion stands.",
  withdrawn: "The conclusion was taken back.",
});

/** Why a conclusion is to be looked at again, and what could not be read. */
export const projectsLookAgain = vocabulary<Codes<At<Projects.LookAgain, "causes.is"> | "question" | "version">>()({
  finding: "Something it rests on has changed.",
  version_not_accepted: "The account it rests on is no longer accepted.",
  version_expunged: "The account it rests on was removed for good.",
  question_divided: "The question was divided into others.",
  question_set_aside: "The team set the question aside.",
  flagged: "Something happened to the question.",
  question: "The question couldn't be read.",
  version: "The account it rests on couldn't be read.",
});

/** What a flag stands on. */
export const projectsFlagShownOn = vocabulary<Codes<At<Projects.FlagShown, "on">>>()({
  work: "What the project asks for, or a milestone",
  selection: "What the project selected",
});

/** A line of a status report's draft. */
export const projectsReportLineSays = vocabulary<Codes<At<Projects.ReportLine, "says">>>()({
  step_ended: "A step ended.",
  step_under_way: "A step is under way.",
  step_waits: "A step waits for something.",
  found: "Something was found.",
  leg_added: "Evidence was cited.",
  question_drawn_on: "The project began to work on a question.",
  concluded: "The project concluded.",
  withdrawn: "A conclusion was taken back.",
  set_aside: "A question was set aside.",
  question_waits: "A question waits for something.",
  milestone_open: "A milestone is still open.",
  milestone_met: "A milestone is met.",
  milestone_stuck: "A milestone is stuck.",
  gap: "Something is still missing.",
});

/** One sentence of a member's own words, as they state it and as the record bears it out. */
export const projectsOwnSentence = vocabulary<
  Codes<At<Projects.OwnSentence, "as"> | At<Projects.OwnSentence, "stands">>
>()({
  fact: "You state it as a fact.",
  opinion: "You state it as your opinion.",
  question: "You ask it.",
  own_doing: "You say what you did yourself.",
  supported: "The record supports it.",
  not_supported: "The record doesn't support it.",
  contradicted: "Something in the record contradicts it.",
});

/** What a text a member wrote is on. */
export const projectsWordsKeptOn = vocabulary<Codes<At<Projects.WordsKept, "on">>>()({
  objective: "What the project wants to establish",
  condition: "What would settle it",
  bar: "The project's bar",
  life: "Closing the project, or opening it again",
  stance: "Where the project stands on a question",
  conclusion: "A conclusion",
  selection: "What the project selected",
  milestone: "A milestone",
  report: "A status report",
  interview: "An interview",
  shared_note: "A shared note",
  claim: "Something to find",
  watch: "Watching its sources",
  flag: "Something that was looked at",
});

/** What stands in place of a part of a project's thinking that isn't opened. */
export const projectsThinkingOpenedWithheld = vocabulary<Codes<At<Projects.ThinkingOpened, "withheld">>>()({
  source: "Withheld, because it would tell who a source is",
  limited_material: "Withheld, because it rests on material that isn't open to everybody",
});
