// The index of documents' facts and of the team's text, written from the record: by the consumer alone, page by page of
// what changed, the place reached written last in the transaction of what it took in.
import { type CaptureFeedPosition, factsChanged } from "@civicsmith/intake-capture";
import type { Id, Instant, ObjectTypeName } from "@civicsmith/kernel-grammar";
import { authoritiesDetermined, type DeterminedPosition } from "@civicsmith/kernel-provenance";
import { type Projected, type ProjectorPosition, projectedChanges } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  CORPUS,
  type DocumentHeld,
  documentsHeld,
  documentTexts,
  type ItemHeld,
  indexedTogether,
  isDocumentId,
  itemHeld,
  itemTexts,
  orderOf,
  type PlaceName,
  placeOf,
  projectPlaces,
  sharedPlaces,
} from "./reading.ts";
import { type FindState, runIn } from "./state.ts";
import { DOCUMENT, DOCUMENT_WORDS, ITEM, ITEM_WORDS, PICKED, PLACE, SELECTION, UNIT, UNIT_WORDS } from "./tables.ts";
import { indexed } from "./tokens.ts";
import { bit, fitIn, idOf, isSet, KEPT_BYTES, orderedBy, textOrNull, written, writtenOrNull } from "./values.ts";

/** The form the index is kept in: one kept in an earlier form is made again. */
const FORM = 1;
/** How many changes one transaction takes in. */
const TAKEN_AT_ONCE = 200;

// ---- where each place stands ----

export type Standing = {
  readonly position: string | null;
  readonly made: number;
  /** While the index is made again, how far that came; `null` in it at the start. */
  readonly again: { readonly position: string | null } | null;
};
const NOWHERE: Standing = { position: null, made: 1, again: null };

const standingFrom = (row: Row): Standing =>
  Number(row.form) !== FORM
    ? { position: null, made: Number(row.made) + 1, again: null }
    : {
        position: textOrNull(row.position),
        made: Number(row.made),
        again: isSet(row.again) ? { position: textOrNull(row.again_at) } : null,
      };

/** Where every place named stands. */
export function standings(state: FindState): (place: PlaceName) => Standing {
  const held = new Map(state.rows(sql`SELECT * FROM ${PLACE}`).map((row) => [String(row.place), standingFrom(row)]));
  return (place) => held.get(place) ?? NOWHERE;
}

