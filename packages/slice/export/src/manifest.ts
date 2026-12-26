// How far an export has been taken, and its manifest: made from what was handed over, dropped by whatever changes it,
// and sealed.

import { armParts, partsMade } from "@civicsmith/intake-source-parts";
import {
  canonicalJson,
  type Instant,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, exportIdFloors, type Scope, sql } from "@civicsmith/kernel-store";
import type {
  ExportEnded,
  ExportedFiles,
  ExportId,
  ExportIncomplete,
  ExportManifest,
  ExportUnknown,
  ManifestEntry,
  ManifestOther,
  ManifestUnmade,
  PartProgress,
  PartUnknown,
  ReadingsUnready,
  RenderingFormat,
  SignerUnaccepted,
  SourcePartsProgress,
  SourcesUnready,
  TableStated,
  TeamCopyKind,
} from "../contract.ts";
import { type Asking, askingOf, isSignerAccepted, letGo, movesOf, sourcesRefused } from "./asking.ts";
import { EXPORT_FORM, PART_ENTRIES, TAKEN_AGAIN_MAX } from "./constants.ts";
import { heldApart } from "./files.ts";
import { COPY_LACKS } from "./lacks.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  dropManifest,
  FORGOTTEN,
  heldStill,
  isMoved,
  MARKERS_SHAPE,
  markRemoved,
  openRun,
  type Part,
  partAs,
  partOf,
  partsTaken,
  READ_NOTHING,
  type Run,
  readTo,
  removedSince,
  shapeOf,
  standingNow,
} from "./run.ts";
import { SCOPES } from "./shapes.ts";
import { forgetMaking, isEveryPageKept, madeKept, sourceEntriesOf, sourcesOf } from "./sources.ts";
import { type ExportState, PRODUCED_BY, type Query, unreadyIn } from "./state.ts";
import { COMPLETIONS, FILES, MANIFEST_PARTS, PAGES, PARTS, RENDERED, RUNS } from "./tables.ts";
import { dropPages, settle } from "./take.ts";
import { countEntries } from "./verify.ts";

type Carried = TableStated & { readonly carried: "rows" };
const carriedOf = (tables: readonly TableStated[]): readonly Carried[] =>
  tables.filter((table) => table.carried === "rows");

// ---- progress ----

type TablePlace = Pick<TableStated, "scope" | "owner" | "table">;
type Progress = {
  readonly kind: TeamCopyKind;
  readonly began: Instant;
  readonly ends: Instant;
  readonly completed: Instant | null;
  readonly tables: readonly (PartProgress &
    TablePlace & { readonly removed: boolean; readonly moved: boolean; readonly written: boolean })[];
  readonly uncarried: readonly TablePlace[];
  readonly markers: readonly (PartProgress & { readonly scope: Scope; readonly stale: boolean })[];
  readonly files: { readonly named: number; readonly taken: number; readonly removed: number };
  readonly renderings: readonly { readonly format: RenderingFormat; readonly removed: boolean }[];
  readonly sources: SourcePartsProgress | null;
};

/** The names of every part whose pages or markers an export states now. */
const partsCarried = (tables: readonly TableStated[]): ReadonlySet<string> =>
  new Set<string>([...SCOPES, ...carriedOf(tables).map(partOf)]);

/** The table a part's name is of. */
function placeOf(part: string): TablePlace {
  const [scope, owner, table] = part.split(":");
  return { scope, owner, table } as TablePlace;
}

