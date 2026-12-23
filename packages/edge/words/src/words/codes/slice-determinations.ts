// The words of `slice/determinations`'s codes.

import type * as Determinations from "@civicsmith/slice-determinations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Determinations.RestsOn, "from"> | At<Determinations.FindingAsked, "from">>;

export const determinations = vocabulary<Met>()({
  published: "On a finding of a published case",
  held: "On a finding of a case being prepared",
  accepted: "On another team's finding that your team accepted",
});
