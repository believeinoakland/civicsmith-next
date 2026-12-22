// A document's extracted text as a case file carries it, and a passage found in it.

import { citedAs, contentAddress, type Extent, extentRelation, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type {
  CitedPassage,
  ExtractedTextMalformed,
  ExtractedUnit,
  PassageAddressDiffers,
  PassageNotFound,
  PassageTextNotCarried,
} from "../contract.ts";
import { CASE_LIMITS, parseJson, pastNesting } from "./format.ts";
import { accept, refuse } from "./outcome.ts";
import { isRow } from "./shape.ts";
import { holds } from "./stated.ts";

export const writeExtractedText = (units: readonly ExtractedUnit[]): string =>
  canonicalJson(units.map(({ extent, text }) => ({ extent, text })) as unknown as JsonValue);

/** The units of a text `writeExtractedText` wrote, or `null` for any other. */
function readUnits(text: string): readonly ExtractedUnit[] | null {
  if (pastNesting(text, CASE_LIMITS.nesting)) return null;
  const read = parseJson(text);
  if (!Array.isArray(read)) return null;
  for (const unit of read as readonly unknown[])
    if (!isRow(unit) || typeof unit["text"] !== "string" || !readExtent(unit["extent"]).ok) return null;
  const units = read as readonly ExtractedUnit[];
  return writeExtractedText(units) === text ? units : null;
}

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export const isOwnAddress = ({ capture, extent, chain, address }: CitedPassage): boolean =>
  contentAddress(capture, extent, chain, sha256) === address;

/** Whether an extent is cited as itself and not for its words, as an image is. */
export const hasNoWords = (extent: Extent): boolean => citedAs(extent) === "bytes";

// Readers break a text into units at places of their own, so white space alone is not held against a passage.
const spaced = (text: string): string => text.replace(/\s+/g, " ").trim();

type PassageRead = Outcome<
  true,
  PassageAddressDiffers | ExtractedTextMalformed | PassageNotFound | PassageTextNotCarried
>;

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function checkPassages(passages: readonly CitedPassage[], extractedText: string | null): readonly PassageRead[] {
  const units = extractedText === null ? null : readUnits(extractedText);
  return passages.map((passage) => {
    if (!isOwnAddress(passage)) return refuse("passage_address_differs", {});
    if (extractedText === null) return refuse("passage_text_not_carried", {});
    if (units === null) return refuse("extracted_text_malformed", {});
    const quoted = spaced(passage.quoted);
    if (quoted === "") return hasNoWords(passage.extent) ? accept(true) : refuse("passage_not_found", {});
    const beside = units.filter((unit) =>
      ["same", "narrower", "wider"].includes(extentRelation(passage.extent, unit.extent)),
    );
    // Words read out of the middle of a word are another word.
    return holds(spaced(beside.map((unit) => unit.text).join(" ")), quoted)
      ? accept(true)
      : refuse("passage_not_found", {});
  });
}

export const checkPassage = (passage: CitedPassage, extractedText: string | null): PassageRead =>
  checkPassages([passage], extractedText)[0] as PassageRead;