function setStanding(tx: Transaction, place: PlaceName, { position, made, again }: Standing): void {
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${PLACE} (place, position, form, made, again, again_at) VALUES (${place}, ${position}, ${FORM}, ${made}, ${bit(again !== null)}, ${again?.position ?? null})`,
  );
}

// ---- the feeds ----

/** What the feed says of a bundle something happened to: when, its type, and the projects it is limited to, `null` in
 *  each where the feed doesn't say, as of an expunged row; and whether it was made then. */
export type ChangeTold = {
  readonly at: Instant | null;
  readonly type: ObjectTypeName | null;
  readonly limited: readonly Id<string>[] | null;
  readonly isNew: boolean;
};
/** What a page of a feed names: the documents and bundles something happened to; those that are gone for good; and the
 *  position to read on from, `null` at the end. */
export type Happened = {
  readonly changed: ReadonlyMap<Id<string>, ChangeTold>;
  readonly gone: readonly Id<string>[];
  /** Whether rows were expunged, whose words a search may still hold. */
  readonly expunged: boolean;
  readonly next: string | null;
};

const NAMES_ID = /^[A-Z][A-Z0-9]*-/;
/** The ids an expunged row's key names: what the index holds of each is read again. */
const namedIn = (happened: Extract<Projected, { happened: "expunged" }>): readonly Id<string>[] =>
  Object.values(happened.key).flatMap((value) =>
    typeof value === "string" && NAMES_ID.test(value) ? [idOf(value)] : [],
  );

/** What happened in a place of the record's since a position. */
export function happenedIn(
  state: FindState,
  place: PlaceName,
  after: string | null,
  limit: number = TAKEN_AT_ONCE,
): Happened {
  const { happened, next } = projectedChanges(
    state.given.projector,
    placeOf(place),
    after as ProjectorPosition | null,
    limit,
  );
  const changed = new Map<Id<string>, ChangeTold>();
  const gone: Id<string>[] = [];
  let expunged = false;
  for (const one of happened) {
    if (one.happened === "purged") gone.push(one.bundle);
    else if (one.happened === "changed") {
      const { bundle, type, change, at, restrictedTo } = one.change;
      const isNew = change === "created" || changed.get(bundle)?.isNew === true;
      // Set anew, so that what changed last stands last.
      changed.delete(bundle);
      changed.set(bundle, { at, type, limited: restrictedTo, isNew });
    } else {
      expunged = true;
      for (const id of namedIn(one))
        if (!changed.has(id)) changed.set(id, { at: null, type: null, limited: null, isNew: false });
    }
  }
  return { changed, gone, expunged, next: happened.length === 0 ? null : next };
}

/** The feeds of documents' facts that change with no write to their bundle, by the name the index keeps each under. */
export const FACT_FEEDS: Readonly<
  Record<
    string,
    (
      state: FindState,
      after: string | null,
      limit: number,
    ) => { readonly documents: readonly Id<string>[]; readonly next: string | null }
  >
> = {
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  facts: (state, after, limit) => {
    const from = after === null ? null : (Number(after) as CaptureFeedPosition);
    const { changed, next } = factsChanged(state.given.capturing, from, limit);
    return {
      documents: changed.map(({ document }) => document),
      next: changed.length === 0 || next === null ? null : String(next),
    };
  },
  issuers: (state, after, limit) => {
    const from = after === null ? null : (Number(after) as DeterminedPosition);
    const { documents, next } = authoritiesDetermined(state.given.provenance, from, limit);
    return { documents, next: documents.length === 0 || next === null ? null : String(next) };
  },
};

// ---- the index's rows ----

/** What of a document's row is made of what is said of it, and its words, by their columns. */
export const ordersOf = (one: DocumentHeld) => ({
  limited: writtenOrNull(one.limited),
  name_order: orderOf(one.name),
  authority_order: orderOf(one.authority),
});
export function documentWords(one: DocumentHeld) {
  const [name = "", address = "", authority = ""] = documentTexts(one).map((text) => indexed(text ?? ""));
  return { name, address, authority };
}

function writeDocument(tx: Transaction, one: DocumentHeld, making: number, isRemade: boolean): void {
  const [held] = runIn(tx, sql`SELECT document_no, told FROM ${DOCUMENT} WHERE document = ${one.document}`);
  const number =
    held === undefined
      ? Number(
          runIn(tx, sql`INSERT INTO ${DOCUMENT} (document) VALUES (${one.document}) RETURNING document_no`)[0]
            ?.document_no,
        )
      : Number(held.document_no);
  const { limited, name_order: byName, authority_order: byAuthority } = ordersOf(one);
  runIn(
    tx,
    sql`UPDATE ${DOCUMENT} SET judged = 1, limited = ${limited}, told = 1, name = ${one.name}, address = ${one.address}, site = ${one.site}, authority = ${one.authority}, state = ${one.state}, set_aside = ${bit(one.setAside)}, entered = ${one.entered}, changed = ${one.changed}, name_order = ${byName}, authority_order = ${byAuthority}, made = ${making} WHERE document_no = ${number}`,
  );
  // Of one that the index is first told of its text may be held already, as after a copy is put back.
  if (isRemade) runIn(tx, sql`UPDATE ${DOCUMENT} SET owes = 2, brought = NULL WHERE document_no = ${number}`);
  else if (held === undefined || !isSet(held.told))
    runIn(tx, sql`UPDATE ${DOCUMENT} SET owes = MAX(owes, 1) WHERE document_no = ${number}`);
  const { name, address, authority } = documentWords(one);
  const [words] = runIn(tx, sql`SELECT name, address, authority FROM ${DOCUMENT_WORDS} WHERE rowid = ${number}`);
  if (words?.name === name && words.address === address && words.authority === authority) return;
  runIn(tx, sql`DELETE FROM ${DOCUMENT_WORDS} WHERE rowid = ${number}`);
  runIn(
    tx,
    sql`INSERT INTO ${DOCUMENT_WORDS} (rowid, name, address, authority, document) VALUES (${number}, ${name}, ${address}, ${authority}, ${one.document})`,
  );
}

/** Removes the units of a document's text, all of them or those of any reading but one. */
export function dropUnits(tx: Transaction, document: Id<string>, but: string | null): void {
  runIn(
    tx,
    sql`DELETE FROM ${UNIT_WORDS} WHERE rowid IN (SELECT unit_no FROM ${UNIT} WHERE document = ${document} AND reading IS NOT ${but})`,
  );
  runIn(tx, sql`DELETE FROM ${UNIT} WHERE document = ${document} AND reading IS NOT ${but}`);
}

/** Removes all the index holds of what the record says of a document; `whole`, its text with it. */
export function dropDocument(tx: Transaction, document: Id<string>, whole: boolean): void {
  const [held] = runIn(tx, sql`SELECT document_no FROM ${DOCUMENT} WHERE document = ${document}`);
  if (held === undefined) return;
  runIn(tx, sql`DELETE FROM ${DOCUMENT_WORDS} WHERE rowid = ${Number(held.document_no)}`);
  if (whole) dropUnits(tx, document, null);
  runIn(tx, sql`DELETE FROM ${DOCUMENT} WHERE document = ${document}`);
}

/** An item as the index keeps it, with its words, `null` where they or it are more than a row takes: it then keeps what
 *  a statement asks of it, and the rest is read from the record. */
// canon:56px7a — No test depends on load, and load on a copy never causes an error
export function itemKept(one: ItemHeld) {
  const facts = {
    project: one.project,
    type: one.type,
    state: one.state,
    changed: one.changed,
    limited: writtenOrNull(one.limited),
    title_order: orderOf(one.title),
    awaits: bit(one.awaits),
    documents: written(one.documents),
  };
  const kept = { title: one.title, about: written(one.about), held: written(one.held), parts: written(one.parts) };
  const words = indexedTogether(itemTexts(one));
  const isWhole =
    fitIn(KEPT_BYTES, words) &&
    fitIn(KEPT_BYTES, facts.documents, facts.title_order ?? "", kept.title ?? "", kept.about, kept.held, kept.parts);
  if (isWhole) return { ...facts, ...kept, whole: 1, words };
  const held = Object.entries(one.held).map(([name, value]) => [
    name,
    Array.isArray(value) ? value.slice(0, 1).map(orderedBy) : value,
  ]);
  return {
    ...facts,
    title: null,
    about: "[]",
    held: written(Object.fromEntries(held)),
    parts: "[]",
    whole: 0,
    words: null,
  };
}

function writeItem(tx: Transaction, one: ItemHeld, making: number): void {
  dropItem(tx, one.item);
  const { words, ...kept } = itemKept(one);
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${ITEM} (item, place, project, limited, type, state, title, title_order, changed, awaits, documents, about, held, parts, whole, made) VALUES (${one.item}, ${one.place}, ${kept.project}, ${kept.limited}, ${kept.type}, ${kept.state}, ${kept.title}, ${kept.title_order}, ${kept.changed}, ${kept.awaits}, ${kept.documents}, ${kept.about}, ${kept.held}, ${kept.parts}, ${kept.whole}, ${making}) RETURNING item_no`,
  );
  if (words === null) return;
  runIn(
    tx,
    sql`INSERT INTO ${ITEM_WORDS} (rowid, words, item) VALUES (${Number(row?.item_no)}, ${words}, ${one.item})`,
  );
}

