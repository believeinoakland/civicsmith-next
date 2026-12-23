// The words of `found/id-spaces`'s codes.

import type * as IdSpaces from "@civicsmith/found-id-spaces";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<IdSpaces.PairJudgment, "end"> | At<IdSpaces.PairJudgment, "referent.by"> | IdSpaces.PairVerdict>;

export const idSpaces = vocabulary<Met>()({
  first: "The first",
  second: "The second",
  fund_name: "by the fund's name",
  caller_reading: "by what a member read",
  shared: "They share this identifier.",
  forms_unjoined: "The two are written in ways that can't be compared.",
  values_differ: "The two values differ.",
  system_undetermined: "It can't be told which system one of the numbers comes from.",
  same_system: "Both come from one system, so sharing the number shows nothing new.",
  fund_name_absent: "No name of the fund is given to compare.",
  referent_unread: "Nobody has read what the number stands for.",
  referent_disagrees: "The number stands for different things in the two.",
});
