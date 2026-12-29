// A document's extracted text as a case file carries it, and a passage found in it.

import {
  canonicalExtent,
  citedAs,
  contentAddress,
  type Extent,
  extentsBeside,
  readExtent,
} from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import type { CitedPassage, ExtractedUnit } from "@civicsmith/slice-case-facts";
import type {
  ExtractedTextMalformed,
  PassageAddressDiffers,
  PassageNotFound,
  PassageNotLookedFor,
  PassageTextNotCarried,
} from "../contract.ts";
import { parseJson, pastNesting } from "./json.ts";
import { accept, refuse } from "./outcome.ts";
import { isRow } from "./shape.ts";
import { holds } from "./stated.ts";

export const writeExtractedText = (units: readonly ExtractedUnit[]): string =>
  canonicalJson(units.map(({ extent, text }) => ({ extent, text })) as unknown as JsonValue);

/** The units of a text `writeExtractedText` wrote, or `null` for any other. */
export function readUnits(text: string): readonly ExtractedUnit[] | null {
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

/** The address of a document as a whole, by the fingerprint a case states it by: it tells no place and no word of it. */
export const wholeAddress = (capture: CitedPassage["capture"]): CitedPassage["address"] =>
  contentAddress(capture, { kind: "document", ref: "document" } as Extent, null, sha256);

/** Whether an extent is cited as itself and not for its words, as an image is. */
export const hasNoWords = (extent: Extent): boolean => citedAs(extent) === "bytes";

// Readers break a text into units at places of their own, so white space alone is not held against a passage.
export const spaced = (text: string): string => text.replace(/\s+/g, " ").trim();

type PassageRead = Outcome<
  true,
  PassageAddressDiffers | ExtractedTextMalformed | PassageNotFound | PassageTextNotCarried
>;
type PassageUnlooked = Outcome<never, PassageNotLookedFor>;

/** The most of a text looked through for the passages of one document, in characters, each time it is read counted
 *  again; and the most that its units are set against the places cited. An honest case comes near neither. */
const LOOKED_THROUGH = 2 ** 33;
const SET_AGAINST = 2 ** 27;

/** Whether each of these passages' words stand in the units beside its extent, by the passage's place among them; `null`
 *  where that would take more than the bounds above. Those cited at one place are looked for together, so the words
 *  beside it are gathered once and dropped after. */
function lookFor(
  sought: readonly { readonly extent: Extent; readonly quoted: string; readonly place: number }[],
  units: readonly ExtractedUnit[],
): ReadonlyMap<number, boolean | null> {
  const texts = units.map(({ text }) => spaced(text));
  const besideOf = extentsBeside(units.map(({ extent }) => extent));
  const found = new Map<number, boolean | null>();
  let [through, against] = [LOOKED_THROUGH, SET_AGAINST];
  const byExtent = new Map<string, (typeof sought)[number][]>();
  for (const one of sought) {
    const at = canonicalExtent(one.extent);
    const beside = byExtent.get(at);
    if (beside === undefined) byExtent.set(at, [one]);
    else beside.push(one);
  }
  for (const asked of byExtent.values()) {
    against -= units.length;
    const text =
      against < 0 || through < 0
        ? null
        : besideOf((asked[0] as (typeof sought)[number]).extent)
            .map((unit) => texts[unit] as string)
            .filter((one) => one !== "")
            .join(" ");
    for (const { quoted, place } of asked) {
      through -= text?.length ?? 0;
      // Words read out of the middle of a word are another word.
      found.set(place, text === null || through < 0 ? null : holds(text, quoted));
    }
  }
  return found;
}

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export function checkPassages(
  passages: readonly CitedPassage[],
  extractedText: string | null,
): readonly (PassageRead | PassageUnlooked)[] {
  const units = extractedText === null ? null : readUnits(extractedText);
  const sought: { extent: Extent; quoted: string; place: number }[] = [];
  const read = passages.map((passage, place): PassageRead | null => {
    if (!isOwnAddress(passage)) return refuse("passage_address_differs", {});
    if (extractedText === null) return refuse("passage_text_not_carried", {});
    if (units === null) return refuse("extracted_text_malformed", {});
    const { extent } = passage;
    const quoted = spaced(passage.quoted);
    if (quoted === "") return hasNoWords(extent) ? accept(true) : refuse("passage_not_found", {});
    sought.push({ extent, quoted, place });
    return null;
  });
  const found = units === null || sought.length === 0 ? null : lookFor(sought, units);
  return read.map((one, place) => {
    if (one !== null) return one;
    const isFound = found?.get(place) ?? null;
    // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
    if (isFound === null) return refuse("passage_not_looked_for", {});
    return isFound ? accept(true) : refuse("passage_not_found", {});
  });
}

// One passage is never past the bounds: no text that can be held is.
export const checkPassage = (passage: CitedPassage, extractedText: string | null): PassageRead =>
  checkPassages([passage], extractedText)[0] as PassageRead;
