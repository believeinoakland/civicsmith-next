// The overdue scan, on the one scheduler alarm: once each local day it reads every instance and raises, once each,
// the stages and expected documents that have come overdue, with how each was derived; and the feed the slice that
// shows "Noticed" reads them from.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { allocateId, type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type AttestationId, attestationSeen, dateGiven, eventListed, teamTime } from "@civicsmith/substrate-time";
import type { OverdueDerivation, OverduePosition, OverdueRaised, ProgressionKey } from "../contract.ts";
import { plain } from "./dates.ts";
import { PRODUCED_BY, RAISED_ID } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { definition, everyInstance, instanceOf, settledStages, standsAs } from "./progressions.ts";
import { json, text, textOrNull } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { PLACEMENT, RAISED, SCANNED, SETTLED } from "./tables.ts";
import { eventIdOf } from "./time.ts";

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

/** Whether two whens are the very same. */
const sameWhen = (one: OverdueDerivation["fromWhen"], other: OverdueDerivation["fromWhen"]): boolean =>
  canonicalJson(plain(one) as unknown as JsonValue) === canonicalJson(plain(other) as unknown as JsonValue);

/** The attestation that gave the when a stage was counted from, or `null` where it was timed from a document, or its
 *  event now holds another when. */
function governingOf(state: CalendarState, ctx: CallContext, { from, fromWhen }: OverdueDerivation): string | null {
  const event = eventIdOf(from) === null ? null : eventListed(state.time, ctx, from);
  if (event === null || event.when === null || !sameWhen(event.when, fromWhen)) return null;
  return event.attestations.find((one) => one.governs)?.id ?? null;
}

/** Something raised for an instance: its number and id, the stage, how it was derived, and whether it has ended. */
type Raised = {
  readonly position: number;
  readonly id: string | null;
  readonly stage: string;
  readonly derivation: OverdueDerivation;
  readonly ended: boolean;
};

/** All that was raised for an instance, in the order raised. */
const raisedFor = (state: CalendarState, progression: string, entity: string): readonly Raised[] =>
  state
    .rows(
      sql`SELECT position, id, stage, derivation, ended FROM ${RAISED} WHERE progression = ${progression} AND entity = ${entity} ORDER BY position`,
    )
    .map((row) => ({
      position: Number(row.position),
      id: textOrNull(row.id),
      stage: text(row.stage),
      derivation: json<OverdueDerivation>(row.derivation),
      ended: row.ended !== null,
    }));

/** What was raised for an instance and has not ended. */
export const raisedStanding = (state: CalendarState, progression: string, entity: string): readonly Raised[] =>
  raisedFor(state, progression, entity).filter((one) => !one.ended);

/** Ends what was raised under the number, so that the same may be raised again: by the attestation given, whose sight
 *  the end keeps, or by none, for an end that whoever sees the item can tell. */
export function endRaised(tx: Transaction, position: number, at: Instant, by: AttestationId | null): void {
  runIn(
    tx,
    sql`UPDATE ${RAISED} SET ended = ${at}, ended_by = ${by}, counted = ${String(position)} WHERE position = ${position}`,
  );
}

/** How what was raised has ended, as the scan reads its event: by the event's status, canceled or put off, with the
 *  attestation stating it; or by the event's holding another when, which whoever saw the day it was counted from can
 *  tell. `null` while it stands. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function endOf(
  state: CalendarState,
  ctx: CallContext,
  { from, fromWhen }: OverdueDerivation,
): { readonly by: AttestationId | null } | null {
  if (eventIdOf(from) === null) return null;
  const event = eventListed(state.time, ctx, from);
  if (event === null || event.when === null || !sameWhen(event.when, fromWhen)) return { by: null };
  return dateGiven(event) === null ? { by: event.statusBy } : null;
}

/** Whether two derivations count one thing: from the same item, by the id it stands under, on the same when, to the
 *  same day. */
