// The words of `slice/action`'s codes.

import type * as Action from "@civicsmith/slice-action";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  Action.ActionState | At<Action.OverrideGround, "ground"> | Action.SentStage | At<Action.ReceiptAsked, "how">
>;

export const action = vocabulary<Met>()({
  planned: "Planned",
  active: "Under way",
  awaiting: "Waiting for a reply",
  resolved: "Resolved",
  abandoned: "Abandoned",
  legal_deadline: "because the law sets a deadline",
  irreversible_act: "because something that can't be undone is about to happen",
  request: "The request",
  fee_waiver_request: "A request to waive the fee",
  reconsideration: "A request to look at it again",
  received: "when it was received",
  served: "when it was served",
});
