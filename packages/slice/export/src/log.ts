// Beginning an export, which logs it, and the log as administrators read it.
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import type {
  ExportCounts,
  ExportId,
  ExportLogEntry,
  NotAnAdministrator,
  PositionUnknown,
  ReadingsUnready,
  ReasonMalformed,
  RenderingFormat,
  TableStated,
} from "../contract.ts";
import { EXPORT_DAYS, EXPORT_ID, LOG_PAGE, NOTICES_MAX, REASON_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { keepReadTo, READ_NOTHING, removedSince, sweep } from "./run.ts";
import { SCOPES } from "./shapes.ts";
import { daysAfter, type ExportState, positionOf, positionText, unreadyIn } from "./state.ts";
import { COMPLETIONS, LOG, RENDERINGS, RUNS, TALLY } from "./tables.ts";

// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:pg8wrt — Every full export is recorded and every administrator is told
export function beginExportRun(
  state: ExportState,
  ctx: CallContext,
  { reason }: { readonly reason: string },
): Outcome<
  { readonly export: ExportId; readonly ends: Instant; readonly tables: readonly TableStated[] },
  ReasonMalformed | ReadingsUnready
> {
  if (reason.trim() === "" || reason.length > REASON_MAX) return refuse("reason_malformed");
  return state.write(ctx, (tx, query) => {
    if (unreadyIn(state).length > 0) return refuse("readings_unready");
    sweep(state, query);
    const began = state.now();
    const ends = daysAfter(began, EXPORT_DAYS);
    const year = new Date(state.start.clock.now()).getUTCFullYear();
    const id = must(allocateId(tx, EXPORT_ID, year, null), "an export's id");
    must(append(tx, LOG, { export: id, began, ends, by_actor: ctx.caller, reason }), "an export's row in the log");
    query(sql`INSERT INTO ${RUNS} (export, ends) VALUES (${id}, ${ends})`);
    // What was removed before the export began is no removal from what it takes.
    for (const scope of SCOPES)
      keepReadTo(query, id, scope, removedSince(state.start.exporter, scope, READ_NOTHING).to);
    return accept({ export: id, ends, tables: state.allStated() });
  });
}

// ---- the log ----

type LogPage = { readonly entries: readonly ExportLogEntry[]; readonly last: number | null };

const FIRST = Number.MAX_SAFE_INTEGER;

// The newest exports before a place in the log, with that of the last where more come after it.
function pageOf(state: ExportState, before: number, limit: number): LogPage {
  const rows = state.query(
    sql`SELECT l.*, t.rows, t.markers, t.files, t.last_at, c.at, c.fingerprint, c.counts, (SELECT json_group_array(format) FROM (SELECT r.format FROM ${RENDERINGS} AS r WHERE r.export = l.export ORDER BY r.write_order)) AS rendered FROM ${LOG} AS l LEFT JOIN ${TALLY} AS t ON t.export = l.export LEFT JOIN ${COMPLETIONS} AS c ON c.export = l.export WHERE l.write_order < ${before} ORDER BY l.write_order DESC LIMIT ${limit + 1}`,
  );
  const page = rows.slice(0, limit);
  return { entries: page.map(entryOf), last: rows.length > limit ? Number(page.at(-1)?.write_order) : null };
}

const entryOf = (row: Row): ExportLogEntry => ({
  export: row.export as ExportId,
  began: row.began as Instant,
  ends: row.ends as Instant,
  by: row.by_actor as Actor,
  reason: String(row.reason),
  taken: {
    rows: Number(row.rows ?? 0),
    markers: Number(row.markers ?? 0),
    files: Number(row.files ?? 0),
    lastAt: row.last_at as Instant | null,
  },
  rendered: JSON.parse(String(row.rendered)) as readonly RenderingFormat[],
  completed:
    row.at === null
      ? null
      : {
          at: row.at as Instant,
          fingerprint: row.fingerprint as Sha256Hex,
          counts: JSON.parse(String(row.counts)) as ExportCounts,
        },
});

const LIST = ["export_log"];

// canon:pg8wrt — Every full export is recorded and every administrator is told
export function exportLogRun(
  state: ExportState,
  ctx: CallContext,
  { after }: { readonly after: string | null },
): Outcome<
  { readonly entries: readonly ExportLogEntry[]; readonly after: string | null },
  NotAnAdministrator | PositionUnknown
> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  const before = after === null ? String(FIRST) : positionOf(LIST, after);
  if (before === null || !/^[1-9]\d{0,15}$/.test(before)) return refuse("position_unknown");
  const { entries, last } = pageOf(state, Number(before), LOG_PAGE);
  return accept({ entries, after: last === null ? null : positionText(LIST, String(last)) });
}

// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:ztvy8h — The export notice is bounded to the newest entries
export function exportNoticesRun(
  state: ExportState,
  ctx: CallContext,
): Outcome<
  { readonly notices: readonly ExportLogEntry[]; readonly bound: 200; readonly more: boolean },
  NotAnAdministrator
> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  const { entries, last } = pageOf(state, FIRST, NOTICES_MAX);
  return accept({ notices: entries, bound: NOTICES_MAX, more: last !== null });
}
