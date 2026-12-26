// The words of `intake/addresses`'s codes. `intake/fetch` passes them on, so a screen may ask for them by either package.

import type * as Addresses from "@civicsmith/intake-addresses";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Addresses.PrivateAddress
  | Addresses.SourceReason
  | Addresses.FailureReason
  | Addresses.BodyTooLarge
  | Addresses.BodyInterrupted
>;

export const addresses = vocabulary<Met>()({
  private_address: "The address leads to a place that is not on the public internet.",
  login: "It asks for a sign-in.",
  fee: "It asks for a payment.",
  forbidden: "It doesn't let Civicsmith in.",
  too_many: "It says that it was asked too often.",
  unavailable: "It says that it is not available now.",
  not_found: "It says that there is nothing at this address.",
  legal: "It says that a law or a court keeps it from showing this.",
  other: "It refused, and gave no reason that Civicsmith recognizes.",
  unreachable: "It could not be reached.",
  no_answer: "It did not answer in time.",
  source_error: "It answered with an error of its own.",
  empty: "It answered with nothing.",
  body_too_large: "The file is larger than is taken.",
  body_interrupted: "It broke off before the end of the file.",
});
