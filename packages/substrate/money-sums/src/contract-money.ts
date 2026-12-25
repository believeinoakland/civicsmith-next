// What a contract's money reads as: committed (the encumbered actual facts concerning its award events and the change
// orders amending them) and paid (the paid actual facts concerning it, and those a member counted toward it), each side
// summed under the summation rule and never stored; and a debt instrument's schedule.
import type { Figure } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { ContractMoney, DebtService, MoneySide } from "@civicsmith/substrate-contracts";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import {
  type FactsGiven,
  factsAttributed,
  type MoneyFact,
  type MoneyFactId,
  standingFactsOn,
} from "@civicsmith/substrate-money";
import { dateGiven, type Event, type EventId, eventOf } from "@civicsmith/substrate-time";
import { contractOf } from "./acts.ts";
import { NOTHING_CHOSEN } from "./chosen.ts";
import { eventsConcerning, eventsRelated } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { Reading, type Stated } from "./reading.ts";
import type { SumsState } from "./state.ts";
import { sumOf, take } from "./sums.ts";

/** Several lists of facts as one, each fact once, in the order given. */
export function together(...given: readonly FactsGiven[]): FactsGiven {
  const facts = new Map(given.flatMap(({ facts }) => facts.map((fact) => [fact.id, fact] as const)));
  return { facts: [...facts.values()], unseen: given.some(({ unseen }) => unseen) };
}

/** A contract's award events the call may see, and the change-order events amending them. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
function awardEvents(
  state: SumsState,
  ctx: CallContext,
  contract: EntityId,
): { readonly awards: readonly EventId[]; readonly orders: readonly EventId[]; readonly cut: boolean } {
  const concerning = eventsConcerning(state, ctx, contract);
  let cut = concerning.cut;
  const awards = concerning.events.filter((id) => {
    const event = eventOf(state.time, ctx, id);
    return event.ok && event.value.kind === "award";
  });
  const orders = new Set<EventId>();
  for (const award of awards) {
    const amending = eventsRelated(state, ctx, award, "amends");
    cut ||= amending.cut;
    for (const order of amending.events) if (!awards.includes(order)) orders.add(order);
  }
  return { awards, orders: [...orders].sort(), cut };
}

/** The facts a contract's sides are read over: committed at its award, committed by its change orders, paid, and what was
 *  adopted for its award. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
// canon:ff7mcn — What was paid on a contract is the paid actual money facts concerning it, and those a member counted toward it
export function contractFacts(
  state: SumsState,
  ctx: CallContext,
  contract: EntityId,
): {
  readonly award: FactsGiven;
  readonly orders: FactsGiven;
  readonly paid: FactsGiven;
  readonly adopted: () => FactsGiven;
  readonly cut: boolean;
} {
  const { awards, orders, cut } = awardEvents(state, ctx, contract);
  const on = (concerning: readonly Id<string>[], phase: "actual" | "adopted", stage: "encumbered" | "paid" | null) =>
    standingFactsOn(state.money, ctx, { concerning, phase, stage });
  const award = on(awards, "actual", "encumbered");
  const atAward = new Set(award.facts.map(({ id }) => id));
  const ordered = on(orders, "actual", "encumbered");
  return {
    award,
    orders: { ...ordered, facts: ordered.facts.filter(({ id }) => !atAward.has(id)) },
    paid: together(on([contract], "actual", "paid"), factsAttributed(state.money, ctx, contract)),
    adopted: () => on(awards, "adopted", null),
    cut,
  };
}

/** One side: the facts that count and their sum, or why there is none, with all the facts it was read from; with no
 *  fact, or a cut walk, the reason, never a zero. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
function side(
  state: SumsState,
  reading: Reading,
  asked: readonly MoneyFactId[],
  empty: "no_committed_held" | "no_paid_held" | "nothing_counts",
  cut = false,
): MoneySide {
  const taken = take(state, reading, asked, NOTHING_CHOSEN);
  const sum = cut ? refuse("concerning_events_cut" as const) : sumOf(taken, empty);
  return sum.ok
    ? { sum: sum.value as AsJson<Figure>, facts: taken.counted.map(({ fact }) => fact.id) }
    : { refused: sum.code as string as ForeignCode, facts: taken.read };
}

const idsIn = ({ facts }: FactsGiven): readonly MoneyFactId[] => facts.map(({ id }) => id);

/** The reader `substrate/contracts` is filled with, reading with the call's sight. */
export function contractMoney(
  state: SumsState,
  ctx: CallContext,
  contract: EntityId,
): Outcome<ContractMoney, ForeignCode> {
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const { award, orders, paid, cut } = contractFacts(state, ctx, contract);
  const committed = together(award, orders);
  const reading = new Reading(state, ctx, together(committed, paid).facts);
  return accept({
    committed: side(state, reading, idsIn(committed), "no_committed_held", cut),
    paid: side(state, reading, idsIn(paid), "no_paid_held"),
  });
}

