// What a contract's money reads as: committed (the encumbered actual facts concerning its award events and the change
// orders amending them) and paid (the paid actual facts concerning it, and those a member counted toward it), each side
// summed under the summation rule for what was chosen, and never stored; and a debt instrument's schedule.
import { type Figure, type StateChosen, type StatesWaitCode, statesCounted } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { ContractMoney, DebtService, MoneySide, MoneyWaitsOn } from "@civicsmith/substrate-contracts";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import {
  concernsWithdrawn,
  type FactsGiven,
  factsAttributed,
  type MoneyFact,
  type MoneyFactId,
  standingFactsOn,
} from "@civicsmith/substrate-money";
import { dateGiven, type EventId, eventOf, eventsRemoved } from "@civicsmith/substrate-time";
import type { SumChosen, WaitsOn } from "../contract.ts";
import { contractOf } from "./acts.ts";
import { readChosen } from "./chosen.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { eventsConcerning, eventsRelated } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { choiceKnown } from "./questions.ts";
import { oneEach, Reading, type Stated, type StateRead } from "./reading.ts";
import type { SumsState } from "./state.ts";
import { leftOpen, type Part, sumOf, type Taken, take } from "./sums.ts";

/** Several lists of facts as one, each fact once, in the order given, with what went of any. */
export function together(...given: readonly FactsGiven[]): FactsGiven {
  const facts = new Map(given.flatMap(({ facts }) => facts.map((fact) => [fact.id, fact] as const)));
  return {
    facts: [...facts.values()],
    unseen: given.some(({ unseen }) => unseen),
    removed: oneEach(given.flatMap(({ removed }) => removed)),
    eventsRemoved: () => oneEach(given.flatMap(({ eventsRemoved }) => eventsRemoved())),
  };
}

/** Facts asked for by events, some of which went, so that nobody finds the facts by them: told as the facts' own. */
// canon:tnxf4b — The removal of cited material is never silent
export const withRemoved = (given: FactsGiven, went: readonly RemovedNote[]): FactsGiven => ({
  ...given,
  removed: oneEach([...given.removed, ...went]),
});

/** A contract's award events the call may see, and the change-order events amending them, with what the call is told
 *  went of either. */
// canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
function awardEvents(
  state: SumsState,
  ctx: CallContext,
  contract: EntityId,
): {
  readonly awards: readonly EventId[];
  readonly orders: readonly EventId[];
  readonly awardsGone: readonly RemovedNote[];
  readonly ordersGone: readonly RemovedNote[];
  readonly cut: boolean;
} {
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
  const awardsGone = eventsRemoved(state.time, ctx, { concerning: contract, kind: "award" }, "other");
  const ordersGone = awards.flatMap((to) => eventsRemoved(state.time, ctx, { to, relation: "amends" }, "other"));
  return { awards, orders: [...orders].sort(), awardsGone, ordersGone: [...awardsGone, ...ordersGone], cut };
}

/** The facts a contract's sides are read over: committed at its award, committed by its change orders, paid, and what was
 *  adopted for its award; and, for no side, those committed on the contract that concern no award or change order of it
 *  that the call may see. */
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
  readonly untied: () => readonly MoneyFact[];
  readonly cut: boolean;
} {
  const { awards, orders, awardsGone, ordersGone, cut } = awardEvents(state, ctx, contract);
  const on = (concerning: readonly Id<string>[], phase: "actual" | "adopted", stage: "encumbered" | "paid" | null) =>
    standingFactsOn(state.money, ctx, { concerning, phase, stage });
  const award = withRemoved(on(awards, "actual", "encumbered"), awardsGone);
  const atAward = new Set(award.facts.map(({ id }) => id));
  const ordered = withRemoved(on(orders, "actual", "encumbered"), ordersGone);
  const tied = new Set([...atAward, ...ordered.facts.map(({ id }) => id)]);
  return {
    award,
    orders: { ...ordered, facts: ordered.facts.filter(({ id }) => !atAward.has(id)) },
    paid: together(on([contract], "actual", "paid"), factsAttributed(state.money, ctx, contract)),
    adopted: () => withRemoved(on(awards, "adopted", null), awardsGone),
    // Whether the call may not see one of them is told to nobody: no side reads them.
    untied: () => on([contract], "actual", "encumbered").facts.filter(({ id }) => !tied.has(id)),
    cut,
  };
}

