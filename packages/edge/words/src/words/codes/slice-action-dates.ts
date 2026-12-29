// The words of `slice/action-dates`' codes: how a date stands and whose it is, what an action discloses, and what was done
// to it. How an action stands and an ending have theirs under `slice/action`.

import type * as ActionDates from "@civicsmith/slice-action-dates";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was given is at fault. The contract has no type of it. */
type Told =
  | "basis"
  | "cites"
  | "claims"
  | "demand_kind"
  | "entry"
  | "event"
  | "ground"
  | "law"
  | "laws"
  | "level"
  | "citation"
  | "met_on"
  | "norm"
  | "note"
  | "of"
  | "office"
  | "on"
  | "progression"
  | "proposed"
  | "reason"
  | "said"
  | "says"
  | "seeks"
  | "stage"
  | "why";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<ActionDates.Disclosure, "discloses">
  | ActionDates.OwedBy
  | ActionDates.ClockStands
  | Extract<At<ActionDates.ClockBasis, "basis">, "other_side">
  | Exclude<ActionDates.ClockShown["proposed"], null>
  | ActionDates.ActionAct["did"]
  | Exclude<Exclude<ActionDates.ActionAct["what"], null>, "planned" | "active" | "awaiting" | "resolved" | "abandoned">
  | ActionDates.ActionProposal["propose"]
>;

export const actionDates = vocabulary<Met | Told>()({
  override: "A rule of the team's was set aside.",
  checked_not_published: "It rests on a case that is checked and not yet published.",
  another_team: "It rests on another team's work.",
  another_teams_case:
    "That a rule was not followed is stated here because another team's case, which your team accepted, states it too.",
  them: "Theirs",
  us: "Your team's",
  undetermined: "Undetermined",

  pending: "Still to come",
  possibly_overdue: "It may be past",
  overdue: "Past its date",
  met: "Met",
  met_late: "Met after its date",
  waived: "No longer due",
  nothing_owed: "Nothing is owed: what it depended on was canceled",
  source_ended: "Nothing is owed any more: the law it rests on, or that part of it, ended first",
  taken_back: "Taken back",
  other_side: "The day they stated themselves",
  rule: "Proposed from a rule",
  machine: "Proposed by the assistant",
  member: "Proposed by a member",

  started: "Started",
  changed: "Changed",
  moved: "Moved on",
  recorded: "Recorded",
  receipt_recorded: "Recorded when it was received",
  reply_laid_out: "Laid out a reply, claim by claim",
  linked: "Linked to what arose from it",
  promised: "Recorded a promise",
  promise_ended: "Ended a promise",
  pressure_marked: "Marked a reply as pressure, or as none",
  expunged: "Removed words for good",
  date_stated: "Stated a date",
  date_settled: "Said how a date ended, or opened it again",
  date_passed: "A date passed",

  name: "Name of the action",
  asks: "What it asks for",
  to: "Whom it is sent to",
  copied: "Offices sent a copy",
  partners: "Who acts with your team",
  contact: "Who answers for it",
  press: "Terms agreed with the press",
  seeks: "The record it seeks",
  stake: "Your team's stake in this",
  rests: "What it rests on",
  states: "What Civicsmith states in it",
  tier: "How much harm a wrong filing could do",
  laws: "Laws it goes under",
  claims_breach: "Whether it says that a rule was broken",
  confidential: "Whether it is kept inside the team",
  reply_owed: "Whether a reply is owed",
  clock: "A date",
  layout: "How a reply bears on each claim",

  basis: "Why the date is due",
  cites: "The passage that states the day",
  claims: "Claims",
  demand_kind: "Kind of lawful demand",
  entry: "The letter it goes with",
  event: "The event it goes by",
  ground: "Ground",
  law: "The law that sets it",
  level: "Level of the law",
  citation: "Citation of the law",
  met_on: "The day it was met",
  norm: "The rule your team's record holds",
  note: "Note",
  of: "What it is about",
  office: "Office",
  on: "The day of the reminder",
  progression: "The course it is a step of",
  proposed: "What was proposed",
  reason: "Reason",
  said: "The reply that states the day",
  says: "What is due",
  stage: "Stage",
  why: "Why",
});
