// The kinds of id the docket gives, drawn at random so that none tells how many there are.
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
/** What a To-do about something still held is known by. It says nothing of what was removed, nor how many others hold it. */
// canon:m3nb22 — A count is a disclosure
export const STILL_ID: IdKind<"DSTL"> = must(
  declareIdKind("DSTL", "opaque", null, false),
  "the id kind of something still held",
);

export const filingId = (value: unknown): FilingId | null => {
  const read = parseId(FILING_ID, value);
  return read.ok ? read.value : null;
};
export const placingId = (value: unknown): PlacingId | null => {
  const read = parseId(PLACING_ID, value);
  return read.ok ? read.value : null;
};
