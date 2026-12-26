// The words of `slice/contradiction-acts`' codes.

import type * as ContradictionActs from "@civicsmith/slice-contradiction-acts";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<ContradictionActs.KeyReport, "none">
  | At<ContradictionActs.TurnedOut, "kind">
  | At<ContradictionActs.TurnedOut, "error">
>;

/** Codes of `slice/contradiction`'s among them: what a conflict turned out to be, as that package keeps it. */
const ELSEWHERE = {
  contradiction: [
    "differ",
    "two_opinions",
    "corrected",
    "reversal",
    "obligation_against_act",
    "conflict_of_norms",
    "irreconcilable",
    "misquoted",
    "misread",
  ],
} as const satisfies Elsewhere<Met>;

export const contradictionActs = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    nothing_to_join: "There is nothing to compare it with.",
    told_apart: "Only amounts that differ were found, and their sources or a member say why.",
    not_formed: "These were not compared.",
    awaiting_test: "No AI has passed the test for comparing these yet.",
    not_judged: "Not all of these have been compared in full yet.",
    none_in_conflict: "These were compared, and none contradicts another.",
    not_run: "This was not looked at.",
  },
  ELSEWHERE,
);
