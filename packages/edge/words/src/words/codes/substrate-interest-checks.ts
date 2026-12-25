// The words of `substrate/interest-checks`'s codes.

import type * as InterestChecks from "@civicsmith/substrate-interest-checks";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<InterestChecks.CheckEnd, "side">>;

export const interestChecks = vocabulary<Met>()({
  payer: "Who paid",
  payee: "Who was paid",
});
