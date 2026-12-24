// The words of `slice/action`'s codes.

import type * as Action from "@civicsmith/slice-action";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Action.Disclosure, "discloses">
  | At<Action.OverrideGround, "ground">
  | Action.ActionState
  | Action.Resolution
  | Action.WhoseMove
  | At<Action.Addressee, "is">
  | At<Action.OfficeSuggested, "because">
  | At<Action.BasisShown, "as">
  | Action.SentStage
  | Action.ReceivedStage
  | At<Action.ReceiptAsked, "how">
  | Action.EntryIs
  | At<Action.ReceivedAsked, "came">
  | Action.ReplyOutcome
  | Action.Bearing
  | Action.OwedBy
  | Action.ClockStands
  | Action.PressureListed["hold"]
  | At<Action.ActionAct, "did">
  | Extract<Action.SaidByAsked, string>
>;

export const action = vocabulary<Met>()({
  override: "It claims a breach with no determination yet, on a ground your team states.",
  checked_not_published: "It rests on a case that is checked and not yet published.",
  another_team: "It rests on another team's work.",
  legal_deadline: "because the law sets a deadline",
  irreversible_act: "because something that can't be undone is about to happen",
  planned: "Planned",
  active: "Under way",
  awaiting: "Waiting for a reply",
  resolved: "Ended",
  abandoned: "Given up",
  complied: "They did what was asked",
  denied: "Denied",
  escalated: "Taken further",
  withdrawn: "Withdrawn by your team",
  completed: "Carried out",
  ours: "Your team's move",
  theirs: "Their move",
  nobody: "Nobody's move",
  addressee: "Whoever it was sent to",
  office: "An office",
  press: "The press",
  organization: "An organization",
  civic_team: "Another civic team",
  audience: "An audience",
  custodian_of: "It keeps this.",
  responsible_for: "It answers for this.",
  itself: "This is the office itself.",
  rests_on: "Rests on",
  advances: "Advances",
  request: "The request",
  fee_waiver_request: "A request to waive the fee",
  reconsideration: "A request to look at it again",
  acknowledgment: "They said they have it",
  fee_estimate: "What they say it will cost",
  fee_waiver_decision: "Their decision on waiving the fee",
  extension: "They took more time",
  production: "They gave records",
  denial: "They refused",
  reconsideration_decision: "Their decision on looking at it again",
  received: "Received",
  served: "Served",
  sent: "Sent",
  no_response: "No reply came",
  to_us: "It came to your team",
  found_elsewhere: "It was found elsewhere",
  granted: "Granted",
  partial: "Granted in part",
  reversed: "Reversed",
  affirmed: "Upheld",
  none_stated: "They stated no decision",
  new_evidence: "New evidence",
  disputed_without_evidence: "Disputed, with no evidence given",
  not_addressed: "Not addressed",
  them: "Theirs",
  us: "Your team's",
  undetermined: "Undetermined",
  pending: "Still to come",
  possibly_overdue: "Possibly past: undetermined",
  overdue: "Past, with nothing recorded",
  met: "Met",
  met_late: "Met late",
  waived: "Waived",
  nothing_owed: "Nothing is owed: what it was timed from was canceled.",
  taken_back: "Taken back",
  stands: "A hold stands.",
  released: "The hold was released.",
  not_needed: "A member said that no hold is needed.",
  nobody_said: "Nobody has said anything of a hold.",
  started: "Started",
  changed: "Changed",
  moved: "Moved",
  recorded: "An entry was recorded.",
  receipt_recorded: "Its receipt was recorded.",
  reply_laid_out: "A reply was laid out.",
  linked: "Something that came of it was linked.",
  date_stated: "A date was added.",
  date_settled: "A date was settled.",
  date_passed: "A date passed.",
  promised: "A promise was recorded.",
  promise_ended: "A promise ended.",
  pressure_marked: "Marked as pressure, or no longer",
  held: "A litigation hold was placed.",
  hold_released: "A litigation hold was released.",
  expunged: "Words were removed for good.",
});

/** What a change is of. */
export const actionChangeSet = vocabulary<Codes<At<Action.ActionChange, "set"> | At<Action.ReasonedChange, "set">>>()({
  name: "Its name",
  asks: "What it asks",
  to: "Whom it speaks to",
  copied: "Who is sent a copy",
  partners: "Who acts with your team",
  contact: "Who answers for it",
  press: "The terms for the press",
  seeks: "What it seeks",
  stake: "Your team's stake in it",
  rests: "What it rests on",
  tier: "Its risk",
  laws: "Its laws",
  claims_breach: "Whether it says that a rule was broken",
  confidential: "Whether it stays inside your team",
  reply_owed: "Whether they owe a reply",
});
/** The terms on which something is said to the press. */
export const actionPressRecord = vocabulary<
  Codes<NonNullable<Extract<Action.ActionChange, { readonly set: "press" }>["terms"]>["record"]>
>()({
  on_record: "On the record",
  background: "For background, without a name",
  off_record: "Off the record",
});
/** The product's own kinds of action; the rest are called what their profile calls them. */
export const actionOwnActionKind = vocabulary<Codes<Action.OwnActionKind>>()({
  records_request: "A request for records",
  request_for_comment: "A request for comment",
  other: "Another kind",
});
/** What an action that thanks somebody rests on. */
export const actionThanksFor = vocabulary<Codes<NonNullable<Action.ActionShown["thanksFor"]>>>()({
  compliant: "It rests on a determination that the rule was kept.",
  success: "It rests on a record of what changed.",
  promise_only: "The change is only promised so far.",
});
/** Who proposed a dated entry. */
export const actionClockProposed = vocabulary<Codes<NonNullable<Action.ClockShown["proposed"]>>>()({
  rule: "Proposed from a rule",
  machine: "Proposed by the assistant",
  member: "Proposed by a member",
});
/** Why a date is due, where it is by none of the bases the calendar counts. */
export const actionClockBasis = vocabulary<
  Codes<Exclude<At<Action.ClockBasis, "basis">, "rule" | "commitment" | "window" | "dependency">>
>()({
  other_side: "The day they stated. The law doesn't set it.",
});
export const actionPromiseKind = vocabulary<Codes<Action.PromiseKind>>()({
  embargo: "To hold a story back",
  anonymity: "To keep a source unnamed",
  other: "Something else",
});
export const actionProposalPropose = vocabulary<Codes<At<Action.ActionProposal, "propose">>>()({
  laws: "The laws it goes under",
  tier: "Its risk",
  seeks: "What it seeks",
  clock: "A date",
  layout: "How a reply bears on each claim",
});
/** What a litigation hold keeps. */
export const actionKeptByHold = vocabulary<Codes<Action.KeptByHold>>()({
  actions: "Actions, with what they sent and got",
  documents: "Documents",
  determinations: "Determinations, and what follows from them",
  project_work: "The project's own work, its cases with it",
  policies: "Policies",
  other: "Anything else limited to the project",
});
