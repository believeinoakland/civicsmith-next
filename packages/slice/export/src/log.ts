// Beginning an export, which logs it, and the log as administrators read it.
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, append, type Row, sql } from "@civicsmith/kernel-store";
import type {
  ExportCounts,
  ExportId,
  ExportLogEntry,
  LeftOutNotice,
  NotAnAdministrator,
  PositionUnknown,
  ReadingsUnready,
  ReasonMalformed,
  RenderingFormat,
  TableStated,
  TeamCopyKind,
} from "../contract.ts";
import { EXPORT_DAYS, EXPORT_ID, LOG_PAGE, NOTICES_MAX, REASON_MAX } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { keepReadTo, READ_NOTHING, removedSince, sweep } from "./run.ts";
import { SCOPES } from "./shapes.ts";
import { daysAfter, type ExportState, positionOf, positionText, reached, unreadyIn } from "./state.ts";
import { COMPLETIONS, LEFT_OUT, LOG, RENDERINGS, RUNS, TALLY } from "./tables.ts";

/** The kind of every copy begun: a complete one can't be made. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
const KIND: TeamCopyKind = "reduced";

// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:pg8wrt — Every full export is recorded and every administrator is told
export function beginExportRun(
  state: ExportState,
  ctx: CallContext,
  { reason }: { readonly reason: string },
): Outcome<
  {
    readonly export: ExportId;
    readonly kind: TeamCopyKind;
    readonly ends: Instant;
    readonly tables: readonly TableStated[];
  },
  ReasonMalformed | ReadingsUnready
> {
  if (reason.trim() === "" || reason.length > REASON_MAX) return refuse("reason_malformed");
  for (const work of state.before) work();
  return state.write(ctx, (tx, query) => {
    if (unreadyIn(state).length > 0) return refuse("readings_unready");
    sweep(state, query);
    const began = state.now();
    const ends = daysAfter(began, EXPORT_DAYS);
    const year = new Date(state.start.clock.now()).getUTCFullYear();
    const id = must(allocateId(tx, EXPORT_ID, year, null), "an export's id");
    const row = { export: id, began, ends, by_actor: ctx.caller, reason, kind: KIND };
    must(append(tx, LOG, row), "an export's row in the log");
    query(sql`INSERT INTO ${RUNS} (export, ends) VALUES (${id}, ${ends})`);
    query(sql`INSERT INTO ${TALLY} (export, rows, markers, files, last_at) VALUES (${id}, 0, 0, 0, NULL)`);
    for (const { owner, what } of state.leavesOut)
      query(sql`INSERT INTO ${LEFT_OUT} (export, owner, what, settled) VALUES (${id}, ${owner}, ${what}, NULL)`);
    // What was removed before the export began is no removal from what it takes.
    for (const scope of SCOPES)
      keepReadTo(query, id, scope, removedSince(state.start.exporter, scope, READ_NOTHING).to);
    return accept({ export: id, kind: KIND, ends, tables: state.allStated() });
  });
}

// ---- the log ----

/** Exports as the log holds them, newest first, each with its place there; and whether it holds more after them. */
type LogPage = {
  readonly placed: readonly { readonly place: number; readonly entry: ExportLogEntry }[];
  readonly more: boolean;
};
/** Every export the log holds, those a copy put back here brought with it included; or those begun here alone. */
type Whose = "all" | "begun_here";

const FIRST = Number.MAX_SAFE_INTEGER;

// The newest exports before a place in the log. Only an export begun here has a tally, since that does not travel.
function pageOf(state: ExportState, whose: Whose, before: number, limit: number): LogPage {
  const rows = state.query(
    sql`SELECT l.*, t.rows, t.markers, t.files, t.last_at, c.at, c.fingerprint, c.counts, (SELECT json_group_array(format) FROM (SELECT r.format FROM ${RENDERINGS} AS r WHERE r.export = l.export ORDER BY r.write_order)) AS rendered FROM ${LOG} AS l LEFT JOIN ${TALLY} AS t ON t.export = l.export LEFT JOIN ${COMPLETIONS} AS c ON c.export = l.export WHERE l.write_order < ${before} AND (${whose === "all" ? 1 : 0} = 1 OR t.export IS NOT NULL) ORDER BY l.write_order DESC LIMIT ${limit + 1}`,
  );
  const placed = rows.slice(0, limit).map((row) => ({ place: Number(row.write_order), entry: entryOf(row) }));
  return { placed, more: rows.length > limit };
}

