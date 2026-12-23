// The words of `slice/seal-format`'s codes.

import type * as SealFormat from "@civicsmith/slice-seal-format";
import { type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<SealFormat.SealFormat>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-weekly-seal/1": "format",
} as const satisfies Unworded<Met>;

export const sealFormat = vocabulary<Met, typeof UNMET>()({});

export const sealFormatUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
