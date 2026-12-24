// Takes an answer to the step it is for, and the reading on to its next step. A document read by pieces is taken here;
// pages and pictures have files of their own.

import {
  type Detection,
  type DocumentFormat,
  type DocumentRefusal,
  formatRows,
  type StructurePiece,
  type UnreadCode,
} from "@civicsmith/found-formats";
import type { AnswerMismatch, PieceAnswer, ReadingAnswer, ReadingState, StepFailed } from "../../contract.ts";
import { isElsewhere, openPdfFile, openPictureFile, overLimit, takePages, takePdfWorker } from "./pages.ts";
import { takeCalibration, takeOcr, takeTranscript } from "./pictures.ts";
import { failedWhy, finished, landed, noFacts, refusedWhole, settled } from "./settle.ts";
import { type At, type Reading, readingOf, type StoredStructure, stateOf, storedFacts } from "./state.ts";

// ---- the format ----

async function takeFormat(reading: Reading, answer: Detection | StepFailed): Promise<Reading> {
  if (!answer.ok) {
    if ("again" in answer) return answer.again ? reading : refusedWhole(reading, failedWhy(answer));
    switch (answer.code) {
      case "source-unreadable":
        return reading;
      case "empty":
        return refusedWhole(reading, { why: "refused", refusal: { ok: false, code: "empty", detail: null } });
      case "format-undetermined":
        return refusedWhole(reading, { why: "format-undetermined", detail: answer.detail });
    }
  }
  if (answer.format === null) return refusedWhole(reading, { why: "no-reader", format: answer.unread });
  const row = formatRows.find(({ format }) => format === answer.format);
  if (row === undefined) return refusedWhole(reading, { why: "reader-failed", code: "format-unknown" });
  const known = { ...reading, facts: noFacts(row.container) };
  const over = overLimit(row, reading.told);
  if (over !== null) return refusedWhole(known, over);
  if (row.readBy === null) return refusedWhole(known, { why: "archive" });
  if (row.readBy === "pages")
    return row.container === "pdf" ? openPdfFile(known, row, answer) : openPictureFile(known, row, answer);
  return {
    ...known,
    // This package reads by windows or by elements only the formats `found/formats` reads.
    document: { format: row.format as DocumentFormat, tier: null },
    first: {
      detection: answer,
      title: null,
      head: null,
      pageCount: null,
      notes: [],
    },
    at: { at: "piece", cursor: null, through: 0, started: false, beside: null },
  };
}

// ---- a document's pieces ----

/** How completeness counts what a reader stated unread: text it could not read is unread for good, a picture may be
 *  read later, and a link or a property is no text. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
const unreadCounts: { readonly [C in UnreadCode]: "skipped" | "owed" | null } = {
  "part-unreadable": "skipped",
  "part-undecodable": "skipped",
  "part-malformed": "skipped",
  "part-partly-decoded": "skipped",
  "part-not-opened": "skipped",
  "list-numbers-unread": "skipped",
  "symbols-unread": "skipped",
  // The words were read, with those they stand among.
  "hidden-words-kept": null,
  // The words were read; whether any of them are hidden is what is not told.
  "hidden-words-untold": null,
  // The words were read; which of them are headings is what is not told for certain.
  "styles-untold": null,
  // The words were read; whether any of them are deleted is what is not told.
  "deleted-words-untold": null,
  "tag-over-limit": "skipped",
  "markup-unterminated": "skipped",
  // All of the page was read, and its furniture with it.
  "furniture-kept": null,
  "picture-unread": "owed",
  "slide-order-unread": "skipped",
  "links-unread": null,
  "properties-unread": null,
  "cells-undetermined": "skipped",
};

/** Whether the answer is another piece than the one asked for: the first where a later one is due or the reverse, which
 *  the head tells apart; or the piece before it, whose next is the cursor now asked with. */
const isAnotherPiece = (at: Extract<At, { readonly at: "piece" }>, answer: { readonly ok: boolean } | PieceAnswer) =>
  "piece" in answer &&
  (at.started === (answer.head !== null) || (at.cursor !== null && answer.piece.next === at.cursor));

/** A piece of a structure as it is stored. */
function storedStructure({ lists, end }: StructurePiece): StoredStructure {
  return { ok: true, lists, end: end && { ...end, facts: storedFacts(end.facts) } };
}

