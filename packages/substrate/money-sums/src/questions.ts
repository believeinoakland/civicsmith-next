// Whether facts named from outside may be added, and two of them set side by side: a reading that differs is answered with
// each dimension that does and how the two stand as states of a figure, never as a contradiction.
import { addDecimals, compareDecimals, type Figure, figureReading, relate } from "@civicsmith/found-calc";
import { bounds } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import {
  type AccountingPeriod,
  factOf,
  type MoneyFact,
  type MoneyFactId,
  type Party,
  type StatesAnswered,
  statesOf,
} from "@civicsmith/substrate-money";
import type { ReadingsRelated, ReconcileDimension, Reconciled, SumChosen, Summable } from "../contract.ts";
import { readChosen } from "./chosen.ts";
import { parseReconcile, parseSummable } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { oneEach, Reading } from "./reading.ts";
import { idText, LIST_MAX } from "./shapes.ts";
import type { SumsState } from "./state.ts";
import { periodShown, summableOf, take } from "./sums.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** A fact named from outside, held and seen, or `fact_unknown`, naming it where what was given could be an id. */
function named(state: SumsState, ctx: CallContext, id: string): Outcome<MoneyFact, "fact_unknown", OffendingItems> {
  const read = factOf(state.money, ctx, id);
  return read.ok ? read : refuse("fact_unknown", idText(id) === null ? {} : { items: [id as never] });
}

/** Whether each fact chosen by itself is a state of a figure that a question reads, one of a figure at most; or the refusal
 *  naming the one, or the two. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function choiceKnown(
  chosen: SumChosen,
  questions: readonly { readonly reading: Reading; readonly asked: readonly string[] }[],
): Outcome<true, "choice_unknown", OffendingItems> {
  if (chosen.facts.length === 0) return accept(true);
  const figures = new Set(questions.flatMap(({ reading, asked }) => reading.figuresOf(asked)));
  const known = new Set<string>();
  for (const { states } of figures) {
    const both = states.map(({ fact }) => fact.id).filter((id) => chosen.facts.includes(id));
    if (both.length > 1) return refuse("choice_unknown", { items: both.slice(0, 2) });
    for (const id of both) known.add(id);
  }
  const other = chosen.facts.find((id) => !known.has(id));
  return other === undefined ? accept(true) : refuse("choice_unknown", { items: [other] });
}

/** Whether up to 500 facts may be summed; no total is answered. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export async function summableRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Summable,
  | "arguments_malformed"
  | "facts_over"
  | "fact_unknown"
  | "fact_withdrawn"
  | "vocabulary_unknown"
  | "period_malformed"
  | "choice_unknown"
> {
  const args = parseSummable(given);
  if (!args.ok) return args;
  if (args.value.facts.length > LIST_MAX) return refuse("facts_over");
  if (args.value.facts.length === 0) return refuse("arguments_malformed");
  const chosen = readChosen(args.value.chosen);
  if (!chosen.ok) return chosen;
  const facts: MoneyFact[] = [];
  for (const id of new Set(args.value.facts)) {
    const read = named(state, ctx, id);
    if (!read.ok) return read;
    if (read.value.withdrawn !== null) return refuse("fact_withdrawn", { items: [read.value.id] });
    facts.push(read.value);
  }
  const reading = new Reading(state, ctx, facts);
  const asked = facts.map(({ id }) => id);
  const known = choiceKnown(chosen.value, [{ reading, asked }]);
  return known.ok ? accept(summableOf(state, ctx, take(state, reading, asked, chosen.value), reading.removed)) : known;
}

// ---- reconciling ----

/** A party's ends as shown: the entity, fund or account named, else the words written, else "not stated". */
function sideShown(party: Party): string {
  if (!party.stated) return "not_stated";
  return party.entity ?? party.fund ?? party.account ?? party.asWritten ?? party.identifier?.value ?? "not_stated";
}

/** Whether a side that a fact states is told to the call by nothing, since it is held only in words kept from it: what
 *  it is beside another can't be told. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
function isSideUntold(fact: MoneyFact, which: "payer" | "payee"): boolean {
  const side = fact[which];
  return fact.membersOnly === true && side.stated && (side.entity ?? side.fund ?? side.account) === null;
}

/** A figure as its source printed it, or its digits where that is kept from the call, after `~` where its source calls it
 *  approximate. */
