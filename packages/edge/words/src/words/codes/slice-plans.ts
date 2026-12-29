// The words of `slice/plans`' codes: how a plan and its matters stand, what an option is and what became of it, what a plan
// points out and is marked with, and what was done to it. How an escalation stands and ended has its words under
// `slice/escalation`.

import type * as Plans from "@civicsmith/slice-plans";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was given is at fault, and how a scenario, an
 *  option or its date stands, an option that nobody has decided being `undecided`. The contract has no type of it. */
type Told =
  | "after_days"
  | "answers_hostile"
  | "basis"
  | "by"
  | "checkpoint"
  | "condition"
  | "dates"
  | "decided"
  | "detail"
  | "differently"
  | "field"
  | "from"
  | "key"
  | "look_again"
  | "matters"
  | "name"
  | "note"
  | "on"
  | "options"
  | "phases"
  | "reason"
  | "rule"
  | "says"
  | "serves"
  | "starts"
  | "summary"
  | "takes_up"
  | "tier"
  | "title"
  | "wants"
  | "why"
  | "why_first"
  | "in_use"
  | "aside"
  | "undecided"
  | "source_ended"
  | Exclude<Plans.Disposition, "open">;

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Plans.PlanState
  | Plans.MatterStands
  | Plans.OptionSupport
  | At<Plans.StandingOffer, "offer">
  | At<Plans.StandingOffer, "cured">
  | At<Plans.MatterShown, "about.reads">
  | Plans.OptionCategory
  | Plans.OptionUptake
  | Plans.PlanNote["is"]
  | Plans.PlanMark["marks"]
  | At<Plans.PlanCheck, "check">
  | At<Plans.Written, "gone">
>;
/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  determinations: ["expunged", "source"],
  "rule-questions": ["followed", "not_followed", "asked_nothing", "no_measure"],
} as const satisfies Elsewhere<Met>;

export const plans = vocabulary<Met | Told, Readonly<Record<never, never>>, typeof ELSEWHERE>()(
  {
    open: "Open",
    paused: "Paused",
    closed: "Closed",

    undetermined: "Undetermined",
    nothing_yet: "Nothing has been done about it yet",
    documented: "An account of it was approved",
    fix_offered: "The chance to fix it was offered",
    acting: "Your team has acted on it",
    stopped: "No longer pursued",
    fixed: "Fixed",
    ended: "Ended",

    established: "Shown by the evidence",
    short: "Shown, on a finding below the project's bar",
    hypothetical: "Suspected, and not established",
    none_live: "None of what it serves is still to be planned for",

    document: "Describe and document it",
    chance_to_fix: "Offer them the chance to fix it",
    recognition: "Recognize that it was fixed",
    undone: "The act was undone",

    mitigation: "Limiting the harm",
    legal: "Legal",
    awareness: "Making it known",
    journalistic: "Journalism",
    grassroots: "Organizing people",
    other: "Something else",

    as_proposed: "Taken up as it was proposed",
    edited: "Taken up with changes",
    own_words: "Taken up in a member's own words",

    review: "Review",
    comment: "Comment",
    report: "Report",

    date_changed: "A date of this option changed.",
    premise_changed: "Something this option rests on changed.",
    phase_opened: "What this phase waited for has happened.",
    next_routes: "Next steps that your place's guide gives after such a reply",

    date_passed: "A date that this option hangs on has passed.",
    date_before_phase: "A date of this option comes before the phase it is in can start.",
    matters_not_live: "Nothing this option serves is still to be planned for.",
    outward_on_suspected: "This option speaks to somebody, and what it serves is only suspected.",
    restores_superseded: "The rule this option would restore has been superseded.",
    judgment_leads_nowhere: "Nothing follows one of the answers to this checkpoint.",
    no_answer_to_hostility: "This scenario has no phase for a refusal, obstruction or retaliation.",

    after_days: "Days until the checkpoint",
    answers_hostile: "Whether the phase answers a hostile response",
    basis: "Why the date is due",
    by: "The day you set yourself",
    checkpoint: "Checkpoint",
    condition: "Condition of the checkpoint",
    dates: "Dates",
    decided: "What was decided",
    detail: "Details",
    differently: "What your team would do differently",
    field: "Field",
    from: "First day",
    key: "Phase",
    look_again: "The day to look again",
    matters: "Matters",
    name: "Name",
    note: "Note",
    on: "The day of the reminder",
    options: "Options",
    phases: "Phases",
    reason: "Reason",
    rule: "How often",
    says: "Words",
    serves: "The matters it serves",
    starts: "When the phase starts",
    summary: "Summary",
    takes_up: "The offer it takes up",
    tier: "How much harm a wrong filing could do",
    title: "Title",
    wants: "What your team wants of it",
    why: "Why",
    why_first: "Why this goes before documenting the matter",
    in_use: "In use",
    aside: "Set aside",
    undecided: "Undecided",
    source_ended: "Nothing is owed any more: the law it rests on, or that part of it, ended first",
    chosen: "Chosen",
    declined: "Declined",
    done: "Done",
    blocked: "Blocked",
  },
  ELSEWHERE,
);

/** What the team does with an option. */
export const optionDisposition = vocabulary<Plans.Disposition>()({
  open: "Undecided",
  chosen: "Chosen",
  declined: "Declined",
  done: "Done",
  blocked: "Blocked",
});

/** How something an option needs prepared stands. */
export const preparationStands = vocabulary<Plans.Preparation["stands"]>()({
  wanted: "Wanted",
  done: "Done",
  dropped: "No longer needed",
});

/** Whether what a plan points out is so. */
export const planCheckStands = vocabulary<Plans.PlanCheck["stands"]>()({
  holds: "It is so.",
  undetermined: "It can't be told.",
});

/** Each act on a plan, as its history says it. */
export const planActDid = vocabulary<Plans.PlanAct["did"]>()({
  opened: "Opened the plan",
  title: "Changed its title",
  matter_added: "Added a matter",
  matter_determined: "Said which determination a matter became",
  matter_suspected: "Set a matter back to suspected",
  matter_removed: "Took a matter off",
  infraction: "Said whether a matter may be a violation",
  wants: "Said what is wanted of a matter",
  rhythm: "Set how often the plan is reviewed",
  paused: "Paused the plan",
  resumed: "Resumed the plan",
  option_written: "Wrote an option",
  option_adopted: "Took up a proposed option",
  option_decided: "Decided on an option",
  option_started: "Started an option",
  scenario_laid_out: "Laid out a scenario",
  scenario_aside: "Set a scenario aside",
  scenario_restored: "Took a scenario up again",
  checkpoint_judged: "Judged a checkpoint",
  preparation: "Said what an option needs prepared, or how that stands",
  taken_up: "Took something up",
  marked: "Marked after a reply",
  reviewed: "Reviewed the plan",
  closed: "Closed the plan",
  expunged: "Removed words for good",
});
