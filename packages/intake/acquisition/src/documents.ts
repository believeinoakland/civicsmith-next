// A document's row and its readings' rows: where its text stands, by what reading, and what each reading was.

import type { Counters, PageProducer, ProvenanceCompared, StatedWhy, Tier } from "@civicsmith/found-reading";
import { type Chain, canonicalChain, readChain } from "@civicsmith/found-text-chain";
import type { InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  asFlag,
  asJson,
  flagIn,
  jsonIn,
  longJson,
  longOf,
  numberIn,
  putLong,
  putLongJson,
  runIn,
  type State,
  textIn,
} from "./state.ts";
import { DOCUMENT, LONG, READING } from "./tables.ts";

/** A document taken up. `waiting`: nothing has landed. `reading`: its first reading, or the first after a refusal, has
 *  landed something and goes on. `read` and `not_read`: that reading ended. `reading` names the reading that stands or
 *  goes on, or the one refused; `body` where its units stand, `null` where it has none. A request to read it again is
 *  not told here, but by `requests.ts`. */
export type DocumentRow = {
  readonly document: InformationId;
  readonly capture: Sha256Hex;
  readonly state: "waiting" | "reading" | "read" | "not_read";
  readonly reading: C.ReadingId | null;
  readonly body: number | null;
  readonly complete: C.TextComplete | null;
  readonly picturesUnread: boolean;
  readonly onlyPictures: boolean;
  readonly overLimit: boolean;
};
const documentIn = (row: Row): DocumentRow => ({
  document: String(row.document) as InformationId,
  capture: String(row.capture) as Sha256Hex,
  state: String(row.state) as DocumentRow["state"],
  reading: textIn(row.reading) as C.ReadingId | null,
  body: numberIn(row.body),
  complete: textIn(row.complete) as C.TextComplete | null,
  picturesUnread: flagIn(row.pictures_unread),
  onlyPictures: flagIn(row.only_pictures),
  overLimit: flagIn(row.over_limit),
});
export function documentRow(state: State, document: string): DocumentRow | null {
  const row = state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  return row === null ? null : documentIn(row);
}
/** The text that stands for a document, by its row alone: neither a reading that goes on beside it nor one that failed says
 *  anything of it. `null` where nothing has landed, or it was refused whole. Whether it may be told is `textHeld`'s to say. */
export type StandingText = { readonly reading: C.ReadingId; readonly body: number };
export const standingText = (row: DocumentRow | null): StandingText | null =>
  row === null || row.body === null || row.reading === null ? null : { reading: row.reading, body: row.body };
/** Whether the reading that a document's row tells of has ended, whatever was asked for since (`firstEnded`). */
export const hasEnded = (row: DocumentRow | null): boolean => row?.state === "read" || row?.state === "not_read";
/** Takes a document up, once: a second time changes nothing. */
export const takeUp = (tx: Transaction, document: string, capture: Sha256Hex): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT} (document, capture, state) VALUES (${document}, ${capture}, 'waiting') ON CONFLICT (document) DO NOTHING`,
  );
/** Writes where a document's text stands. `standsNow` (`units.ts`) alone calls it, and what gives a text up: that
 *  of a register's kept file (`standing/leaving.ts`), and one read of altered bytes (`standing/anew.ts`). */
export const writeStands = (
  tx: Transaction,
  document: string,
  now: Pick<DocumentRow, "state" | "reading" | "body">,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET state = ${now.state}, reading = ${now.reading}, body = ${now.body} WHERE document = ${document}`,
  );
/** Writes how whole a document's text is, `null` where it has none. `judgeComplete` and `standsNow` alone call it, and
 *  what gives a text up. */
