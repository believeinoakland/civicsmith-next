// Sweeps: drafting one, changing it, putting it in force, and reading them with their runs and what may need a look.

import { keepBrowser } from "@civicsmith/intake-fetch";
import type { NotAnOwner, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActMovedOn,
  ActStanding,
  ActUnknown,
  FieldsRefused,
  Found,
  LinkPassed,
  LinkSkipped,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  Ratified,
  RunUnknown,
  Sweep,
  SweepCondition,
  SweepFields,
  SweepId,
  SweepRun,
  SweepState,
  TakenOut,
  TakenUp,
} from "../contract.ts";
import { type Began, fieldsOf, hasJoined, isOwner, make, mayJoinIn, revise, setGoing } from "./acting.ts";
import { backlogOf } from "./backlog.ts";
import { sweepFaults } from "./fields.ts";
import { note } from "./history.ts";
import { isOwnStop } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { lastRun, runNumbered, runOf, runsBefore } from "./runs.ts";
import { behindOf, plan, runningOf } from "./schedule.ts";
import { actRow, projectsSeen, seenAct, seesHeldProject } from "./sight.ts";
import { asked, type OperationsState, runIn } from "./state.ts";
import { ACT, RUN_LINK, RUN_PAGE } from "./tables.ts";
import { jsonOrNull, pageOf, SILENT_RUNS, textOrNull, written } from "./values.ts";

/** A sweep as the call is told it. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function sweepOf(state: OperationsState, ctx: CallContext, act: Row): Sweep {
  const name = String(act.act);
  const project = String(act.project) as Id<string>;
  const waiting = backlogOf(state, name);
  const last = lastRun(state, name);
  const ratified = jsonOrNull<Omit<Ratified, "stillOwner">>(act.ratified);
  return {
    sweep: name as SweepId,
    version: String(act.version) as VersionKey,
    fields: fieldsOf<SweepFields>(act),
    project,
    state: String(act.state) as SweepState,
    // canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
    ratified:
      ratified === null
        ? null
        : {
            ...ratified,
            stillOwner: asked(() => state.given.owners(project))?.owners.includes(ratified.by) === true,
          },
    takenOut: jsonOrNull<TakenOut>(act.taken_out),
    behind: behindOf(state, act),
    from: jsonOrNull<TakenUp>(act.began),
    running: runningOf(state, act),
    waiting,
    conditions: conditionsOf(state, act, waiting),
    last: last === null ? null : runOf(state, ctx, last),
  };
}

/** How a listing page reads whose links could not be read, and what was found of one that could not be had. A redirect
 *  that was not followed is a condition of its own; and where our own pacing held a page back, or our own browser or copy
 *  stopped at it, that says nothing of whether it can be reached. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const UNREAD: readonly string[] = ["held_from_use", "no_links_readable", "too_large"];
const UNHAD: readonly string[] = ["refused", "unreachable", "removed", "not_sent", "not_taken", "indeterminate"];
const isUnhad = (found: Found): boolean =>
  UNHAD.includes(found.found) && !(found.found === "indeterminate" && isOwnStop(found));

/** What about a sweep in force may need a member's look, worked out now. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function conditionsOf(state: OperationsState, act: Row, waiting: number | null): readonly SweepCondition[] {
  if (act.state !== "in_force") return [];
  const name = String(act.act);
  const out: SweepCondition[] = [];
  const ceiling = fieldsOf<SweepFields>(act).budget.backlog;
  const [last] = state.rows(runsBefore(name, 1));
  const ended = textOrNull<Instant>(last?.ended);
  if (waiting === null || waiting >= ceiling)
    out.push({
      condition: "held_at_ceiling",
      waiting,
      ceiling,
      since: textOrNull<Instant>(act.held_since) ?? ended ?? state.instant(),
    });
  if (last === undefined || ended === null) return out;
  const anomaly = jsonOrNull<{ readonly filed: number; readonly usual: number }>(last.anomaly);
  if (anomaly !== null) out.push({ condition: "yield_anomaly", ...anomaly, since: ended });
  const run = runOf(state, null, last);
  const unread = run.pages.filter(({ found, read }) => UNREAD.includes(read) || isUnhad(found));
  if (unread.length > 0)
    out.push({ condition: "pages_unreachable", pages: unread.map(({ address }) => address), since: ended });
  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  const redirects = state
    .rows(redirectsOf(name, Number(last.n)))
    .map(({ address, moved_to }) => ({ from: String(address), to: String(moved_to) }));
  if (redirects.length > 0) out.push({ condition: "redirected_out", redirects, since: ended });
  const empty = emptyRuns(state, name);
  const silentFrom = empty[empty.length - SILENT_RUNS];
  if (silentFrom !== undefined) out.push({ condition: "silent", runs: empty.length, since: silentFrom });
  return out;
}

/** What a run met that led out of the sweep's scope, listing pages first. */
const redirectsOf = (sweep: string, n: number) =>
  sql`SELECT address, moved_to FROM ${RUN_PAGE} WHERE sweep = ${sweep} AND n = ${n} AND word = 'not_followed' AND moved_to IS NOT NULL UNION ALL SELECT address, moved_to FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${n} AND found LIKE '%"address_not_covered"%' AND moved_to IS NOT NULL`;