// ---- a side, for what was chosen ----

type Read<T> = Outcome<T, ForeignCode, OffendingItems>;

/** A refusal as `substrate/contracts`' op passes it on: each code that it tells says whose it is. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function passedOn({ code, items, facts }: { readonly code: string } & OffendingItems): Read<never> {
  return refuse<ForeignCode, OffendingItems>(code as ForeignCode, {
    ...(items !== undefined && { items }),
    ...(facts !== undefined && {
      facts: facts.map((one) => (one.code === undefined ? one : { ...one, owner: one.owner ?? PACKAGE_NAME })),
    }),
  });
}

/** What a side waits for, as `substrate/contracts` tells it: of each state, what it says, how settled, and whether the words
 *  cited have it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
const waitsFor = (waits: WaitsOn): MoneyWaitsOn =>
  "states" in waits
    ? {
        why: waits.why,
        states: waits.states.map(({ fact, figure, standing, inText, beneath }) => ({
          fact,
          figure,
          standing: standing.standing,
          ...(inText !== undefined && { inText }),
          ...(beneath !== undefined && { beneath }),
        })),
      }
    : waits;

/** One side: the facts that count and their sum, or why there is none and what it waits for, with all the facts it was
 *  read from; and those left out. An adjustment here goes with the amount that it adjusts on the other side
 *  (`besides`). With no fact, or a cut walk, the reason, never a zero. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
function side(
  state: SumsState,
  reading: Reading,
  asked: readonly MoneyFactId[],
  chosen: SumChosen,
  empty: "no_committed_held" | "no_paid_held",
  besides: readonly MoneyFactId[],
  cut = false,
): MoneySide {
  const taken = take(state, reading, asked, chosen, besides);
  if (cut)
    return { refused: "concerning_events_cut" as string as ForeignCode, facts: taken.read, leftOut: [], waitsOn: [] };
  return sideOf(taken, empty);
}

// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
function sideOf(taken: Taken, empty: "no_committed_held" | "no_paid_held" | "nothing_counts"): MoneySide {
  const { counted, read, leftOut, waitsOn } = taken;
  const sum = sumOf(taken, empty);
  return sum.ok
    ? { sum: sum.value as AsJson<Figure>, facts: counted.map(({ fact }) => fact.id), leftOut }
    : { refused: sum.code as string as ForeignCode, facts: read, leftOut, waitsOn: waitsOn.map(waitsFor) };
}

const idsIn = ({ facts }: FactsGiven): readonly MoneyFactId[] => facts.map(({ id }) => id);

/** The reader `substrate/contracts` is filled with, reading with the call's sight, for what was chosen. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function contractMoney(
  state: SumsState,
  ctx: CallContext,
  contract: EntityId,
  given: unknown,
): Read<ContractMoney> {
  const read = readChosen(given);
  if (!read.ok) return passedOn(read);
  const chosen = read.value;
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const { award, orders, paid, cut } = contractFacts(state, ctx, contract);
  const committed = together(award, orders);
  const both = together(committed, paid);
  const reading = new Reading(state, ctx, both.facts, both);
  const known = choiceKnown(chosen, [{ reading, asked: idsIn(both) }]);
  if (!known.ok) return passedOn(known);
  const [ofCommitted, ofPaid] = [idsIn(committed), idsIn(paid)];
  return accept({
    chosen,
    committed: side(state, reading, ofCommitted, chosen, "no_committed_held", ofPaid, cut),
    paid: side(state, reading, ofPaid, chosen, "no_paid_held", ofCommitted),
    removed: reading.removed,
  });
}

// ---- a debt's schedule ----

type Undated = DebtService["undated"][number]["why"];

/** The when an amount is placed at, of the events its fact concerns in the order it names them: the first dated one
 *  governs, and while that one is put off and its new day not known, or once it is canceled, none does, with why; another
 *  event never stands in, nor for one named before it that was withdrawn, as the call saw it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
function dueOf(state: SumsState, ctx: CallContext, { id: fact, concerns }: MoneyFact): DateTime | Undated {
  const dated = concerns.flatMap((named) => {
    const event = named.startsWith("EVT-") ? eventOf(state.time, ctx, named) : null;
    return event?.ok && event.value.when !== null ? [{ named, governing: event.value }] : [];
  });
  const [first] = dated;
  if (first === undefined) return "no_dated_event";
  const { named, governing } = first;
  if (concernsWithdrawn(state.money, ctx, fact).some(({ before }) => !before.includes(named))) return "no_dated_event";
  return (
    (dateGiven(governing) as DateTime | null) ?? (governing.status === "canceled" ? "event_canceled" : "event_put_off")
  );
}

type Row = { readonly due: DateTime; readonly figures: Set<Stated>; readonly facts: Set<MoneyFactId> };

/** On which of the dates that a figure's states fall on it is due: that of the states by which its amount counts, or why
 *  that waits. Where none of these has a date, no other state's stands in for it. Two dates tell states apart as two
 *  amounts would, so whoever says which amount counts is asked it of the dates, each given as a figure of its own. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
function dateOf(
  { states }: Stated,
  part: Exclude<Part, { readonly none: true }>,
  dated: ReadonlyMap<MoneyFactId, string>,
  chosen: SumChosen,
): Outcome<string, StatesWaitCode> {
  const dates = [...new Set(dated.values())];
  const open = leftOpen(part);
  const own = states.find(({ fact }) => chosen.facts.includes(fact.id));
  const choice: StateChosen<MoneyFactId> | null =
    own === undefined ? chosen.states : { by: "state", state: own.fact.id };
  const [first, ...rest] = states.flatMap(({ fact, state }) => {
    const date = dated.get(fact.id);
    if (date === undefined || !open.includes(fact.id)) return [];
    const figure: Figure = { value: String(dates.indexOf(date)), sign: "+", precision: "exact" };
    return [{ id: fact.id, figure, standing: state.standing.standing, place: state.place }];
  });
  if (first === undefined) return refuse("waits" in part ? part.waits : "choice_meets_none");
  const judged = statesCounted([first, ...rest], choice);
  if (!judged.ok) {
    if (judged.code === "figure_invalid") throw new TypeError("money-sums: a date's place was no figure");
    return refuse(judged.code);
  }
  return accept(dated.get(judged.counts) as string);
}

/** A debt instrument's schedule: its standing debt facts the call may see, grouped by the governing when of the event
 *  each concerns (an amount's date is its event's, never its period), principal and interest apart, in date order. A
 *  figure is due once: a state that concerns no dated event goes with those that do, and where its states fall on
 *  several dates, it is due on the one that was chosen, or else each of those rows waits. Where the state chosen is one
 *  that is put off or canceled, no other counts in its place. A fact whose governing event is put off or canceled is in
 *  no row, as is one of a figure that concerns no dated event, and each is answered apart with why. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function debtService(state: SumsState, ctx: CallContext, contract: EntityId, given: unknown): Read<DebtService> {
  const read = readChosen(given);
  if (!read.ok) return passedOn(read);
  const chosen = read.value;
  if (contractOf(state, ctx, contract) === "not_a_contract") return refuse("not_a_contract" as ForeignCode);
  const held = standingFactsOn(state.money, ctx, { concerning: [contract], phase: null, stage: null, kind: "debt" });
  const debts = held.facts;
  const reading = new Reading(state, ctx, debts, withRemoved(held, held.eventsRemoved()));
  const known = choiceKnown(chosen, [{ reading, asked: debts.map(({ id }) => id) }]);
  if (!known.ok) return passedOn(known);
  const byDate = new Map<string, Row>();
  const undated: DebtService["undated"][number][] = [];
  const several = new Map<Stated, { readonly why: StatesWaitCode; readonly states: readonly StateRead[] }>();
  const dues = new Map<MoneyFactId, DateTime | Undated>();
  for (const { fact } of reading.figuresOf(debts.map(({ id }) => id)).flatMap(({ states }) => states)) {
    const due = dueOf(state, ctx, fact);
    dues.set(fact.id, due);
    if (typeof due === "string" && due !== "no_dated_event") undated.push({ fact: fact.id, why: due });
  }
  // One that nothing is owed by, for now or at all, is no part of what its figure's other states are due for.
  const apart = new Set(undated.map(({ fact }) => fact as MoneyFactId));
  reading.setApart([...apart]);
  const all = [...dues.keys()];
  const inRows = all.filter((id) => !apart.has(id));
  const { parts } = take(state, reading, inRows, chosen, all);
  for (const figure of reading.figuresOf(inRows)) {
    const dated = new Map<MoneyFactId, string>();
    const dates = new Map<string, DateTime>();
    for (const id of figure.ids) {
      const due = dues.get(id);
      if (due === undefined || typeof due === "string") continue;
      const key = JSON.stringify([due.value, due.precision, due.zone]);
      dated.set(id, key);
      dates.set(key, due);
    }
    if (dates.size === 0) undated.push(...figure.ids.map((fact) => ({ fact, why: "no_dated_event" as const })));
    // One of which nothing counts needs no date.
    const counting = parts.get(figure);
    const one =
      dates.size > 1 && counting !== undefined && !("none" in counting)
        ? dateOf(figure, counting, dated, chosen)
        : null;
    if (one?.ok === false && counting !== undefined)
      several.set(figure, { why: one.code, states: "waits" in counting ? counting.states : figure.states });
    for (const [key, due] of dates) {
      if (one?.ok && one.value !== key) continue;
      const row = byDate.get(key) ?? { due, figures: new Set(), facts: new Set() };
      row.figures.add(figure);
      // Where the date was chosen, the states that fall on another are read here too, and left out here.
      for (const id of figure.ids) if (one?.ok || (dated.get(id) ?? key) === key) row.facts.add(id);
      byDate.set(key, row);
    }
  }
  const part = ({ figures }: Row, debtPart: "principal" | "interest"): MoneySide | null => {
    const of = [...figures].filter((figure) => figure.debtPart === debtPart);
    const asked = of.flatMap(({ ids }) => ids);
    if (asked.length === 0) return null;
    // The other rows are asked about too, so an adjustment goes with the amount that it adjusts, whenever that is due.
    const taken = take(state, reading, asked, chosen, all);
    const waiting = of.flatMap((figure) => several.get(figure) ?? []);
    if (waiting.length === 0) return sideOf(taken, "nothing_counts");
    // Until its date is told, nothing else is told of a figure's states.
    const those = new Set(waiting.flatMap(({ states }) => states.map(({ fact }) => fact.id)));
    return {
      refused: "states_to_choose" as string as ForeignCode,
      facts: asked,
      leftOut: taken.leftOut.filter(({ fact }) => !those.has(fact)),
      waitsOn: [
        ...waiting.map(({ why, states }) => ({ why, states: states.map(({ state: one }) => one) })),
        ...taken.waitsOn.filter((one) => !("states" in one && one.states.some(({ fact }) => those.has(fact)))),
      ].map(waitsFor),
    };
  };
  return accept({
    chosen,
    removed: reading.removed,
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