export const writeComplete = (
  tx: Transaction,
  document: string,
  now: Pick<DocumentRow, "complete" | "picturesUnread" | "onlyPictures" | "overLimit"> | null,
): void =>
  void runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET complete = ${now?.complete ?? null}, pictures_unread = ${asFlag(now?.picturesUnread === true)}, only_pictures = ${asFlag(now?.onlyPictures === true)}, over_limit = ${asFlag(now?.overLimit === true)} WHERE document = ${document}`,
  );
/** How the capture stands after an attempt, as a look at it says: by the document's row and never by how the attempt
 *  went, so it is asked once `judgeComplete` has written that. */
export function lookStands(row: DocumentRow): C.TextLookStands {
  if (row.state === "not_read") return "no_text_possible";
  if (row.complete === "whole") return "whole";
  if (row.complete === "partial") return "part";
  if (row.complete === "none") return "holds_no_text";
  throw new TypeError("acquisition: a look was asked for of a text nobody has judged");
}
/** The number of a new body of the document's. */
export function newBody(tx: Transaction, document: string): number {
  const [row] = runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET body_next = body_next + 1 WHERE document = ${document} RETURNING body_next - 1 AS body`,
  );
  if (row === undefined) throw new TypeError("acquisition: a body was asked for of a document not taken up");
  return Number(row.body);
}

// ---- readings ----

/** A reading. `stands`: `landing`, it goes on and has taken no reading's place yet; `current`, the one the document's row
 *  names, a first one that still goes on among them; `past`; or `failed`, an attempt that ended in nothing, as one
 *  refused whole. The row of the document decides, and `standsNow` has this follow. How whole it was is `completeOf`'s
 *  to say. `asked` is written as it ends, never before: until then
 *  who asked is on the request, which doesn't travel; and of pages read into the body that stands
 *  at each landing, with `ended`, since the reading is the document's from the first of them on. */
