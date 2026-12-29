// The words of `slice/action-keeping`'s codes: an action's letters, and its short form for somebody invited. How an action
// stands, the stage of what was sent and an override's ground have theirs under `slice/action`, which passes them on.

import type * as ActionKeeping from "@civicsmith/slice-action-keeping";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<
  | At<ActionKeeping.Addressee, "is">
  | At<ActionKeeping.ActionOutline["to"], "is">
  | ActionKeeping.EntryIs
  | ActionKeeping.ReceivedStage
  | ActionKeeping.ReplyOutcome
  | ActionKeeping.Bearing
  | Extract<ActionKeeping.SaidBy, string>
  | At<ActionKeeping.EntryShown, "came">
  | At<Exclude<ActionKeeping.EntryShown["receipt"], null>, "how">
  | Extract<ActionKeeping.AcceptedCase["stake"], string>
>;

export const actionKeeping = vocabulary<Met>()({
  office: "An office",
  press: "The press",
  organization: "An organization",
  civic_team: "Another civic team",
  audience: "An audience",
  undetermined: "Undetermined",
  sent: "Sent",
  received: "Received",
  no_response: "No reply came",
  served: "Served",
  acknowledgment: "They say that they have the request",
  fee_estimate: "What it would cost",
  fee_waiver_decision: "Their decision on waiving the fee",
  extension: "They take more time",
  production: "Records",
  denial: "A refusal",
  reconsideration_decision: "Their decision on looking at it again",
  granted: "Granted",
  denied: "Denied",
  partial: "Granted in part",
  reversed: "Reversed",
  affirmed: "Affirmed",
  none_stated: "They don't say what they decided",
  new_evidence: "It brings new evidence",
  disputed_without_evidence: "It disputes this and shows nothing",
  not_addressed: "It doesn't speak to this",
  addressee: "In the words of whom it was sent to",
  to_us: "It came to the team",
  found_elsewhere: "Found elsewhere",
  none_declared: "That team declares no stake in this matter.",
  not_read: "It isn't known whether that team has a stake in this matter: what it says of itself wasn't read.",
});