// ---- a debt's schedule ----

/** The event an amount is dated by, of those its fact concerns: the first dated one. */
const governingOf = (events: readonly Event[]): Event | undefined => events.find((event) => event.when !== null);

type Undated = DebtService["undated"][number]["why"];

/** The when an amount is placed at, of the events its fact concerns in the order it names them: the first dated one
 *  governs, and while that one is put off and its new day not known, or once it is canceled, none does, with why; another
 *  event never stands in. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
function dueOf(state: SumsState, ctx: CallContext, { concerns }: MoneyFact): DateTime | Undated {
  const events = concerns.flatMap((id) => {
    const event = id.startsWith("EVT-") ? eventOf(state.time, ctx, id) : null;
    return event?.ok ? [event.value] : [];
  });
  const governing = governingOf(events);
  if (governing === undefined) return "no_dated_event";
  return (
    (dateGiven(governing) as DateTime | null) ?? (governing.status === "canceled" ? "event_canceled" : "event_put_off")
  );
}

type Row = { readonly due: DateTime; readonly figures: Set<Stated>; readonly facts: Set<MoneyFactId> };

/** A debt instrument's schedule: its standing debt facts the call may see, grouped by the governing when of the event
 *  each concerns (an amount's date is its event's, never its period), principal and interest apart, in date order. A
 *  figure is due once: a state that concerns no dated event goes with those that do, and where its states fall on
 *  several dates, each of those rows waits. A fact whose governing event is put off or canceled is in no row, as is one
 *  of a figure that concerns no dated event, and each is answered apart with why. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function debtService(state: SumsState, ctx: CallContext, contract: EntityId): Outcome<DebtService, ForeignCode> {
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const held = standingFactsOn(state.money, ctx, { concerning: [contract], phase: null, stage: null });
  const debts = held.facts.filter(({ kind }) => kind === "debt");
  const reading = new Reading(state, ctx, debts);
  const byDate = new Map<string, Row>();
  const undated: DebtService["undated"][number][] = [];
  const several = new Set<Stated>();
  const dues = new Map<MoneyFactId, DateTime | Undated>();
  for (const { fact } of reading.figuresOf(debts.map(({ id }) => id)).flatMap(({ states }) => states)) {
    const due = dueOf(state, ctx, fact);
    dues.set(fact.id, due);
    if (typeof due === "string" && due !== "no_dated_event") undated.push({ fact: fact.id, why: due });
  }
  // One that nothing is owed by, for now or at all, is no part of what its figure's other states are due for.
  const apart = new Set(undated.map(({ fact }) => fact as MoneyFactId));
  reading.setApart([...apart]);
  for (const figure of reading.figuresOf([...dues.keys()].filter((id) => !apart.has(id)))) {
    const dates = new Set<string>();
    const loose: MoneyFactId[] = [];
    for (const { fact } of figure.states) {
      const due = dues.get(fact.id);
      if (due === undefined || typeof due === "string") {
        loose.push(fact.id);
        continue;
      }
      const key = JSON.stringify([due.value, due.precision, due.zone]);
      dates.add(key);
      const row = byDate.get(key) ?? { due, figures: new Set(), facts: new Set() };
      row.figures.add(figure);
      row.facts.add(fact.id);
      byDate.set(key, row);
    }
    if (dates.size === 0) undated.push(...loose.map((fact) => ({ fact, why: "no_dated_event" as const })));
    for (const key of dates) for (const fact of loose) byDate.get(key)?.facts.add(fact);
    if (dates.size > 1) several.add(figure);
  }
  const part = ({ figures }: Row, debtPart: "principal" | "interest"): MoneySide | null => {
    const of = [...figures].filter((figure) => figure.debtPart === debtPart);
    const asked = of.flatMap(({ ids }) => ids);
    if (asked.length === 0) return null;
    return of.some((figure) => several.has(figure))
      ? { refused: "states_to_choose" as string as ForeignCode, facts: asked }
      : side(state, reading, asked, "nothing_counts");
  };
  return accept({
    rows: [...byDate.values()]
      .sort((a, b) => (a.due.value < b.due.value ? -1 : a.due.value > b.due.value ? 1 : 0))
      .map((row) => ({
        due: row.due as AsJson<DateTime>,
        principal: part(row, "principal"),
        interest: part(row, "interest"),
        facts: [...row.facts].sort(),
      })),
    undated: undated.sort((a, b) => (a.fact < b.fact ? -1 : 1)),
  });
}
