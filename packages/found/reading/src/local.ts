// The steps answered from the file alone. The one document open is kept between steps, so that a caller holding its
// file reads the next piece without opening it again; steps asked for at once are answered one after another, so that
// two documents are never held.

import {
  type DocumentFormat,
  type DocumentRefusal,
  detectFormat,
  type OpenedDocument,
  openDocument,
} from "@civicsmith/found-formats";
import type { ByteInput, RangeSource, Source } from "@civicsmith/found-formats-container";
import { type NotAPdf, type OpenedPdf, openPdfRange, type PdfUnreadable } from "@civicsmith/found-formats-pdf";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  LocalReader,
  LocalStep,
  PagesStep,
  PieceStep,
  ReadingAnswer,
  StepFailed,
  StructureStep,
} from "../contract.ts";

const failed = (code: string, again = false): StepFailed => ({ ok: false, code, again, ended: false });

/** What keeps the file did not give it, which says nothing of the file. */
const notGiven: StepFailed = { ...failed("source-unreadable", true), unavailable: true };

const isRange = (source: Source): source is RangeSource =>
  typeof source === "object" && source !== null && "read" in source && typeof source.read === "function";

function bytesOf(given: ByteInput): Uint8Array {
  if (given instanceof Uint8Array) return given;
  if (ArrayBuffer.isView(given)) return new Uint8Array(given.buffer, given.byteOffset, given.byteLength);
  return new Uint8Array(given);
}

/** The whole file, or why a PDF is not read from it. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
async function wholeOf(source: Source): Promise<Uint8Array | StepFailed> {
  const { standard, key } = readBounds.pdf.bytes;
  if (!isRange(source)) {
    const bytes = bytesOf(source);
    return bytes.length > standard ? failed(key) : bytes;
  }
  if (source.size > standard) return failed(key);
  try {
    const bytes = bytesOf(await source.read(0, source.size));
    return bytes.length === source.size ? bytes : notGiven;
  } catch {
    return notGiven;
  }
}

type Open =
  | { readonly of: "document"; readonly key: string; readonly opened: OpenedDocument }
  | { readonly of: "pdf"; readonly opened: OpenedPdf };

export function localReader(source: Source, options: { readonly yieldNow?: () => unknown } = {}): LocalReader {
  let open: Open | null = null;
  // Whether the document last begun holds more beside its text than its first piece gave.
  let besides = false;
  let turn: Promise<unknown> = Promise.resolve();
  // What was opened before a release is not kept after it.
  let releases = 0;
  const { yieldNow } = options;
  const yielding = yieldNow === undefined ? {} : { yieldNow };

  const keep = (opened: Open, at: number): void => {
    if (at === releases) open = opened;
  };

  async function documentOf(step: PieceStep | StructureStep): Promise<OpenedDocument | DocumentRefusal> {
    const key = JSON.stringify([step.format, step.charset] satisfies [DocumentFormat, string | null]);
    if (open?.of === "document" && open.key === key) return open.opened;
    open = null;
    const at = releases;
    const opened = await openDocument(source, step.format, { charset: step.charset, ...yielding });
    if (opened.ok) keep({ of: "document", key, opened }, at);
    return opened;
  }

  async function pdf(): Promise<OpenedPdf | NotAPdf | PdfUnreadable | StepFailed> {
    if (open?.of === "pdf") return open.opened;
    open = null;
    const at = releases;
    const bytes = await wholeOf(source);
    if (!(bytes instanceof Uint8Array)) return bytes;
    const opened = await openPdfRange(bytes, yielding);
    if (opened.ok) keep({ of: "pdf", opened }, at);
    return opened;
  }

  async function piece(step: PieceStep): Promise<ReadingAnswer> {
    const document = await documentOf(step);
    if (!document.ok) return { to: "piece", answer: document };
    const read = await document.units(step.cursor, step.budget);
    if (!read.ok) {
      open = null;
      return { to: "piece", answer: read };
    }
    const first = step.cursor === null;
    const structure = first ? await document.structurePiece(null, step.budget) : null;
    if (first) besides = structure?.ok === true && structure.next !== null;
    // The last piece ends the need of the document, and its memory; one whose source failed is opened afresh.
    if ((read.next === null && !besides) || (structure?.ok === false && structure.code === "source-unreadable"))
      open = null;
    return { to: "piece", answer: { ok: true, head: first ? document.head : null, structure, piece: read } };
  }

  async function structure(step: StructureStep): Promise<ReadingAnswer> {
    const document = await documentOf(step);
    if (!document.ok) return { to: "structure", answer: document };
    const read = await document.structurePiece(step.cursor, step.budget);
    if (!read.ok || read.next === null) open = null;
    return { to: "structure", answer: read };
  }

  async function pages(step: PagesStep): Promise<ReadingAnswer> {
    const opened = await pdf();
    if (!opened.ok) return { to: "pages", answer: opened };
    const { from, count, maxBytes } = step;
    const range = await opened.range({ from, count, maxBytes });
    if (!range.ok) {
      open = null;
      // The file opened, so what could not be read is this range, not the file.
      return { to: "pages", answer: failed(range.code) };
    }
    if (range.final === true || range.from + range.count >= range.pages) open = null;
    return { to: "pages", answer: { ok: true, range } };
  }

  async function answered(step: LocalStep): Promise<ReadingAnswer> {
    try {
      switch (step.ask) {
        case "format":
          return { to: "format", answer: await detectFormat(source, step.declaredType) };
        case "piece":
          return await piece(step);
        case "structure":
          return await structure(step);
        case "pages":
          return await pages(step);
      }
    } catch {
      // A reader that throws has a defect: the same file would meet it again.
      // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
      open = null;
      return { to: step.ask, answer: failed("reader-failed") };
    }
  }

  return {
    answer(step) {
      const mine = turn.then(() => answered(step));
      turn = mine;
      return mine;
    },
    release() {
      releases++;
      open = null;
    },
  };
}
