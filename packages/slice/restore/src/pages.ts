// A page given: found among those the manifest lists, read against its entry, and what its rows name noted. Nothing of
// the page itself is kept.
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExportedTombstone,
  type PageOutOfOrder,
  type Row,
  type RowNames,
  type Scope,
  sql,
  type TableDeclaration,
} from "@civicsmith/kernel-store";
import {
  type CheckPlace,
  type MarkersEntry,
  namesOf,
  type PageAltered,
  type PageEntry,
  type PageMalformed,
  type PageMisplaced,
  readMarkers,
  readPage,
  rowsInOrder,
} from "@civicsmith/slice-export";
import type { PageGiven, RestorationUnbegun, StepOther, Unlisted } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { addFault, isPastCheck, openRun, type Run } from "./run.ts";
import { isEverySourcePage } from "./source-pages.ts";
import type { Query, RestoreState } from "./state.ts";
import { FILES, GONE, HISTORY, PAGES, PARTS, RUN, TEXTS, WHOLES } from "./tables.ts";

/** A part of a copy, a table or a scope's markers, as far as it has come; its name's `owner` and `name` are empty for
 *  markers. */
export type Part = {
  readonly scope: Scope;
  readonly owner: string;
  readonly name: string;
  readonly pages: number;
  readonly checked: number;
  readonly written: number;
  readonly last: string | null;
  /** Whether its rows are not written, since this Civicsmith rebuilds the table from others. */
  readonly passed: boolean;
};

export function partFor(
  query: Query,
  { scope, owner, table, index }: Omit<PageGiven, "body">,
): Outcome<{ readonly part: Part; readonly entry: PageEntry | MarkersEntry }, Unlisted> {
  const [row] = query(
    sql`SELECT p.*, g.entry FROM ${PARTS} AS p JOIN ${PAGES} AS g ON g.scope = p.scope AND g.owner = p.owner AND g.name = p.name WHERE p.scope = ${scope} AND p.owner = ${owner ?? ""} AND p.name = ${table ?? ""} AND g.page = ${index}`,
  );
  if (row === undefined || (owner === null) !== (table === null)) return refuse("unlisted");
  return accept({
    part: {
      scope: row.scope as Scope,
      owner: String(row.owner),
      name: String(row.name),
      pages: Number(row.pages),
      checked: Number(row.checked),
      written: Number(row.written),
      last: row.last as string | null,
      passed: row.passed === 1,
    },
    entry: JSON.parse(String(row.entry)) as PageEntry | MarkersEntry,
  });
}

/** What a page holds. */
export type Held =
  | { readonly holds: "rows"; readonly entry: PageEntry; readonly rows: readonly Row[] }
  | { readonly holds: "markers"; readonly markers: readonly ExportedTombstone[] };

