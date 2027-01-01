// The words of `substrate/interest-checks`'s codes.

import type * as InterestChecks from "@civicsmith/substrate-interest-checks";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text of a check it is about, or which word of its condition. The
 *  contract has no type of them. */
type Told =
  | "denominator"
  | "from_event_role"
  | "from_line"
  | "from_money"
  | "from_sector"
  | "from_side"
  | "join"
  | "name"
  | "reason"
  | "to_event_role"
  | "to_line"
  | "to_money"
  | "to_sector"
  | "to_side";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Told | At<InterestChecks.CheckEnd, "side">>;

export const interestChecks = vocabulary<Met>()({
  payer: "From whom the money comes",
  payee: "To whom the money goes",
  name: "Name",
  denominator: "Who is counted",
  reason: "Your reason",
  join: "What ties the two together",
  from_line: "The first fact: which kind of tie",
  from_sector: "The first fact: which sector",
  from_event_role: "The first fact: which part somebody took in an event",
  from_money: "The first fact: which kind of money",
  from_side: "The first fact: from whom the money comes, or to whom it goes",
  to_line: "The second fact: which kind of tie",
  to_sector: "The second fact: which sector",
  to_event_role: "The second fact: which part somebody took in an event",
  to_money: "The second fact: which kind of money",
  to_side: "The second fact: from whom the money comes, or to whom it goes",
});