// A look writes nothing, so what was removed since the last act read it is read here and told, and marked by the next.
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function exportProgressRun(
  state: ExportState,
  args: { readonly export: string },
): Outcome<Progress, ExportUnknown | ExportEnded> {
  const opened = openRun(state, state.query, args.export);
  if (!opened.ok) return opened;
  const { export: id, kind, began, ends, completed } = opened.value;
  const taken = partsTaken(state.query, id);
  const read = readTo(state.query, id);
  const lost = new Set(
    SCOPES.flatMap((scope) => [...removedSince(state.start.exporter, scope, read.get(scope) ?? READ_NOTHING).parts]),
  );
  const isStale = (name: string, part: Part): boolean => part.pages > 0 && (part.stale || lost.has(name));
  const [files] = state.query(
    sql`SELECT count(*) FILTER (WHERE named = 1) AS named, count(*) FILTER (WHERE named = 1 AND done = 1) AS taken, count(*) FILTER (WHERE named = 0) AS removed FROM ${FILES} WHERE export = ${id}`,
  );
  const stated = state.allStated();
  const carried = partsCarried(stated);
  const standing = standingNow(state.start.exporter, state.query, id);
  // Nothing is taken into a copy completed; and a table is not asked again without end.
  const isWritten = (name: string, part: Part): boolean =>
    completed === null && part.done && !standing.has(name) && (part.rewriting || part.rewrote < TAKEN_AGAIN_MAX);
  const asking = askingOf(state, state.query, id);
  const rendered = state.query(sql`SELECT format, stale FROM ${RENDERED} WHERE export = ${id} ORDER BY format`);
  return accept({
    kind,
    began,
    ends,
    completed,
    tables: carriedOf(stated).map((table) => {
      const { scope, owner, table: name } = table;
      const part = partAs(taken, partOf(table), shapeOf(table));
      const removed = isStale(partOf(table), part);
      const { pages, done } = part;
      const moved = isMoved(state.query, id, partOf(table), part);
      const written = !removed && !moved && isWritten(partOf(table), part);
      return { scope, owner, table: name, pages, done, removed, moved, written };
    }),
    uncarried: [...taken.keys()].filter((part) => !carried.has(part)).map(placeOf),
    markers: SCOPES.map((scope) => {
      const part = partAs(taken, scope, MARKERS_SHAPE);
      // Markers left before the last page was taken are had by going on.
      return { scope, pages: part.pages, done: part.done, stale: part.done && isStale(scope, part) };
    }),
    files: { named: Number(files?.named), taken: Number(files?.taken), removed: Number(files?.removed) },
    renderings: rendered.map(({ format, stale }) => ({
      format: format as RenderingFormat,
      removed: stale === 1 || lost.size > 0,
    })),
    sources: asking === null ? null : sourcesOf(state, id, asking),
  });
}

// ---- making it ----

/** Whether everything has been taken and stands: every carried table under the class and key it has now, every scope's
 *  markers, every file named, and every page of a complete copy's parts, of one making. */
function isTaken(query: Query, run: Run, tables: readonly TableStated[]): boolean {
  const taken = partsTaken(query, run.export);
  const stands = (name: string, part: Part): boolean =>
    part.done && !part.stale && !isMoved(query, run.export, name, part);
  const [left] = query(sql`SELECT 1 FROM ${FILES} WHERE export = ${run.export} AND named = 1 AND done = 0 LIMIT 1`);
  const made = run.kind === "complete" ? madeKept(query, run.export) : null;
  return (
    left === undefined &&
    (run.kind === "reduced" || (made !== null && isEveryPageKept(query, run.export, made))) &&
    SCOPES.every((scope) => stands(scope, partAs(taken, scope, MARKERS_SHAPE))) &&
    carriedOf(tables).every((table) => stands(partOf(table), partAs(taken, partOf(table), shapeOf(table))))
  );
}

// Forgets what was taken of a table whose rows travel no longer, or that is declared no longer, but for its name, by
// which the holder is told to destroy the pages it has.
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function forgetUncarried(query: Query, run: Run, tables: readonly TableStated[]): void {
  const carried = partsCarried(tables);
  for (const [part, { shape }] of partsTaken(query, run.export)) {
    if (carried.has(part) || shape === FORGOTTEN) continue;
    dropManifest(query, run);
    dropPages(query, run.export, part, 0);
    settle(query, run.export, part);
    query(
      sql`UPDATE ${PARTS} SET shape = ${FORGOTTEN}, pages = 0, done = 0, stale = 0, moved = 0 WHERE export = ${run.export} AND part = ${part}`,
    );
  }
}

// How many rows of the working tables are read at a time.
const AT_ONCE = 1000;

