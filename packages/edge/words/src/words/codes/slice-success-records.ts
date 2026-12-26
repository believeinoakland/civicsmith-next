// The words of `slice/success-records`'s codes.

import type * as SuccessRecords from "@civicsmith/slice-success-records";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field of what was given is at fault. The contract has no type of
 *  it. */
type Told = "says" | "sequence" | "cause" | "why" | "label" | "on" | "shown_by" | "figures" | "reason";

/** The codes a person meets in this package's answers. */
type Met = Codes<At<SuccessRecords.SuccessShown, "stirred"> | At<SuccessRecords.Written, "gone">>;

export const successRecords = vocabulary<Met | Told>()({
  finding_reopened: "A question that shows it was reopened, or has another answer now.",
  figure_moved: "A figure in it has changed.",
  flagged: "Something it cites has changed.",
  expunged: "Removed for good",
  source: "Withheld, since it would tell of a source",

  says: "What changed",
  sequence: "The order of events",
  cause: "What brought it about",
  why: "Why",
  label: "The label of a figure",
  on: "The day",
  shown_by: "What shows it",
  figures: "The figures",
  reason: "The reason",
});
