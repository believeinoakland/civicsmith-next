// The slots higher packages fill at startup, the reads money offers the packages above through its handle, and what it
// offers a slot of `substrate/time`: the money lane.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage, EntityId, Page } from "@civicsmith/substrate-entities";
import {
  dateGiven,
  type Event,
  type TimelineAsk,
  type TimelineItem,
  type TimelineSource,
} from "@civicsmith/substrate-time";
import type {
  AccountingPeriod,
  BindingResolver,
  FactSource,
  FigureReader,
  HypothesisTest,
  KeptReader,
  LineReader,
  Money,
  MoneyFact,
  MoneyFactId,
  SlotClosed,
} from "../contract.ts";
import { MONEY_FACT_ID } from "./declare.ts";
import {
  concernsTold,
  factRow,
  factSeen,
  factSight,
  factsNamedTo,
  factView,
  flowEnd,
  sourceSight,
  withdrawnOf,
} from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import { rowNow } from "./period.ts";
import { factOfRun, factsOfPartyRun } from "./reads.ts";
import { askedRemoved, datesRemoved, factsRemoved, oneEach } from "./removed.ts";
import { json, text } from "./shapes.ts";
import { MoneyState } from "./state.ts";
import { FACT, WITHDRAWAL } from "./tables.ts";

/** The most facts one page of the listing holds. */
const LISTED_MAX = 1000;
/** How many facts a listing reads from storage at a time. */
const LISTED_BATCH = 200;

/** Fills a slot that takes one filler, unless money has served a call or the slot is filled. */
function fillOnce(state: MoneyState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

export function registerLineReader(money: Money, reader: LineReader): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.lines !== null, () => {
    state.slots.lines = reader;
  });
}

export function registerBindingResolver(money: Money, resolver: BindingResolver): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.bindings !== null, () => {
    state.slots.bindings = resolver;
  });
}

export function registerKeptReader(money: Money, kept: KeptReader): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.kept !== null, () => {
    state.slots.kept = kept;
  });
}

export function registerFigureReader(money: Money, reader: FigureReader): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.figures !== null, () => {
    state.slots.figures = reader;
  });
}

export function registerHypothesisTest(money: Money, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

export function factOf(money: Money, ctx: CallContext, id: unknown, words?: "all") {
  return factOfRun(MoneyState.of(money).serve(), ctx, id, words);
}

/** Since when the call could read a fact that it may see: `null` within for one that rests on no table's row. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function factSeenSince(
  money: Money,
  ctx: CallContext,
  id: Id<string>,
): { readonly since: Instant | null } | null {
  const state = MoneyState.of(money).serve();
  const row = factRow(state, id);
  if (row === null) return null;
  const source = sourceSight(state, ctx, row);
  return factSight(state, ctx, row, state.standing(), source) === "seen" ? { since: source.since } : null;
}

/** The document a fact rests on in the end, which its row keeps with it, whatever facts lie between. */
// canon:m6svhy — A money fact follows its source's visibility
export function documentUnder(money: Money, ctx: CallContext, id: Id<string>): Id<string> | null {
  const state = MoneyState.of(money).serve();
  const row = factRow(state, id);
  if (row === null) return null;
  const sight = sourceSight(state, ctx, row);
  return factSight(state, ctx, row, state.standing(), sight) === "seen" ? (sight.document as Id<string> | null) : null;
}

export function factsOfParty(
  money: Money,
  ctx: CallContext,
  entity: EntityId,
  side: "payer" | "payee" | "either",
  period: AccountingPeriod | null,
  limit: number,
  after: MoneyFactId | null = null,
): Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }, "arguments_malformed" | "entity_unknown"> {
  return factsOfPartyRun(MoneyState.of(money).serve(), ctx, entity, side, period, limit, after);
}

