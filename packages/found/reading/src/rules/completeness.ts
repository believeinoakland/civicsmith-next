// How complete a reading is, and which unread pages a later reading may read.

import type { Completeness, Counters, PageUnread } from "../../contract.ts";

export const unreadStands: { readonly [W in PageUnread]: "owed" | "settled" } = Object.freeze({
  // canon:1f6hez — A page the OCR worker did not read keeps its "no text layer" mark, and the capture stays listed for a later read
  "no-ocr-worker": "owed",
  "not-reached": "owed",
  "worker-failed": "owed",
  // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
  "pdf-worker-failed": "owed",
  refused: "owed",
  "engine-differs": "owed",
  // canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
  "not-legible": "settled",
  "nothing-read": "settled",
  // canon:r90enf — A region read below the floor is undetermined, and its text is discarded
  "below-floor": "settled",
  undecoded: "settled",
  "page-unreadable": "settled",
  "file-unavailable": "owed",
  "page-over-bound": "settled",
  "reader-ended": "settled",
  encrypted: "settled",
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function completenessOf(
  counters: Counters,
  at: { readonly more: boolean; readonly refused: boolean },
): Completeness {
  if (at.refused) return "stated";
  if (at.more || counters.skipped > 0 || counters.owed > 0 || counters.failed > 0) return "partial";
  return counters.written > 0 ? "whole" : "none";
}
