// Sweeps: drafting one, changing it, putting it in force, and reading them with their runs and what may need a look.

import type { InformationId } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { keptFrom } from "@civicsmith/intake-text";
import type { CapabilityMissing, NotAnOwner, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Found, foundCounts } from "@civicsmith/slice-operations";
import {
  type ActMovedOn,
  type ActStanding,
  type ActUnknown,
  type ActUptake,
  type AddressClosed,
  actRunning,
  actsInOrder,
  type FieldsRefused,
  haltAct,
  makeAct,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  reviseAct,
  type StandingAct,
  type SweepId,
  setGoing,
} from "@civicsmith/slice-standing-acts";
import type {
  LinkPassed,
  LinkSkipped,
  RunUnknown,
  Sweep,
  SweepCondition,
  SweepFields,
  SweepRun,
  SweepState,
  takeOutOfForce as TakeOutOfForce,
} from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { sweepFaults } from "./fields.ts";
import { accept, refuse } from "./outcome.ts";
import { fieldsRefused } from "./refusals.ts";
import type { SettledSo } from "./running.ts";
import { lastRun, runNumbered, runOf, runsBefore } from "./runs.ts";
import { fieldsOf, heldSweep, seenSweep, seesDocument } from "./sight.ts";
import { asked, pauseNow, plan, runIn, SweepsState } from "./state.ts";
import { RUN_LINK, RUN_PAGE, SWEEP } from "./tables.ts";
import { jsonOrNull, pageOf, SILENT_RUNS, textOrNull } from "./values.ts";

