// A caller that drives a reading to its end over a made document, storing the state between any two steps as a real
// caller may, and the answers its readers and workers give.
import assert from "node:assert/strict";
import type { Detection, FormatKey, Unit } from "@civicsmith/found-formats";
import type { Sha256Hex } from "@civicsmith/found-formats-container";
import type { Marker, PdfRangeReading, Producer } from "@civicsmith/found-formats-pdf";
import {
  answerStep,
  beginReading,
  type FinishedReading,
  type HeldPage,
  type HeldReading,
  nextStep,
  type OcrLine,
  type OcrWorkerAnswer,
  type OcrWorkerRefused,
  type PageRecord,
  type PdfWorkerAnswer,
  type ReadingAnswer,
  type ReadingInput,
  type ReadingPiece,
  type ReadingState,
  type ReadingStep,
  readState,
  type StepFailed,
  stateJson,
} from "../contract.ts";
import { line, mark } from "./rules-support.ts";

export const CAPTURE = "a".repeat(64) as Sha256Hex;

export const told = (more: Partial<ReadingInput> = {}): ReadingInput => ({
  capture: CAPTURE,
  size: 1000,
  declaredType: null,
  charset: null,
  conversion: null,
  build: "b1",
  workers: { pdf: true, ocr: true },
  confidenceFloor: null,
  purpose: { read: "whole", held: null },
  ...more,
});

export const begun = (input: ReadingInput): ReadingState => {
  const begins = beginReading(input);
  assert.ok(begins.ok, JSON.stringify(begins));
  return begins.state;
};

/** The state as another invocation finds it: written to text and read back, and at the same step. */
export function stored(state: ReadingState): ReadingState {
  const read = readState(JSON.parse(JSON.stringify(stateJson(state))), CAPTURE);
  assert.ok(read.ok, JSON.stringify(read));
  assert.deepEqual(nextStep(read.state), nextStep(state));
  return read.state;
}

export async function answered(state: ReadingState, answer: ReadingAnswer): Promise<ReadingState> {
  const next = await answerStep(state, answer);
  assert.ok(next.ok, `${JSON.stringify(nextStep(state).ask)} answered by ${answer.to}`);
  return next.state;
}

type Asked<K extends ReadingStep["ask"]> = Extract<ReadingStep, { readonly ask: K }>;
type AnswerTo<K extends ReadingAnswer["to"]> = Extract<
  ReadingAnswer,
  { readonly to: K; readonly answer: unknown }
>["answer"];
/** What answers each step; a step with no reader here fails the test. */
export type Readers = {
  readonly [K in Exclude<ReadingStep["ask"], "land" | "nothing">]?: (step: Asked<K>) => AnswerTo<K>;
};

export interface Driven {
  readonly pieces: readonly ReadingPiece[];
  readonly finished: FinishedReading;
  /** The steps asked, but for the landing, each as its name with its page or range. */
  readonly asks: readonly string[];
}

const told1 = (step: ReadingStep): string =>
  "from" in step
    ? `${step.ask} ${step.from}+${step.count}`
    : step.ask === "ocr-worker"
      ? `ocr ${step.page}`
      : step.ask === "transcriber"
        ? `transcriber ${step.pages.join()}`
        : step.ask;

/** Reads to the end. `max` steps are more than any reading here needs, so one that does not end fails. */
export async function drive(input: ReadingInput, readers: Readers, max = 400): Promise<Driven> {
  let state = begun(input);
  const pieces: ReadingPiece[] = [];
  const asks: string[] = [];
  for (let i = 0; i < max; i++) {
    state = stored(state);
    const step = nextStep(state);
    if (step.ask === "nothing") return { pieces, finished: step.finished, asks };
    if (step.ask === "land") {
      assert.equal(step.piece.n, pieces.length);
      pieces.push(step.piece);
      state = await answered(state, { to: "land", n: step.piece.n });
      continue;
    }
    asks.push(told1(step));
    const read = readers[step.ask] as ((of: ReadingStep) => unknown) | undefined;
    assert.ok(read !== undefined, `nobody answers ${told1(step)}`);
    state = await answered(state, { to: step.ask, answer: read(step) } as ReadingAnswer);
  }
  return assert.fail(`not finished: ${asks.slice(-8).join("; ")}`);
}

export const failed = (more: Partial<StepFailed> = {}): StepFailed => ({
  ok: false,
  code: "lost",
  again: false,
  ended: false,
  ...more,
});

export const detected = (format: FormatKey): Detection => ({
  ok: true,
  format,
  variant: null,
  by: "signature",
  declared: "same",
});

// ---- a made PDF ----

export interface MadePage {
  readonly text: string;
  readonly marks?: readonly Marker[];
}
export const scan = (page: number): MadePage => ({ text: "", marks: [mark(page, "no-text-layer")] });
export const folio = (page: number, text: string): MadePage => ({ text, marks: [mark(page, "image-content-unread")] });

