// Handing pages over, and keeping what was handed: each page's place in its part, and the files its rows name.
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExportedTombstone,
  type Exporter,
  exportRows,
  exportTombstones,
  type RowNames,
  type RowsWithheld,
  type Scope,
  sql,
  type TableUnknown,
} from "@civicsmith/kernel-store";
import type {
  ChangedSince,
  ExportEnded,
  ExportUnknown,
  MarkersEntry,
  PageEntry,
  PageOutOfOrder,
  ReadingsUnready,
  TableStated,
  Taken,
} from "../contract.ts";
import { PAGE_BYTES, PAGE_ROWS, TAKEN_AGAIN_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { markerSize, markersBody, rowsBody } from "./page.ts";
import {
  dropManifest,
  heldStill,
  isMoved,
  MARKERS_SHAPE,
  markRemoved,
  openRun,
  type Part,
  partAs,
  partOf,
  partsTaken,
  type Run,
  shapeOf,
} from "./run.ts";
import { namesOf } from "./said.ts";
import { isScope } from "./shapes.ts";
import type { ExportState, Query } from "./state.ts";
import { COMPLETIONS, FILES, LEFT_OUT, NAMES, PACKAGE_NAME, PAGES, PARTS, TALLY, WHOLES } from "./tables.ts";
import { utf8Size } from "./values.ts";

// ---- what has left ----

/** Adds to what has left with an export. Of the pages of a complete copy's parts it takes how many are held of the
 *  making that is taken, so that one counts once, however often it is taken and its parts are made. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
export function tally(
  state: ExportState,
  query: Query,
  id: string,
  left: { readonly rows?: number; readonly markers?: number; readonly files?: number; readonly sourcePages?: number },
): void {
  const { rows = 0, markers = 0, files = 0, sourcePages = 0 } = left;
  query(
    sql`INSERT INTO ${TALLY} (export, rows, markers, files, source_pages, last_at) VALUES (${id}, ${rows}, ${markers}, ${files}, ${sourcePages}, ${state.now()}) ON CONFLICT (export) DO UPDATE SET rows = rows + excluded.rows, markers = markers + excluded.markers, files = files + excluded.files, source_pages = max(source_pages, excluded.source_pages), last_at = excluded.last_at`,
  );
}

// ---- the files rows name ----

type Naming = {
  readonly names: ReadonlySet<string>;
  readonly wholes: readonly (readonly [sha256: Sha256Hex, listing: number, parts: number])[];
};
const NAMES_NOTHING: Naming = { names: new Set(), wholes: [] };

/** The files rows name, those a whole is held in the parts of among them; each as its store and digest, in JSON. */
function namingOf(said: readonly RowNames[]): Naming {
  const names = new Set<string>();
  const wholes: Naming["wholes"][number][] = [];
  for (const one of said) {
    for (const named of one.names) if (named.held === "file") names.add(JSON.stringify([named.files, named.sha256]));
    for (const { sha256: whole, listing, parts } of one.wholes) {
      wholes.push([whole, listing, parts.length]);
      for (const part of parts) names.add(JSON.stringify(["captured", part]));
    }
  }
  return { names, wholes };
}

// How many names one statement writes, so that what it binds stays well within the platform's limit on a value.
const NAMES_AT_ONCE = 5000;

function* inLists(items: readonly string[]): Generator<string> {
  for (let at = 0; at < items.length; at += NAMES_AT_ONCE) yield `[${items.slice(at, at + NAMES_AT_ONCE).join(",")}]`;
}

// A file told as removed and named again is to be taken again from its start, since the holder destroyed what it had.
function keepNaming(query: Query, id: string, part: string, page: number, { names, wholes }: Naming): void {
  for (const list of inLists([...names])) {
    query(
      sql`INSERT INTO ${NAMES} (export, part, page, old, files, sha256) SELECT ${id}, ${part}, ${page}, 0, value ->> 0, value ->> 1 FROM json_each(${list})`,
    );
    query(
      sql`INSERT INTO ${FILES} (export, files, sha256, named, handed, next, done) SELECT ${id}, value ->> 0, value ->> 1, 1, 0, 0, 0 FROM json_each(${list}) WHERE true ON CONFLICT (export, files, sha256) DO UPDATE SET next = iif(named = 0, 0, next), done = iif(named = 0, 0, done), size = iif(named = 0, NULL, size), named = 1`,
    );
  }
  for (const list of inLists(wholes.map((whole) => JSON.stringify(whole))))
    query(
      sql`INSERT OR REPLACE INTO ${WHOLES} (export, part, page, old, sha256, listing, parts) SELECT ${id}, ${part}, ${page}, 0, value ->> 0, value ->> 1, value ->> 2 FROM json_each(${list})`,
    );
}

/** Forgets what the replaced pages of a part named, once every page of it stands: a file no page names any more is
 *  kept only where bytes of it were handed over, to be told as removed. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function settle(query: Query, id: string, part: string): void {
  query(sql`DELETE FROM ${WHOLES} WHERE export = ${id} AND part = ${part} AND old = 1`);
  const gone = query(
    sql`DELETE FROM ${NAMES} WHERE export = ${id} AND part = ${part} AND old = 1 RETURNING files, sha256`,
  );
  if (gone.length === 0) return;
  for (const list of inLists(gone.map((row) => JSON.stringify([row.files, row.sha256]))))
    query(
      sql`UPDATE ${FILES} AS f SET named = 0 WHERE f.export = ${id} AND (f.files, f.sha256) IN (SELECT value ->> 0, value ->> 1 FROM json_each(${list})) AND NOT EXISTS (SELECT 1 FROM ${NAMES} AS n WHERE n.export = f.export AND n.files = f.files AND n.sha256 = f.sha256)`,
    );
  query(sql`DELETE FROM ${FILES} WHERE export = ${id} AND named = 0 AND handed = 0`);
}

/** Drops a part's pages from the page given on. What they named stands, marked old, until the part settles. */
export function dropPages(query: Query, id: string, part: string, from: number): void {
  for (const table of [NAMES, WHOLES])
    query(sql`UPDATE OR REPLACE ${table} SET old = 1 WHERE export = ${id} AND part = ${part} AND page >= ${from}`);
  query(sql`DELETE FROM ${PAGES} WHERE export = ${id} AND part = ${part} AND page >= ${from}`);
}

// ---- a page ----

/** A page as it was read: its body, how many items it holds and how many of those were not read, where the page after
 *  it is read from, what its rows name, and the store's counts of the table's moves, and of what was written in it, as it
 *  was read. */
type Read = {
  readonly body: string;
  readonly held: number;
  readonly unread: number;
  readonly next: string | null;
  readonly naming: Naming;
  readonly moves: number | null;
  readonly writes: number | null;
};
type Handed = Pick<PageEntry, "size" | "fingerprint"> & {
  readonly read: Read;
  readonly last: boolean;
  readonly dropped: number;
  /** Whether it is the page that was already taken, byte for byte. */
  readonly same: boolean;
};

/** Hands over a page of a part. Where the export is open, what was written down of the page is replaced, and the later
 *  pages dropped where they no longer follow; `restart` has the whole part taken again from its first page. Once it is
 *  completed the page is answered only as its manifest fingerprints it. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
function handPage(
  query: Query,
  run: Run,
  part: string,
  shape: string,
  index: number,
  { held: was, restart }: { readonly held: Part; readonly restart: boolean },
  readFrom: (after: string | null) => Read,
): Outcome<Handed, PageOutOfOrder | ChangedSince> {
  const isTaken = index < was.pages;
  const sealed = run.completed !== null;
  if (sealed ? !isTaken : restart ? index > 0 : !isTaken && (index > was.pages || was.done))
    return refuse("page_out_of_order");
  const held = query(
    sql`SELECT page, next, fingerprint, writes FROM ${PAGES} WHERE export = ${run.export} AND part = ${part} AND page IN (${index}, ${index - 1})`,
  );
  const before = held.find((row) => row.page === index);
  const after = index === 0 ? null : (held.find((row) => row.page === index - 1)?.next ?? null);
  const read = readFrom(after as string | null);
  const size = utf8Size(read.body);
  const fingerprint = sha256(read.body);
  const same = before?.fingerprint === fingerprint;
  if (sealed)
    return same
      ? accept({ read, size, fingerprint, last: index === was.pages - 1, dropped: 0, same })
      : refuse("changed_since");
  const follows = !restart && before !== undefined && before.next === read.next;
  const handed = { read, size, fingerprint, last: read.next === null, same };
  // A table taken whole is begun again since it was written in, or that can't be told, and is so until its last page.
  const isBegun =
    index === 0 && was.done && !restart && !was.rewriting && (read.writes === null || before?.writes !== read.writes);
  const rewrote = was.rewrote + (isBegun ? 1 : 0);
  const rewriting = (isBegun || was.rewriting) && read.next !== null;
  // Rows that moved meanwhile may be in no page, or in two: the table is begun again, but not without end. One that is
  // being taken again since it was written in is judged once its last page has been.
  const isMovedNow = (done: boolean): boolean =>
    done && !rewriting && was.again < TAKEN_AGAIN_MAX && !heldStill(query, run.export, part);
  if (same && follows && !was.stale) {
    // Read again as it was, it stands now too, beside every page read at this count, before or after it.
    if (read.moves !== null)
      query(
        sql`UPDATE ${PAGES} SET moves = json_insert(coalesce(moves, '[]'), '$[#]', ${read.moves}) WHERE export = ${run.export} AND part = ${part} AND page = ${index} AND NOT EXISTS (SELECT 1 FROM json_each(moves) WHERE value = ${read.moves})`,
      );
    query(
      sql`UPDATE ${PAGES} SET writes = ${read.writes} WHERE export = ${run.export} AND part = ${part} AND page = ${index} AND writes IS NOT ${read.writes}`,
    );
    // The page that ends a taking again has the table judged, though it is as it was: those before it may not be.
    const moved = was.rewriting && !rewriting && isMovedNow(was.done);
    if (rewrote !== was.rewrote || rewriting !== was.rewriting)
      query(
        sql`UPDATE ${PARTS} SET rewrote = ${rewrote}, rewriting = ${rewriting ? 1 : 0}, moved = ${moved ? 1 : 0}, again = ${was.again + (moved ? 1 : 0)} WHERE export = ${run.export} AND part = ${part}`,
      );
    return accept({ ...handed, dropped: 0 });
  }
  dropManifest(query, run);
  if (!follows) dropPages(query, run.export, part, index);
  else if (!same)
    for (const table of [NAMES, WHOLES])
      query(
        sql`UPDATE OR REPLACE ${table} SET old = 1 WHERE export = ${run.export} AND part = ${part} AND page = ${index}`,
      );
  query(
    sql`INSERT OR REPLACE INTO ${PAGES} (export, part, page, next, held, unread, size, fingerprint, moves, writes) VALUES (${run.export}, ${part}, ${index}, ${read.next}, ${read.held}, ${read.unread}, ${size}, ${fingerprint}, ${read.moves === null ? null : `[${read.moves}]`}, ${read.writes})`,
  );
  if (!follows || !same) keepNaming(query, run.export, part, index, read.naming);
  const pages = follows ? was.pages : index + 1;
  const done = follows ? was.done : read.next === null;
  // Markers are only added, so those left since are had from the last page taken on; a table's pages are begun again.
  const stale = was.stale && !restart && index < was.pages - 1 && follows;
  const moved = isMovedNow(done);
  query(
    sql`INSERT OR REPLACE INTO ${PARTS} (export, part, shape, pages, done, stale, moved, again, rewrote, rewriting) VALUES (${run.export}, ${part}, ${shape}, ${pages}, ${done ? 1 : 0}, ${stale ? 1 : 0}, ${moved ? 1 : 0}, ${was.again + (moved ? 1 : 0)}, ${rewrote}, ${rewriting ? 1 : 0})`,
  );
  if (done) settle(query, run.export, part);
  return accept({ ...handed, dropped: follows ? 0 : Math.max(was.pages - index - 1, 0) });
}

// ---- rows ----

/** Keeps when what an export carries of what members wrote was settled, once a page of the table that settles it is
 *  handed over: the instant its last page was read, since rows are only added behind it. An earlier page read again
 *  moves nothing while the pages after it stand, and unsettles it where they are dropped. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
function settleLeftOut(
  state: ExportState,
  query: Query,
  { export: id }: Run,
  table: TableStated,
  { last }: Pick<Handed, "last">,
): void {
  const { owner } = table;
  const settled = state.leavesOut.filter((one) => one.owner === owner && one.table === table.table);
  if (settled.length === 0 || (!last && partsTaken(query, id).get(partOf(table))?.done === true)) return;
  for (const { what } of settled)
    query(
      sql`INSERT OR REPLACE INTO ${LEFT_OUT} (export, owner, what, settled) VALUES (${id}, ${owner}, ${what}, ${last ? state.now() : null})`,
    );
}

export type PageArgs = {
  readonly export: string;
  readonly scope: string;
  readonly owner: string;
  readonly table: string;
  readonly index: number;
};

export function takePageRun(
  state: ExportState,
  ctx: CallContext,
  args: PageArgs,
): Outcome<
  Taken<PageEntry>,
  ExportUnknown | ExportEnded | TableUnknown | RowsWithheld | ReadingsUnready | PageOutOfOrder | ChangedSince
> {
  return state.write(ctx, (_tx, query) => {
    const opened = openRun(state, query, args.export);
    if (!opened.ok) return opened;
    const run = opened.value;
    const { scope, index } = args;
    const table = isScope(scope)
      ? state.stated(scope).find((one) => one.owner === args.owner && one.table === args.table)
      : undefined;
    if (table === undefined) return refuse("table_unknown");
    if (table.carried !== "rows") return refuse("rows_withheld");
    const { owner, table: name } = table;
    const reading = state.reading(owner, name);
    if (reading === null) return refuse("readings_unready");
    markRemoved(state, query, run, [table.scope]);
    const part = partOf(table);
    const shape = shapeOf(table);
    const taken = partsTaken(query, run.export);
    const as = partAs(taken, part, shape);
    // Pages taken under another shape are counted as dropped, and none of them is followed.
    const kept = taken.get(part) ?? as;
    // Taken again from its first page while its pages stand at no one moment, a table is begun again since it moved.
    const isAgain = index === 0 && !kept.moved && !kept.stale && isMoved(query, run.export, part, kept);
    const held = isAgain ? { ...kept, moved: true, again: kept.again + 1 } : kept;
    if (run.completed !== null && kept !== as) return refuse("changed_since");
    const place = { scope: table.scope, owner, table: name, class: table.class, index };
    const handed = handPage(
      query,
      run,
      part,
      shape,
      index,
      { held, restart: kept !== as || held.stale || held.moved },
      (after) => {
        const page = must(
          exportRows(state.start.exporter, table.scope, owner, name, after, PAGE_ROWS),
          "a page of rows",
        );
        // An export's own completion is written once nothing more is taken, so its row is never of its own copy, and a
        // page of completions asked again after it is still the page taken.
        const own = owner === PACKAGE_NAME && name === COMPLETIONS.name;
        const rows = own ? page.rows.filter((row) => row.export !== run.export) : page.rows;
        const said = rows.map((row) => namesOf(reading, row, table.scope));
        const known = said.filter((one) => one !== null);
        return {
          body: rowsBody(run.export, place, rows),
          held: rows.length,
          unread: rows.length - known.length,
          next: page.next,
          naming: namingOf(known),
          moves: page.moves,
          writes: page.writes,
        };
      },
    );
    if (!handed.ok) return handed;
    if (run.completed === null) settleLeftOut(state, query, run, table, handed.value);
    const { read, size, fingerprint, last, dropped, same } = handed.value;
    tally(state, query, run.export, { rows: same ? 0 : read.held });
    const page: PageEntry = { entry: "page", ...place, rows: read.held, unread: read.unread, size, fingerprint };
    return accept({ page, body: read.body, last, dropped });
  });
}

// ---- markers ----

/** Reads a page of markers from a position, filled past those withheld, which nothing it answers tells of: it is the
 *  last where none that travels comes after, however many withheld do. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
function markersFrom(
  exporter: Exporter,
  scope: Scope,
  from: number,
): { readonly markers: readonly ExportedTombstone[]; readonly next: number | null } {
  const page = (after: number, limit: number) =>
    must(exportTombstones(exporter, scope, after, limit), "a page of markers");
  const markers: ExportedTombstone[] = [];
  let bytes = 0;
  let after = from;
  let limit = PAGE_ROWS;
  while (limit > 0) {
    const { tombstones, next } = page(after, limit);
    const size = tombstones.reduce((sum, marker) => sum + markerSize(marker), 0);
    if (bytes + size > PAGE_BYTES && markers.length + tombstones.length > 1) {
      // Too much for this page: fewer are tried from the same position, down to the one that does not fit.
      if (limit === 1) break;
      limit = Math.floor(limit / 2);
      continue;
    }
    markers.push(...tombstones);
    bytes += size;
    if (next === null) return { markers, next: null };
    after = next;
    limit = Math.min(limit, PAGE_ROWS - markers.length);
  }
  for (let ahead: number | null = after; ahead !== null; ) {
    const { tombstones, next }: { readonly tombstones: readonly unknown[]; readonly next: number | null } = page(
      ahead,
      PAGE_ROWS,
    );
    if (tombstones.length > 0) return { markers, next: after };
    ahead = next;
  }
  return { markers, next: null };
}

export function takeMarkersRun(
  state: ExportState,
  ctx: CallContext,
  args: { readonly export: string; readonly scope: Scope; readonly index: number },
): Outcome<Taken<MarkersEntry>, ExportUnknown | ExportEnded | PageOutOfOrder | ChangedSince> {
  return state.write(ctx, (_tx, query) => {
    const opened = openRun(state, query, args.export);
    if (!opened.ok) return opened;
    const run = opened.value;
    const { scope, index } = args;
    markRemoved(state, query, run, [scope]);
    const held = partAs(partsTaken(query, run.export), scope, MARKERS_SHAPE);
    const handed = handPage(query, run, scope, MARKERS_SHAPE, index, { held, restart: false }, (after) => {
      const { markers, next } = markersFrom(state.start.exporter, scope, after === null ? 0 : Number(after));
      return {
        body: markersBody(run.export, args, markers),
        held: markers.length,
        unread: 0,
        next: next === null ? null : String(next),
        naming: NAMES_NOTHING,
        // Markers are only added, and those left since are told by `markRemoved`.
        moves: 0,
        writes: 0,
      };
    });
    if (!handed.ok) return handed;
    const { read, size, fingerprint, last, dropped, same } = handed.value;
    tally(state, query, run.export, { markers: same ? 0 : read.held });
    const page: MarkersEntry = { entry: "markers", scope, index, markers: read.held, size, fingerprint };
    return accept({ page, body: read.body, last, dropped });
  });
}
