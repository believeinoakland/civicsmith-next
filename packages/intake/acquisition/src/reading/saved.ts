// A reading in progress as it is kept between steps: the ladder's row, the state of `found/reading`'s machine, and what
// passes through our hands on the way to the piece it belongs to.
import { type Detection } from "@civicsmith/found-formats";
import {
  type OcrWorkerRefused,
  type PageProducer,
  type ReadingState,
  readState,
  type StepFailed,
  stateJson,
} from "@civicsmith/found-reading";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { type Held, isOurs } from "../queue.ts";
import { type LadderRow, ladderRow } from "../requests.ts";
import { asJson, longJson, longOf, putLong, putLongJson, runIn, type State } from "../state.ts";
import { LADDER, LADDER_PART } from "../tables.ts";
import { accept, BATCH_BYTES, PART_CHARACTERS } from "../values.ts";
import type { Boxes } from "./pdf.ts";

/** What a reading began as. `lands`: `first`, into a body of its own that stands from its first piece; `beside`, into
 *  one that waits for its end; `pages`, into the body that stands. `held` is the reading, and its body, whose pages an
 *  engine or a model read are kept; `before` the reading that stood as this one began, `null` for a first. */
export type Input = {
  readonly lands: "first" | "beside" | "pages";
  readonly what: "first" | "whole" | "pages" | "transcription";
  readonly pages: readonly number[];
  readonly held: { readonly reading: C.ReadingId; readonly body: number } | null;
  readonly before: C.ReadingId | null;
};
/** What is passed on beside the machine's state. The first four go with the next piece that lands: whether the file was
 *  held to its digest, by page; the links and pictures of a range of pages; and which of the pictures are drawn in the
 *  page's own marks. `images` are an office file's pictures, and `isLinked` says that it shows one it doesn't hold;
 *  `missed` is the kinds of thing that a range of a PDF's pages did not list; `hidden` how many of the things a workbook
 *  hides landed.
 *  `ocrDown` and `pdfDown` are what a worker answered that holds for every page left, so that it is asked no more, and
 *  `fileDown` why the file itself gives none. Of a PDF read a page at a time (`isInPages`), `boxes` are its pages'
 *  boxes, and `pageDown` the last page that could not be read, which is not tried again as its range is asked for in
 *  halves. */
export type Carried = {
  readonly digestChecked: readonly (readonly [page: number, checked: boolean | null])[];
  readonly links: readonly C.BesideItem[];
  readonly painted: readonly C.BesideItem[];
  readonly inline: readonly string[];
  readonly detection: Extract<Detection, { readonly ok: true }> | null;
  readonly images: readonly { readonly part: Sha256Hex; readonly ref: string; readonly mime: string }[];
  readonly isLinked: boolean;
  readonly missed: readonly C.BesideItem["of"][];
  readonly hidden: number | "told";
  /** The codes of notes told already: one of the whole document is noted again with each range. */
  readonly noted: readonly string[];
  readonly tried: readonly PageProducer[];
  readonly ocrDown: OcrWorkerRefused | StepFailed | null;
  readonly pdfDown: StepFailed | null;
  readonly fileDown: StepFailed | null;
  readonly isInPages: boolean;
  readonly boxes: Boxes;
  readonly pageDown: { readonly page: number; readonly answer: StepFailed } | null;
  /** The last failure of a step, and whether any step was tried as often as it may be. */
  readonly failed: string | null;
  readonly isSpent: boolean;
  /** A model's call was cut off, so nothing more is asked of it. */
  readonly isCutOff: boolean;
  /** The build that laid out the piece of which some batches have landed: another may lay it out otherwise. */
  readonly laidBy: string | null;
  /** What only the end gives the body is in it. */
  readonly isClosed: boolean;
  /** The code by which the reading was given up, where only its end is left. */
  readonly stopped: string | null;
};
const NOTHING: Carried = {
  digestChecked: [],
  links: [],
  painted: [],
  inline: [],
  detection: null,
  images: [],
  isLinked: false,
  missed: [],
  hidden: 0,
  noted: [],
  tried: [],
  ocrDown: null,
  pdfDown: null,
  fileDown: null,
  isInPages: false,
  boxes: [],
  pageDown: null,
  failed: null,
  isSpent: false,
  isCutOff: false,
  laidBy: null,
  isClosed: false,
  stopped: null,
};

/** `landed` is -1 before the first piece. `isSaved`: the machine's state is the one stored. */
export type Ladder = LadderRow & {
  readonly input: Input;
  readonly machine: ReadingState;
  readonly carried: Carried;
  readonly isSaved: boolean;
};
/** Where a state is stored: under one of two names in turn, in chunks, so that one too large for a transaction is written
 *  whole before the row turns to it. */
type Stored = { readonly slot: 0 | 1; readonly chunks: number };
const OWNER = "ladder";
const chunkName = (slot: number, chunk: number): string => `state:${slot}:${chunk}`;
const partOf = (document: string) => ({ document, body: null, owner: OWNER });