export const noMaker: Producer = {
  producer: null,
  creator: null,
  determination: "undetermined",
  ocr: null,
  why: "no-producer-metadata",
};

export function rangeOf(
  pages: readonly MadePage[],
  { from, count }: { readonly from: number; readonly count: number },
  more: Partial<PdfRangeReading> = {},
): PdfRangeReading {
  const read = pages.slice(from, from + count).map((page, i) => ({
    page: from + i,
    text: page.text,
    undetermined: page.marks ?? [],
  }));
  return {
    ok: true,
    pages: pages.length,
    from,
    count: read.length,
    text: {
      pages: read,
      undetermined: read.flatMap((page) => page.undetermined),
      counts: { chars: 0, undetermined: 0 },
    },
    notes: [],
    metadata: null,
    pageBoxes: {
      boxes: [{ mediaBox: [0, 0, 600, 800], w: 600, h: 800, rotate: 0 }],
      ofPage: pages.map(() => 0),
    },
    links: [],
    active: from === 0 ? [] : null,
    images: [],
    producer: noMaker,
    textGlyphs: 0,
    wordsTotal: 0,
    ...more,
  };
}

/** Readers of a made PDF. */
export const pdf = (pages: readonly MadePage[], more: Partial<PdfRangeReading> = {}): Readers => ({
  format: () => detected("pdf"),
  pages: (step) => ({ ok: true, range: rangeOf(pages, step, more) }),
});

// ---- the PDF worker ----

type WorkerPage = PdfWorkerAnswer["pages"][number];
/** The PDF worker's answer: each page asked for read as `worker <page>`, save as `own` says of it, `null` for a page it
 *  leaves out. */
export const workerRead = (
  { from, count }: { readonly from: number; readonly count: number },
  own: { readonly [page: number]: Partial<WorkerPage> | null } = {},
): PdfWorkerAnswer => ({
  ok: true,
  build: "p1",
  pages: Array.from({ length: count }, (_, i) => from + i).flatMap((page): WorkerPage[] =>
    own[page] === null ? [] : [{ page, text: `worker ${page}`, unread: null, undetermined: 0, ...own[page] }],
  ),
});

// ---- the OCR worker ----

export const ocrAnswer = (page: number, text: string, more: Partial<OcrWorkerAnswer> = {}): OcrWorkerAnswer => ({
  ok: true,
  build: "o1",
  engine: { name: "tess", version: "5.3" },
  page,
  lines: text.split("\n").map((of): OcrLine => line(page, of, 0.9)),
  legibility: { words: 10, read: 10 },
  cap: "C",
  measuredBy: "m-1",
  ...more,
});

export const ocrRefused = (
  refused: OcrWorkerRefused["refused"],
  code: string,
  legibility: OcrWorkerRefused["legibility"] = null,
): OcrWorkerRefused => ({
  ok: false,
  refused,
  code,
  build: "o1",
  engine: { name: "tess", version: "5.3" },
  legibility,
});

/** An OCR worker that reads every page as `scan <page>`, and an engine nobody calibrated. */
export const ocr: Readers = {
  "ocr-worker": ({ page }) => ocrAnswer(page, `scan ${page}`),
  calibration: () => ({ ok: true, calibration: null }),
};

// ---- what the pieces come to ----

/** The units as a caller holds them: a piece's units in the place of its pages' earlier ones. */
export function heldUnits(pieces: readonly ReadingPiece[], earlier: readonly Unit[] = []): readonly Unit[] {
  let units = [...earlier];
  for (const piece of pieces) {
    const pages = new Set(piece.pages.map((page) => page.page));
    units = [...units.filter((unit) => !pages.has(unit.seq)), ...piece.units];
  }
  return units.sort((a, b) => a.seq - b.seq);
}

export const textOf = (units: readonly Unit[]): readonly (readonly [number, string])[] =>
  units.map((unit) => [unit.seq, unit.text]);

/** The records as a caller holds them: the last of each page. */
export function heldRecords(pieces: readonly ReadingPiece[]): readonly PageRecord[] {
  const records = new Map<number, PageRecord>();
  for (const { pages } of pieces) for (const page of pages) records.set(page.page, page);
  return [...records.values()].sort((a, b) => a.page - b.page);
}

/** The reading a later one starts from. */
export function heldOf({ pieces, finished }: Driven, texts: HeldReading["texts"] = []): HeldReading {
  const units = heldUnits(pieces);
  return {
    pages: heldRecords(pieces).map((record): HeldPage => {
      const own = units.filter((unit) => unit.seq === record.page);
      return { ...record, units: own.length, words: own.reduce((n, unit) => n + unit.words, 0) };
    }),
    chain: finished.chain,
    texts,
    provenance: finished.provenance,
  };
}
