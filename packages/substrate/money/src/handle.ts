// The slots higher packages fill at startup, the reads money offers the packages above through its handle, and what it
// offers the slots of lower packages: contracts' money reader and time's money lane.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ContractMoneyReader } from "@civicsmith/substrate-contracts";
import type { AsJson, CitedPassage, EntityId, Page } from "@civicsmith/substrate-entities";
import { eventOf, type TimelineItem, type TimelineSource } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type {
  AccountingPeriod,
  BindingResolver,
  FactSource,
  HypothesisTest,
  LineReader,
  Money,
  MoneyFact,
  PositionReader,
  SlotClosed,
} from "../contract.ts";
import { contractMoney, dateOf, debtService } from "./checks.ts";
import { MONEY_FACT_ID } from "./declare.ts";
import { concernsSeen, factSeen, factView, flowEnd, withdrawnOf } from "./facts.ts";
import { accept, refuse } from "./outcome.ts";
import { factOfRun, factsOfPartyRun, moneyOfRun, summableRun } from "./reads.ts";
import { json, text } from "./shapes.ts";
import { MoneyState } from "./state.ts";
import { CONCERN, FACT, WITHDRAWAL } from "./tables.ts";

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

export function registerPositionReader(money: Money, reader: PositionReader): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.position !== null, () => {
    state.slots.position = reader;
  });
}

export function registerBindingResolver(money: Money, resolver: BindingResolver): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.bindings !== null, () => {
    state.slots.bindings = resolver;
  });
}

export function registerHypothesisTest(money: Money, test: HypothesisTest): Outcome<true, SlotClosed> {
  const state = MoneyState.of(money);
  return fillOnce(state, state.slots.hypothesis !== null, () => {
    state.slots.hypothesis = test;
  });
}

export function factOf(money: Money, ctx: CallContext, id: unknown) {
  return factOfRun(MoneyState.of(money).serve(), ctx, id);
}

export function factsOfParty(
  money: Money,
  ctx: CallContext,
  entity: EntityId,
  side: "payer" | "payee" | "either",
  period: AccountingPeriod | null,
  limit: number,
): Outcome<{ readonly facts: readonly MoneyFact[]; readonly more: boolean }, "arguments_malformed" | "entity_unknown"> {
  return factsOfPartyRun(MoneyState.of(money).serve(), ctx, entity, side, period, limit);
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
  const seen: Row[] = [];
  let cursor = after ?? "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${FACT} WHERE id > ${cursor} AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id LIMIT ${LISTED_BATCH}`,
    );
    for (const row of rows) {
      if (factSeen(state, ctx, row)) seen.push(row);
      if (seen.length > limit) break;
    }
    const last = rows.at(-1);
    if (seen.length > limit || last === undefined || rows.length < LISTED_BATCH) break;
    cursor = text(last.id);
  }
  const items = seen.slice(0, limit).map((row) => factView(state, ctx, row));
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}

export function flowKind(money: Money): RelationshipKindName {
  return MoneyState.of(money).flowKind();
}

export function contractMoneyReader(money: Money): ContractMoneyReader {
  const state = MoneyState.of(money);
  return {
    money: (ctx, contract) => contractMoney(state.serve(), ctx, contract),
    debtService: (ctx, contract) => debtService(state.serve(), ctx, contract),
  };
}

/** The local day a date-time's value starts on, as `YYYY-MM-DD`. */
const dayOf = (when: AsJson<DateTime>): string => when.value.slice(0, 10);

/** The money lane: the standing facts the call may see concerning the set's events and entities or naming an entity of
 *  it as a party, each placed at the governing when of the first dated event it concerns (an amount's date is its
 *  event's, never its period), or placed nowhere, with its parties among what it concerns. */
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
export function moneyLane(money: Money): TimelineSource {
  const state = MoneyState.of(money);
  return (ctx, ask): Outcome<readonly TimelineItem[], ForeignCode> => {
    const served = state.serve();
    const ids = new Set<string>();
    for (const target of ask.over) {
      for (const row of served.rows(sql`SELECT fact FROM ${CONCERN} WHERE target = ${target}`)) ids.add(text(row.fact));
      for (const row of served.rows(
        sql`SELECT id FROM ${FACT} WHERE payer_entity = ${target} OR payee_entity = ${target} OR payer_fund = ${target} OR payee_fund = ${target}`,
      ))
        ids.add(text(row.id));
    }
    const items: TimelineItem[] = [];
    for (const id of [...ids].sort()) {
      const [row] = served.rows(sql`SELECT * FROM ${FACT} WHERE id = ${id}`);
      if (row === undefined || withdrawnOf(served, id) !== null || !factSeen(served, ctx, row)) continue;
      const concerns = concernsSeen(served, ctx, id);
      const when = dateOf(
        concerns
          .filter((target) => target.startsWith("EVT-"))
          .map((target) => eventOf(served.time, ctx, target))
          .flatMap((event) => (event.ok ? [event.value] : [])),
      );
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
}

export const moneyHeld: typeof C.moneyHeld = (money, ctx, asked) =>
  moneyOfRun(MoneyState.of(money).serve(), ctx, asked);

export const summableHeld: typeof C.summableHeld = (money, ctx, facts) =>
  summableRun(MoneyState.of(money).serve(), ctx, { facts });
