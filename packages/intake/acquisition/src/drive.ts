// Driving the ladder of `found/reading`: each step it asks for is obtained, from the file, a worker, a calibration or a
// model, and each piece it gives is landed with the state it leaves, so that a reading cut short goes on where it stood.

import type { Unanswered as OcrUnanswered, PageReading, PageRefusal, PageRequest } from "@civicsmith/fleet-ocr-worker";
import { countWords } from "@civicsmith/found-formats";
import { openPdf, type PdfDocument, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import { pagePixels, picturePixels } from "@civicsmith/found-images";
import {
  answerStep,
  beginReading,
  compareProvenance,
  type FinishedReading,
  type HeldPage,
  type HeldReading,
  type LocalReader,
  localReader,
  nextStep,
  type OcrLine,
  type OcrWorkerAnswer,
  type OcrWorkerRefused,
  type PageProducer,
  type PageRecord,
  type ReadingAnswer,
  type ReadingPiece,
  type ReadingPurpose,
  type ReadingState,
  type ReadingStep,
  readState,
  type StepFailed,
  stateJson,
} from "@civicsmith/found-reading";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { objectForUse, readForUse } from "@civicsmith/intake-file-safety";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { BesideItem, PagePicture, ReadingId } from "../contract.ts";
import { meanOf, type Pace } from "./again.ts";
import { liveFor } from "./calibrating.ts";
import {
  ended,
  endFailed,
  endRefused,
  endWhole,
  readingIn,
  tellListener,
  thisProgram,
  workOut,
  writeContent,
} from "./finish.ts";
import {
  clearReading,
  copyPages,
  indexedOf,
  isMachine,
  landPiece,
  leftUnread,
  moveTo,
  type WithPiece,
} from "./landing.ts";
import { accept, refuse } from "./outcome.ts";
import type { BesideKept } from "./reads.ts";
import { formatTitle, profileOf } from "./recognise.ts";
import { chainWritten, type DocumentRow, documentRow, type ReadingRow, readingRow } from "./rows.ts";
import { inUse } from "./sight.ts";
import { type AcquisitionState, runIn, setMark } from "./state.ts";
import { DOCUMENT, LADDER, PAGE, READING, UNIT, WORK } from "./tables.ts";
import { BATCH_UNITS, json, jsonOrNull, STEP_TRIES, written, writtenOrNull } from "./values.ts";
import { type Claimed, cameThrough, letGo, putFarOff, putOff, stillClaimed } from "./work.ts";

/** The engine confidence under which a line is discarded: none, since no floor was ever measured for the engine. */
// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
export const CONFIDENCE_FLOOR: number | null = null;

type FoundationDigest = Parameters<typeof readState>[1];
/** A document's capture as the foundations type a digest. */
const digestOf = ({ capture }: DocumentRow): FoundationDigest => capture as string as FoundationDigest;

const failed = (code: string, again: boolean, ended = false): StepFailed => ({ ok: false, code, again, ended });

/** What keeps the file did not give it, to this program or to a worker, which says nothing of the file. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const notGiven = (code: string, again: boolean): StepFailed => ({ ...failed(code, again), unavailable: true });

// ---- the state between steps ----

const PART_CHARS = 512 * 1024;

function saveState(tx: Transaction, document: string, reading: string, state: ReadingState): void {
  const text = written(stateJson(state));
  runIn(tx, sql`DELETE FROM ${LADDER} WHERE reading = ${reading}`);
  for (let at = 0, part = 0; at < text.length; at += PART_CHARS, part++)
    runIn(
      tx,
      sql`INSERT INTO ${LADDER} (reading, part, document, state) VALUES (${reading}, ${part}, ${document}, ${text.slice(at, at + PART_CHARS)})`,
    );
}

function savedState(state: AcquisitionState, row: DocumentRow, reading: string | null): ReadingState | null {
  if (reading === null) return null;
  const parts = state.rows(sql`SELECT state FROM ${LADDER} WHERE reading = ${reading} ORDER BY part`);
  if (parts.length === 0) return null;
  const read = readState(JSON.parse(parts.map((part) => String(part.state)).join("")), digestOf(row));
  return read.ok ? read.state : null;
}

// ---- what a reading begins with ----

/** The reading held, as the ladder takes it: its pages with what their units come to, and the page numbers that stand
 *  beside a picture still to be read. */
function heldFor(state: AcquisitionState, reading: ReadingRow, asked: ReadonlySet<number>): HeldReading | null {
  if (reading.state !== "held") return null;
  const units = new Map<number, { count: number; words: number; text: string }>();
  for (const { page, text } of pageUnits(state, reading.reading)) {
    const held = units.get(Number(page)) ?? { count: 0, words: 0, text: "" };
    units.set(Number(page), {
      count: held.count + 1,
      words: held.words + countWords(String(text)),
      text: asked.has(Number(page)) ? held.text + String(text) : "",
    });
  }
  const pages: HeldPage[] = [];
  const texts: { page: number; text: string }[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${PAGE} WHERE reading = ${reading.reading} ORDER BY page`)) {
    const record = json<PageRecord>(row.record);
    const held = units.get(record.page);
    pages.push({ ...record, units: held?.count ?? 0, words: held?.words ?? 0 });
    if (!asked.has(record.page) || held === undefined) continue;
    const own = ownText(record, held.text, jsonOrNull<readonly OcrLine[]>(row.lines) ?? []);
    if (own !== null) texts.push({ page: record.page, text: own });
  }
  return pages.length === 0 ? null : { pages, chain: reading.chain, texts, provenance: reading.provenance };
}

const UNITS_AT_ONCE = 200;

/** The units of a reading's pages in order, a few of them held at a time. */
function* pageUnits(state: AcquisitionState, reading: string): Generator<Row> {
  for (let after: readonly [number, number] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT ord, sub, page, text FROM ${UNIT} WHERE reading = ${reading} AND page IS NOT NULL AND (ord, sub) > (${after[0]}, ${after[1]}) ORDER BY ord, sub LIMIT ${UNITS_AT_ONCE}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < UNITS_AT_ONCE) return;
    after = [Number(last.ord), Number(last.sub)];
  }
}

/** What a page to be read from its picture has of its own, a page number at most: what stands before the lines an
 *  engine read, or before a model's text, or all of it where neither read it. */
function ownText(record: PageRecord, text: string, lines: readonly OcrLine[]): string | null {
  const tiers = record.producers.map(({ tier }) => tier);
  if (!tiers.some((tier) => tier === null || tier < 3)) return null;
  if (!isMachine(record.producers)) return text;
  const read = lines.map((line) => line.text).join("\n");
  return read !== "" && text.endsWith(`\n${read}`) ? text.slice(0, -read.length - 1) : (text.split("\n", 1)[0] ?? "");
}

function purposeOf(state: AcquisitionState, work: Claimed, current: ReadingRow | null): ReadingPurpose | null {
  const { what } = work;
  if (what === null || what.what === "whole")
    return { read: "whole", held: current === null ? null : heldFor(state, current, new Set()) };
  if (what.what === "pictures" || current === null) return null;
  const held = heldFor(state, current, new Set(what.pages));
  if (held === null) return null;
  if (what.what === "pages") return { read: "ocr-pages", pages: what.pages, held };
  // One begun again asks no model for what it has transcribed already.
  const done = new Set(
    held.pages.filter(({ producers }) => producers.some(({ tier }) => tier === 4)).map(({ page }) => page),
  );
  return { read: "transcribe-pages", pages: what.pages.filter((page) => !done.has(page)), held };
}

/** Begins a reading and gives it a row, or answers the code it is refused with, which nothing would mend. One whose
 *  state no longer reads begins again under its own id: a whole one from nothing, and one of some pages from the
 *  reading that already holds those it read. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
function begin(
  state: AcquisitionState,
  row: DocumentRow,
  work: Claimed,
): { readonly reading: ReadingId; readonly ladder: ReadingState } | string {
  const current = readingRow(state, row.current);
  const purpose = purposeOf(state, work, current);
  if (purpose === null) return "reading-gone";
  const begun = beginReading({
    capture: digestOf(row),
    size: row.bytes,
    declaredType: row.mediaType,
    charset: null,
    conversion: null,
    build: state.given.build,
    workers: { pdf: state.given.pdf !== null, ocr: state.given.ocr !== null },
    confidenceFloor: CONFIDENCE_FLOOR,
    purpose,
  });
  if (!begun.ok) return begun.code;
  const reading = (work.reading ?? state.drawn("reading")) as ReadingId;
  state.write(null, (tx) => {
    if (work.reading !== null && purpose.read === "whole") clearReading(state, tx, work.document, reading);
    runIn(
      tx,
      sql`INSERT INTO ${READING} (reading, document, purpose, state, began, build, asked_by, asked_at, asked_reason) VALUES (${reading}, ${work.document}, ${purpose.read}, 'landing', ${state.instant()}, ${state.given.build}, ${work.asked?.by ?? null}, ${work.asked?.at ?? null}, ${work.asked?.reason ?? null}) ON CONFLICT (reading) DO UPDATE SET build = excluded.build`,
    );
    runIn(tx, sql`UPDATE ${WORK} SET reading = ${reading} WHERE document = ${work.document} AND kind = ${work.kind}`);
    saveState(tx, work.document, reading, begun.state);
  });
  return { reading, ladder: begun.state };
}

// ---- the answers of the workers ----

/** Codes of a worker's that another call may mend: the storage it reads, or a Worker of ours not yet rolled out. */
const PASSING = new Set(["file-unreadable", "store-not-bound", "route-unknown", "engine-absent", "answer-unreadable"]);

/** Codes of a worker's that say the store did not give it the file. */
const NOT_GIVEN = new Set(["file-unreadable", "store-not-bound", "file-not-found"]);

const workerFailed = (code: string): StepFailed =>
  NOT_GIVEN.has(code) ? notGiven(code, PASSING.has(code)) : failed(code, PASSING.has(code));

/** Whether a worker that gave no answer was ended by the platform on what it was asked: an HTTP status alone does not
 *  tell that from a worker that answers nothing, but one that still says its version is there. */
// canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
export const wasEnded = async (
  worker: { version(): Promise<{ readonly ok: boolean }> },
  answer: { readonly ok: boolean; readonly code?: string; readonly status?: number | null },
): Promise<boolean> =>
  answer.code === "worker-unreachable" && typeof answer.status === "number" && (await worker.version()).ok;

export function ocrAnswer(
  answer: PageReading | PageRefusal | OcrUnanswered,
  ended: boolean,
): OcrWorkerAnswer | OcrWorkerRefused | StepFailed {
  if (answer.ok) {
    const { build, engine, page, lines, legibility, cap, measuredBy } = answer;
    // Only of a picture named beside a text does the engine state no letter, and that is no answer to a page.
    return cap === null || measuredBy === null
      ? failed("answer-unreadable", false)
      : { ok: true, build, engine, page, lines, legibility, cap, measuredBy };
  }
  return ocrRefused(answer, ended);
}

/** The OCR worker's refusal or failure, `ended` where the platform ended it on what it was asked. */
export function ocrRefused(answer: PageRefusal | OcrUnanswered, ended: boolean): OcrWorkerRefused | StepFailed {
  const by = {
    ok: false,
    build: "build" in answer ? answer.build : null,
    engine: "engine" in answer ? answer.engine : null,
  } as const;
  switch (answer.code) {
    case "not-legible":
      return { ...by, refused: "not-legible", code: answer.code, legibility: answer.legibility };
    case "nothing-read":
      return { ...by, refused: "nothing-read", code: answer.code, legibility: null };
    case "worker-unreachable":
      return failed(answer.code, true, ended);
    case "reading-failed":
      // It failed in its read of the file store, or in its own work.
      return answer.stage === "capture" ? notGiven(answer.code, true) : failed(answer.code, true);
    default:
      return PASSING.has(answer.code) || NOT_GIVEN.has(answer.code)
        ? workerFailed(answer.code)
        : { ...by, refused: "page-refused", code: answer.code, legibility: null };
  }
}

/** One step's answer, with what came beside it that a piece's landing needs. */
interface Obtained extends WithPiece {
  readonly answer: ReadingAnswer | null;
  /** The document went out of use, so the step waits for its release. */
  readonly withdrawn?: true;
}

const NOTHING: WithPiece = { digestChecked: null };

/** What one run holds of a document between its steps: the reader over its file. */
class Session {
  readonly #reader: LocalReader;
  readonly state: AcquisitionState;
  readonly ctx: CallContext;
  readonly row: DocumentRow;
  readonly work: Claimed;
  /** What the file was told to be, for a reading refused before any piece of it lands. */
  detected: Detected | null = null;

  constructor(state: AcquisitionState, ctx: CallContext, row: DocumentRow, work: Claimed) {
    this.state = state;
    this.ctx = ctx;
    this.row = row;
    this.work = work;
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    this.#reader = localReader({
      size: row.bytes,
      read: async (offset, length) => {
        if (length === 0) return new Uint8Array();
        const got = await readForUse(state.given.safety, ctx, row.document, null, { offset, length });
        if (!got.ok) throw new Error(`acquisition: a file could not be read (${got.code})`);
        return got.value.bytes;
      },
    });
  }

  release(): void {
    this.#reader.release();
  }

  /** Obtains what a step asks for. */
  async obtain(
    step: Exclude<ReadingStep, { ask: "land" } | { ask: "nothing" }>,
    gaveUp: readonly string[],
  ): Promise<Obtained> {
    switch (step.ask) {
      case "format":
      case "piece":
      case "structure":
      case "pages": {
        const answer = await this.#reader.answer(step);
        if (answer.to === "format" && answer.answer.ok) this.detected = answer.answer;
        return { ...NOTHING, answer };
      }
      case "pdf-worker": {
        const { pdf } = this.state.given;
        if (pdf === null || gaveUp.includes("pdf"))
          return { ...NOTHING, answer: { to: "pdf-worker", answer: failed("worker-unreachable", false) } };
        // Asked again for every call: a worker is given a file only while it is in use.
        const file = await this.#file();
        if (file === null) return { ...NOTHING, answer: null, withdrawn: true };
        if ("code" in file) return { ...NOTHING, answer: { to: "pdf-worker", answer: notGiven(file.code, true) } };
        const read = await pdf.readText({ ...file, from: step.from, count: step.count });
        const answer = read.ok
          ? ({ ok: true, build: read.build, pages: read.pages } as const)
          : read.code === "worker-unreachable"
            ? failed(read.code, true, await wasEnded(pdf, read))
            : workerFailed(read.code);
        return { ...NOTHING, answer: { to: "pdf-worker", answer } };
      }
      case "ocr-worker": {
        const { ocr } = this.state.given;
        if (ocr === null || gaveUp.includes("ocr"))
          return { ...NOTHING, answer: { to: "ocr-worker", answer: failed("worker-unreachable", false) } };
        const file = await this.#file();
        if (file === null) return { ...NOTHING, answer: null, withdrawn: true };
        if ("code" in file) return { ...NOTHING, answer: { to: "ocr-worker", answer: notGiven(file.code, true) } };
        const began = this.state.now();
        const read = await ocr.readPage({
          key: file.key,
          digest: file.digest as PageRequest["digest"],
          page: step.page,
        });
        if (read.ok) keepPace(this.state, "pace:page", this.state.now() - began);
        return {
          digestChecked: "digestChecked" in read ? read.digestChecked : null,
          answer: { to: "ocr-worker", answer: ocrAnswer(read, await wasEnded(ocr, read)) },
        };
      }
      case "transcriber":
        return this.#transcribe(step.pages);
      case "calibration": {
        const live = liveFor(this.state, step.engine, step.version);
        const calibration =
          live === null
            ? null
            : { id: live.calibration, letter: live.letter, measuredBy: `${live.probe} (${live.at})` };
        return { ...NOTHING, answer: { to: "calibration", answer: { ok: true, calibration } } };
      }
    }
  }

  /** The file as a worker is told of it, `null` where it is out of use, or why the storage could not say. */
  async #file(): Promise<{ readonly key: string; readonly digest: string } | { readonly code: string } | null> {
    const file = await objectForUse(this.state.given.safety, this.ctx, this.row.document, null);
    if (file.ok) return { key: file.value.key, digest: digestOf(this.row) };
    return file.code === "file_not_in_use" || file.code === "document_unknown" ? null : { code: file.code };
  }

  /** Has a model transcribe pages: it is given their pictures and nothing else of the document. */
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  async #transcribe(pages: readonly number[]): Promise<Obtained> {
    const { transcriber } = this.state.slots;
    const { what, asked } = this.work;
    const give = (answer: Extract<ReadingAnswer, { to: "transcriber" }>["answer"]): Obtained => ({
      ...NOTHING,
      answer: { to: "transcriber", answer },
    });
    if (transcriber === null || what?.what !== "transcription" || asked === null)
      return give(failed("no_transcriber", false));
    const made = await this.#picturesOf(pages);
    if (!made.ok)
      return made.code === "file_not_in_use" || made.code === "document_unknown"
        ? { ...NOTHING, answer: null, withdrawn: true }
        : give(notGiven(made.code, true));
    const pictures = made.value;
    if (pictures.length === 0) return give(failed("page-not-renderable", false));
    const ask = {
      document: this.row.document,
      pages: pictures.map(({ page }) => page),
      project: what.project,
      account: what.account,
    };
    const read = await transcriber.transcribe(this.ctx, { ...ask, member: asked.by }, pictures);
    if (!read.ok) return give(failed(read.code, read.again));
    const { model, version, pages: texts } = read.value;
    return give({ ok: true, model, version, pages: texts });
  }

  /** The pictures of the pages that can be made into one, each a file of its own; or the storage's refusal. A page is
   *  cut from its file, which is read whole only where that cannot be done. */
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  async #picturesOf(pages: readonly number[]): Promise<Outcome<readonly PagePicture[], string>> {
    const { state, ctx, row } = this;
    let refused: string | null = null;
    const readRange = async (offset: number, length: number): Promise<Uint8Array> => {
      const got = await readForUse(state.given.safety, ctx, row.document, null, { offset, length });
      if (got.ok) return got.value.bytes;
      refused = got.code;
      throw new Error(`acquisition: a file could not be read (${got.code})`);
    };
    const pictures: PagePicture[] = [];
    const keep = (page: number, made: PixelsMade | null): void => {
      if (made?.ok) pictures.push({ page, bytes: made.bytes, mediaType: made.mediaType });
    };
    const uncut: number[] = [];
    for (const page of pages) {
      const cut = await pageSource({ size: row.bytes, readRange }, page);
      if (refused !== null) return refuse(refused);
      if (cut.ok) keep(page, await pagePicture(await openPdf(cut.bytes), 0));
      else uncut.push(page);
    }
    if (uncut.length === 0) return accept(pictures);
    const whole = await readForUse(state.given.safety, ctx, row.document, null, { offset: 0, length: row.bytes });
    if (!whole.ok) return refuse(whole.code);
    const document = await openPdf(whole.value.bytes);
    if (document !== null) for (const page of uncut) keep(page, await pagePicture(document, page));
    else if (uncut.includes(0))
      keep(0, await picturePixels(whole.value.bytes, 0, { maxEdge: readBounds.ocr.picture_edge.standard }));
    return accept(pictures.sort((a, b) => a.page - b.page));
  }
}

type PixelsMade = Awaited<ReturnType<typeof pagePixels>> | Awaited<ReturnType<typeof picturePixels>>;

/** A page of a PDF as a picture, `null` where it has no such page. */
async function pagePicture(document: PdfDocument | null, page: number) {
  const facts = document === null ? null : await pageFacts(document, page);
  return facts === null ? null : pagePixels(facts, { allowTextPage: true });
}

/** Keeps the pace of a kind of step, by which the cost of reading again is told in seconds. */
export const keepPace = (state: AcquisitionState, pace: Pace, took: number): void =>
  void state.write(null, (tx) => setMark(tx, pace, meanOf(state.mark(pace), took)));

// ---- landing ----

const LOOKED: readonly BesideItem["of"][] = ["table", "image", "name", "link", "envelope", "active"];

const KIND_OF = {
  tables: "table",
  named: "name",
  images: "image",
  links: "link",
  envelope: "envelope",
  active: "active",
} as const satisfies Readonly<Record<string, BesideItem["of"]>>;

/** What the reading keeps of a piece of what stands beside the text, once the last has landed. A PDF's pictures are told
 *  by its pages, not by the list of them. */
function besideKept(piece: ReadingPiece, hasPages: boolean): BesideKept | null {
  const { structure } = piece;
  if (structure === null || !structure.ok || structure.end === null)
    return hasPages ? { properties: null, looked: ["image", "link"] } : null;
  const { unestablished, properties, facts } = structure.end;
  const missing = new Set<BesideItem["of"]>(unestablished.map((one) => KIND_OF[one]));
  if (facts.container === "pdf") missing.delete("image");
  return { properties, looked: LOOKED.filter((one) => !missing.has(one)) };
}

/** A piece of a web page without its links, said to be not looked for: which it makes, and where they lead, is
 *  capture's to tell. */
function withoutLinks(piece: ReadingPiece): ReadingPiece {
  const { structure } = piece;
  if (structure === null || !structure.ok) return piece;
  const { lists, end } = structure;
  return {
    ...piece,
    structure: {
      ...structure,
      lists: { ...lists, links: [] },
      end: end && { ...end, unestablished: [...end.unestablished, "links"] },
    },
  };
}

/** Lands a piece with the state it leaves, in one transaction. */
// canon:syd3dk — A reading, its state and its first batch land together, and until the last batch its state says how far it has got
function land(
  { state, row }: Session,
  work: Claimed,
  reading: ReadingId,
  given: ReadingPiece,
  after: ReadingState,
  beside: WithPiece,
): boolean {
  const format = given.first?.detection.format ?? readingRow(state, reading)?.profile?.format.format;
  const piece = format === "html" ? withoutLinks(given) : given;
  const isPages = work.what !== null && work.what.what !== "whole";
  // What a document is, judged from its first piece alone, before the transaction that keeps it.
  const profile = piece.first === null ? null : profileOf(state, row, piece.first, piece.classify);
  return state.write(null, (tx) => {
    if (!stillClaimed(state, work)) return false;
    const held = readingIn(tx, reading);
    if (isPages) landAgain(state, tx, work, row, held, piece, beside);
    else {
      landPiece(state, tx, work.document, reading, piece, beside);
      const from = documentRow(state, work.document)?.current ?? null;
      if (piece.kept.length > 0 && from !== null && from !== reading)
        copyPages(state, tx, work.document, from, reading, piece.kept);
      const first = piece.first;
      if (first !== null) {
        const title = first.title ?? first.head?.title ?? null;
        runIn(
          tx,
          sql`UPDATE ${READING} SET profile = ${writtenOrNull(profile)}, title = ${title === null ? null : formatTitle(title)}, pages = ${first.pageCount}, encoding = ${writtenOrNull(first.head?.encoding)}, dialect = ${writtenOrNull(first.head?.dialect)} WHERE reading = ${reading}`,
        );
        beginServing(state, tx, work, reading);
      }
      const kept = besideKept(piece, first !== null && first.head === null);
      if (kept !== null) runIn(tx, sql`UPDATE ${READING} SET beside = ${written(kept)} WHERE reading = ${reading}`);
      if (piece.classify !== null && first === null) {
        // A scan's first text comes only with its first page read, and tells what kind of document it is.
        const known = readingIn(tx, reading).profile;
        if (known !== null) {
          const format = known.format;
          const told = profileOf(state, row, { detection: detectionOf(format) }, piece.classify);
          runIn(
            tx,
            sql`UPDATE ${READING} SET profile = ${written({ ...known, kind: told.kind })} WHERE reading = ${reading}`,
          );
        }
      }
      runIn(
        tx,
        sql`UPDATE ${READING} SET chain = ${chainWritten(piece.chain)}, counts = ${written(piece.counters)} WHERE reading = ${reading}`,
      );
    }
    saveState(tx, work.document, reading, after);
    runIn(
      tx,
      sql`UPDATE ${WORK} SET progress = ${written(piece.progress)} WHERE document = ${work.document} AND kind = ${work.kind}`,
    );
    cameThrough(tx, work);
    return true;
  });
}

type Detected = Parameters<typeof profileOf>[2]["detection"];
const detectionOf = ({ format, unread, by, declared }: NonNullable<ReadingRow["profile"]>["format"]): Detected =>
  (format === null
    ? { ok: true, format, unread, by, declared }
    : { ok: true, format, variant: null, by, declared }) as Detected;

/** Has a document answer by a reading that has just begun to land, where it has no text of its own yet: a first one,
 *  or one of a document that was refused whole. One made beside a text that stands waits for its end. */
function beginServing(state: AcquisitionState, tx: Transaction, work: Claimed, reading: ReadingId): void {
  const held = readingRow(state, documentRow(state, work.document)?.current ?? null);
  if (held !== null && held.reading !== reading && held.state !== "refused") return;
  if (held !== null && held.reading !== reading)
    runIn(tx, sql`UPDATE ${READING} SET past = 1 WHERE reading = ${held.reading}`);
  runIn(tx, sql`UPDATE ${DOCUMENT} SET current = ${reading} WHERE document = ${work.document}`);
  state.following().index.current(tx, work.document, reading);
}

/** Lands pages read again: each takes the place of that page alone, as it lands. With the first text it gives, the
 *  reading of those pages becomes the document's, and holds all the pages it leaves as they were. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
// canon:322252 — Each later merge composes from the per-page statement the earlier merge made
function landAgain(
  state: AcquisitionState,
  tx: Transaction,
  work: Claimed,
  row: DocumentRow,
  reading: ReadingRow,
  piece: ReadingPiece,
  beside: WithPiece,
): void {
  const current = readingRow(state, documentRow(state, work.document)?.current ?? null);
  if (current === null) return;
  const gives = piece.pages.some((record) => record.unread === null && isMachine(record.producers));
  const isMine = current.reading === reading.reading;
  if (!gives && !isMine) {
    // Nothing was read of them, so the reading held stands, and says of each page why it is still unread.
    for (const record of piece.pages)
      runIn(
        tx,
        sql`UPDATE ${PAGE} SET record = ${written(record)} WHERE reading = ${current.reading} AND page = ${record.page}`,
      );
    return;
  }
  if (!isMine) takeOver(state, tx, current, reading.reading);
  const chainBefore = current.chain;
  landPiece(state, tx, work.document, reading.reading, piece, beside);
  runIn(
    tx,
    sql`UPDATE ${READING} SET chain = ${chainWritten(piece.chain)}, left_unread = ${written(leftUnread(tx, reading.reading, current.left?.rest ?? false))} WHERE reading = ${reading.reading}`,
  );
  const pages = piece.pages.filter((record) => record.unread === null).map(({ page }) => page);
  if (pages.length === 0) return;
  tellListener(state, tx, {
    document: work.document,
    capture: row.capture,
    before: { reading: current.reading, chain: chainBefore },
    now: { reading: reading.reading, chain: piece.chain },
    pages,
    pictures: [],
  });
}

/** Moves all that a document's reading holds under the reading of some of its pages made again, which is now the
 *  document's. The index is given the units under it where they are few, and else asks for them. */
function takeOver(state: AcquisitionState, tx: Transaction, from: ReadingRow, to: ReadingId): void {
  const { document } = from;
  runIn(
    tx,
    sql`UPDATE ${READING} SET (profile, title, pages, counts, words, encoding, dialect, totals, provenance, facts, beside, content, left_unread, tier) = (SELECT profile, title, pages, counts, words, encoding, dialect, totals, provenance, facts, beside, content, left_unread, tier FROM ${READING} f WHERE f.reading = ${from.reading}), producers = ${written(from.producers)}, state = 'held' WHERE reading = ${to}`,
  );
  runIn(tx, sql`UPDATE ${READING} SET past = 1, facts = NULL WHERE reading = ${from.reading}`);
  moveTo(tx, from.reading, to);
  runIn(tx, sql`UPDATE ${DOCUMENT} SET current = ${to} WHERE document = ${document}`);
  const { index } = state.following();
  const units = runIn(tx, sql`SELECT * FROM ${UNIT} WHERE reading = ${to} ORDER BY ord, sub LIMIT ${BATCH_UNITS + 1}`);
  if (units.length <= BATCH_UNITS && units.length > 0) index.take(tx, document, to, units.map(indexedOf));
  index.current(tx, document, to);
}

// ---- one reading, driven ----

/** What a run made of a document's reading: that it went on or ended, and there is more to do or not. */
export async function driveReading(
  state: AcquisitionState,
  ctx: CallContext,
  work: Claimed,
  until: number,
): Promise<void> {
  const row = documentRow(state, work.document);
  if (row === null || !inUse(state, ctx, work.document)) return letGo(state, work, null);
  const session = new Session(state, ctx, row, work);
  try {
    await drive(session, until);
  } finally {
    session.release();
  }
}

async function drive(session: Session, until: number): Promise<void> {
  const { state, ctx, row, work } = session;
  let tries = work.tries;
  let gaveUp = work.gaveUp;
  let ladder = savedState(state, row, work.reading);
  let { reading } = work as { reading: ReadingId | null };
  if (ladder === null || reading === null) {
    const begun = begin(state, row, work);
    if (typeof begun === "string") {
      // All it was asked for has landed, and the reading that holds it is the document's: only its end is missing.
      if (row.current !== null && row.current === work.reading)
        return finishPages(state, ctx, work, null, hasFailedEnd(work, tries));
      return stop(state, ctx, { ...work, reading: null }, begun);
    }
    ({ ladder, reading } = begun);
  }
  const mine: Claimed = { ...work, reading };
  let beside: WithPiece = NOTHING;
  // A program the platform ended counts as a try of the step it was at.
  let isEnded = work.cut;
  for (;;) {
    const step = nextStep(ladder);
    if (step.ask === "nothing") {
      const began = state.now() - Date.parse(readingRow(state, reading)?.began ?? "");
      const { pages } = readingRow(state, reading)?.row ?? {};
      if (work.what === null && work.tries === 0)
        keepPace(state, "pace:whole", Math.round(began / Math.max(1, Number(pages ?? 1))));
      const ending: Claimed = { ...mine, tries };
      const isGivenUp = hasFailedEnd(work, tries);
      // Should even what is left of the end not be written, it is tried again no oftener than daily.
      if (isGivenUp) putFarOff(state, ending, "reader-ended");
      return finish(session, ending, step.finished, isGivenUp);
    }
    if (step.ask === "land") {
      const after = await answerStep(ladder, { to: "land", n: step.piece.n });
      if (!after.ok) throw new Error("a piece landed is not the one the reading gave");
      if (!land(session, mine, reading, step.piece, after.state, beside)) return;
      ladder = after.state;
      beside = NOTHING;
      tries = 0;
      isEnded = false;
      // Only a piece landed keeps the state, so a run stops nowhere else.
      if (state.now() >= until) return letGo(state, mine, state.now());
      continue;
    }
    let obtained: Obtained;
    if (isEnded && tries >= STEP_TRIES)
      obtained = { ...NOTHING, answer: { to: step.ask, answer: failed("reader-ended", false, true) } as ReadingAnswer };
    else {
      if (!inUse(state, ctx, work.document)) return letGo(state, mine, null);
      obtained = await session.obtain(step, gaveUp);
    }
    if (obtained.withdrawn === true || obtained.answer === null) return letGo(state, mine, null);
    let { answer } = obtained;
    const passing = failureIn(answer);
    if (passing !== null) {
      // The file may have been withdrawn while it was read, which is no failure of the step.
      if (!inUse(state, ctx, work.document)) return letGo(state, mine, null);
      tries++;
      if (tries < STEP_TRIES) return putOff(state, mine, tries, passing.code);
      // Given up: the step's failure is stated, and a worker that does not answer is asked no more in this reading.
      const given = passing.unavailable ? notGiven(passing.code, false) : failed(passing.code, false, passing.ended);
      answer = { to: step.ask, answer: given } as ReadingAnswer;
      if (
        passing.code === "worker-unreachable" &&
        !passing.ended &&
        (step.ask === "pdf-worker" || step.ask === "ocr-worker")
      ) {
        gaveUp = [...gaveUp, step.ask === "ocr-worker" ? "ocr" : "pdf"];
        const list = written(gaveUp);
        state.write(null, (tx) =>
          runIn(
            tx,
            sql`UPDATE ${WORK} SET gave_up = ${list} WHERE document = ${work.document} AND kind = ${work.kind}`,
          ),
        );
      }
    }
    if (obtained.digestChecked !== null) beside = { digestChecked: obtained.digestChecked };
    const after = await answerStep(ladder, answer);
    if (!after.ok) throw new Error(`the answer to a step of a reading is to another (${step.ask})`);
    ladder = after.state;
    if (passing !== null) tries = 0;
    isEnded = false;
  }
}

/** Whether the end of a reading ended the program, or could not be written, as often as a step is tried. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
const hasFailedEnd = (work: Claimed, tries: number): boolean => work.cut && tries >= STEP_TRIES;

/** The failure of an answer that may pass on a later try, or `null` for any other answer. */
function failureIn({
  to,
  answer,
}: ReadingAnswer & { readonly answer?: unknown }): Pick<StepFailed, "code" | "ended" | "unavailable"> | null {
  if (to === "land" || typeof answer !== "object" || answer === null) return null;
  const { ok, again, code, ended, unavailable } = answer as Partial<Omit<StepFailed, "ok">> & { ok?: boolean };
  if (ok === true) {
    // The first piece may come with a structure whose source failed, which the reading asks for once more.
    const { structure } = answer as { structure?: { ok?: boolean; code?: string } | null };
    return structure?.ok === false && structure.code === "source-unreadable"
      ? { code: structure.code, ended: false, unavailable: true }
      : null;
  }
  if (again === true)
    return { code: code ?? "step-failed", ended: ended === true, ...(unavailable && { unavailable }) };
  return again === undefined && code === "source-unreadable" ? { code, ended: false, unavailable: true } : null;
}

const finish = (
  session: Session,
  work: Claimed,
  finished: FinishedReading,
  isGivenUp: boolean,
): Promise<void> | void => {
  const { state, ctx } = session;
  if (work.what !== null && work.what.what !== "whole") return finishPages(state, ctx, work, finished, isGivenUp);
  if (finished.stated === null) return endWhole(state, ctx, work, finished, isGivenUp);
  const reading = readingRow(state, work.reading);
  // A reading refused before any piece landed still says what its bytes were told to be.
  if (reading !== null && reading.profile === null) keepProfile(session, reading);
  const producers: readonly PageProducer[] = [thisProgram(state, null)];
  return endRefused(state, ctx, work, finished.stated, producers);
};

/** Keeps what a document's bytes were told to be where its reading was refused before a piece of it landed. A kind that
 *  could not be told is none. */
function keepProfile({ state, row, detected }: Session, reading: ReadingRow): void {
  const detection =
    detected ?? ({ ok: true, format: null, unread: null, by: "content", declared: "none" } as unknown as Detected);
  const profile = profileOf(state, row, { detection }, null);
  state.write(null, (tx) =>
    runIn(tx, sql`UPDATE ${READING} SET profile = ${written(profile)} WHERE reading = ${reading.reading}`),
  );
}

/** Ends a reading of some pages: one that gave text has become the document's with its first page, and what the document
 *  names is read again from all its text; one that gave none is an attempt that took no reading's place. `finished` is
 *  `null` for one begun again with nothing left to read. */
// canon:dr9exe — From capture to reading
async function finishPages(
  state: AcquisitionState,
  ctx: CallContext,
  work: Claimed,
  finished: FinishedReading | null,
  isGivenUp: boolean,
): Promise<void> {
  const row = documentRow(state, work.document);
  const held = readingRow(state, work.reading);
  const isMine = row !== null && held !== null && row.current === held.reading;
  const worked = isMine ? await workOut(state, ctx, work, row, held, null, isGivenUp) : null;
  if (isMine && worked === null) return;
  state.write(null, (tx) => {
    if (!stillClaimed(state, work)) return;
    const reading = readingIn(tx, String(work.reading));
    const current = documentRow(state, work.document)?.current;
    if (current !== reading.reading) {
      const code = whyNone(tx, String(current), work);
      runIn(
        tx,
        sql`UPDATE ${READING} SET state = 'failed', ended = ${state.instant()}, why = ${written({ why: "reader-failed", code })}, counts = ${written({ written: 0, skipped: 0, owed: 0, failed: 0 })} WHERE reading = ${reading.reading}`,
      );
      if (current !== null && current !== undefined)
        runIn(
          tx,
          sql`UPDATE ${READING} SET left_unread = ${written(leftUnread(tx, current, readingRow(state, current)?.left?.rest ?? false))} WHERE reading = ${current}`,
        );
      endFailed(state, tx, ctx, work, reading.reading);
      return;
    }
    const before = state.row(
      sql`SELECT reading FROM ${READING} WHERE document = ${work.document} AND past = 1 ORDER BY reading_no DESC LIMIT 1`,
    );
    runIn(
      tx,
      sql`UPDATE ${READING} SET ended = ${state.instant()}, left_unread = ${written(leftUnread(tx, reading.reading, reading.left?.rest ?? false))} WHERE reading = ${reading.reading}`,
    );
    if (finished !== null) {
      const { chain, tier, provenance, counters, words } = finished;
      const producers = provenance.producers.map(({ producer }) => producer);
      runIn(
        tx,
        sql`UPDATE ${READING} SET chain = ${chainWritten(chain)}, tier = ${tier}, provenance = ${written(provenance)}, producers = ${written(producers)}, counts = ${written(counters)}, words = ${written(words)}, compared = ${written(compareProvenance(reading.provenance, provenance))} WHERE reading = ${reading.reading}`,
      );
    }
    if (worked !== null) writeContent(state, tx, ctx, readingIn(tx, reading.reading), worked);
    ended(state, tx, ctx, work, reading.reading, (before?.reading ?? null) as ReadingId | null);
  });
}

/** Why the pages asked for gave nothing: the first one's own account. */
function whyNone(tx: Transaction, reading: string, { what }: Claimed): string {
  const [page] = what !== null && "pages" in what ? what.pages : [];
  const [row] =
    page === undefined ? [] : runIn(tx, sql`SELECT record FROM ${PAGE} WHERE reading = ${reading} AND page = ${page}`);
  const record = row === undefined ? null : json<PageRecord>(row.record);
  return record?.refusal ?? record?.unread ?? "nothing-read";
}

/** Ends a request that cannot begin any more, what it was asked of having changed. */
function stop(state: AcquisitionState, ctx: CallContext, work: Claimed, code: string): void {
  const reading = state.drawn("reading") as ReadingId;
  state.write(null, (tx) => {
    if (!stillClaimed(state, work)) return;
    runIn(
      tx,
      sql`INSERT INTO ${READING} (reading, document, purpose, state, began, ended, build, why, counts, asked_by, asked_at, asked_reason) VALUES (${reading}, ${work.document}, ${work.what?.what ?? "whole"}, 'failed', ${state.instant()}, ${state.instant()}, ${state.given.build}, ${written({ why: "reader-failed", code })}, ${written({ written: 0, skipped: 0, owed: 0, failed: 0 })}, ${work.asked?.by ?? null}, ${work.asked?.at ?? null}, ${work.asked?.reason ?? null})`,
    );
    endFailed(state, tx, ctx, work, reading);
  });
}
