// The words of `kernel/dimension`'s codes.

import type * as Dimension from "@civicsmith/kernel-dimension";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Dimension.CaptureLetter
  | At<Dimension.Grade, "letter">
  | Dimension.CaptureScale
  | Dimension.ConnectionScale
  | Dimension.TestimonyScale
  | Dimension.SearchLevel
>;

export const dimension = vocabulary<Met>()({
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  capture: "Capture",
  connection: "Connection",
  testimony: "Testimony",
  meaning: "What the record already says",
  content: "The words of documents your team holds",
  documents: "Documents your team holds",
  internet: "The internet",
});