/** A sweep as the call is told it. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function sweepOf(state: SweepsState, ctx: CallContext, act: StandingAct): Sweep {
  const { version, state: stands, behind, from, set, stopped } = act;
  const project = act.project as Id<string>;
  const waiting = backlogOf(state, act.act);
  const last = lastRun(state, act.act);
  return {
    sweep: act.act as SweepId,
    version,
    fields: fieldsOf<SweepFields>(act),
    project,
    state: stands as SweepState,
    // canon:wsngq2 — A ratified sweep keeps running after its ratifier stops being an owner, until it is changed or taken out of force
    ratified:
      set === null
        ? null
        : { ...set, stillOwner: asked(() => state.given.owners(project))?.owners.includes(set.by) === true },
    takenOut: stopped,
    behind,
    from,
    running: actRunning(state.given.acts, act),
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
  UNHAD.includes(found.found) && !(found.found === "indeterminate" && foundCounts(found, null) === "silent");

/** What about a sweep in force may need a member's look, worked out now. */
// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
export function conditionsOf(state: SweepsState, act: StandingAct, waiting: number | null): readonly SweepCondition[] {
  if (act.state !== "in_force") return [];
  const name = act.act;
  const out: SweepCondition[] = [];
  const ceiling = fieldsOf<SweepFields>(act).budget.backlog;
  const [last] = state.rows(runsBefore(name, 1));
  const ended = textOrNull<Instant>(last?.ended);
  if (waiting === null || waiting >= ceiling)
    out.push({
      condition: "held_at_ceiling",
      waiting,
      ceiling,
      since:
        textOrNull<Instant>(state.row(sql`SELECT held_since FROM ${SWEEP} WHERE sweep = ${name}`)?.held_since) ??
        ended ??
        state.instant(),
    });
  if (last === undefined || ended === null) return out;
  const anomaly = jsonOrNull<{ readonly filed: number; readonly usual: number }>(last.anomaly);
  if (anomaly !== null) out.push({ condition: "yield_anomaly", ...anomaly, since: ended });
  const run = runOf(state, null, last);
  // A page the run ended before it came to says nothing of whether it can be reached.
  const unread = run.pages.filter(({ found, read }) => UNREAD.includes(read) || (found !== null && isUnhad(found)));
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
function emptyRuns(state: SweepsState, sweep: string): readonly Instant[] {
  const out: Instant[] = [];
  for (const run of state.rows(runsBefore(sweep, 200))) {
    if (run.cut !== null) continue;
    if (Number(run.filed) > 0) break;
    out.push(String(run.ended) as Instant);
  }
  return out;
}

const sweepNow = (state: SweepsState, ctx: CallContext, sweep: string): Sweep =>
  sweepOf(state, ctx, heldSweep(state, sweep) as StandingAct);

// ---- drafting, changing, ratifying ----

export type DraftAsked = { readonly fields: SweepFields; readonly project: string };

type DraftCode = NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ProjectUnknown | NotJoined;

export function draft(
  state: SweepsState,
  tx: Transaction,
  ctx: CallContext,
  { fields, project }: DraftAsked,
  from: ActUptake | null,
): Outcome<SweepId, DraftCode> {
  const asked = { project: project as Id<string>, fields: fields as unknown as JsonValue, from };
  const made = makeAct(state.hold, tx, ctx, asked);
  if (!made.ok) return made;
  runIn(tx, sql`INSERT INTO ${SWEEP} (sweep) VALUES (${made.value.act})`);
  plan(state, tx, made.value);
  return accept(made.value.act as SweepId);
}

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export async function draftSweep(
  state: SweepsState,
  ctx: CallContext,
  asked: DraftAsked,
): Promise<Outcome<Sweep, Exclude<DraftCode, AddressClosed>>> {
  const findings = sweepFaults(asked.fields);
  if (findings.length > 0) return fieldsRefused(findings);
  const joined = projectJoined(state.given.acts, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  keepBrowser(state.given.fetching, ctx);
  const drafted = state.commit(ctx.caller, (tx) => draft(state, tx, ctx, asked, null));
  // A sweep names no address that must be open.
  if (!drafted.ok) return drafted as Outcome<never, Exclude<DraftCode, AddressClosed>>;
  await state.arm();
  return accept(sweepNow(state, ctx, drafted.value));
}

type ChangeCode = NotASession | CapabilityMissing | FieldsRefused | ActUnknown | NotJoined | NotAnOwner | ActMovedOn;

// canon:s58bp3 — A member who may write its record adds or changes an unratified sweep, and only a project owner ratifies one
export async function changeSweep(
  state: SweepsState,
  ctx: CallContext,
  { sweep, version, fields }: { readonly sweep: string; readonly version: string; readonly fields: SweepFields },
): Promise<Outcome<Sweep, ChangeCode>> {
  keepBrowser(state.given.fetching, ctx);
  const change = { fields: fields as unknown as JsonValue, version, from: null, behind: "caller" } as const;
  const changed = state.commit(ctx.caller, (tx) => reviseAct(state.hold, tx, ctx, sweep, change));
  if (!changed.ok) return changed as Outcome<never, ChangeCode>;
  await state.arm();
  return accept(sweepOf(state, ctx, changed.value));
}

type RatifyCode = NotASession | ActUnknown | NotAnOwner | ActMovedOn | ActStanding;

// canon:st3efy — Ratify
// canon:pprf2c — A sweep's scope is ratified up front, and each document's standing is decided afterwards by a member
export async function ratifySweep(
  state: SweepsState,
  ctx: CallContext,
  { sweep, version }: { readonly sweep: string; readonly version: string },
): Promise<Outcome<Sweep, RatifyCode>> {
  keepBrowser(state.given.fetching, ctx);
  const going = { fields: null, version, from: null };
  const ratified = state.commit(ctx.caller, (tx) => setGoing(state.hold, tx, ctx, sweep, going));
  // An owner puts it in force as it says, so neither contribute nor its fields are judged.
  if (!ratified.ok) return ratified as Outcome<never, RatifyCode>;
  await state.arm();
  return accept(sweepOf(state, ctx, ratified.value));
}

/** Takes a sweep out of force as the system's own act. */
// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export function takeOutOfForce(...[sweeping, tx, ctx, sweep, why]: Parameters<typeof TakeOutOfForce>) {
  const halted = haltAct(SweepsState.of(sweeping).hold, tx, ctx, sweep, why);
  return halted.ok ? accept(true as const) : halted;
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
  state: SweepsState,
  ctx: CallContext,
  { which, project, after, limit }: SweepsAsked,
): Promise<Outcome<OperationsPage<Sweep>, ProjectUnknown | PositionMalformed>> {
  const listed = { kinds: ["sweep"], project, among: null, order: "newest", after, limit } as const;
  return actsInOrder(state.given.acts, ctx, listed, (act) => {
    if (which === "in_force" && act.state !== "in_force") return null;
    if (which === "not_in_force" && act.state === "in_force") return null;
    const sweep = sweepOf(state, ctx, act);
    if (which === "due" && !sweep.running.due) return null;
    return which === "conditions" && sweep.conditions.length === 0 ? null : sweep;
  });
}

/** One sweep, one the call may not see answering as one not held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function readSweep(
  state: SweepsState,
  ctx: CallContext,
  { sweep }: { readonly sweep: string },
): Promise<Outcome<Sweep, ActUnknown>> {
  const act = seenSweep(state, ctx, sweep);
  return act === null ? refuse("act_unknown") : accept(sweepOf(state, ctx, act));
}

type RunsAsked = { readonly sweep: string; readonly after: string | null; readonly limit: number };

/** A place in what one sweep holds, which whoever sees the sweep may count. */
const placeIn = (after: string | null, start: number): number | null =>
  after === null ? start : /^\d{1,9}$/.test(after) ? Number(after) : null;

export async function sweepRuns(
  state: SweepsState,
  ctx: CallContext,
  { sweep, after, limit }: RunsAsked,
): Promise<Outcome<OperationsPage<SweepRun>, ActUnknown | PositionMalformed>> {
  if (seenSweep(state, ctx, sweep) === null) return refuse("act_unknown");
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

/** The document that a link was passed over for, while the call may see it; without its words where any of its text is
 *  kept from the call, for only the words were kept with the link, and not where they stand. */
// canon:m3nb22 — A count is a disclosure
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const heldFor = (
  state: SweepsState,
  ctx: CallContext,
  keptIn: ReturnType<typeof keptFrom>,
  document: InformationId | null,
  later: SettledSo | null,
): LinkPassed["held"] => {
  if (document === null || later === null || !seesDocument(state, ctx, document)) return null;
  return { document, ...later, ...(keptIn(document) === null ? {} : { words: null }) };
};

// canon:1g9bz7 — What a sweep's run does
export async function sweepPassedOver(
  state: SweepsState,
  ctx: CallContext,
  { sweep, run, after, limit }: RunsAsked & { readonly run: number },
): Promise<Outcome<OperationsPage<LinkPassed>, ActUnknown | RunUnknown | PositionMalformed>> {
  if (seenSweep(state, ctx, sweep) === null) return refuse("act_unknown");
  const [held] = state.rows(runNumbered(sweep, run + 1));
  if (held === undefined || Number(held.n) !== run) return refuse("run_unknown");
  const from = placeIn(after, -1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT place, address, page, why, document, later FROM ${RUN_LINK} WHERE sweep = ${sweep} AND n = ${run} AND state = 'skipped' AND place > ${from} ORDER BY place LIMIT 201`,
  );
  const keptIn = keptFrom(state.given.text, ctx);
  const page = pageOf(
    rows,
    limit,
    ({ address, page: carried, why, document, later }): LinkPassed => ({
      address: String(address),
      from: String(carried),
      why: String(why) as LinkSkipped,
      held: heldFor(state, ctx, keptIn, textOrNull<InformationId>(document), jsonOrNull<SettledSo>(later)),
    }),
    ({ place }) => String(place),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
