// Writing the verified copy into this one, completing it, and telling how far it has come.
import { copyPutBack } from "@civicsmith/intake-source-parts";
import { canonicalJson, type Instant, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  type CopyDisturbed,
  closeRestoration,
  type MigrationFailed,
  type OwnerRebuild,
  type PackageName,
  type PageOutOfOrder,
  type RowMalformed,
  restoredSoFar,
  restoreRows,
  restoreTombstones,
  type Scope,
  sql,
} from "@civicsmith/kernel-store";
import type {
  ExportCounts,
  ExportId,
  ExportVerdict,
  NotAnAdministrator,
  PageAltered,
  PageMalformed,
  PageMisplaced,
  TeamCopyKind,
} from "@civicsmith/slice-export";
import { kindOf } from "@civicsmith/slice-export";
import type {
  CopyIncomplete,
  PageGiven,
  RestorationEntry,
  RestorationUnbegun,
  RestoreStep,
  StepOther,
  Unlisted,
} from "../contract.ts";
import { LOG_LISTED } from "./constants.ts";
import { fitOf } from "./fit.ts";
import { accept, must, refuse } from "./outcome.ts";
import { heldIn, isEveryPage, type Part, partFor } from "./pages.ts";
import { moveTo, openRun, type Run, runAt } from "./run.ts";
import { sourcePagesOf } from "./source-pages.ts";
import { attributed, type RestoreState } from "./state.ts";
import { FILES, LOG, NOTES, PARTS, RUN } from "./tables.ts";

// ---- pages ----

// The store writes a page in its own scope's commit, and knows one it has written; that it is written is kept here
// after, so a call broken off between the two finds the page held and only keeps it.
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function writePageRun(
  state: RestoreState,
  ctx: CallContext,
  given: PageGiven,
): Outcome<
  { readonly had: number },
  | RestorationUnbegun
  | StepOther
  | Unlisted
  | PageOutOfOrder
  | PageAltered
  | PageMalformed
  | PageMisplaced
  | RowMalformed
> {
  const opened = runAt(state.query, "written");
  if (!opened.ok) return opened;
  const found = partFor(state.query, given);
  if (!found.ok) return found;
  const { part, entry } = found.value;
  if (given.index < part.written) return accept({ had: part.written });
  if (given.index > part.written) return refuse("page_out_of_order");
  if (!part.passed) {
    const written = put(state, ctx, opened.value, part, entry, given);
    if (!written.ok) return written;
  }
  const had = part.written + 1;
  return state.write(ctx, (_tx, query) => {
    query(
      sql`UPDATE ${PARTS} SET written = ${had} WHERE scope = ${part.scope} AND owner = ${part.owner} AND name = ${part.name}`,
    );
    return accept({ had });
  });
}

function put(
  state: RestoreState,
  ctx: CallContext,
  run: Run,
  { scope, owner, name }: Part,
  entry: Parameters<typeof heldIn>[1],
  { index, body }: PageGiven,
): Outcome<unknown, PageAltered | PageMalformed | PageMisplaced | RowMalformed> {
  const held = heldIn(run, entry, body);
  if (!held.ok) return held;
  const { restorer } = state.start;
  const by = attributed(ctx);
  const written =
    held.value.holds === "markers"
      ? restoreTombstones(restorer, by, scope, index, held.value.markers)
      : restoreRows(restorer, by, { scope, owner: owner as PackageName, table: name }, index, held.value.rows);
  if (written.ok || written.code === "row_malformed") return written as Outcome<unknown, RowMalformed>;
  throw new TypeError(`restore: a page in its turn was refused (${written.code})`);
}

// ---- completing ----

