// The words of `found/text-chain`'s codes.

import type * as TextChain from "@civicsmith/found-text-chain";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | TextChain.StepKind
  | TextChain.CapLetter
  | At<TextChain.Cap, "undetermined">
  | TextChain.CapUndetermined
  | At<TextChain.Confidence, "basis">
  | At<TextChain.Anchor, "kind">
  | TextChain.ChainKind
>;

export const textChain = vocabulary<Met>()({
  unmeasured_step: "because nobody has measured how well one step reads",
  unmeasured_part: "because nobody has measured how well one part was read",
  unreadable_pages: "because some pages could not be read",
  none_measured: "because nothing that read it has been measured",
  not_covered: "because no reading covers this place",
  A: "A",
  B: "B",
  C: "C",
  layer: "Text in the document itself",
  pixels: "Picture of the page",
  ocr: "Read off a picture by a program",
  ai: "Machine work: text put in order from another reading",
  ai_transcription: "Machine work: typed out from a picture of the page",
  convert: "Converted from another format",
  typed: "Typed by a member",
  attested: "Vouched for by a member",
  mixed: "Read in more than one way",
  engine: "by its own measure",
  none: "by nothing",
  "pdf-page": "A page of a PDF",
});

export const textChainConfidence = vocabulary<Codes<TextChain.Confidence>>()({
  none: "It does not say how sure it is.",
});
