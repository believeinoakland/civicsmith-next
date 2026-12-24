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
import { DOCUMENT, LONG, READING, UNIT, UNREAD } from "./tables.ts";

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
/** Takes a document up, once: a second time changes nothing. */
export const takeUp = (tx: Transaction, document: string, capture: Sha256Hex): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT} (document, capture, state) VALUES (${document}, ${capture}, 'waiting') ON CONFLICT (document) DO NOTHING`,
  );
/** Says where a document's text stands from this commit on. The index is told by `standsNow` (`units.ts`), and how much
 *  was read by `judgeComplete`. */
export const stands = (tx: Transaction, document: string, now: Pick<DocumentRow, "state" | "reading" | "body">): void =>
  void runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET state = ${now.state}, reading = ${now.reading}, body = ${now.body} WHERE document = ${document}`,
  );
/** The number of a new body of the document's. */
export function newBody(tx: Transaction, document: string): number {
  const [row] = runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET body_next = body_next + 1 WHERE document = ${document} RETURNING body_next - 1 AS body`,
  );
  if (row === undefined) throw new TypeError("acquisition: a body was asked for of a document not taken up");
  return Number(row.body);
}

/** Works out anew how much of the document was read, from what stands unread in its body and from nothing else, and says
 *  so on its row. It is called in every commit that changes what is unread of a body that stands: one that ends a
 *  reading, lands a page read again or gives a picture's words. */
export function judgeComplete(state: State, tx: Transaction, document: string): void {
  const row = documentRow(state, document);
  if (row === null || row.body === null) return;
  const found = state.row(
    sql`SELECT count(*) AS items, coalesce(max(pictures), 0) AS pictures, coalesce(max(others), 0) AS others, coalesce(max(over_limit), 0) AS over_limit FROM ${UNREAD} WHERE document = ${document} AND body = ${row.body}`,
  );
  const hasUnits = state.row(sql`SELECT 1 FROM ${UNIT} WHERE document = ${document} AND body = ${row.body} LIMIT 1`);
  const isPartial = Number(found?.items ?? 0) > 0;
  const complete: C.TextComplete = isPartial ? "partial" : hasUnits === null ? "none" : "whole";
  const pictures = flagIn(found?.pictures);
  runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET complete = ${complete}, pictures_unread = ${asFlag(pictures)}, only_pictures = ${asFlag(pictures && !flagIn(found?.others))}, over_limit = ${asFlag(flagIn(found?.over_limit))} WHERE document = ${document}`,
  );
}

// ---- readings ----

/** A reading. `stands`: `landing`, it goes on, in the body that stands or beside it; `current`; `past`; or `failed`, an
 *  attempt that ended in nothing and took no reading's place. `asked` is written as it ends, never before: until then
 *  who asked is on the request, which doesn't travel. */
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
  readonly complete: C.TextComplete | "stated" | null;
  readonly tier: Tier | null;
  readonly machineRead: boolean;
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
  complete: textIn(row.complete) as ReadingRow["complete"],
  tier: numberIn(row.tier) as Tier | null,
  machineRead: flagIn(row.machine_read),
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
export type NewReading = Pick<ReadingRow, "document" | "body" | "stands" | "what" | "began" | "build">;
/** Writes a reading's row, and answers its new id. */
export function addReading(state: State, tx: Transaction, made: NewReading): C.ReadingId {
  const reading = state.opaque() as C.ReadingId;
  runIn(
    tx,
    sql`INSERT INTO ${READING} (reading, document, body, stands, what, began, build) VALUES (${reading}, ${made.document}, ${made.body}, ${made.stands}, ${made.what}, ${made.began}, ${made.build})`,
  );
  return reading;
}
/** Changes the fields given of a reading's row, and leaves the others. */
export function changeReading(
  state: State,
  tx: Transaction,
  reading: string,
  to: Partial<Omit<ReadingRow, "n" | "reading" | "document" | "what" | "began" | "build">>,
): void {
  const held = readingRow(state, reading);
  if (held === null) throw new TypeError("acquisition: a reading to change is not held");
  const now = { ...held, ...to };
  runIn(
    tx,
    sql`UPDATE ${READING} SET body = ${now.body}, stands = ${now.stands}, ended = ${now.ended}, complete = ${now.complete}, tier = ${now.tier}, machine_read = ${asFlag(now.machineRead)}, counts = ${asJson(now.counts)}, words = ${asJson(now.words)}, why = ${now.why === null ? null : asJson(now.why)}, asked = ${now.asked === null ? null : asJson(now.asked)} WHERE reading = ${reading}`,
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
