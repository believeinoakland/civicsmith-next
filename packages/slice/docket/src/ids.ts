// The kinds of id a filing and a placing have, drawn at random so that neither tells how many there are.
import { declareIdKind, type IdKind, parseId } from "@civicsmith/kernel-grammar";
import type { FilingId, PlacingId } from "../contract.ts";
import { must } from "./outcome.ts";

// canon:a7ncz0 — The id grammar
// canon:dcw5xt — An id carries no count and is never issued again
export const FILING_ID: IdKind<"DFIL"> = must(declareIdKind("DFIL", "opaque", null, false), "the id kind of a filing");
export const PLACING_ID: IdKind<"DPLC"> = must(
  declareIdKind("DPLC", "opaque", null, false),
  "the id kind of a placing",
);

export const filingId = (value: unknown): FilingId | null => {
  const read = parseId(FILING_ID, value);
  return read.ok ? read.value : null;
};
export const placingId = (value: unknown): PlacingId | null => {
  const read = parseId(PLACING_ID, value);
  return read.ok ? read.value : null;
};
