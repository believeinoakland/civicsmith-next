// The world of this package's tests: the real packages beneath it, started by the shared starters, and itself over them.
// What stands above it, and the fleet, is stood in for by hand: the workers answer what a test sets, and the text index
// and the reading listener remember what they were given.
import assert from "node:assert/strict";
import type { OcrClient } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker } from "@civicsmith/fleet-pdf-worker";
import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import { type Chain, layerChain } from "@civicsmith/found-text-chain";
import {
  beginUpload,
  type FileStated,
  finishUpload,
  putUploadPart,
  registerDocumentForgetter,
  UPLOAD_PART_BYTES,
} from "@civicsmith/intake-capture";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { registerTextReader } from "@civicsmith/substrate-ties";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { at, world as begin, type Given, packageName, starter, value, type Who, type World } from "@civicsmith/world";
import { bring, capturingOf } from "@civicsmith/world/intake-capture";
import { safetyOf } from "@civicsmith/world/intake-file-safety";
import { looksOf } from "@civicsmith/world/slice-looks";
import { tiesOf } from "@civicsmith/world/substrate-ties";
import { timeOf } from "@civicsmith/world/substrate-time";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  READING_WORK,
  registerReadingListener,
  registerTextIndex,
  startAcquisition,
  textOf,
  textReader,
} from "../../contract.ts";
import { judgeComplete } from "../../src/coverage.ts";
import { addReading, changeReading, newBody, putChain, takeUp } from "../../src/documents.ts";
import { putContent } from "../../src/names.ts";
import { putFacts } from "../../src/places.ts";
import { disown } from "../../src/queue.ts";
import { State } from "../../src/state.ts";
import { landUnits, type NewUnit, readByMachine, standsNow } from "../../src/units.ts";
import { accept } from "../../src/values.ts";

// ---- what stands in ----

type Asked<F extends (...args: never) => unknown> = Parameters<F>[0];
type Answered<F extends (...args: never) => unknown> = Awaited<ReturnType<F>>;
/** The workers of the fleet as a test sets them, before anything starts: `null` for a team that has none. What each
 *  answers may be set anew at any moment (`w.fleet.ocr`), and every request it was made is kept. */
export type Fleet = {
  pdf: ((request: Asked<PdfWorker["readText"]>) => Answered<PdfWorker["readText"]>) | null;
  ocr: ((request: Asked<OcrClient["readPage"]>) => Answered<OcrClient["readPage"]>) | null;
  readonly pdfAsked: Asked<PdfWorker["readText"]>[];
  readonly ocrAsked: Asked<OcrClient["readPage"]>[];
};
/** A worker that doesn't answer. */
export const UNREACHABLE = { ok: false, code: "worker-unreachable", status: null } as const;

/** What the text index and the reading listener were given, newest last. A batch that was undone stays here: `held` is
 *  what a test asks where that matters. */
export type Told = {
  readonly taken: { readonly document: string; readonly reading: string; readonly unit: C.UnitIndexed }[];
  readonly dropped: { readonly document: string; readonly unit: number }[];
  /** The reading a search answers from, `null` for none, by document. */
  readonly current: Map<string, string | null>;
  readonly changes: C.ReadingChanged[];
};
/** The texts a search would find in a document now, in the order they were taken. */
export function searchedIn(told: Told, document: string): readonly string[] {
  const reading = told.current.get(document) ?? null;
  const gone = new Set(told.dropped.filter((one) => one.document === document).map(({ unit }) => unit));
  return told.taken
    .filter((one) => one.document === document && one.reading === reading && !gone.has(one.unit.unit))
    .map(({ unit }) => unit.text);
}