/** Every standing fact the call sees, in the order of its id's text, a page after the fact named; the next page's place
 *  is the last fact answered, so it tells of none passed over. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export function factsListed(
  money: Money,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<MoneyFact>, "arguments_malformed" | "position_malformed"> {
  const state = MoneyState.of(money).serve();
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && !parseId(MONEY_FACT_ID, after).ok) return refuse("position_malformed");
  const stands = state.standing();
  const seen: Row[] = [];
  let cursor = after ?? "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${FACT} WHERE id > ${cursor} AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id LIMIT ${LISTED_BATCH}`,
    );
    for (const row of rows) {
      if (factSeen(state, ctx, row, stands)) seen.push(row);
      if (seen.length > limit) break;
    }
    const last = rows.at(-1);
    if (seen.length > limit || last === undefined || rows.length < LISTED_BATCH) break;
    cursor = text(last.id);
  }
  const items = seen.slice(0, limit).map((row) => factView(state, ctx, rowNow(state, ctx, row)));
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}

export function flowKind(money: Money): RelationshipKindName {
  return MoneyState.of(money).flowKind();
}

/** The when an amount is placed at, of the events its fact concerns in the order it names them: the first dated one
 *  governs, and while that one is put off and its new day not known, or once it is canceled, none does; another event
 *  never stands in, nor for one withdrawn for the call (`concernsTold`). */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function dateOf(events: readonly Event[]): AsJson<DateTime> | null {
  const governing = events.find((event) => event.when !== null);
  return governing === undefined ? null : dateGiven(governing);
}

/** The local day a date-time's value starts on, as `YYYY-MM-DD`. */
const dayOf = (when: AsJson<DateTime>): string => when.value.slice(0, 10);

/** The facts that nobody withdrew, by id, that concern any of the ids or name it as a party. */
function laneRows(state: MoneyState, ctx: CallContext, over: readonly string[]): readonly Row[] {
  const ids = new Set<string>(factsNamedTo(state, ctx, over));
  for (const target of over) {
    for (const row of state.rows(
      sql`SELECT id FROM ${FACT} WHERE payer_entity = ${target} OR payee_entity = ${target} OR payer_fund = ${target} OR payee_fund = ${target}`,
    ))
      ids.add(text(row.id));
  }
  return [...ids].sort().flatMap((id) => {
    const [row] = state.rows(sql`SELECT * FROM ${FACT} WHERE id = ${id}`);
    return row === undefined || withdrawnOf(state, id) !== null ? [] : [row];
  });
}

/** The money lane: the standing facts the call may see concerning the set's events and entities or naming an entity of
 *  it as a party, each placed at the governing when of the first dated event it concerns (an amount's date is its
 *  event's, never its period), or placed nowhere, with its parties among what it concerns. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function moneyLane(money: Money): TimelineSource {
  const state = MoneyState.of(money);
  const lane = (ctx: CallContext, ask: TimelineAsk): Outcome<readonly TimelineItem[], ForeignCode> => {
    const served = state.serve();
    const stands = served.standing();
    const items: TimelineItem[] = [];
    for (const row of laneRows(served, ctx, ask.over)) {
      const id = text(row.id);
      if (!factSeen(served, ctx, row, stands)) continue;
      const { seen: concerns, events, isDayWithdrawn } = concernsTold(served, ctx, id);
      const when = isDayWithdrawn ? null : dateOf(events);
      if (when !== null && ((ask.from !== null && dayOf(when) < ask.from) || (ask.to !== null && dayOf(when) > ask.to)))
        continue;
      const source = json<FactSource>(row.source);
      const parties = [flowEnd(json(row.payer)), flowEnd(json(row.payee))].filter(
        (one): one is EntityId => one !== null,
      );
      items.push({
        id: id as Id<string>,
        lane: "what_they_did",
        kind: `money_${text(row.kind)}`,
        when,
        cites:
          "passage" in source
            ? [{ document: source.passage.document, extent: source.passage.extent } as CitedPassage]
            : [],
        concerns: [...new Set([...concerns, ...parties])],
        source: "money",
      });
    }
    return accept(items);
  };
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = (ctx: CallContext, { over }: TimelineAsk) => {
    const served = state.serve();
    if (bundlesGaveWay(served.record, ctx).size === 0) return [];
    const stands = served.standing();
    const rows = laneRows(served, ctx, over);
    const seen = rows.filter((row) => factSeen(served, ctx, row, stands));
    return oneEach([
      ...askedRemoved(served, ctx, rows),
      ...over.flatMap((party) => factsRemoved(served, ctx, party, [])),
      ...datesRemoved(served, ctx, seen),
    ]);
  };
  return Object.assign(lane, { removed });
}
