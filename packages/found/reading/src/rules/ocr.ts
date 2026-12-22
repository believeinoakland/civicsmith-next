// An OCR worker's page made text: each line held to its anchor, its confidence and the floor.

import { glyphs } from "@civicsmith/found-recognisers";
import { anchorOf, applyConfidenceFloor } from "@civicsmith/found-text-chain";
import type { OcrLine, OcrText } from "../../contract.ts";

/** A text's words: its runs of characters that are not white space. */
const wordsIn = (text: string): number => {
  let n = 0;
  for (const _ of text.matchAll(/\S+/g)) n++;
  return n;
};

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export function ocrText(lines: readonly OcrLine[], floor: number | null): OcrText {
  const anchored: OcrLine[] = [];
  let unanchored = 0;
  for (const line of lines) {
    const read = anchorOf(line.source);
    if (read.ok) anchored.push({ text: line.text, confidence: line.confidence, source: read.anchor });
    else unanchored++;
  }
  const floored = applyConfidenceFloor(anchored, floor);
  const kept: OcrLine[] = [];
  let unreadWords = 0;
  for (const [index, line] of anchored.entries()) {
    // Against a floor that is no figure from 0 to 1 no line can be shown to be read, so none is kept.
    const after = floored.ok ? floored.regions[index] : undefined;
    if (after !== undefined && !("undetermined" in after)) kept.push(line);
    else unreadWords += wordsIn(line.text);
  }
  const text = kept.map((line) => line.text).join("\n");
  return { lines: kept, text, unreadWords, unanchored, empty: glyphs(text) === 0 };
}