const fleets = new WeakMap<World, Fleet>();
const started = starter("intake-acquisition", (w) => {
  const fleet = fleets.get(w) ?? assert.fail("the fleet is set before acquisition starts");
  const own = w.holds(ACQUISITION_PACKAGE);
  const pdf: PdfWorker = {
    readText: async (request) => {
      fleet.pdfAsked.push(request);
      return fleet.pdf?.(request) ?? UNREACHABLE;
    },
    version: async () => UNREACHABLE,
  };
  const ocr: OcrClient = {
    readPage: async (request) => {
      fleet.ocrAsked.push(request);
      return fleet.ocr?.(request) ?? UNREACHABLE;
    },
    version: async () => UNREACHABLE,
  };
  const acquiring = value(
    startAcquisition({
      store: own.store,
      capturing: capturingOf(w),
      safety: safetyOf(w),
      looks: looksOf(w),
      pdf: fleet.pdf === null ? null : pdf,
      ocr: fleet.ocr === null ? null : ocr,
      build: "build-1",
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      work: own.work([READING_WORK]),
      items: own.items(ACQUISITION_ITEMS),
      view: () => w.jurisdiction().view,
      contribute: w.authority.contribute,
      position: w.authority.position,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerTextReader(tiesOf(w), textReader(acquiring)));
  // An expunging ends once content too has given the document up; it stands above this package.
  value(registerDocumentForgetter(capturingOf(w), packageName("slice-content"), () => undefined));
  const told: Told = { taken: [], dropped: [], current: new Map(), changes: [] };
  value(
    registerTextIndex(acquiring, {
      take: (_tx, document, reading, units) =>
        void told.taken.push(...units.map((unit) => ({ document, reading, unit }))),
      drop: (_tx, document, units) => void told.dropped.push(...units.map((unit) => ({ document, unit }))),
      current: (_tx, document, reading) => void told.current.set(document, reading),
    }),
  );
  value(registerReadingListener(acquiring, (_tx, changed) => void told.changes.push(changed)));
  return { acquiring, told, fleet };
});

/** Begins the world with the workers given, none by default. A test names every other starter, and fills every other
 *  slot (`registerTranscriber(w.acquiring, …)`), before its first call. */
export function world(
  state: DurableObjectState,
  env: CasesEnv,
  given: Given & Partial<Pick<Fleet, "pdf" | "ocr">> = {},
) {
  const w = begin(state, env, given);
  fleets.set(w, { pdf: given.pdf ?? null, ocr: given.ocr ?? null, pdfAsked: [], ocrAsked: [] });
  timeOf(w);
  // Beside what it is, never a copy: the starters know the world by the object itself.
  return Object.assign(w, started(w));
}
export type Own = ReturnType<typeof world>;

// ---- documents ----

/** Has a member bring in a file of a media type, and settles: it is in use, and read as far as anything here reads it. */
export async function came(
  w: Own,
  file: Uint8Array | string,
  mediaType: string | null,
  given: Partial<FileStated> = {},
  who: Who = "ann",
): Promise<Id<string>> {
  const { document } = await bring(w, file, { name: null, mediaType, ...given }, who);
  return document;
}
/** Has a member bring in a PDF larger than one part of an upload, as `came` does a small file. */
export async function cameLarge(w: Own, file: Uint8Array, who: Who = "ann"): Promise<Id<string>> {
  const { upload } = await w.done(who, beginUpload, {
    sha256: sha256(file),
    bytes: file.length,
    name: null,
    mediaType: "application/pdf",
    arrival: { came: "given", from: "a clerk at the counter", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  for (let index = 0; index * UPLOAD_PART_BYTES < file.length; index += 1) {
    const from = index * UPLOAD_PART_BYTES;
    await w.done(who, putUploadPart, { upload, index, bytes: file.slice(from, from + UPLOAD_PART_BYTES) });
  }
  const { document } = await w.done(who, finishUpload, { upload });
  await w.settle();
  return document;
}
/** Lets everything owed be done, the waits between a step's tries too, and answers where the document's text stands. */
export async function read(w: Own, document: string, who: Who = "ann"): Promise<C.TextShown> {
  await w.settle();
  await w.pass(60 * 60_000);
  return w.done(who, textOf, { document });
}

/** A paragraph of plain text as a unit. */
export const paragraph = (para: number, text: string, more: Partial<NewUnit> = {}): NewUnit => ({
  order: [para, 0, 0],
  kind: "body",
  place: { kind: "doc-para", ref: `¶${para + 1}`, para },
  text,
  lead: "",
  words: text.split(/\s+/).length,
  hidden: false,
  level: null,
  cell: null,
  anchor: null,
  lineRows: null,
  producers: [{ tier: null, program: "main", build: "build-1", engine: null, version: null }],
  ...more,
  machineRead: more.machineRead ?? (more.producers !== undefined && readByMachine(more.producers)),
});
/** What a text landed by hand is held to be: a plain text of no kind that was recognized. */
const PROFILE = {
  at: at(0),
  stack: null,
  format: { format: "txt", unread: null, variant: null, by: null, declared: null },
  kind: {
    type: null,
    version: null,
    confidence: "none",
    signals: [],
    also: [],
    watching: "substance",
    why: "no_type_recognised",
  },
} as unknown as C.DocumentProfile;
/** Lands a text by hand, read whole, so that what rests on one is tried without a reading. The document came before, and
 *  its own first reading is no longer owed. */
export function landed(
  w: Own,
  document: Id<string>,
  units: readonly NewUnit[],
  more: { readonly facts?: Partial<DocumentFacts>; readonly chain?: Chain; readonly capture?: Sha256Hex } = {},
): C.ReadingId {
  const state = State.of(w.acquiring);
  const layer = layerChain({ container: "txt" });
  const chain = more.chain ?? (layer.ok ? layer.chain : assert.fail("a text's own chain does not read"));
  const facts: DocumentFacts = {
    container: "plain-text",
    pages: null,
    pageBoxes: null,
    paragraphs: units.length,
    slides: null,
    shapes: null,
    tables: null,
    sheets: null,
    parts: null,
    pageImages: null,
    ...more.facts,
  };
  return value(
    state.transact(null, (tx) => {
      disown(state, tx, document, "first");
      takeUp(tx, document, more.capture ?? sha256(document));
      const at = state.instant();
      const body = newBody(tx, document);
      const row = { document, body, stands: "landing", what: "first", began: at, build: "build-1" } as const;
      const reading = addReading(state, tx, row as never);
      standsNow(state, tx, document, { state: "read", reading, body });
      landUnits(state, tx, { document, body, reading }, units);
      putChain(state, tx, document, reading, chain);
      const { pageImages: _, ...own } = facts;
      putFacts(state, tx, { document: document as never, body }, own);
      putContent(tx, { document: document as never, body }, { profile: PROFILE, content: null, run: 0, madeBy: null });
      judgeComplete(state, tx, document);
      const words = units.reduce((sum, unit) => sum + unit.words, 0);
      changeReading(state, tx, reading, {
        ended: at,
        counts: { written: units.length, skipped: 0, owed: 0, failed: 0 },
        words: { read: words, total: words },
      });
      return accept(reading);
    }),
  );
}
/** A place as a test names one. */
export const place = (extent: Omit<Extent, "ref">): Extent => ({ ref: "there", ...extent }) as Extent;
