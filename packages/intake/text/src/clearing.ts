// What goes of a text: some of its units, all of it, and what is told of that. Nothing here goes without the index
// being told; what another text of the document has too, under the same numbers, stays there.
import { type CaptureFeedPosition, filesArrived, holdersOf } from "@civicsmith/intake-capture";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keptCopies } from "./asking.ts";
import { accountOf, BATCH, producersOf, wordsRead } from "./held.ts";
import { completeOf } from "./missing.ts";
import { type Body, LandingHold, State, Writing } from "./state.ts";
import {
  BODY,
  ENDED,
  KEPT_COPY,
  KEPT_COPY_OF,
  LANDING,
  OF_BODY,
  PAGE,
  PAGE_PAST,
  PICTURE_TRY,
  READING,
  TABLES,
  UNIT,
} from "./tables.ts";
import { accept, packed, refuse } from "./values.ts";

/** A text as its row stands now. */
export function textAt(state: State, body: Body): Body {
  const now = state.bodiesOf(body.document).find((one) => one.body === body.body);
  if (now === undefined) throw new Error("text: a text is gone that is still written");
  return now;
}

/** Tells the index of units that are gone. */
export function dropFromIndex(w: Writing, rows: readonly Row[]): void {
  const units = rows.map(({ n }) => n as unknown as C.UnitNumber);
  for (let i = 0; i < units.length; i += BATCH) w.index.drop(w.theirs, w.document, units.slice(i, i + BATCH));
}
/** Takes a page's own words from a text. */
export function dropUnits(w: Writing, body: Body, page: number): void {
  const other = w.state.bodiesOf(w.document).find((one) => one.told && one.body !== body.body) ?? body;
  dropFromIndex(
    w,
    w.run(
      sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${page} AND at_seq = 0 AND page = ${page} AND (${other.body} = ${body.body} OR n NOT IN (SELECT n FROM ${UNIT[other.side]} WHERE body = ${other.body}))`,
    ),
  );
  w.run(
    sql`DELETE FROM ${UNIT[body.side]} WHERE body = ${body.body} AND seq = ${page} AND at_seq = 0 AND page = ${page}`,
  );
}
/** Takes a text away whole, and the account of a reading that never ended with it. `stays` is the text that some of its
 *  units may stand in too. */
export function dropText(w: Writing, body: Body, stays: Body | null = null): void {
  const units = w.run(
    stays === null
      ? sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body}`
      : sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body} AND n NOT IN (SELECT n FROM ${UNIT[stays.side]} WHERE body = ${stays.body})`,
  );
  dropFromIndex(w, units);
  for (const table of OF_BODY) w.run(sql`DELETE FROM ${table[body.side]} WHERE body = ${body.body}`);
  w.run(sql`DELETE FROM ${BODY[body.side]} WHERE body = ${body.body}`);
  w.run(sql`DELETE FROM ${READING.waiting} WHERE reading = ${body.reading}`);
}
/** Takes away what is nobody's of a document: a text neither told nor the landing's, and one read of bytes that may
 *  have been others, which the index then answers from no more. */
export function clearLeftOver(w: Writing, landing: Body): void {
  for (const one of w.state.bodiesOf(w.document)) {
    if (one.body === landing.body) continue;
    const unsound = w.state.isUnsound(w.document, one.begun);
    if (one.side === "held" && unsound) clearHeld(w, one);
    else if (one.side === "waiting" && (unsound || !one.told)) dropText(w, one, w.state.told(w.document));
    if (unsound && one.told) w.index.current(w.theirs, w.document, null);
  }
}
/** Clears the text a document holds, and tells what was cited from it. Nothing is kept of what its pictures were asked,
 *  since the engine was given the same bytes. */
export function clearHeld(w: Writing, body: Body): void {
  const { why, chain } = accountOf(w.state, body);
  if (why === null) {
    leavePast(w, body, body.reading, null);
    const before = { reading: body.reading, chain };
    const pictures = [...wordsRead(w.state, body).values()].map((read) => ({
      place: read.unit.place,
      before: read.chain,
      now: null,
    }));
    w.listener(w.theirs, { document: w.document, capture: body.capture, before, now: null, pages: null, pictures });
    tellEnded(w, null, body.reading);
  }
  dropText(w, body);
  w.run(sql`DELETE FROM ${PICTURE_TRY} WHERE document = ${w.document}`);
  // A reading of some of its pages that gave no word yet goes with it, and what it tried.
  w.run(
    sql`DELETE FROM ${PAGE_PAST} WHERE reading IN (SELECT reading FROM ${READING.held} WHERE document = ${w.document} AND n IS NULL)`,
  );
  w.run(sql`DELETE FROM ${READING.held} WHERE document = ${w.document} AND n IS NULL`);
}

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export const voidText: typeof C.voidText = (landing, tx, document) => {
  const state = LandingHold.of(landing);
  const w = new Writing(state, tx, document);
  w.run(sql`DELETE FROM ${LANDING} WHERE document = ${document}`);
  const bodies = state.bodiesOf(document);
  for (const body of bodies) if (body.side === "held") clearHeld(w, body);
  for (const body of bodies) if (body.side === "waiting") dropText(w, body);
  // What was refused whole, or had given no word, was never named to the index.
  if (bodies.length > 0 && state.index !== null) w.index.current(tx, document, null);
};

/** The most files asked for at once. */
const FILES = 500;
/** The digest of each document's own file: by what was read of it, or, for one never read, by the files that came in,
 *  which are walked until each is found. One whose file isn't held whole has none. */
function filesOf(state: State, documents: readonly string[]): ReadonlyMap<string, Sha256Hex> {
  const files = new Map<string, Sha256Hex>();
  for (const document of documents) {
    const [read] = state.rows(
      sql`SELECT capture FROM ${READING.held} WHERE document = ${document} UNION SELECT capture FROM ${READING.waiting} WHERE document = ${document} LIMIT 1`,
    );
    if (read !== undefined) files.set(document, read.capture as Sha256Hex);
  }
  const unread = new Set(documents.filter((document) => !files.has(document)));
  for (let after: CaptureFeedPosition | null = null; unread.size > 0; ) {
    const page = filesArrived(state.given.capturing, after, FILES);
    if (page.files.length === 0) break;
    for (const { is, document, capture } of page.files)
      if (is === "document" && unread.delete(document)) files.set(document, capture);
    after = page.next;
  }
  return files;
}
/** Writes down, before anything of a document goes, which other held copies of its file have a text of it that is kept
 *  inside the team. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function handOnKept(w: Writing): void {
  const { state, document } = w;
  const copies = keptCopies(state);
  const had = copies.get(document);
  // Until the slot is filled nothing says which texts are kept, so all are.
  const isKept = state.kept === null || (state.kept()?.(document) ?? null) !== null;
  if (had === undefined && !isKept) return;
  const file = filesOf(state, [document]).get(document);
  if (file === undefined) return;
  // Whose text a copy has is untold where it is for the document that goes, and stays so where it was for the copy.
  const isUntold = had?.length === 0;
  const gone = [...(had ?? []), ...(isKept ? [document] : [])];
  const others = holdersOf(state.given.capturing, file).flatMap((one) =>
    one.document === document || copies.get(one.document)?.length === 0 ? [] : [one.document],
  );
  const theirs = filesOf(state, others);
  for (const copy of others) {
    // An archive or a page that has the file in it holds its bytes too, and those of others beside it: it is no copy.
    // One whose own file isn't held whole can have had none cut from it.
    if ((theirs.get(copy) ?? file) !== file) continue;
    w.run(sql`INSERT OR IGNORE INTO ${KEPT_COPY} (document) VALUES (${copy})`);
    if (isUntold) w.run(sql`DELETE FROM ${KEPT_COPY_OF} WHERE document = ${copy}`);
    else
      for (const id of gone) w.run(sql`INSERT OR IGNORE INTO ${KEPT_COPY_OF} (document, gone) VALUES (${copy}, ${id})`);
  }
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetText: typeof C.forgetText = (text, tx, document, ground, by, hold) => {
  const state = State.of(text);
  const w = new Writing(state, tx, document);
  handOnKept(w);
  const bodies = state.bodiesOf(document);
  const units = bodies.flatMap((body) => w.run(sql`SELECT n FROM ${UNIT[body.side]} WHERE body = ${body.body}`));
  for (const table of TABLES) {
    if (table.bundleColumn === null) continue;
    const forgot = w.expunge(table, { document }, ground, by, hold);
    if (forgot.ok || forgot.code === "nothing_to_expunge") continue;
    if (forgot.code === "ground_incomplete") return refuse(forgot.code);
    throw new Error(`text: a document was not forgotten (${forgot.code})`);
  }
  if (units.length > 0) dropFromIndex(w, units);
  // One read without a word was named to it all the same.
  if (bodies.length > 0 && state.index !== null) w.index.current(tx, document, null);
  return accept(true);
};

/** Writes into a reading's account what only its text told, as that text goes: how whole it was, who read it, and each
 *  page as it was where the text that stays differs. */
// canon:7kjcr1 — Reading provenance
export function leavePast(
  w: Writing,
  body: Body,
  reading: C.ReadingId,
  stays: Body | null,
  complete: C.ReadingPast["complete"] = completeOf(w.state, body),
): void {
  leaveHead(w, body, reading, complete);
  const last = stays ?? { side: body.side, body: -1 };
  w.run(
    sql`INSERT OR REPLACE INTO ${PAGE_PAST} (reading, page, document, producers, chars, digest)
      SELECT ${reading}, a.page, a.document, a.record ->> '$.producers', a.record ->> '$.chars', a.record ->> '$.textSha256'
      FROM ${PAGE[body.side]} a LEFT JOIN ${PAGE[last.side]} b ON b.body = ${last.body} AND b.page = a.page
      WHERE a.body = ${body.body} AND (b.page IS NULL OR a.record ->> '$.textSha256' IS NOT b.record ->> '$.textSha256' OR a.record ->> '$.producers' <> b.record ->> '$.producers')`,
  );
}

/** Writes into a reading's account what of its text whole only that text told. */
export function leaveHead(
  w: Writing,
  body: Body,
  reading: C.ReadingId,
  complete = completeOf(w.state, body) as C.ReadingPast["complete"],
): void {
  w.run(
    sql`UPDATE ${READING[body.side]} SET complete = ${complete}, producers = ${packed(producersOf(w.state, body))} WHERE reading = ${reading}`,
  );
}
/** The place of a reading after those a document has had. */
export function nextOf(w: Writing): number {
  const [row] = w.run(sql`SELECT coalesce(max(n), 0) + 1 AS n FROM ${READING.held} WHERE document = ${w.document}`);
  return Number(row?.n);
}

/** Writes that a reading ended, that a text was cleared, or that a request for pictures ended, which `asked` is. */
export function tellEnded(
  w: Writing,
  reading: C.ReadingId | null,
  before: C.ReadingId | null,
  asked: string | null = null,
): void {
  w.run(
    sql`INSERT INTO ${ENDED} (position, document, reading, before, at, asked) VALUES (${w.next("ended")}, ${w.document}, ${reading}, ${before}, ${w.at}, ${asked})`,
  );
}