async function takePiece(
  reading: Reading,
  at: Extract<At, { readonly at: "piece" }>,
  answer: PieceAnswer | DocumentRefusal | StepFailed,
): Promise<Reading> {
  const { document, tally } = reading;
  if (document === null) throw new Error("a piece of no document");
  if (!answer.ok) {
    if (!("again" in answer) && answer.code !== "reader-failed")
      return answer.code === "source-unreadable" ? reading : refusedWhole(reading, { why: "refused", refusal: answer });
    // A defect of the reader's own is no fault of the file, however it is told.
    const failure: StepFailed =
      "again" in answer ? answer : { ok: false, code: answer.code, again: false, ended: false };
    if (failure.again) return reading;
    if (!at.started) return refusedWhole(reading, failedWhy(failure));
    // Only a piece says where the next begins, so what follows this one is unread too.
    return finished({ ...reading, tally: { ...tally, failed: tally.failed + 1 } }, failedWhy(failure));
  }
  const { head, structure, piece } = answer;
  // The one refusal that may pass on a later try: the piece is asked for again, and its structure with it.
  if (structure?.ok === false && structure.code === "source-unreadable") return reading;
  const beside = structure?.ok ? storedStructure(structure) : structure;
  let known = reading;
  if (!at.started) {
    const facts = beside?.ok ? (beside.end?.facts ?? null) : null;
    known = {
      ...reading,
      // A text's head is its decoded text: what this program reads as text is on no tier.
      // canon:qcm5gb — An empty text or page is not digested, and text read at intake is on no tier and names the main program
      document: { ...document, tier: head !== null && head.head !== null ? null : 1 },
      facts: facts ?? reading.facts,
      first: reading.first && {
        ...reading.first,
        title: head?.title ?? null,
        head,
        pageCount: facts?.pages ?? null,
      },
    };
  }
  let { skipped, owed } = tally;
  for (const { code } of piece.unread) {
    const counts = unreadCounts[code];
    if (counts === "skipped") skipped++;
    else if (counts === "owed") owed++;
  }
  const from = tally.written;
  const to = from + piece.units.length;
  return landed(
    {
      ...known,
      totals: piece.totals,
      tally: {
        ...tally,
        written: to,
        skipped,
        owed,
        words: piece.units.reduce((n, unit) => n + unit.words, tally.words),
      },
      at: {
        at: "piece",
        cursor: piece.next,
        through: piece.through,
        started: true,
        beside: structure?.ok ? structure.next : at.beside,
      },
    },
    {
      units: piece.units,
      unread: piece.unread,
      structure: beside,
      progress: { of: "bytes", read: piece.through, total: piece.total },
      scope: from === 0 && piece.next === null ? null : { of: "units", from, to },
    },
  );
}

// ---- what a document holds beside its text ----

/** Takes the next piece of a document's structure. Its text is read by now, so a refusal costs the rest of the structure
 *  alone, and is landed in its place. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
function takeStructure(
  reading: Reading,
  at: Extract<At, { readonly at: "structure" }>,
  answer: StructurePiece | DocumentRefusal | StepFailed,
): Reading | Promise<Reading> {
  const progress = { of: "bytes", read: at.total, total: at.total } as const;
  if (answer.ok) {
    const structure = storedStructure(answer);
    return landed(
      { ...reading, facts: structure.end?.facts ?? reading.facts, at: { ...at, cursor: answer.next } },
      { units: [], structure, progress },
    );
  }
  if ("again" in answer ? answer.again : answer.code === "source-unreadable") return reading;
  const refusal: DocumentRefusal =
    "again" in answer
      ? { ok: false, code: "reader-failed", detail: answer.ended ? "reader-ended" : answer.code }
      : answer;
  return landed({ ...reading, at: { ...at, cursor: null } }, { units: [], structure: refusal, progress });
}

// ---- every answer ----

const mismatch = { ok: false, code: "answer-mismatch" } as const;

/** The reading after the answer, or `null` where the answer is to another step. */
function taken(reading: Reading, answer: ReadingAnswer): Reading | Promise<Reading> | null {
  const { at, landing } = reading;
  if (landing !== null) return answer.to === "land" && answer.n === landing.n ? { ...reading, landing: null } : null;
  switch (answer.to) {
    case "format":
      return at.at === "format" ? takeFormat(reading, answer.answer) : null;
    case "piece":
      return at.at === "piece" && !isAnotherPiece(at, answer.answer) ? takePiece(reading, at, answer.answer) : null;
    case "structure":
      return at.at === "structure" && !(answer.answer.ok && answer.answer.next === at.cursor)
        ? takeStructure(reading, at, answer.answer)
        : null;
    case "pages":
      return at.at === "pages" && !isElsewhere(at, answer.answer) ? takePages(reading, at, answer.answer) : null;
    case "pdf-worker":
      return at.at === "pdf-worker" ? takePdfWorker(reading, at, answer.answer) : null;
    case "ocr-worker":
      return at.at === "pictures" ? takeOcr(reading, answer.answer) : null;
    case "calibration":
      return at.at === "calibration" ? takeCalibration(reading, at.read, answer.answer) : null;
    case "transcriber":
      return at.at === "transcriber" ? takeTranscript(reading, answer.answer) : null;
    case "land":
      return null;
  }
}

export async function answerStep(
  state: ReadingState,
  answer: ReadingAnswer,
): Promise<
  { readonly ok: true; readonly state: ReadingState } | { readonly ok: false; readonly code: AnswerMismatch }
> {
  const next = await taken(readingOf(state), answer);
  return next === null ? mismatch : { ok: true, state: stateOf(await settled(next)) };
}
