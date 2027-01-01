// The words of `slice/action`'s codes.

import type * as Action from "@civicsmith/slice-action";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was given is at fault, and why no silence is recorded. The
 *  contract has no type of either; and why there is no statement of Civicsmith's to put on an action. */
type Told =
  | "name"
  | "asks"
  | "kind"
  | "role"
  | "holder"
  | "described"
  | "why"
  | "to"
  | "copied"
  | "partners"
  | "contact"
  | "press"
  | "embargo_until"
  | "release_at"
  | "seeks"
  | "stage"
  | "stake"
  | "rests"
  | "states"
  | "laws"
  | "citation"
  | "level"
  | "day"
  | "reason"
  | "outcome"
  | "follows"
  | "at"
  | "by"
  | "held"
  | "account"
  | "spoken_by"
  | "answers"
  | "receipt"
  | "means"
  | "served_on"
  | "said_by"
  | "status"
  | "office_says"
  | "exemptions"
  | "amount"
  | "currency"
  | "fee_basis"
  | "revises"
  | "note"
  | "claims"
  | "says"
  | "arisen"
  | "nobody_said"
  | "none_owed"
  | "not_live"
  | "not_stated"
  | "withheld"
  | "not_publishable"
  | "another_project"
  | "no_case";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Action.ActionState
  | Action.SentStage
  | At<Action.ReceiptAsked, "how">
  | Action.Resolution
  | Action.WhoseMove
  | Action.PromiseKind
  | At<Exclude<Action.PressTerms, null>, "record">
  | At<Action.BasisAsked, "as">
  | At<Action.OfficeSuggested, "because">
  | At<Action.ThanksFor, "is">
  | Action.StatementStands
  | At<Action.CuresOutside, "none">
  | Action.OfficeLevel
  | At<Action.LawForOffice, "level">
  | Action.ForOfficeUntold
>;

export const action = vocabulary<Met | Told>()({
  planned: "Planned",
  active: "Under way",
  awaiting: "Waiting for a reply",
  resolved: "Resolved",
  abandoned: "Abandoned",
  request: "The request",
  fee_waiver_request: "A request to waive the fee",
  reconsideration: "A request to look at it again",
  received: "when it was received",
  served: "when it was served",

  complied: "The office did what was asked",
  denied: "The office refused",
  escalated: "It was taken further",
  withdrawn: "Your team withdrew it",
  completed: "It was carried out",
  ours: "The next move is your team's",
  theirs: "The next move is theirs",
  nobody: "Nobody has a move left",
  embargo: "Not to publish before a day",
  anonymity: "Not to name somebody",
  other: "Something else",
  on_record: "On the record",
  background: "For background, without a name",
  off_record: "Off the record",
  rests_on: "It rests on this",
  advances: "It carries this further",
  custodian_of: "It keeps this",
  responsible_for: "It answers for this",
  itself: "This is the office itself",
  // The rules it names follow, each with its part and what wasn't looked at: the word alone says no outcome.
  compliant: "It thanks for an act, by the rules and the parts of them that are named here",
  undone: "It thanks the office for undoing an act of its own",
  success: "It thanks for a change for the better that is recorded",
  federal: "Federal",
  state: "State",
  county: "County",
  city: "City",
  district: "District",
  office_level_unknown:
    "because it isn't known whether this office belongs to a city, a county, a district or the state",
  request_unknown: "because it isn't known whose records were asked for",
  bodies_untold: "because the places your team works in don't say in one way which bodies this is for",
  promise_only: "It thanks for what was only promised",

  stands: "The evidence still shows this.",
  moved: "The evidence shows something else now.",
  gone: "Civicsmith states no outcome here now.",
  not_live: "The determination doesn't stand now.",
  not_stated: "Civicsmith states no outcome of this rule.",
  withheld: "Something it rests on is withheld from you.",
  not_publishable:
    "What may be told outside your team doesn't show this by itself: a document it rests on, or one that shows what put the act right, is limited to a project, or nobody said who gave it, or its giver may not be told, or something that bears on it is unread, was removed, or gives no exact day.",
  cure_withdrawn:
    "What was linked as putting this right goes by an event that was withdrawn as recorded by mistake. So Civicsmith states nothing of it here until a member brings that event back, or ends the link on the page of the act, in Matter.",
  another_project: "The determination is of another project than this action.",
  no_case:
    "No case of your team's states that this rule was not followed, and none that your team accepted from another does so of what is certain to be the same act. A letter says so only once a case does: prepare one that states it, or send the facts and what you ask for.",

  name: "Name of the action",
  asks: "What it asks for",
  kind: "Kind of action",
  role: "Role",
  holder: "Name of the reporter",
  described: "Who the audience is",
  why: "Why",
  to: "Whom it is sent to",
  copied: "Offices sent a copy",
  partners: "Who acts with your team",
  contact: "Who answers for it",
  press: "Terms agreed with the press",
  embargo_until: "Held back until",
  release_at: "May be published from",
  seeks: "The record it seeks",
  stage: "Stage",
  stake: "Your team's stake in this",
  rests: "What it rests on",
  states: "What Civicsmith states in it",
  laws: "Laws it goes under",
  citation: "Citation of the law",
  level: "Level of the law",
  day: "Day",
  reason: "Reason",
  outcome: "What came of it",
  follows: "What it follows",
  at: "When it was sent or came",
  by: "How it was sent",
  held: "What holds it",
  account: "Your account of it",
  spoken_by: "Who spoke or signed for the team",
  answers: "What it answers",
  receipt: "When they received it",
  means: "How they received it",
  served_on: "Who took it",
  said_by: "Whose words it is",
  status: "The office's status for it",
  office_says: "What the office says",
  exemptions: "Exemptions claimed",
  amount: "Amount",
  currency: "Currency",
  fee_basis: "How the fee was worked out",
  revises: "The earlier fee it changes",
  note: "Note",
  claims: "What it says of each claim",
  says: "Their words",
  arisen: "What came of the reply",
  nobody_said: "nobody has said that they owe your team a reply",
  none_owed: "a member said that they owe your team no reply",
});
