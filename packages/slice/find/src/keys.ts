// The key of a match: of what it is, and not of the reading or the words it was found by.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { MatchKey } from "../contract.ts";

// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export const keyOf = (...of: readonly string[]): MatchKey => sha256(of.join("\n")).slice(0, 32) as MatchKey;

/** A place as one text, whatever a person reads of it. */
export const placeKey = (place: AsData<Extent> | Extent): string => canonicalExtent(place as Extent);
export const passageKey = (document: string, place: AsData<Extent> | Extent): MatchKey =>
  keyOf(document, placeKey(place));