/** The registered rebuilds in the order they are done, each after those of the packages its tables are rebuilt from;
 *  where two wait on each other, in the order registered. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function rebuildsInOrder(state: RestoreState): readonly OwnerRebuild[] {
  const left = new Map(state.rebuilds);
  const from = new Map<PackageName, Set<string>>();
  for (const { owner, derivedFrom } of state.tables())
    from.set(owner, new Set([...(from.get(owner) ?? []), ...derivedFrom.filter((source) => source.startsWith("@"))]));
  const ordered: OwnerRebuild[] = [];
  while (left.size > 0) {
    const waits = (owner: PackageName): boolean =>
      [...left.keys()].some((other) => other !== owner && from.get(owner)?.has(other) === true);
    const next = [...left.values()].find(({ owner }) => !waits(owner)) ?? [...left.values()][0];
    if (next === undefined) break;
    ordered.push(next);
    left.delete(next.owner);
  }
  return ordered;
}

type Rebuilding = { readonly n: number; readonly after: string | null };

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export function completeRestorationRun(
  state: RestoreState,
  ctx: CallContext,
): Outcome<
  { readonly completed: Instant | null },
  RestorationUnbegun | StepOther | CopyIncomplete | CopyDisturbed | MigrationFailed
> {
  const opened = runAt(state.query, "written", "rebuilt", "completed");
  if (!opened.ok) return opened;
  const run = opened.value;
  if (run.step === "completed") return accept({ completed: run.completed });
  if (run.step === "written") {
    if (!isEveryPage(state.query, run, "written")) return refuse("copy_incomplete");
    // The store closes in a commit of its own, so a call broken off after it finds no restoration open.
    if (restoredSoFar(state.start.restorer) !== null) {
      const closed = closeRestoration(state.start.restorer);
      if (!closed.ok) {
        if (closed.code === "restoration_closed") throw new TypeError("restore: an open restoration is closed");
        return refuse(closed.code);
      }
      if (!closed.value) return accept({ completed: null });
    }
    return goOn(state, ctx, { n: 0, after: null });
  }
  const { n, after } = run.at as Rebuilding;
  const rebuild = rebuildsInOrder(state)[n];
  if (rebuild === undefined) {
    // It writes a table that travels, in a commit of its own, so it is told only here, where the store watches the copy
    // no more; and before the copy is completed, so that no member acts in it unwarned. Told again, it changes nothing.
    // Every page of a complete copy's parts is kept by then, since none may want before the store closed the copy.
    // The instant is when the export began, the earliest at which anything in the copy was read. It says nothing of which
    // withdrawals came along: a reduced copy holds none, whenever it was recorded.
    // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
    const { manifest } = run;
    copyPutBack(state.start.sourceParts, manifest.export, kindOf(manifest), manifest.began);
    return complete(state, ctx, run);
  }
  const next = rebuild.rebuild(after);
  return goOn(state, ctx, next === null ? { n: n + 1, after: null } : { n, after: next });
}

function goOn(state: RestoreState, ctx: CallContext, at: Rebuilding): Outcome<{ readonly completed: null }, never> {
  return state.write(ctx, (_tx, query) => {
    moveTo(query, "rebuilt", at);
    return accept({ completed: null });
  });
}

function complete(
  state: RestoreState,
  ctx: CallContext,
  { manifest, fingerprint, known, verdict }: Run,
): Outcome<{ readonly completed: Instant }, never> {
  const completed = state.now();
  return state.write(ctx, (tx, query) => {
    const [begun] = query(sql`SELECT reason, by_actor FROM ${RUN}`);
    const row = {
      export: manifest.export,
      kind: kindOf(manifest),
      at: completed,
      by_actor: String(begun?.by_actor),
      reason: String(begun?.reason),
      fingerprint,
      known: known ? 1 : 0,
      counts: canonicalJson(manifest.counts as unknown as JsonValue),
      remarks: verdict?.remarks.total ?? 0,
      empty: canonicalJson(fitOf(manifest, state.tables(), state.inPart).empty as unknown as JsonValue),
    };
    must(append(tx, LOG, row), "the log's row");
    // What was noted of the files goes with the rest; how many were given stays, for whoever asks how far it has come.
    const [given] = query(sql`SELECT count(*) AS n FROM ${FILES} WHERE holding = 'whole'`);
    for (const table of NOTES) query(sql`DELETE FROM ${table}`);
    query(sql`UPDATE ${RUN} SET step = 'completed', at = ${String(given?.n)}, completed = ${completed}`);
    return accept({ completed });
  });
}

// ---- how far it has come ----

type Progress = {
  readonly export: ExportId;
  readonly fingerprint: Sha256Hex;
  readonly step: RestoreStep;
  readonly parts: { readonly of: number; readonly had: number };
  readonly pages: readonly {
    readonly scope: Scope;
    readonly owner: PackageName | null;
    readonly table: string | null;
    readonly of: number;
    readonly checked: number;
    readonly written: number;
  }[];
  readonly files: { readonly of: number; readonly held: number };
  readonly sources: { readonly of: number; readonly checked: number; readonly written: number } | null;
  readonly verdict: ExportVerdict | null;
  readonly completed: Instant | null;
};

export function restorationProgressRun(state: RestoreState): Outcome<Progress, RestorationUnbegun> {
  const opened = openRun(state.query);
  if (!opened.ok) return opened;
  const { manifest, fingerprint, step, had, at, verdict, completed, sources } = opened.value;
  const [counted] = state.query(sql`SELECT count(*) AS n, sum(held) AS held FROM ${FILES} WHERE holding = 'whole'`);
  const of = Number(step === "completed" ? at : counted?.n);
  return accept({
    export: manifest.export,
    fingerprint,
    step,
    parts: { of: manifest.parts.length, had },
    pages: state.query(sql`SELECT * FROM ${PARTS} ORDER BY n`).map((row) => ({
      scope: row.scope as Scope,
      owner: row.owner === "" ? null : (row.owner as PackageName),
      table: row.name === "" ? null : String(row.name),
      of: Number(row.pages),
      checked: Number(row.checked),
      written: Number(row.written),
    })),
    files: { of, held: step === "completed" ? of : Number(counted?.held ?? 0) },
    sources:
      manifest.sources === undefined
        ? null
        : { of: sourcePagesOf(manifest), checked: sources.checked, written: sources.written },
    verdict,
    completed,
  });
}

// ---- the log ----

export function restorationLogRun(
  state: RestoreState,
  ctx: CallContext,
): Outcome<{ readonly entries: readonly RestorationEntry[] }, NotAnAdministrator> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  const rows = state.query(sql`SELECT * FROM ${LOG} ORDER BY write_order DESC LIMIT ${LOG_LISTED}`);
  return accept({
    entries: rows.map((row) => ({
      export: row.export as ExportId,
      kind: row.kind as TeamCopyKind,
      completed: row.at as Instant,
      by: row.by_actor as RestorationEntry["by"],
      reason: String(row.reason),
      fingerprint: row.fingerprint as Sha256Hex,
      known: row.known === 1,
      counts: JSON.parse(String(row.counts)) as ExportCounts,
      remarks: Number(row.remarks),
      empty: JSON.parse(String(row.empty)) as RestorationEntry["empty"],
    })),
  });
}
