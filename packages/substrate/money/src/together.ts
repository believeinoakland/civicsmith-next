// What the package that takes facts together for a question reads here: the standing facts it asks for under the call's
// sight, whether any was left out for that, which sets include some, and what tells it that something has moved.
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { type EventId, eventsMoved } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { AccountingPeriod, FactsGiven, Money, MoneyFactId, MoneySetId } from "../contract.ts";
import {
  actsTold,
  concernsKept,
  concernsSeen,
  eventTold,
  factRow,
  factSeen,
  factSight,
  factsNamedTo,
  factsNamingParty,
  factView,
  isEvent,
  withdrawnOf,
} from "./facts.ts";
import { hypothesisFence } from "./judge.ts";
import { accept } from "./outcome.ts";
import { periodNow, rowNow, rowUndetermined } from "./period.ts";
import { askedRemoved, datesRemoved, factsRemoved, togetherRemoved } from "./removed.ts";
import { setRow } from "./sets.ts";
import { json, text } from "./shapes.ts";
import { MoneyState } from "./state.ts";
import { EVENT_TIE, FACT, MONEY_SET, SAME_SAID, SET_ACT, WITHDRAWAL } from "./tables.ts";

/** Standing facts as the call may see them, and whether any was left out because it may not. One gone with what it was
 *  read from is nobody's, and is no reason to withhold what the others give, but the call is told that it went. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function given(state: MoneyState, ctx: CallContext, rows: readonly Row[]): FactsGiven {
  const stands = state.standing();
  const [seen, gone]: [Row[], Row[]] = [[], []];
  let unseen = false;
  for (const row of rows) {
    const sight = factSight(state, ctx, row, stands);
    if (sight === "seen") seen.push(row);
    else if (sight === "gone") gone.push(row);
    else unseen = true;
  }
  return {
    facts: seen.map((row) => factView(state, ctx, rowNow(state, ctx, row))),
    unseen,
    removed: askedRemoved(state, ctx, gone),
    eventsRemoved: () => datesRemoved(state, ctx, seen),
  };
}

const listed = (ids: readonly string[]): string => canonicalJson(ids as unknown as JsonValue);

export function standingFactsOn(
  money: Money,
  ctx: CallContext,
  asked: Parameters<typeof C.standingFactsOn>[2],
): FactsGiven {
  const state = MoneyState.of(money).serve();
  const { concerning, phase, stage, kind = null } = asked;
  return given(
    state,
    ctx,
    state.rows(
      sql`SELECT * FROM ${FACT} WHERE id IN (SELECT value FROM json_each(${listed(factsNamedTo(state, ctx, concerning))})) AND (${phase} IS NULL OR phase = ${phase}) AND (${stage} IS NULL OR stage = ${stage}) AND (${kind} IS NULL OR kind = ${kind}) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
    ),
  );
}

/** What the call is told went of the facts asked of, looked for only where a file ever gave way. */
// canon:tnxf4b — The removal of cited material is never silent
export function factsWent(
  money: Money,
  ctx: CallContext,
  asked: Parameters<typeof C.factsWent>[2],
): readonly RemovedNote[] {
  const state = MoneyState.of(money).serve();
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  if ("concerning" in asked)
    return askedRemoved(
      state,
      ctx,
      state.rows(
        sql`SELECT * FROM ${FACT} WHERE id IN (SELECT value FROM json_each(${listed(factsNamedTo(state, ctx, asked.concerning))})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
      ),
    );
  if ("together" in asked) {
    const rows = asked.together.map((id) => factRow(state, id));
    return rows.some((row) => row === null) ? [] : togetherRemoved(state, ctx, rows as readonly Row[]);
  }
  const held = entityOf(state.entities, ctx, asked.party);
  return held.ok ? factsRemoved(state, ctx, held.value.id, factsNamingParty(state, held.value.id)) : [];
}

/** An attribution of a project kept from the call counts nothing for it, nor does the call learn that it does for others. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:0htwma — Each payment counted toward a contract, or left out, is a member's act with a reason, and the latest act on a fact governs
export function factsAttributed(money: Money, ctx: CallContext, contract: EntityId): FactsGiven {
  const state = MoneyState.of(money).serve();
  const included = new Map<string, Row[]>();
  const isOpen = state.opensTo(ctx);
  for (const act of state.rows(
    sql`SELECT a.fact, a.made_at, s.focus FROM ${SET_ACT} a JOIN ${MONEY_SET} s ON s.id = a.money_set WHERE a.act = 'include' AND s.purpose = 'attribution' AND s.concerns = ${contract} AND a.seq = (SELECT max(b.seq) FROM ${SET_ACT} b WHERE b.money_set = a.money_set AND b.fact = a.fact)`,
  ))
    if (isOpen(act.focus)) included.set(text(act.fact), [...(included.get(text(act.fact)) ?? []), act]);
  return given(
    state,
    ctx,
    state
      .rows(
        sql`SELECT * FROM ${FACT} WHERE phase = 'actual' AND stage = 'paid' AND id IN (SELECT value FROM json_each(${listed([...included.keys()])})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id`,
      )
      .filter((row) => actsTold(state, ctx, row, included.get(text(row.id)) ?? []).length > 0),
  );
}

// canon:yw3b6b — A hidden project answers as an id that names nothing
export function setsIncluding(
  money: Money,
  ctx: CallContext,
  facts: readonly Id<string>[],
): readonly { readonly set: MoneySetId; readonly facts: readonly MoneyFactId[] }[] {
  const state = MoneyState.of(money).serve();
  const stands = state.standing();
  const seen = new Map<string, Row | null>();
  const seenOf = (fact: string): Row | null => {
    const known = seen.get(fact);
    if (known !== undefined) return known;
    const row = withdrawnOf(state, fact) === null ? factRow(state, fact) : null;
    const answer = row !== null && factSeen(state, ctx, row, stands) ? row : null;
    seen.set(fact, answer);
    return answer;
  };
  const isOpen = state.opensTo(ctx);
  const sets = new Map<string, MoneyFactId[]>();
  for (const row of state.rows(
    sql`SELECT a.money_set, a.fact, a.made_at, s.focus FROM ${SET_ACT} a JOIN ${MONEY_SET} s ON s.id = a.money_set WHERE a.act = 'include' AND a.fact IN (SELECT value FROM json_each(${listed(facts)})) AND a.seq = (SELECT max(b.seq) FROM ${SET_ACT} b WHERE b.money_set = a.money_set AND b.fact = a.fact) ORDER BY a.money_set, a.fact`,
  )) {
    if (!isOpen(row.focus)) continue;
    const [set, fact] = [text(row.money_set), text(row.fact)];
    const held = seenOf(fact);
    if (held !== null && actsTold(state, ctx, held, [row]).length > 0)
      sets.set(set, [...(sets.get(set) ?? []), fact as MoneyFactId]);
  }
  return [...sets].map(([set, included]) => ({ set: set as MoneySetId, facts: included }));
}

// canon:yw3b6b — A hidden project answers as an id that names nothing
export const isSetTold = (money: Money, ctx: CallContext, id: Id<string>): boolean =>
  setRow(MoneyState.of(money).serve(), ctx, id) !== null;

/** Every period held undetermined, as it is read now: by the team's own statement, the profiles' years, the zone, and
 *  the names of the body whose year it is. */
// canon:xsghym — A team's fiscal year is read from its jurisdiction profile, and a team's own statement of it is kept beside its time zone
function periodsNow(state: MoneyState, whole: () => CallContext): readonly AccountingPeriod[] {
  const held = state
    .rows(
      sql`SELECT DISTINCT period, method FROM ${FACT} WHERE fiscal_label IS NOT NULL AND period_start IS NULL AND period_end IS NULL ORDER BY period, method`,
    )
    .filter(rowUndetermined);
  if (held.length === 0) return [];
  const ctx = whole();
  return held.map(
    (row) => periodNow(state, ctx, { period: json(row.period), start: null, end: null }, text(row.method)).period,
  );
}

/** Each event that a fact concerns of which what the call saw was withdrawn, and nothing else of it is seen; with when that
 *  was done last, and what the fact concerns before it, as the call is told it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function concernsWithdrawn(
  money: Money,
  ctx: CallContext,
  fact: MoneyFactId,
): ReturnType<typeof C.concernsWithdrawn> {
  const state = MoneyState.of(money).serve();
  const all = concernsKept(state, fact, ctx).map(({ id, at }) => {
    const told = isEvent(id) ? eventTold(state, ctx, { id, at }) : null;
    const marks = told?.event === null ? told.withdrawn : [];
    const [last] = marks.toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const named = isEvent(id) ? (told?.event?.id ?? null) : id;
    return { named: named as Id<string> | null, last };
  });
  if (all.every(({ last }) => last === undefined)) return [];
  const seen = new Set(concernsSeen(state, ctx, fact));
  return all.flatMap(({ last }, order) => {
    const before = all.slice(0, order).flatMap(({ named }) => (named !== null && seen.has(named) ? [named] : []));
    return last === undefined ? [] : [{ event: last.event as EventId, at: last.at, before: [...new Set(before)] }];
  });
}

/** A digest of the last thing done of each kind that a pattern over facts may turn on: a fact recorded, withdrawn, tied
 *  to an event or gone with what it was read from, an act on a fact in a set, and what was said of facts; with the periods
 *  held undetermined, as they are read now, and what tells that an event moved, by which two facts are told apart. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function moneyMoved(money: Money, whole: () => CallContext): string {
  const state = MoneyState.of(money).serve();
  const [last] = state.rows(
    sql`SELECT (SELECT max(position) FROM ${FACT}) AS recorded, (SELECT max(withdrawn_position) FROM ${FACT}) AS withdrawn, (SELECT max(seq) FROM ${SET_ACT}) AS acted, (SELECT max(seq) FROM ${SAME_SAID}) AS said, (SELECT max(position) FROM ${EVENT_TIE}) AS tied`,
  );
  const at = [last?.recorded, last?.withdrawn, last?.acted, last?.said, last?.tied].map((one) =>
    one == null ? null : Number(one),
  );
  return sha256(canonicalJson([...at, periodsNow(state, whole), eventsMoved(state.time)] as unknown as JsonValue));
}

// canon:zz9akh — No hypothesis appears in a money fact, or in a check or detector
export function hypothesisNamed(
  money: Money,
  value: JsonValue,
): Outcome<true, "hypothesis_cited" | "hypotheses_unreadable", OffendingItems> {
  return hypothesisFence(MoneyState.of(money).serve(), [value]) ?? accept(true);
}
