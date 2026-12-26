// An export while it can be asked of: opening it, and what a removal from the record does to what was taken.
import { type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import {
  type ExportedTombstone,
  type Exporter,
  exportPurges,
  exportTombstones,
  exportWrites,
  type Scope,
  sql,
} from "@civicsmith/kernel-store";
import type { ExportEnded, ExportId, ExportUnknown, TableStated, TeamCopyKind } from "../contract.ts";
import { EXPORT_ID, MANIFEST_DAYS, TAKEN_AGAIN_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { SCOPES } from "./shapes.ts";
import { daysAfter, type ExportState, type Query, reached } from "./state.ts";
import {
  COMPLETIONS,
  FILES,
  LOG,
  MANIFEST_PARTS,
  NAMES,
  PAGES,
  PARTS,
  READ_TO,
  RENDERED,
  RUNS,
  SOURCE_PAGES,
  WHOLES,
} from "./tables.ts";

export type Run = {
  readonly export: ExportId;
  readonly kind: TeamCopyKind;
  readonly began: Instant;
  readonly ends: Instant;
  readonly completed: Instant | null;
  /** The fingerprint of the manifest that stands. */
  readonly fingerprint: string | null;
};

/** Opens an export by an id from outside; one completed is opened past its end, `forManifest`, until its sealed
 *  manifest ends. An export whose working rows are gone, by its end or a purge of the whole store, has ended. */
export function openRun(
  state: ExportState,
  query: Query,
  id: string,
  forManifest = false,
): Outcome<Run, ExportUnknown | ExportEnded> {
  const named = parseId(EXPORT_ID, id);
  if (!named.ok) return refuse("export_unknown");
  const [row] = query(
    sql`SELECT l.kind, l.began, l.ends, c.at, r.export AS open, r.fingerprint FROM ${LOG} AS l LEFT JOIN ${COMPLETIONS} AS c ON c.export = l.export LEFT JOIN ${RUNS} AS r ON r.export = l.export WHERE l.export = ${id}`,
  );
  if (row === undefined) return refuse("export_unknown");
  const completed = row.at === null ? null : (row.at as Instant);
  const ends = row.ends as Instant;
  const until = forManifest && completed !== null ? manifestEnds(completed) : ends;
  if (row.open === null || reached(state.now(), until)) return refuse("export_ended");
  return accept({
    export: named.value,
    kind: row.kind as TeamCopyKind,
    began: row.began as Instant,
    ends,
    completed,
    fingerprint: row.fingerprint as string | null,
  });
}

const manifestEnds = (completed: Instant): Instant => daysAfter(completed, MANIFEST_DAYS);

const forget = (query: Query, id: string): void => {
  for (const table of [READ_TO, PARTS, PAGES, NAMES, WHOLES, FILES, RENDERED, SOURCE_PAGES])
    query(sql`DELETE FROM ${table} WHERE export = ${id}`);
};

/** Ends an export before its time: all it was worked from is cleared, a manifest too, so that nothing opens it. */
export function endRun(query: Query, id: string): void {
  forget(query, id);
  for (const table of [MANIFEST_PARTS, RUNS]) query(sql`DELETE FROM ${table} WHERE export = ${id}`);
}

/** Clears what ended exports were worked from: all but a sealed manifest at the export's end, and that at its own. */
export function sweep(state: ExportState, query: Query): void {
  const now = state.now();
  for (const row of query(
    sql`SELECT r.export, c.at FROM ${RUNS} AS r LEFT JOIN ${COMPLETIONS} AS c ON c.export = r.export WHERE r.ends <= ${now}`,
  )) {
    const id = String(row.export);
    if (row.at !== null && !reached(now, manifestEnds(row.at as Instant))) forget(query, id);
    else endRun(query, id);
  }
}

/** Drops the manifest that stands, since something it lists has changed. A sealed one stays as it is. */
export function dropManifest(query: Query, run: Run): void {
  if (run.completed !== null) return;
  query(
    sql`UPDATE ${RUNS} SET manifest = NULL, fingerprint = NULL WHERE export = ${run.export} AND manifest IS NOT NULL`,
  );
  query(sql`DELETE FROM ${MANIFEST_PARTS} WHERE export = ${run.export}`);
}

// ---- parts ----

/** A table's name among an export's parts; a scope's markers are named by the scope alone. */
export const partOf = ({ scope, owner, table }: Pick<TableStated, "scope" | "owner" | "table">): string =>
  `${scope}:${owner}:${table}`;

/** What a table's pages were taken under: were its class, its step or its key another, they would follow it no longer. */
export const shapeOf = (table: TableStated & { readonly carried: "rows" }): string =>
  JSON.stringify([table.class, table.step, table.key]);

/** The shape of a scope's markers, which is always the same. */
export const MARKERS_SHAPE = "markers";

/** The shape of a table whose pages were forgotten, since its rows travel no longer: that they were taken stays known. */
export const FORGOTTEN = "forgotten";

/** How far a part has been taken: `stale` where a row was removed from the table, or a marker left in the scope, since
 *  its pages were taken; `moved` where rows of the table moved while it was read, and it is to be taken again; how
 *  often that was asked; and how often the table was begun again since it was written in, and whether it is so now. */
export type Part = {
  readonly shape: string;
  readonly pages: number;
  readonly done: boolean;
  readonly stale: boolean;
  readonly moved: boolean;
  readonly again: number;
  readonly rewrote: number;
  readonly rewriting: boolean;
};

const UNTAKEN: Part = Object.freeze({
  shape: "",
  pages: 0,
  done: false,
  stale: false,
  moved: false,
  again: 0,
  rewrote: 0,
  rewriting: false,
});

/** Every part taken of an export, by its name. */
export function partsTaken(query: Query, id: ExportId): ReadonlyMap<string, Part> {
  const rows = query(sql`SELECT * FROM ${PARTS} WHERE export = ${id}`);
  return new Map(
    rows.map((row) => [
      String(row.part),
      {
        shape: String(row.shape),
        pages: Number(row.pages),
        done: row.done === 1,
        stale: row.stale === 1,
        moved: row.moved === 1,
        again: Number(row.again),
        rewrote: Number(row.rewrote),
        rewriting: row.rewriting === 1,
      },
    ]),
  );
}

/** A part as it was taken under a shape; one taken under another is as one not taken. */
export function partAs(taken: ReadonlyMap<string, Part>, part: string, shape: string): Part {
  const held = taken.get(part);
  return held?.shape === shape ? held : UNTAKEN;
}

/** Whether the pages taken of a part stood together at one moment, by the store's count of its table's moves: at some
 *  count each of them was read as it was taken. One page alone was read at once. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function heldStill(query: Query, id: ExportId, part: string): boolean {
  const [row] = query(
    sql`SELECT count(*) <= 1 OR EXISTS (SELECT 1 FROM ${PAGES} AS f, json_each(f.moves) AS at WHERE f.export = ${id} AND f.part = ${part} AND f.page = 0 AND NOT EXISTS (SELECT 1 FROM ${PAGES} AS p WHERE p.export = ${id} AND p.part = ${part} AND NOT EXISTS (SELECT 1 FROM json_each(p.moves) WHERE value = at.value))) AS still FROM ${PAGES} WHERE export = ${id} AND part = ${part}`,
  );
  return row?.still === 1;
}

/** Whether a table is to be taken again since rows of it moved. One being taken again since it was written in is judged
 *  as it stands: where that was broken off and its pages stand at no one moment, it is begun again like any other. */
export function isMoved(query: Query, id: ExportId, name: string, part: Part): boolean {
  return part.moved || (part.rewriting && part.done && part.again < TAKEN_AGAIN_MAX && !heldStill(query, id, name));
}

/** The tables of which every page stands now as it was taken, by the store's counts of what was written in each: they
 *  stand together at this one moment. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function standingNow(exporter: Exporter, query: Query, id: ExportId): ReadonlySet<string> {
  const now = new Map(
    SCOPES.flatMap((scope) =>
      exportWrites(exporter, scope).map(({ owner, table, writes }) => [partOf({ scope, owner, table }), writes]),
    ),
  );
  // The count only grows, so the least of those the pages were read at tells of them all.
  const read = query(
    sql`SELECT part, min(writes) AS writes FROM ${PAGES} WHERE export = ${id} GROUP BY part HAVING count(writes) = count(*)`,
  );
  return new Set(read.filter((row) => now.get(String(row.part)) === row.writes).map((row) => String(row.part)));
}

// ---- removals ----

/** How far a scope's removals have been read. The store tells no position after a scope's last marker, so what is kept
 *  is the position of the page that was last, and how many markers it passed over. */
export type ReadTo = { readonly markerAfter: number; readonly markerPassed: number; readonly purgeAfter: number };

export const READ_NOTHING: ReadTo = Object.freeze({ markerAfter: 0, markerPassed: 0, purgeAfter: 0 });

const MARKERS_READ = 1000;

// The markers left after those passed over, and how far they are now read.
function markersSince(
  exporter: Exporter,
  scope: Scope,
  { markerAfter, markerPassed }: ReadTo,
): { readonly markers: readonly ExportedTombstone[]; readonly after: number; readonly passed: number } {
  const page = (after: number, limit: number) =>
    must(exportTombstones(exporter, scope, after, limit), "a page of markers");
  let after = markerAfter;
  let passed = markerPassed;
  while (passed > 0) {
    const old = page(after, passed);
    if (old.next === null) return { markers: [], after, passed };
    after = old.next;
    passed -= old.tombstones.length + old.withheld;
  }
  const markers: ExportedTombstone[] = [];
  for (;;) {
    const { tombstones, withheld, next } = page(after, MARKERS_READ);
    markers.push(...tombstones);
    if (next === null) return { markers, after, passed: tombstones.length + withheld };
    after = next;
  }
}

/** What was removed from a scope since its removals were read: the parts that lost a row, and the scope's own part
 *  where a marker that travels was left. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:0c6kn6 — Purge
export function removedSince(
  exporter: Exporter,
  scope: Scope,
  from: ReadTo,
): { readonly parts: ReadonlySet<string>; readonly to: ReadTo } {
  const parts = new Set<string>();
  const { markers, after, passed } = markersSince(exporter, scope, from);
  for (const { owner, table } of markers) parts.add(partOf({ scope, owner, table })).add(scope);
  let purgeAfter = from.purgeAfter;
  for (;;) {
    const { purges, next } = must(exportPurges(exporter, scope, purgeAfter, MARKERS_READ), "a page of purges");
    for (const { tables } of purges) for (const table of tables) parts.add(partOf({ scope, ...table }));
    if (purges.length === 0) break;
    purgeAfter = next;
  }
  return { parts, to: { markerAfter: after, markerPassed: passed, purgeAfter } };
}

/** How far each scope's removals have been read for an export. */
export function readTo(query: Query, id: ExportId): ReadonlyMap<string, ReadTo> {
  const rows = query(sql`SELECT * FROM ${READ_TO} WHERE export = ${id}`);
  return new Map(
    rows.map((row) => [
      String(row.scope),
      {
        markerAfter: Number(row.marker_after),
        markerPassed: Number(row.marker_passed),
        purgeAfter: Number(row.purge_after),
      },
    ]),
  );
}

export function keepReadTo(query: Query, id: ExportId, scope: Scope, to: ReadTo): void {
  query(
    sql`INSERT INTO ${READ_TO} (export, scope, marker_after, marker_passed, purge_after) VALUES (${id}, ${scope}, ${to.markerAfter}, ${to.markerPassed}, ${to.purgeAfter}) ON CONFLICT (export, scope) DO UPDATE SET marker_after = excluded.marker_after, marker_passed = excluded.marker_passed, purge_after = excluded.purge_after`,
  );
}

/** Marks every part of the scopes given that lost a row, or whose markers grew, since it was taken, and every rendering
 *  taken before. A part marked drops the manifest. */
export function markRemoved(state: ExportState, query: Query, run: Run, scopes: readonly Scope[]): void {
  const from = readTo(query, run.export);
  for (const scope of scopes) {
    const before = from.get(scope) ?? READ_NOTHING;
    const { parts, to } = removedSince(state.start.exporter, scope, before);
    const isUnmoved =
      to.markerAfter === before.markerAfter &&
      to.markerPassed === before.markerPassed &&
      to.purgeAfter === before.purgeAfter;
    if (isUnmoved) continue;
    keepReadTo(query, run.export, scope, to);
    if (parts.size > 0) query(sql`UPDATE ${RENDERED} SET stale = 1 WHERE export = ${run.export}`);
    for (const part of parts) {
      const marked = query(
        sql`UPDATE ${PARTS} SET stale = 1 WHERE export = ${run.export} AND part = ${part} AND pages > 0 RETURNING part`,
      );
      if (marked.length > 0) dropManifest(query, run);
    }
  }
}
