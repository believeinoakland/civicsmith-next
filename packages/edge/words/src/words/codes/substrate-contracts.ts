// The words of `substrate/contracts`'s codes.

import type * as Contracts from "@civicsmith/substrate-contracts";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Contracts.ContractKind
  | Contracts.UnpublishedAtSource
  | Contracts.AmendmentWithheld
  | At<Contracts.PartiesRecorded, "parties">
  | At<Contracts.DebtService, "undated.why">
>;

export const contracts = vocabulary<Met>()({
  franchise: "Franchise",
  grant: "Grant",
  memorandum_of_understanding: "Memorandum of understanding",
  settlement_agreement: "Settlement",
  debt_instrument: "Loan or bond",
  other_contract: "Other contract",
  unpublished_at_source: "This body publishes no number for its contracts.",
  withheld: "Something amends this that you can't see.",
  recorded: "Recorded",
  none_recorded: "None recorded",
  unread: "Not read",
  no_dated_event: "because no dated event starts it",
  event_put_off: "because the event that starts it was put off",
  event_canceled: "because the event that starts it was canceled",
});

export const contractsPeriodBoundStated = vocabulary<Codes<At<Contracts.PeriodBound, "stated">>>()({
  withheld: "It is withheld.",
});
