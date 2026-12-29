// The words of `substrate/office-acts`'s codes. What an office decided is never worded as whether a rule was followed.

import type * as OfficeActs from "@civicsmith/substrate-office-acts";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about. The contract has no type of them. */
type Told = "words" | "part" | "decided" | "said";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | OfficeActs.ActPart
  | OfficeActs.Decided
  | OfficeActs.SaidBy
  | At<OfficeActs.PartRead, "is">
  | At<OfficeActs.ActRead, "decision.decided">
>;

// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
export const officeActs = vocabulary<Met>()({
  reason: "The reason given",
  decision: "What the office decided",
  scope: "What the waiver covers",
  conditions: "What the waiver asks in return",
  expiry: "When the waiver ends",
  granted: "Granted",
  granted_in_part: "Granted in part",
  denied: "Denied",
  imposed: "Imposed",
  not_imposed: "Not imposed",
  other: "Something else",
  differ: "The documents say different things",
  by_office: "In the office's own document",
  reported: "Reported by another's document",
  stated: "Stated",
  none_stated: "None stated in the documents read",
  not_looked_for: "Nobody has looked yet",
  words: "The words quoted",
  part: "The part",
  decided: "The decision",
  said: "Whose document it is",
});
