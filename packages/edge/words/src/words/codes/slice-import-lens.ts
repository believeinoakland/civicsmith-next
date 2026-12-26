// The words of `slice/import-lens`'s codes.

import type * as ImportLens from "@civicsmith/slice-import-lens";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text it is about. The contract has no type of it. */
type Told = "reason";
/** The codes a person meets in this package's answers. */
type Met = Codes<
  | At<ImportLens.OwnBar, "bar">
  | At<ImportLens.AppliedHere, "bears">
  | At<ImportLens.Paired, "own">
  | At<ImportLens.RerunFinding, "underOwnLens">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = { refusal: ["statement_not_held"] } as const satisfies Elsewhere<Met | Told>;

export const importLens = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    undetermined: "Undetermined",
    now: "Applies now",
    reason: "The reason",
  },
  ELSEWHERE,
);
