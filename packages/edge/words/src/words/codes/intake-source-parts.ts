// The words of `intake/source-parts`'s codes.

import type * as SourceParts from "@civicsmith/intake-source-parts";
import { type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<SourceParts.TeamCopyKind>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = { export: ["complete", "reduced"] } as const satisfies Elsewhere<Met>;

export const sourceParts = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()({}, ELSEWHERE);
