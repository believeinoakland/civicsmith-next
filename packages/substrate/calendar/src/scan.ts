// The overdue scan, on the one scheduler alarm: once each local day it reads every instance and raises, once each,
// the stages and expected documents that have come overdue, with how each was derived; and the feed the slice that
// shows "Noticed" reads them from.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { allocateId, type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { eventListed, teamTime } from "@civicsmith/substrate-time";
import type { Definition, OverdueDerivation, OverduePosition, OverdueRaised, ProgressionKey } from "../contract.ts";
import { PRODUCED_BY, RAISED_ID } from "./declare.ts";
import { zoneGoverned } from "./local-facts.ts";
import {
  apart,
  firstOf,
  foundFor,
  holds,
  isSameFrom,
  type Observed,
  observe,
  placedIn,
  sameWhen,
  type Told,
  toldOf,
  without,
} from "./observed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { standsAs } from "./placed.ts";
import { basisForce, definition, everyInstance, settledStages } from "./progressions.ts";
import { oneEach } from "./removed.ts";
import { json, text } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { PLACEMENT, RAISED, SCANNED, SETTLED } from "./tables.ts";
import { eventIdOf } from "./time.ts";
import { settleUntold } from "./untold.ts";

/** How many of what was raised a read takes from storage at once while it fills a page with those the call may see. */
const BATCH = 200;

/** The scan's phase: after the kernel's own consumers. */
const PHASE = 50;

/** The local day an instant falls on in the zone. */
export function today(instant: string, zone: string): string | null {
  const day = localDay(instant.replace(/\.\d+Z$/, "Z"), zone);
  return typeof day === "string" ? day : null;
}

/** The first instant of the local day after the one the instant falls on: where that day's range ends, as
 *  `found/civil-time` counts it. */
// canon:wp5k15 — One engine does every day computation
function nextDayStart(instant: string, zone: string): Instant | null {
  const day = today(instant, zone);
  if (day === null) return null;
  const range = dayRange(day, day, zone, instant.replace(/\.\d+Z$/, "Z"));
  return "refused" in range ? null : instantAt(Date.parse(range.end), "millisecond");
}

/** Whether any item is placed in any instance: with none, the scan wants no alarm. */
const anyPlaced = (state: CalendarState): boolean =>
  state.rows(sql`SELECT 1 AS any FROM ${PLACEMENT} LIMIT 1`).length > 0;

/** Whether anything raised before what is raised had ids still has none. */
const anyUnnamed = (state: CalendarState): boolean =>
  state.rows(sql`SELECT 1 AS any FROM ${RAISED} WHERE id IS NULL LIMIT 1`).length > 0;

/** The attestation that gave the when a stage was counted from, or `null` where it was timed from a document, or its
 *  event now holds another when. */
function governingOf(state: CalendarState, ctx: CallContext, { from, fromWhen }: OverdueDerivation): string | null {
  const event = eventIdOf(from) === null ? null : eventListed(state.time, ctx, from);
  if (event === null || event.when === null || !sameWhen(event.when, fromWhen)) return null;
  return event.attestations.find((one) => one.governs)?.id ?? null;
}

/** What was found of a stage of an instance, to be held as a row. */
type Finding = {
  readonly progression: string;
  readonly entity: EntityId;
  readonly stage: string;
  readonly observed: Observed;
};

/** Holds what was found of a stage, with how the stage reads overdue to a sight that sees everything, if it does. */
function hold(state: CalendarState, tx: Transaction, day: string, finding: Finding): void {
  const { progression, entity, stage, observed } = finding;
  const id = must(allocateId(tx, RAISED_ID, state.year(), null), "a raised stage's id");
  const first = firstOf(observed);
  const beside = observed.held.length + (observed.withdrawn?.length ?? 0);
  const overdue = first?.passed === true && first.norm === undefined && beside === 0 && !observed.excused;
  const derivation =
    overdue && first.when !== null
      ? { from: first.item, fromWhen: first.when, timing: observed.timing, due: first.due }
      : null;
  runIn(
    tx,
    sql`INSERT INTO ${RAISED} (id, progression, entity, stage, counted, day, derivation, observed) VALUES (${id}, ${progression}, ${entity}, ${stage}, ${id}, ${day}, ${canonicalJson(derivation as unknown as JsonValue)}, ${canonicalJson(observed as unknown as JsonValue)})`,
  );
}

/** The stages of an instance of which a scan holds anything. */
const raisedStages = (state: CalendarState, progression: string, entity: string): readonly Row[] =>
  state.rows(sql`SELECT DISTINCT stage FROM ${RAISED} WHERE progression = ${progression} AND entity = ${entity}`);

/** Ends what was raised for an instance counted from an item, in the act that takes it out: each stage's rows get one
 *  more, without it, so that whoever is told of the stage is told no more of what was counted from it. An item that
 *  still stands where the stage is timed from, by some of the placings `left`, stays there by these alone: so it ends for
 *  whoever is told of none of them, and for nobody else. */