function figureShown(figure: Figure): string {
  if (figure.asRead !== undefined) return figure.asRead;
  const isRange = "low" in figure;
  const digits = isRange ? `${figure.low}-${figure.high}` : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  return `${(isRange ? figure.approximate === true : figure.precision === "approximate") ? "~" : ""}${digits}`;
}

/** A figure as reconciling reads it: an approximate one ("about $2 million") stands, as a rounded one does, for half a
 *  unit of its last stated digit either side, so it is equal within its precision to what lies there and to nothing
 *  else. */
// canon:vg7kd8 — Amounts at different precision are not a contradiction
const loose = (figure: Figure): Figure => {
  const { asRead: _read, ...bare } = figure;
  return bare.precision === "approximate" ? { ...bare, precision: "rounded" } : (bare as Figure);
};

/** Whether two figures are stated at the same precision: stated alike (exact, rounded, approximate or a range, as
 *  `found/calc` reads them), and the intervals they may stand for (an approximate one read as rounded) equally wide,
 *  so two exact figures, or two rounded to the same unit, are; an approximate figure and a rounded one are not, nor a
 *  range and a single figure, whatever their widths. A figure `found/calc` cannot read stands at no precision another
 *  shares. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
function samePrecision(a: Figure, b: Figure): boolean {
  if (a.precision !== b.precision) return false;
  const ra = figureReading(loose(a));
  const rb = figureReading(loose(b));
  if (!ra.ok || !rb.ok) return false;
  return compareDecimals(addDecimals(ra.hi, rb.lo), addDecimals(rb.hi, ra.lo)) === 0;
}

/** What a dimension is set side by side by, and what is shown of it, for each that both facts state outright; the parties
 *  beside them. */
const DIMENSIONS: readonly (readonly [ReconcileDimension, (fact: MoneyFact) => string, (fact: MoneyFact) => string])[] =
  (
    [
      ["basis", ({ basis }) => basis],
      ["period", ({ period }) => spanOf(period), ({ period }) => periodShown(period)],
      ["kind", ({ kind }) => kind],
      ["phase", ({ phase }) => phase],
      ["stage", ({ stage }) => stage ?? ""],
      ["currency", ({ figure }) => figure.currency ?? ""],
    ] as readonly [ReconcileDimension, (fact: MoneyFact) => string, ((fact: MoneyFact) => string)?][]
  ).map(([dimension, by, shown = by]) => [dimension, by, shown] as const);

/** The instants that a period covers, as one text. */
function spanOf({ period }: AccountingPeriod): string {
  const covers = period === null ? null : bounds(period);
  return covers === null || "refused" in covers ? "" : `${covers.earliest}/${covers.latest}`;
}

