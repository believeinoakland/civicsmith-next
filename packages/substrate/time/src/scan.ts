// The overdue scan, on the one scheduler alarm: once each local day it reads every instance and raises, once each,
// the stages and expected documents that have come overdue, with how each was derived; and the feed the slice that
// shows "Noticed" reads them from.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { OverdueDerivation, OverduePosition, OverdueRaised, ProgressionKey } from "../contract.ts";
import { plain } from "./dates.ts";
import { PRODUCED_BY } from "./declare.ts";
import { eventIdOf, eventView, standing } from "./events.ts";
import { OpenToTeam } from "./open-to-team.ts";
import { accept, must } from "./outcome.ts";
import { definition, everyInstance, instanceOf, settledStages } from "./progressions.ts";
import { json, text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { PLACEMENT, RAISED, SCANNED, SETTLED } from "./tables.ts";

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
const anyPlaced = (state: TimeState): boolean => state.rows(sql`SELECT 1 AS any FROM ${PLACEMENT} LIMIT 1`).length > 0;

/** Raises every stage overdue on the local day, once each; judges afresh which stages are settled for the whole team;
 *  and marks the day read. Run again, it raises nothing new. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export function scanOnce(state: TimeState, ctx: CallContext, day: string): void {
  const raised: { progression: string; entity: EntityId; stage: string; derivation: OverdueDerivation }[] = [];
  const settled: { progression: string; entity: EntityId; stage: string; version: number }[] = [];
  const open = new OpenToTeam(state);
  for (const { progression, entity } of everyInstance(state)) {
    const def = definition(state, progression, null);
    if (def === null) continue;
    for (const overdue of instanceOf(state, ctx, def, entity).overdue)
      raised.push({ progression, entity, stage: overdue.stage, derivation: overdue.derivation });
    for (const stage of settledStages(open, ctx, def, entity))
      settled.push({ progression, entity, stage, version: Number(def.version) });
  }
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const { progression, entity, stage, derivation } of raised) {
        const { from, fromWhen, due } = derivation;
        const counted = canonicalJson([from, fromWhen as unknown as JsonValue, due.value]);
        runIn(
          tx,
          sql`INSERT INTO ${RAISED} (progression, entity, stage, counted, day, derivation) VALUES (${progression}, ${entity}, ${stage}, ${counted}, ${day}, ${canonicalJson(derivation as unknown as JsonValue)}) ON CONFLICT DO NOTHING`,
        );
      }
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
 *  start. */
export function overdueScan(state: TimeState): ConsumerSpec {
  const zoned = (now: Instant) => {
    const zone = state.zone();
    return zone === null || !anyPlaced(state) ? null : { zone, day: today(now, zone) };
  };
  return {
    name: "overdue-scan",
    phase: must(parsePhase(PHASE), "the scan's phase"),
    wake: (now) => {
      const at = zoned(now);
      return at === null ? null : nextDayStart(now, at.zone);
    },
    due: (now) => {
      const at = zoned(now);
      if (at === null || at.day === null) return null;
      return state.rows(sql`SELECT 1 AS read FROM ${SCANNED} WHERE day = ${at.day}`).length > 0 ? null : now;
    },
    run: async (ctx, began) => {
      const at = zoned(began);
      if (at !== null && at.day !== null) scanOnce(state, ctx, at.day);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** Whether what was raised still stands as the call sees it: it was counted from the very when the call now reads of
 *  the event, so neither a day since corrected nor one that only a document it may not see states is told; and nothing
 *  is overdue for an event since canceled or put off. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function fromStands(state: TimeState, ctx: CallContext, derivation: OverdueDerivation): boolean {
  const { from, fromWhen } = derivation;
  const event = eventIdOf(from) === null ? null : standing(state, from);
  if (event === null) return eventIdOf(from) === null && state.sees(ctx, from);
  const view = eventView(state, ctx, event, true);
  if (typeof view === "string" || view.when === null) return false;
  if (view.status === "canceled" || view.putOff) return false;
  const same = (when: OverdueDerivation["fromWhen"]) => canonicalJson(plain(when) as unknown as JsonValue);
  return same(view.when) === same(fromWhen);
}

/** What the scan raised after the position that the call may see (the item each was timed from, and its when)
 *  and that still stands, oldest first, with the position to read after, past every item left out as well. */
export function overdueRaisedRun(
  state: TimeState,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): { readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null } {
  const bounded = Math.max(1, Math.min(Math.trunc(limit) || 1, 500));
  const rows = state.rows(
    sql`SELECT * FROM ${RAISED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${bounded}`,
  );
  const last = rows[rows.length - 1];
  return {
    items: rows
      .map((row) => ({
        progression: text(row.progression) as ProgressionKey,
        entity: text(row.entity) as EntityId,
        stage: text(row.stage),
        day: text(row.day),
        derivation: json<OverdueDerivation>(row.derivation),
      }))
      .filter((item) => fromStands(state, ctx, item.derivation)),
    next: last === undefined ? after : (Number(last.position) as OverduePosition),
  };
}