export function endCounted(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  entity: EntityId,
  item: Id<string>,
  left: readonly Row[],
): (tx: Transaction) => void {
  // A stage the current version no longer has may have been raised under an earlier one.
  const ended = raisedStages(state, def.key, entity).flatMap((row): readonly Finding[] => {
    const stage = text(row.stage);
    const last = foundFor(state, def.key, entity, stage).at(-1);
    const after = def.stages.find(({ key }) => key === stage)?.after ?? [];
    if (last === undefined) return [];
    const own = left.filter((row) => after.includes(text(row.stage)));
    const observed = without(last.observed, own, (id) => standsAs(state, ctx, id) === item);
    if (isSameFrom(observed, last.observed)) return [];
    return [{ progression: def.key, entity, stage, observed }];
  });
  const day = today(state.now(), zoneGoverned(state) ?? "UTC") ?? state.now().slice(0, 10);
  return (tx) => {
    for (const finding of ended) hold(state, tx, day, finding);
  };
}

/** Gives an id to each stage raised before what is raised had ids, and the attestation that gave the when it was counted
 *  from. Run again, it finds none. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function nameRaised(state: CalendarState, ctx: CallContext): void {
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const { position, derivation } of runIn(
        tx,
        sql`SELECT position, derivation FROM ${RAISED} WHERE id IS NULL ORDER BY position`,
      )) {
        const id = must(allocateId(tx, RAISED_ID, state.year(), null), "a raised stage's id");
        const from = json<OverdueDerivation | null>(derivation);
        runIn(
          tx,
          sql`UPDATE ${RAISED} SET id = ${id}, governing = ${from === null ? null : governingOf(state, ctx, from)} WHERE position = ${Number(position)}`,
        );
      }
      return accept(true);
    }),
    "the ids of what was raised before",
  );
}

/** Holds what the scan finds of each stage that has come overdue on the local day to anyone, wherever that is not what
 *  was found last: from it each sight is told what was raised for it, once each while it has not ended, and what has
 *  ended (`toldOf`). Judges afresh which stages are settled for the whole team, and marks the day read. Run again, it
 *  finds nothing new. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function scanOnce(state: CalendarState, ctx: CallContext, day: string): void {
  const findings: Finding[] = [];
  const settled: { progression: string; entity: EntityId; stage: string; version: number }[] = [];
  const team = teamTime(state.time, ctx);
  for (const { progression, entity } of everyInstance(state)) {
    const def = definition(state, progression, null);
    if (def === null) continue;
    const placed = placedIn(state, progression, entity);
    for (const stage of def.stages) {
      const last = foundFor(state, progression, entity, stage.key).at(-1)?.observed ?? null;
      const observed = observe(state, ctx, team, def, entity, stage, placed, last);
      if (observed === null) continue;
      for (const one of apart(last, observed)) findings.push({ progression, entity, stage: stage.key, observed: one });
    }
    // A stage that the current version no longer has reads overdue to nobody, and ends once.
    for (const row of raisedStages(state, progression, entity)) {
      const stage = text(row.stage);
      const last = def.stages.some(({ key }) => key === stage)
        ? undefined
        : foundFor(state, progression, entity, stage).at(-1)?.observed;
      if (last !== undefined && last.anchors.length > 0)
        findings.push({ progression, entity, stage, observed: { ...last, anchors: [], scanned: false } });
    }
    for (const stage of settledStages(state, ctx, team, def, entity))
      settled.push({ progression, entity, stage, version: Number(def.version) });
  }
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const finding of findings) hold(state, tx, day, finding);
      runIn(tx, sql`DELETE FROM ${SETTLED}`);
      for (const { progression, entity, stage, version } of settled)
        runIn(
          tx,
          sql`INSERT INTO ${SETTLED} (progression, stage, entity, version) VALUES (${progression}, ${stage}, ${entity}, ${version})`,
        );
      runIn(tx, sql`INSERT INTO ${SCANNED} (day) VALUES (${day}) ON CONFLICT DO NOTHING`);
      return accept(true);
    }),
    "the overdue scan's write",
  );
}

/** The consumer `overdue-scan`: due once each local day while any item is placed, waking at the next local day's
 *  start; and at once while anything raised before has no id. */