/** Reads a page's body against its entry. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export function heldIn(
  run: Run,
  entry: PageEntry | MarkersEntry,
  body: string,
): Outcome<Held, PageAltered | PageMalformed | PageMisplaced> {
  if (entry.entry === "markers") {
    const read = readMarkers(run.manifest.export, entry, body);
    return read.ok ? accept({ holds: "markers", markers: read.value }) : read;
  }
  const read = readPage(run.manifest.export, entry, body);
  return read.ok ? accept({ holds: "rows", entry, rows: read.value.rows }) : read;
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function checkPageRun(
  state: RestoreState,
  ctx: CallContext,
  given: PageGiven,
): Outcome<
  { readonly had: number },
  RestorationUnbegun | StepOther | Unlisted | PageOutOfOrder | PageAltered | PageMalformed | PageMisplaced
> {
  return state.write(ctx, (_tx, query) => {
    const opened = openRun(query);
    if (!opened.ok) return opened;
    const run = opened.value;
    if (run.step !== "copy" && !isPastCheck(run.step)) return refuse("step_other");
    const found = partFor(query, given);
    if (!found.ok) return found;
    const { part, entry } = found.value;
    if (given.index < part.checked) return accept({ had: part.checked });
    if (given.index > part.checked) return refuse("page_out_of_order");
    const held = heldIn(run, entry, given.body);
    if (!held.ok) return held;
    const last =
      held.value.holds === "rows"
        ? noteRows(state, query, run, part, held.value.entry, held.value.rows)
        : noteMarkers(state, query, run, part.scope, held.value.markers);
    query(
      sql`UPDATE ${PARTS} SET checked = checked + 1, last = ${last} WHERE scope = ${part.scope} AND owner = ${part.owner} AND name = ${part.name}`,
    );
    return accept({ had: part.checked + 1 });
  });
}

// ---- rows ----

const goBlind = (query: Query): void => {
  query(sql`UPDATE ${RUN} SET blind = 1`);
};

// Notes a page's rows, and answers the mark of its last.
function noteRows(
  state: RestoreState,
  query: Query,
  run: Run,
  part: Part,
  entry: PageEntry,
  rows: readonly Row[],
): string | null {
  const { scope, owner, table, index } = entry;
  const at: CheckPlace = { scope, owner, table, index };
  const stated = run.manifest.tables.find(
    (one) => one.scope === scope && one.owner === owner && one.table === table && one.carried === "rows",
  );
  const { misplaced, last } = rowsInOrder(stated?.carried === "rows" ? stated.key : [], rows, part.last);
  for (let i = 0; i < misplaced; i++) addFault(query, "row_misplaced", at);
  const reading = state.reading(owner, table);
  if (reading === null) {
    // What its rows name is not followed, so what only they name cannot be told from a stray. That is a fault unless
    // the table is rebuilt here from others, its rows then never being written. Pages come in order, so the first tells.
    if (!part.passed && index === 0) addFault(query, "table_unread", { scope, owner, table });
    goBlind(query);
    return last;
  }
  const said: RowNames[] = [];
  for (const row of rows) {
    const names = namesOf(reading, row, scope);
    if (names === null) addFault(query, "row_unreadable", at);
    else said.push(names);
  }
  if (said.length < rows.length) goBlind(query);
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  if (rows.length - said.length !== entry.unread) addFault(query, "counts_differ", { ...at, item: "unread" });
  follow(query, said, scope, at);
  return last;
}

// How many items one statement writes, so that what it binds stays well within the platform's limit on a value.
const AT_ONCE = 2000;

function* inLists(items: readonly JsonValue[]): Generator<string> {
  for (let at = 0; at < items.length; at += AT_ONCE) yield canonicalJson(items.slice(at, at + AT_ONCE));
}

// Notes what a page's rows say: the files and texts they name, the texts and parts they hold, and each item's history.
function follow(query: Query, all: readonly RowNames[], scope: Scope, at: CheckPlace): void {
  const place = canonicalJson(at);
  const { index: _, ...table } = at;
  const files: JsonValue[] = [];
  const texts: JsonValue[] = [];
  const held: JsonValue[] = [];
  const wholes: JsonValue[] = [];
  const history: JsonValue[] = [];
  for (const said of all) {
    for (const named of said.names) {
      if (named.held === "text") texts.push(named.sha256);
      else files.push([named.files, named.sha256, named.size]);
    }
    for (const { sha256: digest, text } of said.texts) {
      held.push(digest);
      if (sha256(text) !== digest) addFault(query, "text_altered", { ...at, sha256: digest });
    }
    for (const { sha256: digest, listing, parts } of said.wholes) {
      files.push(...parts.map((part) => ["captured", part, null]));
      wholes.push([digest, listing, canonicalJson(parts)]);
    }
    for (const { item, entry, place: position, base } of said.history) history.push([item, entry, position, base]);
    for (const { item, entry } of said.standsAt) history.push([item, entry, null, null]);
  }
  for (const list of inLists(files))
    query(
      sql`INSERT INTO ${FILES} AS f (files, sha256, named, place, least, most) SELECT value ->> 0, value ->> 1, 1, ${place}, value ->> 2, value ->> 2 FROM json_each(${list}) WHERE true ON CONFLICT (files, sha256) DO UPDATE SET named = 1, place = coalesce(f.place, excluded.place), least = min(coalesce(f.least, excluded.least), coalesce(excluded.least, f.least)), most = max(coalesce(f.most, excluded.most), coalesce(excluded.most, f.most))`,
    );
  for (const list of inLists(texts))
    query(
      sql`INSERT INTO ${TEXTS} AS t (sha256, named, place) SELECT value, 1, ${place} FROM json_each(${list}) WHERE true ON CONFLICT (sha256) DO UPDATE SET named = 1, place = coalesce(t.place, excluded.place)`,
    );
  noteTexts(query, "held", held);
  // Of listings alike in number the first read stands.
  for (const list of inLists(wholes))
    query(
      sql`INSERT INTO ${WHOLES} AS w (sha256, listing, parts) SELECT value ->> 0, value ->> 1, value ->> 2 FROM json_each(${list}) WHERE true ON CONFLICT (sha256) DO UPDATE SET listing = excluded.listing, parts = excluded.parts WHERE excluded.listing > w.listing`,
    );
  for (const list of inLists(history))
    query(
      sql`INSERT INTO ${HISTORY} (scope, item, entry, position, base, place) SELECT ${scope}, value ->> 0, value ->> 1, value ->> 2, value ->> 3, ${canonicalJson(table)} FROM json_each(${list})`,
    );
}

function noteTexts(query: Query, as: "held" | "gone", digests: readonly JsonValue[]): void {
  for (const list of inLists(digests))
    query(
      as === "held"
        ? sql`INSERT INTO ${TEXTS} (sha256, held) SELECT value, 1 FROM json_each(${list}) WHERE true ON CONFLICT (sha256) DO UPDATE SET held = 1`
        : sql`INSERT INTO ${TEXTS} (sha256, gone) SELECT value, 1 FROM json_each(${list}) WHERE true ON CONFLICT (sha256) DO UPDATE SET gone = 1`,
    );
}

// ---- markers ----

// A marker stands only in a table whose rows are not withheld, and under its class; and accounts for what its owner
// says it does. One its owner cannot read accounts for nothing: what it would have excused is then found.
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
function noteMarkers(
  state: RestoreState,
  query: Query,
  run: Run,
  scope: Scope,
  markers: readonly ExportedTombstone[],
): null {
  const texts: Sha256Hex[] = [];
  const items: string[] = [];
  for (const marker of markers) {
    const { owner, table } = marker;
    const stated = run.manifest.tables.find((one) => one.scope === scope && one.owner === owner && one.table === table);
    if (stated === undefined || stated.carried === "none") addFault(query, "withheld_carried", { scope, owner, table });
    else if (stated.class !== marker.exportClass) addFault(query, "table_misstated", { scope, owner, table });
    try {
      const accounts = state.readings.get(owner)?.accounts(marker);
      items.push(...(accounts?.items ?? []));
      texts.push(...(accounts?.texts ?? []));
    } catch {}
  }
  noteTexts(query, "gone", texts);
  for (const list of inLists(items))
    query(sql`INSERT OR IGNORE INTO ${GONE} (scope, item) SELECT ${scope}, value FROM json_each(${list})`);
  return null;
}

/** Whether every page of the copy, those of its parts too, has come as far as a column says. */
export const isEveryPage = (query: Query, run: Run, as: "checked" | "written"): boolean => {
  const table: TableDeclaration = PARTS;
  const [left] = query(
    as === "checked"
      ? sql`SELECT 1 FROM ${table} WHERE checked < pages LIMIT 1`
      : sql`SELECT 1 FROM ${table} WHERE written < pages LIMIT 1`,
  );
  return left === undefined && isEverySourcePage(run, as);
};
