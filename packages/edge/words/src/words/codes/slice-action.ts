// The words of `slice/action`'s codes.

import type * as Action from "@civicsmith/slice-action";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Action.Disclosure, "discloses">
  | At<Action.OverrideGround, "ground">
  | Action.SentStage
  | At<Action.ReceiptAsked, "how">
  | Action.OwedBy
>;

export const action = vocabulary<Met>()({
  override: "A rule of the team's was set aside.",
  checked_not_published: "It rests on a case that is checked and not yet published.",
  another_team: "It rests on another team's work.",
  legal_deadline: "because the law sets a deadline",
  irreversible_act: "because something that can't be undone is about to happen",
  request: "The request",
  fee_waiver_request: "A request to waive the fee",
  reconsideration: "A request to look at it again",
  received: "when it was received",
  served: "when it was served",
  them: "Theirs",
  us: "Your team's",
  undetermined: "Undetermined",
});