export function overdueScan(state: CalendarState): ConsumerSpec {
  const zoned = (now: Instant) => {
    const zone = zoneGoverned(state);
    return zone === null || !anyPlaced(state) ? null : { zone, day: today(now, zone) };
  };
  return {
    name: "overdue-scan",
    phase: must(parsePhase(PHASE), "the scan's phase"),
    wake: (now) => {
      if (anyUnnamed(state)) return now;
      const at = zoned(now);
      return at === null ? null : nextDayStart(now, at.zone);
    },
    due: (now) => {
      if (anyUnnamed(state)) return now;
      const at = zoned(now);
      if (at === null || at.day === null) return null;
      return state.rows(sql`SELECT 1 AS read FROM ${SCANNED} WHERE day = ${at.day}`).length > 0 ? null : now;
    },
    run: async (ctx, began) => {
      if (anyUnnamed(state)) nameRaised(state, ctx);
      const at = zoned(began);
      if (at === null || at.day === null) return { endedRows: false };
      await settleUntold(state, ctx);
      scanOnce(state, ctx, at.day);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** Between the ids a position holds. */
const JOINED = ".";

/** What a call is told of each stage of each instance, read once in a page however many rows it has. */
function telling(state: CalendarState, ctx: CallContext): (row: Row) => Told {
  const read = new Map<string, Told>();
  return (row) => {
    const [progression, entity, stage] = [text(row.progression), text(row.entity), text(row.stage)];
    const key = canonicalJson([progression, entity, stage]);
    const told = read.get(key) ?? toldOf(state, ctx, foundFor(state, progression, entity, stage));
    read.set(key, told);
    return told;
  };
}

/** The rows a position names: the last answered, then each passed over since nothing was overdue for it as the call saw
 *  it then, though it had not ended; `null` for one the read did not make for the call. */
function rowsAt(state: CalendarState, position: OverduePosition, toldOfRow: (row: Row) => Told): readonly Row[] | null {
  const rows: Row[] = [];
  for (const id of new Set(position.split(JOINED))) {
    const [row] = state.rows(sql`SELECT position, id, progression, entity, stage, day FROM ${RAISED} WHERE id = ${id}`);
    if (row === undefined || !toldOfRow(row).raised.has(Number(row.position))) return null;
    rows.push(row);
  }
  return rows;
}

/** What the call is told went of what a stage raised is overdue by, as it reads each now: the event it was timed from, and
 *  the norm that the definition's basis names. No row holds it. */
// canon:tnxf4b — The removal of cited material is never silent
function goneOf(
  state: CalendarState,
  ctx: CallContext,
  progression: string,
  { from, due }: OverdueDerivation,
): readonly RemovedNote[] {
  const event = eventIdOf(from) === null ? null : eventListed(state.time, ctx, from);
  const def = definition(state, progression, null);
  const ofNorm = def === null ? [] : basisForce(state, ctx, def.basis, due).removed;
  return oneEach([...(event?.removed ?? []), ...ofNorm]);
}

/** What the scan raised for the call after the position (the item each was timed from, and its when) and that still
 *  stands, oldest first, with the position of the last answered, or the one given where none is. What is left out
 *  because the call may not see it moves nothing. What is left out because its event is canceled, put off or held on
 *  another day may stand again before a scan ends it, so the position keeps it, and it is answered first once it does.
 *  What was raised before it had an id is read once the scan's next run, due at once, gives it one. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function overdueRaisedRun(
  state: CalendarState,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): Outcome<{ readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null }, "position_malformed"> {
  const bounded = Math.max(1, Math.min(Math.trunc(limit) || 1, 500));
  const toldOfRow = telling(state, ctx);
  const made = after === null ? [] : rowsAt(state, after, toldOfRow);
  if (made === null) return refuse("position_malformed");
  const items: OverdueRaised[] = [];
  let last = made[0];
  let kept: string[] = [];
  let passed: string[] = [];
  /** Takes one row up, and says whether it was answered; one that may stand again is kept in the list given. */
  const take = (row: Row, waiting: string[]): boolean => {
    const derivation = toldOfRow(row).stands.get(Number(row.position));
    if (derivation === undefined) return false;
    if (items.length === bounded || !holds(state, ctx, derivation.from, derivation.fromWhen)) {
      waiting.push(text(row.id));
      return false;
    }
    items.push({
      progression: text(row.progression) as ProgressionKey,
      entity: text(row.entity) as EntityId,
      stage: text(row.stage),
      day: text(row.day),
      derivation,
      removed: goneOf(state, ctx, text(row.progression), derivation),
    });
    return true;
  };
  for (const row of [...made.slice(1)].sort((a, b) => Number(a.position) - Number(b.position))) take(row, kept);
  let from = Number(last?.position ?? 0);
  while (items.length < bounded) {
    const rows = state.rows(
      sql`SELECT position, id, progression, entity, stage, day FROM ${RAISED} WHERE position > ${from} AND id IS NOT NULL ORDER BY position LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      if (!take(row, passed)) continue;
      // What stands after the last answered is read again, so the position keeps only what stands before it.
      last = row;
      kept = [...kept, ...passed];
      passed = [];
      if (items.length === bounded) break;
    }
    const end = rows.at(-1);
    if (rows.length < BATCH || end === undefined) break;
    from = Number(end.position);
  }
  if (items.length === 0 || last === undefined) return accept({ items, next: after });
  return accept({ items, next: [text(last.id), ...kept].join(JOINED) as OverduePosition });
}