/** How two facts stand as states of a figure, as money tells it of them. A withdrawn one is no state, and stands in no
 *  order. That they are two is a member's word alone: what is recorded of them never tells it. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:8ghvb1 — Undetermined is a first-class answer
function relatedOf(a: MoneyFact, b: MoneyFact, { held, unsaid }: StatesAnswered): ReadingsRelated {
  if (a.id === b.id) return { figure: "one", earlier: "undetermined" };
  const [one, other] = [held[0] ?? null, held[1] ?? null];
  const stateOf = (id: MoneyFactId) => [one, other].flatMap((of) => of?.states ?? []).find(({ fact }) => fact === id);
  const isOne = [one?.states.some(({ fact }) => fact === b.id), other?.states.some(({ fact }) => fact === a.id)];
  if (isOne.includes(true)) {
    const [first, second] = [stateOf(a.id), stateOf(b.id)];
    if (first?.laterThan.includes(b.id)) return { figure: "one", earlier: b.id };
    return { figure: "one", earlier: second?.laterThan.includes(a.id) ? a.id : "undetermined" };
  }
  if (one?.others.includes(b.id) || other?.others.includes(a.id)) return { figure: "two" };
  if (a.withdrawn === null && b.withdrawn === null)
    return {
      figure: "undetermined",
      why: unsaid.some((group) => group.includes(a.id) && group.includes(b.id)) ? "one_or_two_unsaid" : "told_apart",
    };
  // Neither is told among the other's once both are withdrawn, and what a member said last of the two still tells.
  const said = (one?.said ?? []).filter(({ facts }) => facts.includes(a.id) && facts.includes(b.id)).at(-1);
  if (said === undefined) return { figure: "undetermined", why: "one_or_two_unsaid" };
  return said.same ? { figure: "one", earlier: "undetermined" } : { figure: "two" };
}

/** Two readings set side by side: consistent where every dimension agrees and the figures are equal or equal within the
 *  coarser one's precision (their readings overlap); otherwise each dimension that differs with the value on each side,
 *  periods compared only where both are placed; where none differs but a period is undetermined, undetermined, naming
 *  the readings whose period is, or saying that a side's words are kept from the call. Figures that differ beyond the
 *  coarser one's precision are named `amount` where both are stated at the same precision, else `rounding`, with each
 *  figure as printed. How settled each source says its figure is stands beside what else differs, where both say it and
 *  not alike. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
// canon:hbjsae — Differing readings are reconciled by naming the dimension that differs, and no event is created to join them
// canon:vg7kd8 — Amounts at different precision are not a contradiction
// canon:n8e337 — Two readings that disagree are answered with why
// canon:8ghvb1 — Undetermined is a first-class answer
function reconciled(a: MoneyFact, b: MoneyFact, related: ReadingsRelated, removed: readonly RemovedNote[]): Reconciled {
  const differs: { dimension: ReconcileDimension; a: string; b: string }[] = [];
  const periodUndetermined = [...new Set([a, b].flatMap(({ id, period }) => (period.period === null ? [id] : [])))];
  const untold = (["payer", "payee"] as const).filter((side) => isSideUntold(a, side) || isSideUntold(b, side));
  const isUntold = untold.length > 0;
  const left = { removed, ...(isUntold ? { membersOnly: true as const } : {}) };
  for (const [dimension, by, shown] of DIMENSIONS)
    if (!(dimension === "period" && periodUndetermined.length > 0) && by(a) !== by(b))
      differs.push({ dimension, a: shown(a), b: shown(b) });
  // A side that either holds in kept words alone is left open of both, and the other is compared.
  const parties = (fact: MoneyFact): string =>
    (["payer", "payee"] as const)
      .map((side) => (untold.includes(side) ? "undetermined" : sideShown(fact[side])))
      .join(" > ");
  if (parties(a) !== parties(b)) differs.push({ dimension: "parties", a: parties(a), b: parties(b) });
  const [fa, fb] = [a.figure as Figure, b.figure as Figure];
  if (fa.currency === fb.currency) {
    const relation = relate(loose(fa), loose(fb));
    const within =
      relation === "equal" ||
      (typeof relation === "object" && "why" in relation && relation.why === "readings_overlap");
    if (!within)
      differs.push({
        dimension: samePrecision(fa, fb) ? "amount" : "rounding",
        a: figureShown(fa),
        b: figureShown(fb),
      });
  }
  const [settledA, settledB] = [a.standing.standing, b.standing.standing];
  if (differs.length > 0 && settledA !== "undetermined" && settledB !== "undetermined" && settledA !== settledB)
    differs.push({ dimension: "standing", a: settledA, b: settledB });
  if (differs.length > 0) return { related, consistent: false, differs, ...left };
  return periodUndetermined.length > 0 || isUntold
    ? { related, consistent: "undetermined", periodUndetermined, ...left }
    : { related, consistent: true, removed };
}

/** Two facts set side by side. */
// canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
export async function reconcileRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<Reconciled, "arguments_malformed" | "fact_unknown"> {
  const args = parseReconcile(given);
  if (!args.ok) return args;
  const a = named(state, ctx, args.value.a);
  if (!a.ok) return a;
  const b = named(state, ctx, args.value.b);
  if (!b.ok) return b;
  const states = statesOf(state.money, ctx, [...new Set([a.value.id, b.value.id])]);
  // canon:tnxf4b — The removal of cited material is never silent
  const removed = oneEach([
    ...[a, b].flatMap(({ value }) => value.standingRemoved),
    ...states.held.flatMap((held) => held?.removed ?? []),
  ]);
  return accept(reconciled(a.value, b.value, relatedOf(a.value, b.value, states), removed));
}