const sameCount = (state: CalendarState, ctx: CallContext, one: OverdueDerivation, other: OverdueDerivation): boolean =>
  one.due.value === other.due.value &&
  sameWhen(one.fromWhen, other.fromWhen) &&
  standsAs(state, ctx, one.from) === standsAs(state, ctx, other.from);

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
        runIn(
          tx,
          sql`UPDATE ${RAISED} SET id = ${id}, governing = ${governingOf(state, ctx, json<OverdueDerivation>(derivation))} WHERE position = ${Number(position)}`,
        );
      }
      return accept(true);
    }),
    "the ids of what was raised before",
  );
}

/** Ends what was raised for an event since canceled or put off, or that now holds another when; raises every stage
 *  overdue on the local day, once each while it has not ended; judges afresh which stages are settled for the whole
 *  team; and marks the day read. Run again, it ends and raises nothing new. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
// canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export function scanOnce(state: CalendarState, ctx: CallContext, day: string): void {
  const ends: { position: number; by: AttestationId | null }[] = [];
  const raised: {
    progression: string;
    entity: EntityId;
    stage: string;
    derivation: OverdueDerivation;
    follows: string | null;
  }[] = [];
  const settled: { progression: string; entity: EntityId; stage: string; version: number }[] = [];
  const team = teamTime(state.time, ctx);
  for (const { progression, entity } of everyInstance(state)) {
    const def = definition(state, progression, null);
    if (def === null) continue;
    const before = raisedFor(state, progression, entity);
    const ended = new Set<number>();
    for (const { position, derivation } of before.filter((one) => !one.ended)) {
      const end = endOf(state, ctx, derivation);
      if (end === null) continue;
      ended.add(position);
      ends.push({ position, by: end.by });
    }
    for (const { stage, derivation } of instanceOf(state, ctx, def, entity).overdue) {
      const alike = before
        .filter((one) => one.stage === stage && sameCount(state, ctx, one.derivation, derivation))
        .at(-1);
      if (alike !== undefined && !alike.ended && !ended.has(alike.position)) continue;
      raised.push({ progression, entity, stage, derivation, follows: alike?.id ?? null });
    }
    for (const stage of settledStages(state, team, def, entity))
      settled.push({ progression, entity, stage, version: Number(def.version) });
  }
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const { position, by } of ends) endRaised(tx, position, state.now(), by);
      for (const { progression, entity, stage, derivation, follows } of raised) {
        const { from, fromWhen, due } = derivation;
        const counted = canonicalJson([from, fromWhen as unknown as JsonValue, due.value]);
        const id = must(allocateId(tx, RAISED_ID, state.year(), null), "a raised stage's id");
        runIn(
          tx,
          sql`INSERT INTO ${RAISED} (id, progression, entity, stage, counted, day, derivation, governing, follows) VALUES (${id}, ${progression}, ${entity}, ${stage}, ${counted}, ${day}, ${canonicalJson(derivation as unknown as JsonValue)}, ${governingOf(state, ctx, derivation)}, ${follows})`,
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
 *  start; and at once while anything raised before has no id. */