const entryOf = (row: Row): ExportLogEntry => ({
  export: row.export as ExportId,
  kind: row.kind as TeamCopyKind,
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
  const { placed, more } = pageOf(state, "all", Number(before), LOG_PAGE);
  return accept({
    entries: placed.map(({ entry }) => entry),
    after: more ? positionText(LIST, String(placed.at(-1)?.place)) : null,
  });
}

/** The newest exports to the bound, and whether there are more: what the notice holds, and the queue shows. */
// canon:ztvy8h — The export notice is bounded to the newest entries
export const newestExports = (state: ExportState, whose: Whose): LogPage => pageOf(state, whose, FIRST, NOTICES_MAX);

// canon:pg8wrt — Every full export is recorded and every administrator is told
export function exportNoticesRun(
  state: ExportState,
  ctx: CallContext,
): Outcome<
  { readonly notices: readonly ExportLogEntry[]; readonly bound: 200; readonly more: boolean },
  NotAnAdministrator
> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  const { placed, more } = newestExports(state, "all");
  return accept({ notices: placed.map(({ entry }) => entry), bound: NOTICES_MAX, more });
}

// ---- what a member is told ----

/** How many exports are weighed at a time for what they left out of a member's. */
const WEIGHED = 200;

/** What an export left out of a member's, with its place in the log. */
type PlacedLeftOut = { readonly place: number; readonly notice: LeftOutNotice };

// What each of some exports left out of the member's, those that left out nothing of theirs passed over.
function leftOutOf(state: ExportState, member: Actor, exports: readonly Row[]): readonly PlacedLeftOut[] {
  const ids = JSON.stringify(exports.map((row) => row.export));
  const settled = new Map(
    state
      .query(
        sql`SELECT export, owner, what, settled FROM ${LEFT_OUT} WHERE export IN (SELECT value FROM json_each(${ids}))`,
      )
      .map((row) => [`${row.export} ${row.owner} ${row.what}`, row.settled as Instant | null]),
  );
  const now = state.now();
  const told = exports.map((row) => ({
    place: Number(row.write_order),
    export: row.export as ExportId,
    began: row.began as Instant,
    ends: row.ends as Instant,
    leftOut: [] as LeftOutNotice["leftOut"][number][],
  }));
  for (const { owner, what, of } of state.leavesOut) {
    const asked = told.flatMap((one) => {
      const at = settled.get(`${one.export} ${owner} ${what}`);
      return at === undefined ? [] : [{ one, settled: at, then: at ?? (reached(now, one.ends) ? one.ends : now) }];
    });
    const counts = of(
      member,
      asked.map(({ then }) => then),
    );
    asked.forEach(({ one, settled: at }, i) => {
      const count = counts[i] ?? 0;
      if (count > 0) one.leftOut.push({ owner, what, count, settled: at });
    });
  }
  return told.filter((one) => one.leftOut.length > 0).map(({ place, ...notice }) => ({ place, notice }));
}

/** The newest exports that left out something of the member's, to the bound, and whether there are more: what the op
 *  answers, and the member's queue shows. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:ztvy8h — The export notice is bounded to the newest entries
export function newestLeftOut(
  state: ExportState,
  member: Actor,
): { readonly placed: readonly PlacedLeftOut[]; readonly more: boolean } {
  const notices: PlacedLeftOut[] = [];
  for (let before = FIRST; notices.length <= NOTICES_MAX; ) {
    const rows = state.query(
      sql`SELECT export, began, ends, write_order FROM ${LOG} AS l WHERE write_order < ${before} AND EXISTS (SELECT 1 FROM ${LEFT_OUT} AS o WHERE o.export = l.export) ORDER BY write_order DESC LIMIT ${WEIGHED}`,
    );
    notices.push(...leftOutOf(state, member, rows));
    if (rows.length < WEIGHED) break;
    before = Number(rows.at(-1)?.write_order);
  }
  return { placed: notices.slice(0, NOTICES_MAX), more: notices.length > NOTICES_MAX };
}

export function leftOutNoticesRun(
  state: ExportState,
  ctx: CallContext,
): Outcome<{ readonly notices: readonly LeftOutNotice[]; readonly bound: 200; readonly more: boolean }, never> {
  const { placed, more } = newestLeftOut(state, ctx.caller);
  return accept({ notices: placed.map(({ notice }) => notice), bound: NOTICES_MAX, more });
}
