// The words of `kernel/grammar`'s codes.

import type * as Grammar from "@civicsmith/kernel-grammar";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Grammar.GradeLetter>;

export const grammar = vocabulary<Met>()({
  A: "A",
  B: "B",
  C: "C",
  D: "D",
});