export function overdueScan(state: CalendarState): ConsumerSpec {
  const zoned = (now: Instant) => {
    const zone = state.zone();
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
function fromStands(state: CalendarState, ctx: CallContext, derivation: OverdueDerivation): boolean {
  const { from, fromWhen } = derivation;
  if (eventIdOf(from) === null) return state.sees(ctx, from);
  const event = eventListed(state.time, ctx, from);
  const when = event === null ? null : dateGiven(event);
  return when !== null && sameWhen(when, fromWhen);
}

/** What was raised as the row holds it. */
const derivationOf = (row: Row): OverdueDerivation => json<OverdueDerivation>(row.derivation);

/** Whether what was raised has ended and the call may be told so. */
const endSeen = (state: CalendarState, ctx: CallContext, row: Row): boolean =>
  row.ended !== null &&
  (row.ended_by === null || attestationSeen(state.time, ctx, text(row.ended_by) as AttestationId));

/** Whether what was raised has ended for the call: its own end, or that of the same raised anew after it, is one the
 *  call may be told of. */
function endedFor(state: CalendarState, ctx: CallContext, row: Row): boolean {
  let one: Row | undefined = row;
  while (one !== undefined && one.ended !== null) {
    if (endSeen(state, ctx, one)) return true;
    [one] = state.rows(sql`SELECT * FROM ${RAISED} WHERE follows = ${text(one.id)}`);
  }
  return false;
}

/** What was raised, as the call may be told of it: `stands`, as the call sees it; `left_out`, since its event was
 *  corrected, canceled or put off, where the call may see it and the attestation that gave the day it was counted from;
 *  or `null`, where the call may not be told of it. What was raised anew is told only where the call may be told of the
 *  end it came after. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function toldAs(state: CalendarState, ctx: CallContext, row: Row): "stands" | "left_out" | null {
  if (row.follows !== null) {
    const [before] = state.rows(sql`SELECT * FROM ${RAISED} WHERE id = ${text(row.follows)}`);
    if (before === undefined || !endSeen(state, ctx, before)) return null;
  }
  const derivation = derivationOf(row);
  if (fromStands(state, ctx, derivation)) return "stands";
  const governing = textOrNull(row.governing) as AttestationId | null;
  if (governing === null || !attestationSeen(state.time, ctx, governing)) return null;
  return eventListed(state.time, ctx, derivation.from) === null ? null : "left_out";
}

/** Between the ids a position holds. */
const JOINED = ".";

/** The rows a position names: the last answered, then each passed over since nothing was overdue for it as the call saw
 *  it then, though it had not ended; `null` for one the read did not make for the call. */
function rowsAt(state: CalendarState, ctx: CallContext, position: OverduePosition): readonly Row[] | null {
  const rows: Row[] = [];
  for (const id of new Set(position.split(JOINED))) {
    const [row] = state.rows(sql`SELECT * FROM ${RAISED} WHERE id = ${id}`);
    if (row === undefined || toldAs(state, ctx, row) === null) return null;
    rows.push(row);
  }
  return rows;
}

/** What the scan raised after the position that the call may see (the item each was timed from, and its when) and that
 *  still stands, oldest first, with the position of the last answered, or the one given where none is. What is left out
 *  because the call may not see it moves nothing. What is left out because its event is canceled, put off or held on
 *  another day may stand again before a scan ends it, so the position keeps it, and it is answered first once it does.
 *  What was raised before it had an id is read once the scan's next run, due at once, gives it one. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function overdueRaisedRun(
  state: CalendarState,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): Outcome<{ readonly items: readonly OverdueRaised[]; readonly next: OverduePosition | null }, "position_malformed"> {
  const bounded = Math.max(1, Math.min(Math.trunc(limit) || 1, 500));
  const made = after === null ? [] : rowsAt(state, ctx, after);
  if (made === null) return refuse("position_malformed");
  const items: OverdueRaised[] = [];
  let last = made[0];
  let kept: string[] = [];
  let passed: string[] = [];
  /** Takes one row up, and says whether it was answered; one that may stand again is kept in the list given. */
  const take = (row: Row, waiting: string[]): boolean => {
    const told = toldAs(state, ctx, row);
    if (told === null || endedFor(state, ctx, row)) return false;
    if (items.length === bounded || told === "left_out") {
      waiting.push(text(row.id));
      return false;
    }
    items.push({
      progression: text(row.progression) as ProgressionKey,
      entity: text(row.entity) as EntityId,
      stage: text(row.stage),
      day: text(row.day),
      derivation: derivationOf(row),
    });
    return true;
  };
  for (const row of [...made.slice(1)].sort((a, b) => Number(a.position) - Number(b.position))) take(row, kept);
  let from = Number(last?.position ?? 0);
  while (items.length < bounded) {
    const rows = state.rows(
      sql`SELECT * FROM ${RAISED} WHERE position > ${from} AND id IS NOT NULL ORDER BY position LIMIT ${BATCH}`,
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
