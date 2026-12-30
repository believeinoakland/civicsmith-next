// The words of `intake/withholding`'s codes.

import type * as Withholding from "@civicsmith/intake-withholding";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Withholding.NotLimited
  | Withholding.CannotHold
  | At<Withholding.MayOpen, "ask">
  | At<Withholding.Redaction, "made">
  | Withholding.ShownElsewhere
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  nobody: "shape",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["here", "by_member"],
} as const satisfies Elsewhere<Met>;

export const withholding = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    not_limited: "The whole team can see it.",
    cannot_hold:
      "This member can't hold it: it is you, or they are not active, or have joined no project that you can see into and that it, or something that goes with it, is limited to. What is limited to another project is handed on by itself.",
    refuse: "Make no copy if it does",
    allow: "Leave it standing there",
  },
  ELSEWHERE,
);

export const withholdingOpeningTells = vocabulary<Codes<Withholding.OpeningTells>>()({
  name: "the name of the file",
  note: "the words its sender wrote with it",
  container: "the archive it came in",
  custody: "through whose hands it went",
  giver: "who gave it",
  receiver: "who received it",
  setting: "the device it was made with, or where it was obtained",
  accounts: "what members signed about how it was captured",
  reasons: "the reasons members gave for what they did with it",
  releases: "who released it when it was held back, and why",
  files: "the files inside it",
});

export const withholdingRemovalPlaceAt = vocabulary<Codes<At<Withholding.RemovalPlace, "at">>>()({
  page: "A page",
  extent: "A passage",
  area: "An area",
  metadata: "What the file says about itself",
});

export const withholdingUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