// Every entry of the manifest, read a batch at a time: each table's pages, each scope's markers, the files, and the pages
// of a complete copy's parts.
function* entriesOf(query: Query, id: ExportId, tables: readonly TableStated[]): Generator<ManifestEntry> {
  function* pages(part: string) {
    for (let from = 0; ; from += AT_ONCE) {
      const rows = query(
        sql`SELECT page, held, unread, size, fingerprint FROM ${PAGES} WHERE export = ${id} AND part = ${part} AND page >= ${from} ORDER BY page LIMIT ${AT_ONCE}`,
      );
      for (const row of rows)
        yield {
          index: Number(row.page),
          held: Number(row.held),
          unread: Number(row.unread),
          size: Number(row.size),
          fingerprint: row.fingerprint as Sha256Hex,
        };
      if (rows.length < AT_ONCE) return;
    }
  }
  for (const table of carriedOf(tables)) {
    const { scope, owner, table: name, class: marks } = table;
    for (const { index, held, unread, size, fingerprint } of pages(partOf(table)))
      yield { entry: "page", scope, owner, table: name, class: marks, index, rows: held, unread, size, fingerprint };
  }
  for (const scope of SCOPES)
    for (const { index, held, size, fingerprint } of pages(scope))
      yield { entry: "markers", scope, index, markers: held, size, fingerprint };
  for (let after = ["", ""]; ; ) {
    const rows = query(
      sql`SELECT files, sha256, size FROM ${FILES} WHERE export = ${id} AND named = 1 AND (files, sha256) > (${after[0] ?? ""}, ${after[1] ?? ""}) ORDER BY files, sha256 LIMIT ${AT_ONCE}`,
    );
    for (const row of rows) {
      const files = row.files as ExportedFiles;
      const digest = row.sha256 as Sha256Hex;
      const size = row.size === null ? null : Number(row.size);
      const holding = size === null ? heldApart(query, id, files, digest) : "whole";
      yield { entry: "file", files, sha256: digest, holding, size };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < AT_ONCE) break;
    after = [String(last.files), String(last.sha256)];
  }
  yield* sourceEntriesOf(query, id, AT_ONCE);
}

type Made = { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex };

function madeOf(query: Query, run: Run): Made | null {
  const [row] = query(sql`SELECT manifest, fingerprint FROM ${RUNS} WHERE export = ${run.export}`);
  if (row === undefined || row.manifest === null) return null;
  return { manifest: JSON.parse(String(row.manifest)) as ExportManifest, fingerprint: row.fingerprint as Sha256Hex };
}

/** The tables whose rows still moved as they were read, the last time too. */
const unsettledOf = (query: Query, run: Run, tables: readonly TableStated[]): readonly TablePlace[] =>
  carriedOf(tables)
    .filter((table) => !heldStill(query, run.export, partOf(table)))
    .map(({ scope, owner, table }) => ({ scope, owner, table }));

/** The tables that were written in since they were taken, but for those that did not hold still: the others stand
 *  together now. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
function apartOf(
  state: ExportState,
  query: Query,
  run: Run,
  tables: readonly TableStated[],
  unsettled: readonly TablePlace[],
): readonly TablePlace[] {
  const passed = new Set([...standingNow(state.start.exporter, query, run.export), ...unsettled.map(partOf)]);
  return carriedOf(tables)
    .filter((table) => !passed.has(partOf(table)))
    .map(({ scope, owner, table }) => ({ scope, owner, table }));
}

/** The manifest that stands, where it states its kind and what that lacks, the tables declared, those that did not hold
 *  still, and what is left out, as they are now; and where no table it names as written in since it was taken stands
 *  again, having been taken anew and found the same. What is written after it was made changes nothing in it: the
 *  moment its tables stand at is its making. */
function standing(state: ExportState, query: Query, run: Run, tables: readonly TableStated[]): Made | null {
  const made = madeOf(query, run);
  if (made === null) return null;
  const { kind, lacks, tables: stated, unsettled = [], apart, leftOut: said } = made.manifest;
  const leftOut = state.leftOut();
  const unsettledNow = unsettledOf(query, run, tables);
  const apartNow = new Set(apartOf(state, query, run, tables, unsettledNow).map(partOf));
  const isStated =
    kind === run.kind &&
    lacks !== undefined &&
    canonicalJson(lacks) === canonicalJson(COPY_LACKS[run.kind]) &&
    canonicalJson(stated) === canonicalJson(tables) &&
    canonicalJson(unsettled) === canonicalJson(unsettledNow) &&
    apart?.every((table) => apartNow.has(partOf(table))) === true &&
    said !== undefined &&
    canonicalJson(said) === canonicalJson(leftOut);
  return isStated ? made : null;
}