/** A ladder's row with what it began as; `machine` is `null` where what is stored is no state to go on from. */
export type Found = Omit<Ladder, "machine"> & { readonly machine: ReadingState | null };
export function savedOf(state: State, document: string, capture: Sha256Hex): Found | null {
  const row = ladderRow(state, document);
  const held = state.row(sql`SELECT input FROM ${LADDER} WHERE document = ${document}`);
  if (row === null || held === null) return null;
  const input = JSON.parse(String(held.input)) as Input;
  const carried = { ...NOTHING, ...longJson<Partial<Carried>>(state, LADDER_PART, document, OWNER, "carried") };
  // Under another build the batches left of a piece might be others than those that have not landed.
  const isLaidOut = row.batch === 0 || carried.laidBy === state.given.build;
  return { ...row, input, carried, machine: isLaidOut ? machineOf(state, document, capture) : null, isSaved: true };
}
function machineOf(state: State, document: string, capture: Sha256Hex): ReadingState | null {
  const stored = storedOf(state, document);
  if (stored === null) return null;
  const chunks = Array.from({ length: stored.chunks }, (_, i) =>
    longOf(state, LADDER_PART, document, OWNER, chunkName(stored.slot, i)),
  );
  if (chunks.includes(null)) return null;
  const read = readState(JSON.parse(chunks.join("")), capture as string as Parameters<typeof readState>[1]);
  return read.ok ? read.state : null;
}
const storedOf = (state: State, document: string): Stored | null =>
  longJson<Stored>(state, LADDER_PART, document, OWNER, "stored");

/** A state ready for the transaction that turns to it. */
export type Ready = Stored & { readonly machine: ReadingState; readonly last: string };
/** Stores all of a state but its last chunk, each in a transaction of its own; `null` where the claim was lost. */
export function readied(state: State, held: Held, machine: ReadingState): Ready | null {
  const { document } = held;
  const chunks = chunksOf(asJson(stateJson(machine)));
  const slot = storedOf(state, document)?.slot === 0 ? 1 : 0;
  const last = chunks.pop() ?? "";
  for (const [i, chunk] of chunks.entries()) {
    const done = state.transact(null, (tx) => {
      if (!isOurs(state, held)) return accept(false);
      putLong(state, tx, LADDER_PART, partOf(document), chunkName(slot, i), chunk);
      return accept(true);
    });
    if (!done.ok || !done.value) return null;
  }
  return { slot, chunks: chunks.length + 1, machine, last };
}
/** The last chunk is small, since it lands with a batch. */
function chunksOf(json: string): string[] {
  const chunks: string[] = [];
  let from = 0;
  while (json.length - from > PART_CHARACTERS) {
    let to = Math.min(from + Math.floor(BATCH_BYTES / 3), json.length);
    const last = json.charCodeAt(to - 1);
    if (to < json.length && last >= 0xd800 && last <= 0xdbff) to -= 1;
    chunks.push(json.slice(from, to));
    from = to;
  }
  return [...chunks, json.slice(from)];
}

export type Begun = Pick<Ladder, "reading" | "body" | "began" | "input" | "carried"> & {
  readonly document: Id<string>;
  readonly progress: LadderRow["progress"];
};
export const carriedNothing = NOTHING;
/** Writes a new ladder, in place of the one before; without a state, one that can only end. */
export function putLadder(state: State, tx: Transaction, one: Begun, ready: Ready): Ladder;
export function putLadder(state: State, tx: Transaction, one: Begun, ready: Ready | null): Found;
export function putLadder(state: State, tx: Transaction, one: Begun, ready: Ready | null): Found {
  const { document, reading, body, began, input, progress, carried } = one;
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${LADDER} (document, reading, body, began, input, revision, landed, batch, progress) VALUES (${document}, ${reading}, ${body}, ${began}, ${asJson(input)}, 1, -1, 0, ${asJson(progress)})`,
  );
  if (ready === null) runIn(tx, sql`DELETE FROM ${LADDER_PART} WHERE document = ${document}`);
  else putStored(state, tx, document, ready);
  putLongJson(state, tx, LADDER_PART, partOf(document), "carried", carried);
  return {
    reading,
    body,
    began,
    input,
    progress,
    carried,
    revision: 1,
    landed: -1,
    batch: 0,
    machine: ready?.machine ?? null,
    isSaved: true,
  };
}
function putStored(state: State, tx: Transaction, document: string, { slot, chunks, last }: Ready): void {
  putLong(state, tx, LADDER_PART, partOf(document), chunkName(slot, chunks - 1), last);
  const stored: Stored = { slot, chunks };
  putLongJson(state, tx, LADDER_PART, partOf(document), "stored", stored);
}
/** Whether the ladder in hand is the one stored: a late double finds another revision, and writes nothing. */
export const isCurrent = (state: State, document: string, { revision }: Pick<Ladder, "revision">): boolean =>
  ladderRow(state, document)?.revision === revision;
/** Writes how far the ladder has come, and answers it so. Without a state made ready the stored one stands. */
export function saveLadder<L extends Found>(
  state: State,
  tx: Transaction,
  document: string,
  ladder: L,
  to: Partial<Pick<Ladder, "landed" | "batch" | "progress" | "carried">>,
  ready: Ready | null,
): L {
  const now = { ...ladder, ...to, revision: ladder.revision + 1 };
  runIn(
    tx,
    sql`UPDATE ${LADDER} SET revision = ${now.revision}, landed = ${now.landed}, batch = ${now.batch}, progress = ${asJson(now.progress)} WHERE document = ${document}`,
  );
  if (to.carried !== undefined) putLongJson(state, tx, LADDER_PART, partOf(document), "carried", to.carried);
  if (ready === null) return now;
  putStored(state, tx, document, ready);
  return { ...now, machine: ready.machine, isSaved: true };
}
export function dropLadder(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${LADDER_PART} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${LADDER} WHERE document = ${document}`);
}