export type ReadingRow = {
  readonly n: number;
  readonly reading: C.ReadingId;
  readonly document: InformationId;
  readonly body: number | null;
  readonly stands: "landing" | "current" | "past" | "failed";
  readonly what: "first" | "whole" | "pages" | "transcription";
  readonly began: Instant;
  readonly ended: Instant | null;
  readonly build: string | null;
  /** Of a past reading alone. */
  readonly completeThen: C.TextComplete | null;
  readonly tier: Tier | null;
  readonly counts: Counters;
  readonly words: { readonly read: number; readonly total: number | null };
  readonly why: AsData<StatedWhy> | null;
  readonly asked: C.ReadingAsked | null;
};
const NOTHING_READ = { written: 0, skipped: 0, owed: 0, failed: 0 } as const;
const readingIn = (row: Row): ReadingRow => ({
  n: Number(row.n),
  reading: String(row.reading) as C.ReadingId,
  document: String(row.document) as InformationId,
  body: numberIn(row.body),
  stands: String(row.stands) as ReadingRow["stands"],
  what: String(row.what) as ReadingRow["what"],
  began: String(row.began) as Instant,
  ended: textIn(row.ended) as Instant | null,
  build: textIn(row.build),
  completeThen: textIn(row.complete_then) as C.TextComplete | null,
  tier: numberIn(row.tier) as Tier | null,
  counts: jsonIn<Counters>(row.counts) ?? NOTHING_READ,
  words: jsonIn<ReadingRow["words"]>(row.words) ?? { read: 0, total: null },
  why: jsonIn(row.why),
  asked: jsonIn(row.asked),
});
export function readingRow(state: State, reading: string): ReadingRow | null {
  const row = state.row(sql`SELECT * FROM ${READING} WHERE reading = ${reading}`);
  return row === null ? null : readingIn(row);
}
/** A document's readings that ended, newest first, from before the number given. */
export const readingsBefore = (state: State, document: string, before: number, most: number): readonly ReadingRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${READING} WHERE document = ${document} AND ended IS NOT NULL AND n < ${before} ORDER BY n DESC LIMIT ${most}`,
    )
    .map(readingIn);
/** The last reading that stood for a document and stands no longer, `null` for none. */
export function lastPast(state: State, document: string): C.ReadingId | null {
  const row = state.row(
    sql`SELECT reading FROM ${READING} WHERE document = ${document} AND stands = 'past' AND ended IS NOT NULL ORDER BY n DESC LIMIT 1`,
  );
  return textIn(row?.reading) as C.ReadingId | null;
}
/** The readings of a first reading that goes on which landed something, each with its body, newest first: more than one
 *  where its saved state was lost and it was begun again. One read of bytes that proved altered has no body any more
 *  (`startAnew`), and is none of them. */
export const landedFirst = (state: State, document: string): readonly StandingText[] =>
  state
    .rows(
      sql`SELECT reading, body FROM ${READING} WHERE document = ${document} AND ended IS NULL AND body IS NOT NULL AND stands IN ('current', 'past') ORDER BY n DESC`,
    )
    .map((row) => ({ reading: String(row.reading) as C.ReadingId, body: Number(row.body) }));
/** How whole a reading that ended was: the current one's as the document's row says it now, a picture read since among
 *  it; a past one's as that stood when another took its place; `stated` for an attempt that ended in nothing. */
export function completeOf(state: State, one: ReadingRow): C.TextComplete | "stated" {
  if (one.stands === "failed") return "stated";
  const complete = one.stands === "past" ? one.completeThen : documentRow(state, one.document)?.complete;
  if (complete === null || complete === undefined) throw new TypeError("acquisition: a reading was never judged");
  return complete;
}
export type NewReading = Pick<ReadingRow, "document" | "body" | "what" | "began" | "build"> & {
  /** `failed` for an attempt whose row is written only as it ends in nothing. */
  readonly stands: "landing" | "failed";
};
/** Writes a reading's row, and answers its new id. It becomes the document's by `standsNow`. */
export function addReading(state: State, tx: Transaction, made: NewReading): C.ReadingId {
  const reading = state.opaque() as C.ReadingId;
  runIn(
    tx,
    sql`INSERT INTO ${READING} (reading, document, body, stands, what, began, build) VALUES (${reading}, ${made.document}, ${made.body}, ${made.stands}, ${made.what}, ${made.began}, ${made.build})`,
  );
  return reading;
}
/** Changes the fields given of a reading's row, and leaves the others. Of `stands` it writes `failed` alone. */
export function changeReading(
  state: State,
  tx: Transaction,
  reading: string,
  to: Partial<Pick<ReadingRow, "body" | "ended" | "tier" | "counts" | "words" | "why" | "asked">> & {
    readonly stands?: "failed";
  },
): void {
  const held = readingRow(state, reading);
  if (held === null) throw new TypeError("acquisition: a reading to change is not held");
  const now = { ...held, ...to };
  runIn(
    tx,
    sql`UPDATE ${READING} SET body = ${now.body}, stands = ${now.stands}, ended = ${now.ended}, tier = ${now.tier}, counts = ${asJson(now.counts)}, words = ${asJson(now.words)}, why = ${now.why === null ? null : asJson(now.why)}, asked = ${now.asked === null ? null : asJson(now.asked)} WHERE reading = ${reading}`,
  );
}

const ofReading = (document: string, reading: string) => ({ document, body: null, owner: `reading:${reading}` });
/** A reading's chain, `null` where it read no text. It is stored in its canonical form, over which passages are
 *  addressed, and read back by `readChain`, never by a cast. */
export function chainOf(state: State, document: string, reading: string): Chain | null {
  const held = longOf(state, LONG, document, `reading:${reading}`, "chain");
  return held === null ? null : chainRead(held);
}
export const chainRead = (canonical: string): Chain => {
  const read = readChain(JSON.parse(canonical));
  if (!read.ok) throw new TypeError("acquisition: a chain held does not read");
  return read.chain;
};
export const putChain = (state: State, tx: Transaction, document: string, reading: string, chain: Chain | null): void =>
  putLong(state, tx, LONG, ofReading(document, reading), "chain", chain && canonicalChain(chain));

/** What else is long of a reading. `provenance` is found/reading's own record, as plain data. */
export type ReadingLong = {
  readonly provenance: unknown;
  readonly compared: AsData<ProvenanceCompared>;
  readonly producers: readonly AsData<PageProducer>[];
};
export const readingLong = <K extends keyof ReadingLong>(
  state: State,
  document: string,
  reading: string,
  name: K,
): ReadingLong[K] | null => longJson<ReadingLong[K]>(state, LONG, document, `reading:${reading}`, name);
export const putReadingLong = <K extends keyof ReadingLong>(
  state: State,
  tx: Transaction,
  document: string,
  reading: string,
  name: K,
  value: ReadingLong[K] | null,
): void => putLongJson(state, tx, LONG, ofReading(document, reading), name, value);