/** When each of a sweep's last runs in a row that brought in nothing ended, the last first; one cut short is passed
 *  over. */
function emptyRuns(state: OperationsState, sweep: string): readonly Instant[] {
  const out: Instant[] = [];
  for (const run of state.rows(runsBefore(sweep, 200))) {
    if (run.cut !== null) continue;
    if (Number(run.filed) > 0) break;
    out.push(String(run.ended) as Instant);
  }
  return out;
}

const sweepNow = (state: OperationsState, ctx: CallContext, sweep: string): Sweep =>
  sweepOf(state, ctx, actRow(state, sweep) as Row);

// ---- drafting, changing, ratifying ----

export type DraftAsked = { readonly fields: SweepFields; readonly project: string };

export const draft = (
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { fields, project }: DraftAsked,
  began: Began | null,
): string =>
  make(state, tx, ctx, { kind: "sweep", enters: "unratified", project, fields, basis: null, addresses: [] }, began);

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export async function draftSweep(
  state: OperationsState,
  ctx: CallContext,
  asked: DraftAsked,
): Promise<Outcome<Sweep, FieldsRefused | ProjectUnknown | NotJoined>> {
  if (sweepFaults(asked.fields).length > 0) return refuse("fields_refused");
  const joined = mayJoinIn(state, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  keepBrowser(state.given.fetching, ctx);
  const sweep = state.write(ctx.caller, (tx) => draft(state, tx, ctx, asked, null));
  return accept(sweepNow(state, ctx, sweep));
}

const ratifies = (state: OperationsState, tx: Transaction, ctx: CallContext, sweep: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${ACT} SET ratified = ${written({ by: ctx.caller, at: state.instant() })} WHERE act = ${sweep}`,
  );

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export async function changeSweep(
  state: OperationsState,
  ctx: CallContext,
  { sweep, version, fields }: { readonly sweep: string; readonly version: string; readonly fields: SweepFields },
): Promise<Outcome<Sweep, FieldsRefused | ActUnknown | NotJoined | NotAnOwner | ActMovedOn>> {
  const row = seenAct(state, ctx, sweep, "sweep");
  if (row === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  const inForce = row.state === "in_force";
  if (inForce && !isOwner(state, ctx, row.project)) return refuse("not_an_owner");
  if (sweepFaults(fields).length > 0) return refuse("fields_refused");
  if (row.version !== version) return refuse("act_moved_on");
  keepBrowser(state.given.fetching, ctx);
  state.write(ctx.caller, (tx) => {
    const now = revise(state, tx, ctx, row, { fields }) as VersionKey;
    note(state, tx, sweep, ctx.caller, { did: "changed", version: now, from: null });
    if (inForce) {
      ratifies(state, tx, ctx, sweep);
      note(state, tx, sweep, ctx.caller, { did: "ratified", version: now, from: null });
    }
    plan(state, tx, sweep);
  });
  await state.arm();
  return accept(sweepNow(state, ctx, sweep));
}

// canon:st3efy — Ratify
// canon:pprf2c — A sweep's scope is ratified up front, and each document's standing is decided afterwards by a member
export async function ratifySweep(
  state: OperationsState,
  ctx: CallContext,
  { sweep, version }: { readonly sweep: string; readonly version: string },
): Promise<Outcome<Sweep, ActUnknown | NotAnOwner | ActMovedOn | ActStanding>> {
  const row = seenAct(state, ctx, sweep, "sweep");
  if (row === null) return refuse("act_unknown");
  if (!isOwner(state, ctx, row.project)) return refuse("not_an_owner");
  if (row.version !== version) return refuse("act_moved_on");
  if (row.state === "in_force") return refuse("act_standing");
  keepBrowser(state.given.fetching, ctx);
  state.write(ctx.caller, (tx) => {
    const now = setGoing(state, tx, ctx, sweep, "in_force");
    ratifies(state, tx, ctx, sweep);
    note(state, tx, sweep, ctx.caller, { did: "ratified", version: now as VersionKey, from: null });
  });
  await state.arm();
  return accept(sweepNow(state, ctx, sweep));
}

// ---- reading them ----

export type SweepsAsked = {
  readonly which: "all" | "in_force" | "not_in_force" | "due" | "conditions";
  readonly project: string | null;
  readonly after: string | null;
  readonly limit: number;
};

// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export async function sweeps(
  state: OperationsState,
  ctx: CallContext,
  { which, project, after, limit }: SweepsAsked,
): Promise<Outcome<OperationsPage<Sweep>, ProjectUnknown | PositionMalformed>> {
  if (project !== null && !seesHeldProject(state, ctx, project)) return refuse("project_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const { all, list } = projectsSeen(ctx);
  const rows = state.rows(
    sql`SELECT * FROM ${ACT} WHERE kind = 'sweep' AND seq < ${from} AND (${project} IS NULL OR project = ${project}) AND (${all} = 1 OR project IN (SELECT value FROM json_each(${list}))) ORDER BY seq DESC`,
  );
  const page = pageOf(
    rows,
    limit,
    (row) => {
      if (which === "in_force" && row.state !== "in_force") return null;
      if (which === "not_in_force" && row.state === "in_force") return null;
      const sweep = sweepOf(state, ctx, row);
      if (which === "due" && !sweep.running.due) return null;
      return which === "conditions" && sweep.conditions.length === 0 ? null : sweep;
    },
    (row) => state.shown(Number(row.seq)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

type RunsAsked = { readonly sweep: string; readonly after: string | null; readonly limit: number };

/** A place in what one sweep holds, which whoever sees the sweep may count. */
const placeIn = (after: string | null, start: number): number | null =>
  after === null ? start : /^\d{1,9}$/.test(after) ? Number(after) : null;

export async function sweepRuns(
  state: OperationsState,
  ctx: CallContext,
  { sweep, after, limit }: RunsAsked,
): Promise<Outcome<OperationsPage<SweepRun>, ActUnknown | PositionMalformed>> {
  if (seenAct(state, ctx, sweep, "sweep") === null) return refuse("act_unknown");
  const from = placeIn(after, Number.MAX_SAFE_INTEGER);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(runNumbered(sweep, from));
  const page = pageOf(
    rows,
    limit,
    (row) => runOf(state, ctx, row),
    ({ n }) => String(n),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

// canon:1g9bz7 — What a sweep's run does
export async function sweepPassedOver(
  state: OperationsState,
  ctx: CallContext,
  { sweep, run, after, limit }: RunsAsked & { readonly run: number },
): Promise<Outcome<OperationsPage<LinkPassed>, ActUnknown | RunUnknown | PositionMalformed>> {
  if (seenAct(state, ctx, sweep, "sweep") === null) return refuse("act_unknown");
  const [held] = state.rows(runNumbered(sweep, run + 1));
  if (held === undefined || Number(held.n) !== run) return refuse("run_unknown");
  const from = placeIn(after, -1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT place, address, page, why FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${run} AND state = 'skipped' AND place > ${from} ORDER BY place LIMIT 201`,
  );
  const page = pageOf(
    rows,
    limit,
    ({ address, page: carried, why }): LinkPassed => ({
      address: String(address),
      from: String(carried),
      why: String(why) as LinkSkipped,
    }),
    ({ place }) => String(place),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
