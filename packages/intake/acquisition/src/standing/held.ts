// What the text index makes itself again from, and what a copy put back does over these tables.
import { arrivalsOf, documentFacts, filesArrived, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import { type OwnerRebuild, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { restOn } from "../calibrating/index.ts";
import { chainOf, type DocumentRow, documentRow, hasEnded, takeUp } from "../documents.ts";
import { putEnded } from "../endings.ts";
import { isLanding } from "../landing.ts";
import { contentRow, findable, namesAfter, newestOf, runsHeld } from "../names.ts";
import { PACKAGE_NAME } from "../package.ts";
import { owe } from "../queue.ts";
import { furthest } from "../reading/held.ts";
import { ladderRow } from "../requests.ts";
import { isRegister, isReleased, textHeld } from "../standing.ts";
import { dropLong, keep, runIn, State, textIn } from "../state.ts";
import {
  CONTENT,
  DOCUMENT,
  ENDED,
  KEPT,
  LONG,
  NAME,
  PAGE,
  READING,
  STATED,
  STATED_NAME,
  TABLES,
  UNIT,
  WORK,
} from "../tables.ts";
import { type BodyOf, type UnitOrder, unitIndexed, unitsHeldIn, unitsWalked } from "../units.ts";
import { accept, BATCH_BYTES, BATCH_UNITS, bytesIn, limitOf, must, refuse } from "../values.ts";

// ---- the index ----

export const unitsHeld: typeof C.unitsHeld = (acquiring, document, after, limit) => {
  const state = State.of(acquiring);
  const id = parseId(INFORMATION_ID, document);
  if (!id.ok || documentFacts(state.given.capturing, [id.value])[0] == null) return refuse("document_unknown");
  const row = documentRow(state, id.value);
  if (row === null) {
    const isCitedAlone = arrivalsOf(state.given.capturing, id.value).every(({ came }) => came === "cited");
    return refuse(isCitedAlone ? "nothing_captured" : "text_waiting");
  }
  if (!isReleased(state, row.document, row.capture)) return refuse("document_not_in_use");
  const text = textHeld(state, row.document);
  if (!text.ok) return text;
  const held = text.value;
  // Read back by the index alone, which sees everything here, so it is not sealed: a seal may need a transaction, and
  // this is asked within the index's own.
  const from = after === null ? null : (JSON.parse(after) as readonly [string, UnitOrder]);
  if (from !== null && from[0] !== held.reading) return refuse("reading_replaced");
  const most = limitOf(limit, BATCH_UNITS);
  const units: C.UnitIndexed[] = [];
  let order: UnitOrder | null = from?.[1] ?? null;
  let next: C.UnitsPosition | null = null;
  let bytes = 0;
  for (const one of unitsWalked(state, held, order)) {
    bytes += bytesIn(one.text);
    if (units.length === most || (units.length > 0 && bytes > BATCH_BYTES)) {
      next = JSON.stringify([held.reading, order]) as C.UnitsPosition;
      break;
    }
    units.push(unitIndexed(one));
    order = one.order;
  }
  return accept({
    reading: held.reading,
    landing: isLanding(state, held),
    held: unitsHeldIn(state, held),
    units,
    next,
  });
};

// ---- a copy put back ----

/** Where the work stands, in the order it goes: the count of the feed; then each document's own rows, the names of its
 *  reading and the names members stated of it; then what arrived and was never taken up. */
type At =
  | { readonly at: "count" }
  | { readonly at: "document"; readonly after: string }
  | { readonly at: "names"; readonly document: string; readonly after: number }
  | { readonly at: "stated"; readonly document: string; readonly after: number }
  | { readonly at: "arrived"; readonly after: number | null };
/** How many steps one call does, each a batch at most. */
const STEPS = 20;

/** Has the feed's positions go on past the highest that came back. */
function countOn(state: State, tx: Transaction): At {
  const highest = Number(state.row(sql`SELECT max(position) AS position FROM ${ENDED}`)?.position ?? 0);
  if (highest > Number(state.kept("count ended") ?? 0)) keep(tx, "count ended", highest);
  return { at: "document", after: "" };
}
/** The bodies that anything is held of. The platform joins no more than five answers in one statement. */
const bodiesOf = (state: State, document: string): readonly number[] =>
  state
    .rows(
      sql`SELECT body FROM ${UNIT} WHERE document = ${document} UNION SELECT body FROM ${PAGE} WHERE document = ${document} UNION SELECT body FROM ${NAME} WHERE document = ${document} UNION SELECT body FROM ${CONTENT} WHERE document = ${document} AND body > 0 UNION SELECT body FROM ${LONG} WHERE document = ${document} AND body IS NOT NULL`,
    )
    .map(({ body }) => Number(body));
/** Has a first reading that had not ended done from its start, and what a reading left that never took its place
 *  cleared. The reading that stands is not read again: where it is one of pages read into the body that stands, cut off
 *  before its end, it ended with the copy, and the feed says so. */
function documentAgain(state: State, tx: Transaction, row: DocumentRow): void {
  const { document, reading, body, capture } = row;
  // One not in use is read as it comes into use, which the consumer follows.
  if (!hasEnded(row) && !isRegister(state, document) && isReleased(state, document, capture))
    owe(state, tx, { document, kind: "first" });
  restOn(state, tx, document, reading === null ? null : chainOf(state, document, reading));
  const ladder = ladderRow(state, document);
  // One that a first reading was begun again from is held until its pages are read anew.
  const kept = furthest(state, row)?.body;
  for (const other of bodiesOf(state, document)) {
    if (other !== body && other !== ladder?.body && other !== kept)
      owe(state, tx, { document, kind: "clearing", about: `body:${other}` });
    if (other !== body || ladder !== null) continue;
    const of = { document, body: other };
    const stands = contentRow(state, of)?.run;
    for (const run of runsHeld(state, of))
      if (run !== stands) owe(state, tx, { document, kind: "clearing", about: `names:${other}:${run}` });
  }
  if (ladder !== null) return;
  const isTold = state.row(sql`SELECT 1 FROM ${ENDED} WHERE document = ${document} AND reading = ${reading} LIMIT 1`);
  if (row.state === "read" && reading !== null && isTold === null) {
    const last = state.row(
      sql`SELECT reading FROM ${ENDED} WHERE document = ${document} ORDER BY position DESC LIMIT 1`,
    );
    const before = textIn(last?.reading) as C.ReadingId | null;
    putEnded(state, tx, { document, reading, before, at: state.instant() });
  }
  for (const one of state.rows(sql`SELECT reading FROM ${READING} WHERE document = ${document} AND stands = 'landing'`))
    dropLong(tx, LONG, document, `reading:${one.reading}`);
  runIn(tx, sql`DELETE FROM ${READING} WHERE document = ${document} AND stands = 'landing'`);
}
function nextDocument(state: State, tx: Transaction, after: string): At {
  const next = textIn(
    state.row(
      sql`SELECT min(document) AS document FROM (SELECT document FROM ${DOCUMENT} UNION SELECT document FROM ${STATED}) WHERE document > ${after}`,
    )?.document,
  );
  if (next === null) return { at: "arrived", after: null };
  const row = documentRow(state, next);
  if (row !== null) documentAgain(state, tx, row);
  return { at: "names", document: next, after: -1 };
}
function namesFound(state: State, tx: Transaction, document: string, after: number): At {
  const row = documentRow(state, document);
  const then: At = { at: "stated", document, after: 0 };
  if (row === null || row.body === null) return then;
  const of: BodyOf = { document: row.document, body: row.body };
  const run = contentRow(state, of)?.run;
  const names = run === undefined ? [] : namesAfter(state, of, run, after, BATCH_UNITS);
  const last = names.at(-1);
  if (last === undefined) return then;
  const newest = newestOf(state, row.document);
  for (const { at, key, label } of names)
    findable(tx, { document: row.document, source: "read", rowOf: `${of.body}:${run}`, at, newest, key, label });
  return { at: "names", document, after: last.at };
}
/** One stated reading of the document, whose names are few: they are found again, and owed to be resolved, which is done
 *  once the document is in use and its first reading has ended. */
function statedFound(state: State, tx: Transaction, document: string, after: number): At {
  const one = state.row(
    sql`SELECT n, stated, at FROM ${STATED} WHERE document = ${document} AND withdrawn_at IS NULL AND n > ${after} ORDER BY n LIMIT 1`,
  );
  if (one === null) return { at: "document", after: document };
  const stated = String(one.stated);
  const names = state.rows(sql`SELECT at, key, label FROM ${STATED_NAME} WHERE stated = ${stated} ORDER BY at`);
  if (names.length > 0) owe(state, tx, { document: document as Id<string>, kind: "stated", about: stated });
  for (const name of names)
    findable(tx, {
      document: document as Id<string>,
      source: "stated",
      rowOf: stated,
      at: Number(name.at),
      newest: String(one.at) as Instant,
      key: textIn(name.key),
      label: textIn(name.label),
    });
  return { at: "stated", document, after: Number(one.n) };
}
/** Takes up what was in use and had not been taken up when the copy was made. */
function takeArrived(state: State, tx: Transaction, after: number | null): At | null {
  type Position = Parameters<typeof filesArrived>[1];
  const { files } = filesArrived(state.given.capturing, after as Position, BATCH_UNITS);
  const last = files.at(-1);
  for (const { is, document, capture, at } of files) {
    if (is !== "document" || documentRow(state, document) !== null || isRegister(state, document)) continue;
    if (!isReleased(state, document, capture)) continue;
    takeUp(tx, document, capture);
    owe(state, tx, { document, kind: "first", since: at });
  }
  return last === undefined ? null : { at: "arrived", after: last.position };
}
function step(state: State, tx: Transaction, at: At): At | null {
  if (at.at === "count") return countOn(state, tx);
  if (at.at === "document") return nextDocument(state, tx, at.after);
  if (at.at === "names") return namesFound(state, tx, at.document, at.after);
  if (at.at === "stated") return statedFound(state, tx, at.document, at.after);
  return takeArrived(state, tx, at.after);
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const acquisitionRebuild: typeof C.acquisitionRebuild = (acquiring): OwnerRebuild => {
  const state = State.of(acquiring);
  return {
    owner: PACKAGE_NAME,
    tables: TABLES.filter(({ derivedFrom }) => derivedFrom.length > 0).map(({ name }) => name),
    inPart: [WORK.name, KEPT.name],
    rebuild: (after) => {
      let at: At | null = after === null ? { at: "count" } : (JSON.parse(after) as At);
      for (let done = 0; done < STEPS && at !== null; done += 1) {
        const from: At = at;
        at = must(
          state.transact(null, (tx) => accept<At | null>(step(state, tx, from))),
          "making a copy's tables again",
        );
      }
      return at === null ? null : JSON.stringify(at);
    },
  };
};
