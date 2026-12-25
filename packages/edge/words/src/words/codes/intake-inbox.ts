// The words of `intake/inbox`'s codes.

import type * as Inbox from "@civicsmith/intake-inbox";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Inbox.KnockerSecret
  | At<Inbox.InboxItem, "status">
  | At<Inbox.SourceAnswer, "to">
  | At<Inbox.SourceAnswer, "answer">
  | Inbox.Detail
  | Inbox.Audience
  | At<Inbox.ItemHandled, "act">
  | Inbox.GatekeeperReason
>;

export const inbox = vocabulary<Met>()({
  make_one: "Make a secret for me, shown once",
  new: "New",
  handled: "Dealt with",
  discarded: "Discarded",
  expunged: "Removed for good",
  everything: "Everything asked",
  consent: "I agree",
  withdraw: "I take back my agreement",
  pseudonym: "Pseudonym",
  team: "Your team",
  public: "Everyone",
  pulled: "Taken into the record",
  recorded: "Recorded",
  returned: "Put back among the new ones",
  same_again: "The same thing was sent before.",
  only_addresses: "It held nothing but web addresses.",
});