function dropItem(tx: Transaction, item: Id<string>): void {
  const [held] = runIn(tx, sql`SELECT item_no FROM ${ITEM} WHERE item = ${item}`);
  if (held === undefined) return;
  runIn(tx, sql`DELETE FROM ${ITEM_WORDS} WHERE rowid = ${Number(held.item_no)}`);
  runIn(tx, sql`DELETE FROM ${ITEM} WHERE item = ${item}`);
}

/** Lets go of the selections that have a thing in them, and of every one made of a search, whose words may be those
 *  removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function letGoOver(tx: Transaction, things: readonly Id<string>[]): void {
  const ending = written([
    ...runIn(
      tx,
      sql`SELECT DISTINCT selection FROM ${PICKED} WHERE thing IN (SELECT value FROM json_each(${written(things)})) UNION SELECT selection FROM ${SELECTION} WHERE ask IS NOT NULL`,
    ).map(({ selection }) => String(selection)),
  ]);
  runIn(tx, sql`DELETE FROM ${PICKED} WHERE selection IN (SELECT value FROM json_each(${ending}))`);
  runIn(tx, sql`DELETE FROM ${SELECTION} WHERE selection IN (SELECT value FROM json_each(${ending}))`);
}

/** Has the index hold of each bundle named what the record holds of it now, and nothing where that is nothing. */
function bringUp(
  state: FindState,
  tx: Transaction,
  place: PlaceName,
  ids: readonly Id<string>[],
  making: number,
  isRemade: boolean,
): void {
  const documents = place === CORPUS ? ids.filter(isDocumentId) : [];
  documentsHeld(state, documents).forEach((held, n) => {
    const document = documents[n];
    if (held !== null) writeDocument(tx, held, making, isRemade);
    else if (document !== undefined) dropDocument(tx, document, true);
  });
  for (const id of ids) {
    if (place === CORPUS && isDocumentId(id)) continue;
    const held = itemHeld(state, place, id);
    if (held !== null) writeItem(tx, held, making);
    // An id named in a row's key may be a thing's that another place holds.
    else if (runIn(tx, sql`SELECT 1 AS held FROM ${ITEM} WHERE item = ${id} AND place = ${place}`).length > 0)
      dropItem(tx, id);
  }
}