/** Judges whether everything stands to be made into a manifest or sealed, and answers every table declared now. */
function ready(
  state: ExportState,
  query: Query,
  run: Run,
): Outcome<readonly TableStated[], ReadingsUnready | ExportIncomplete> {
  if (unreadyIn(state).length > 0) return refuse("readings_unready");
  markRemoved(state, query, run, SCOPES);
  const tables = state.allStated();
  forgetUncarried(query, run, tables);
  return isTaken(query, run, tables) ? accept(tables) : refuse("export_incomplete");
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function makeManifestRun(
  state: ExportState,
  ctx: CallContext,
  args: { readonly export: string },
): Outcome<Made, ExportUnknown | ExportEnded | ReadingsUnready | ExportIncomplete> {
  return state.write(ctx, (_tx, query) => {
    const opened = openRun(state, query, args.export, true);
    if (!opened.ok) return opened;
    const run = opened.value;
    if (run.completed !== null) return accept(must(sealedOf(query, run), "a sealed manifest"));
    const tables = ready(state, query, run);
    if (!tables.ok) return tables;
    const stands = standing(state, query, run, tables.value);
    return accept(stands ?? make(state, query, run, tables.value));
  });
}

const sealedOf = (query: Query, run: Run): Outcome<Made, ManifestUnmade> => {
  const made = madeOf(query, run);
  return made === null ? refuse("manifest_unmade") : accept(made);
};

// Each part is written as it fills, so that the entries of a large record are never held together.
function make(state: ExportState, query: Query, run: Run, tables: readonly TableStated[]): Made {
  dropManifest(query, run);
  const parts: { entries: number; fingerprint: Sha256Hex }[] = [];
  const partial = { pages: 0, rows: 0, rowsUnread: 0, markers: 0, files: 0, filesAbsent: 0 };
  let batch: ManifestEntry[] = [];
  const close = (): void => {
    if (batch.length === 0) return;
    const body = canonicalJson(batch as readonly JsonValue[]);
    query(sql`INSERT INTO ${MANIFEST_PARTS} (export, part, body) VALUES (${run.export}, ${parts.length}, ${body})`);
    parts.push({ entries: batch.length, fingerprint: sha256(body) });
    const counted = countEntries(batch);
    for (const name of Object.keys(partial) as (keyof typeof partial)[]) partial[name] += counted[name];
    batch = [];
  };
  for (const entry of entriesOf(query, run.export, tables)) {
    batch.push(entry);
    if (batch.length === PART_ENTRIES) close();
  }
  close();
  const unsettled = unsettledOf(query, run, tables);
  const manifest: ExportManifest = {
    form: EXPORT_FORM,
    export: run.export,
    // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
    kind: run.kind,
    team: state.start.team(),
    producedBy: PRODUCED_BY,
    began: run.began,
    made: state.now(),
    tables,
    unsettled,
    apart: apartOf(state, query, run, tables, unsettled),
    // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
    leftOut: state.leftOut(),
    lacks: COPY_LACKS[run.kind],
    ...signedAndMade(state, query, run),
    ids: exportIdFloors(state.start.exporter),
    counts: { tables: tables.length, ...partial },
    parts,
  };
  const text = canonicalJson(manifest as unknown as JsonValue);
  const fingerprint = sha256(text);
  query(sql`UPDATE ${RUNS} SET manifest = ${text}, fingerprint = ${fingerprint} WHERE export = ${run.export}`);
  return { manifest, fingerprint };
}

// What a complete copy's manifest states besides: what was signed for it, and its parts as they were made.
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
function signedAndMade(state: ExportState, query: Query, run: Run): Pick<ExportManifest, "signed" | "sources"> {
  const asking = askingOf(state, query, run.export);
  const sources = madeKept(query, run.export);
  return asking === null || sources === null ? {} : { signed: asking.signed, sources };
}

// ---- sealing it ----

type Sealed = { readonly completed: Instant; readonly fingerprint: Sha256Hex };
/** What stands to be sealed, or was already. */
type ToSeal = { readonly sealed: Sealed } | { readonly run: Run; readonly made: Made; readonly asking: Asking | null };
type SealRefused =
  | ExportUnknown
  | ExportEnded
  | ReadingsUnready
  | SourcesUnready
  | SignerUnaccepted
  | ExportIncomplete
  | ManifestUnmade
  | ManifestOther;

/** Judges everything that can stand in the way of the sealing but whether the parts of a complete copy stand. */
function judged(
  state: ExportState,
  query: Query,
  args: { readonly export: string; readonly fingerprint: string },
): Outcome<ToSeal, SealRefused> {
  const opened = openRun(state, query, args.export, true);
  if (!opened.ok) return opened;
  const run = opened.value;
  if (run.completed !== null) {
    if (run.fingerprint !== args.fingerprint) return refuse("manifest_other");
    return accept({ sealed: { completed: run.completed, fingerprint: run.fingerprint as Sha256Hex } });
  }
  const tables = ready(state, query, run);
  if (!tables.ok) return tables;
  const made = standing(state, query, run, tables.value);
  if (made === null) return refuse("manifest_unmade");
  if (made.fingerprint !== args.fingerprint) return refuse("manifest_other");
  const asking = askingOf(state, query, run.export);
  if (asking === null) return accept({ run, made, asking });
  const { complete } = movesOf(asking);
  if (complete !== "completed") return refuse(complete);
  const unready = sourcesRefused(state);
  if (unready !== null) return unready;
  return isSignerAccepted(state, asking.signed) ? accept({ run, made, asking }) : refuse("signer_unaccepted");
}

// Nothing is awaited from the judging to the sealing, so what was judged is what is sealed; and whether the parts stand
// is settled last, when nothing else can refuse, and together with what follows from it.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export async function completeExportRun(
  state: ExportState,
  ctx: CallContext,
  args: { readonly export: string; readonly fingerprint: string },
): Promise<Outcome<Sealed, SealRefused>> {
  const toSeal = state.write(ctx, (_tx, query) => judged(state, query, args));
  if (!toSeal.ok) return toSeal;
  if ("sealed" in toSeal.value) return accept(toSeal.value.sealed);
  const { run, made, asking } = toSeal.value;
  if (asking !== null && !isMakingStanding(state, run, made)) {
    state.write(ctx, (_tx, query) => {
      forgetMaking(query, run);
      return accept(true);
    });
    await armParts(state.start.sourceParts);
    return refuse("export_incomplete");
  }
  const sealed = state.write<Sealed, never>(ctx, (tx) => {
    const { manifest, fingerprint } = made;
    const completed = state.now();
    const row = { export: run.export, at: completed, fingerprint, counts: canonicalJson(manifest.counts) };
    must(append(tx, COMPLETIONS, row), "a completion's row");
    return accept({ completed, fingerprint });
  });
  letGo(state);
  return sealed;
}

/** Settles whether the parts taken stand. Nobody is told why, where they don't. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function isMakingStanding(state: ExportState, run: Run, { manifest }: Made): boolean {
  const made = partsMade(state.start.sourceParts, run.export);
  return made !== null && made.making === manifest.sources?.making;
}

export function manifestPartRun(
  state: ExportState,
  args: { readonly export: string; readonly part: number },
): Outcome<
  { readonly part: number; readonly body: string },
  ExportUnknown | ExportEnded | ManifestUnmade | PartUnknown
> {
  const opened = openRun(state, state.query, args.export, true);
  if (!opened.ok) return opened;
  if (opened.value.fingerprint === null) return refuse("manifest_unmade");
  const [row] = state.query(
    sql`SELECT body FROM ${MANIFEST_PARTS} WHERE export = ${args.export} AND part = ${args.part}`,
  );
  return row === undefined ? refuse("part_unknown") : accept({ part: args.part, body: String(row.body) });
}