// ---- taking in ----

/** The generation the rows written now are of: while the index is made again, the one being made. */
const making = ({ made, again }: Standing): number => (again === null ? made : made + 1);

/** Takes in one page of what happened in a place, answering whether there was any. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function takePage(state: FindState, place: PlaceName, standing: Standing): boolean {
  const { changed, gone, expunged, next } = happenedIn(state, place, standing.position);
  if (next === null) return false;
  state.write(null, (tx) => {
    for (const id of gone) {
      if (isDocumentId(id)) dropDocument(tx, id, true);
      dropItem(tx, id);
    }
    bringUp(state, tx, place, [...changed.keys()], making(standing), false);
    if (expunged) letGoOver(tx, [...changed.keys()]);
    setStanding(tx, place, { ...standing, position: next });
  });
  return true;
}

/** Makes one page of a place again, answering whether there was any; at the end of the feed what the record no longer
 *  holds, which no page of it told of, goes. */
function remakePage(state: FindState, place: PlaceName, standing: Standing): boolean {
  if (standing.again === null) return false;
  const { changed, next } = happenedIn(state, place, standing.again.position);
  state.write(null, (tx) => {
    if (next !== null) {
      bringUp(state, tx, place, [...changed.keys()], making(standing), true);
      setStanding(tx, place, { ...standing, again: { position: next } });
      return;
    }
    const made = making(standing);
    if (place === CORPUS)
      for (const { document } of runIn(tx, sql`SELECT document FROM ${DOCUMENT} WHERE made <> ${made}`))
        dropDocument(tx, idOf(document), true);
    for (const { item } of runIn(tx, sql`SELECT item FROM ${ITEM} WHERE place = ${place} AND made <> ${made}`))
      dropItem(tx, idOf(item));
    setStanding(tx, place, { ...standing, made, again: null });
  });
  return true;
}

function takeFacts(state: FindState, feed: string, standing: Standing): boolean {
  const { documents, next } = FACT_FEEDS[feed]?.(state, standing.position, TAKEN_AT_ONCE) ?? {
    documents: [],
    next: null,
  };
  if (next === null) return false;
  const corpus = standings(state)(CORPUS);
  state.write(null, (tx) => {
    bringUp(state, tx, CORPUS, documents, making(corpus), false);
    setStanding(tx, feed, { ...standing, position: next });
  });
  return true;
}

export const recordPlaces = (state: FindState): readonly PlaceName[] => [
  ...sharedPlaces(state),
  ...projectPlaces(state),
];

/** Takes in what happened anywhere since, while there is time, answering whether anything was. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function takeIn(state: FindState, isTime: () => boolean): boolean {
  let did = false;
  const through = (page: () => boolean): void => {
    while (isTime() && page()) did = true;
  };
  const places = recordPlaces(state);
  for (const place of places) through(() => takePage(state, place, standings(state)(place)));
  for (const feed of Object.keys(FACT_FEEDS)) through(() => takeFacts(state, feed, standings(state)(feed)));
  for (const place of places) through(() => remakePage(state, place, standings(state)(place)));
  return did;
}

/** Whether any place holds something the index has not taken in, or is being made again. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function isBehind(state: FindState): boolean {
  const standing = standings(state);
  return (
    recordPlaces(state).some((place) => {
      const at = standing(place);
      return at.again !== null || happenedIn(state, place, at.position, 1).next !== null;
    }) || Object.entries(FACT_FEEDS).some(([feed, read]) => read(state, standing(feed).position, 1).next !== null)
  );
}

/** Has every place made again, those already on it going on. */
// canon:4nrjbb — Every piece of data is marked authoritative or derived
export function makeAgain(state: FindState, tx: Transaction): void {
  const standing = standings(state);
  for (const place of recordPlaces(state)) {
    const at = standing(place);
    if (at.again === null) setStanding(tx, place, { ...at, again: { position: null } });
  }
}
