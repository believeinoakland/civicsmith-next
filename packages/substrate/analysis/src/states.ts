// Which of the figures that a calculation's inputs give count, where some are states of one figure: those of one money
// fact, two tables of the same data, two cited figures. What counts is `found/calc`'s to judge, and in what order states
// stand the packages' that hold them; here it is told only which inputs are such states, and what is waited for.
import {
  type Figure,
  type FigureStanding,
  type StateChosen,
  type StateGiven,
  type StateLeftOutCode,
  type StatesWaitCode,
  statesCounted,
} from "@civicsmith/found-calc";
import { comparePeriods } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { countedOf, type Table, type TableKey, tableWhole } from "@civicsmith/substrate-datasets";
import type { AsJson, DocumentId } from "@civicsmith/substrate-entities";
import {
  type FactSource,
  type FigureInText,
  type FigureState,
  factOf,
  type MoneyFact,
  type MoneyFactId,
  statesOf,
} from "@civicsmith/substrate-money";
import { type AdjustedReader, adjustedCounts } from "@civicsmith/substrate-money-sums";
import { type DocumentDated, statedOrder } from "@civicsmith/substrate-time";
import type { FigureLeftOutWhy, FigurePeriod, FigureSaid, FiguresChosen, InputFigures, InputRef } from "../contract.ts";
import { CODES_OF, inputNamed, part, reasonOf, stepNamed } from "./refusals.ts";
import type { AnalysisState } from "./state.ts";

/** One figure as a refusal names it. */
type Named = {
  readonly input: string;
  readonly fact: MoneyFactId | null;
  readonly figure: Figure | null;
  readonly period: FigurePeriod | null;
  readonly standing: FigureStanding;
  readonly source: string | null;
  /** What of it the words cited weren't found to have, or those of the fact it was read from. */
  readonly lacks: readonly RefusalFact[];
};

/** What of a figure the words cited for it were found not to have, as a refusal tells it. */
const lacking = (
  name: "not_in_text" | "not_in_text_beneath",
  found: FigureInText | undefined,
): readonly RefusalFact[] => [
  ...(found?.amount === false ? [part(name, "amount")] : []),
  ...(found?.period === false ? [part(name, "period")] : []),
];

/** What a calculation waits for: why, and the figures that a member is to choose among or to tell apart. */
export type Wait = { readonly why: StatesWaitCode | "one_or_two_unsaid"; readonly figures: readonly Named[] };

/** The figure that counts of some states, those that state the same amount, and those left out; or what is waited for. */
type Settled<Id extends string> =
  | { readonly counts: Id; readonly alike: readonly Id[]; readonly out: ReadonlyMap<Id, StateLeftOutCode> }
  | { readonly why: StatesWaitCode; readonly among: readonly Id[] };

/** Judges the states of one figure by what was chosen. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
function settle<Id extends string>(states: readonly StateGiven<Id>[], chosen: StateChosen<Id> | null): Settled<Id> {
  const [first, ...rest] = states;
  if (first === undefined) throw new TypeError("analysis: a figure with no state was to be judged");
  const read = statesCounted<Id>([first, ...rest], chosen);
  if (read.ok) return { ...read, out: new Map(read.leftOut.map(({ state, why }) => [state, why])) };
  if (read.code === "figure_invalid") throw new TypeError("analysis: a held figure is none");
  return { why: read.code, among: read.among };
}

// ---- money facts ----

/** The money facts of one input that count, in the order given, and what became of the others: the ids withdrawn; those
 *  left out, with why; the facts it doesn't name that count or are left out as states of its figures, or by which an
 *  adjustment among these counts, or doesn't (`beside`); every state that may be chosen of its figures (`states`); those
 *  chosen of one figure that it would count twice; and what is waited for. */
export type MoneyCounted = {
  readonly facts: readonly MoneyFact[];
  readonly withdrawn: readonly MoneyFactId[];
  readonly leftOut: readonly { readonly fact: MoneyFact; readonly why: FigureLeftOutWhy }[];
  readonly beside: readonly MoneyFactId[];
  readonly states: readonly MoneyFactId[];
  readonly twice: readonly MoneyFactId[];
  readonly waits: readonly Wait[];
};

const standingOf = ({ standing }: Pick<MoneyFact, "standing">): FigureStanding => standing.standing;

/** The period of a money fact, or its fiscal year as its source labels it where that can't be placed. */
export const periodOfFact = ({ period }: MoneyFact): FigurePeriod | null =>
  period.period ?? (period.fiscal === null ? null : { written: period.fiscal.label });

/** The document a money fact was read from, or `null` where its table names none. */
export function sourceOf(state: AnalysisState, ctx: CallContext, source: FactSource): string | null {
  if ("passage" in source) return source.passage.document;
  if ("tableRow" in source) return documentOf(state, ctx, source.tableRow.table);
  const from = factOf(state.money, ctx, source.fact);
  return from.ok ? sourceOf(state, ctx, from.value.source) : null;
}

/** Judges the money facts of one input by what was chosen; with `null`, for a calculation made before that was asked,
 *  each one that stands counts. `null` where the call may not see one of them. Whether a calculation made still stands
 *  is asked by `all` of the facts' words, those kept from the call too, or it would have moved for that call alone. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
export function moneyCounted(
  state: AnalysisState,
  ctx: CallContext,
  input: string,
  ids: readonly MoneyFactId[],
  chosen: FiguresChosen | null,
  words?: "all",
): MoneyCounted | null {
  const known = new Map<string, MoneyFact | null>();
  const read = (id: MoneyFactId): MoneyFact | null => {
    const held = known.get(id);
    if (held !== undefined) return held;
    // By its words too, or what is worked out here, as a fingerprint, would be another for a call they are kept from.
    const fact = factOf(state.money, ctx, id, "all");
    known.set(id, fact.ok ? fact.value : null);
    return fact.ok ? fact.value : null;
  };
  const seen = (id: MoneyFactId): MoneyFact => {
    const fact = read(id);
    if (fact === null) throw new TypeError("analysis: a state of a figure seen was not read");
    return fact;
  };
  const named = (id: MoneyFactId): Named => {
    const fact = seen(id);
    return {
      input,
      fact: id,
      // What a refusal tells of it.
      figure: (fact.membersOnly ? unprinted(fact.figure) : fact.figure) as unknown as Figure,
      period: periodOfFact(fact),
      standing: standingOf(fact),
      source: sourceOf(state, ctx, fact.source),
      lacks: [...lacking("not_in_text", fact.inText), ...lacking("not_in_text_beneath", fact.beneath)],
    };
  };
  const standing: MoneyFact[] = [];
  const withdrawn: MoneyFactId[] = [];
  for (const id of chosen === null ? ids : new Set(ids)) {
    const fact = read(id);
    if (fact === null) return null;
    if (fact.withdrawn !== null) withdrawn.push(id);
    else standing.push(fact);
  }
  const none = { leftOut: [], beside: [], states: [], twice: [], waits: [] };
  if (chosen === null) return { facts: standing, withdrawn, ...none };

  /** The facts given, and what each adjusts, at any depth. */
  const withAdjusted = (some: readonly MoneyFactId[]): readonly MoneyFactId[] => {
    const all = new Set(some);
    // A set goes on over what is added to it as it is gone through.
    for (const id of all) {
      const adjusts = read(id)?.adjusts ?? null;
      if (adjusts !== null) all.add(adjusts);
    }
    return [...all];
  };
  let turnsOn = withAdjusted(ids);
  let answered = statesOf(state.money, ctx, turnsOn, words);
  for (;;) {
    const more = withAdjusted([
      ...turnsOn,
      ...answered.held.flatMap((one) => one?.states ?? []).map(({ fact }) => fact),
    ]);
    if (more.length === turnsOn.length) break;
    turnsOn = more;
    answered = statesOf(state.money, ctx, turnsOn, words);
  }
  /** By a fact, the states of its figure, one list for each figure; of one withdrawn, those that are left. */
  const figureOf = new Map<MoneyFactId, readonly FigureState[]>();
  const byStates = new Map<string, readonly FigureState[]>();
  for (const [at, id] of turnsOn.entries()) {
    const states = answered.held[at]?.states ?? [];
    const key = JSON.stringify(states.map(({ fact }) => fact).toSorted());
    const one = byStates.get(key) ?? states;
    byStates.set(key, one);
    figureOf.set(id, one);
  }
  const figuresOf = (some: readonly MoneyFactId[]) => new Set(some.map((id) => figureOf.get(id) ?? []));
  const given = new Set(ids);
  const asked = new Set(standing.map(({ id }) => id));
  const figures = figuresOf([...asked]);
  // A withdrawn fact is counted apart, and no other state in its place; but an adjustment of it, named beside it, goes
  // by which of the states that are left counts.
  const inQuestion = figuresOf(ids);
  const waits: Wait[] = [];
  const twice: MoneyFactId[] = [];
  const leftOut = new Map<MoneyFactId, FigureLeftOutWhy>();
  /** By the states of a figure asked, the fact that counts; `null` where none does, `waits` until it is settled. */
  const settled = new Map<readonly FigureState[], MoneyFactId | null | "waits">();
  /** The facts by which an adjustment counts, which the input may not name. */
  const restedOn = new Set<MoneyFactId>();

  /** How the facts and figures read here stand, for `adjustedCounts`. */
  const adjusted: AdjustedReader = {
    fact: read,
    figure: (id) => {
      const states = figureOf.get(id) ?? [];
      if (inQuestion.has(states)) return { isAsked: true, counts: counting(states) };
      return { isAsked: false, states: states.map(({ fact }) => fact) };
    },
  };
  /** Whether the amount that a fact adjusts counts; and keeps by which facts it does. */
  const standsOn = (fact: MoneyFact): boolean => {
    const by = adjustedCounts(fact, adjusted);
    for (const one of by ?? []) restedOn.add(one);
    return by !== null;
  };
  /** Which state of a figure counts, of those that adjust nothing or an amount that counts. What a fact adjusts is
   *  never of its own figure, nor above it, so this ends. */
  const counting = (states: readonly FigureState[]): MoneyFactId | null | "waits" => {
    const known = settled.get(states);
    if (known !== undefined) return known;
    const found = judgeStates(states);
    settled.set(states, found);
    return found;
  };
  const judgeStates = (states: readonly FigureState[]): MoneyFactId | null | "waits" => {
    // Those the input names stand first, so that one of them counts where several state one amount.
    const inOrder = [...states.filter(({ fact }) => asked.has(fact)), ...states.filter(({ fact }) => !asked.has(fact))];
    const picks = inOrder.filter(({ fact }) => chosen.named.includes(fact)).map(({ fact }) => fact);
    const own = picks.filter((fact) => asked.has(fact));
    const [pick, ...more] = own.length > 0 ? own : picks;
    if (pick !== undefined && more.length > 0) {
      twice.push(pick, ...more);
      return "waits";
    }
    const kept = inOrder.filter(({ fact }) => standsOn(seen(fact)));
    for (const one of inOrder) if (!kept.includes(one)) leftOut.set(one.fact, "adjusted_left_out");
    if (pick !== undefined && !kept.some(({ fact }) => fact === pick)) {
      for (const { fact } of kept) leftOut.set(fact, "other_state");
      return null;
    }
    if (kept.length === 0) return null;
    const judged = settle<MoneyFactId>(
      kept.map(({ fact, figure, standing: said, place }) => ({
        id: fact,
        figure: figure as unknown as Figure,
        standing: said.standing,
        place,
      })),
      pick === undefined ? chosen.states : { by: "state", state: pick },
    );
    if ("why" in judged) {
      waits.push({ why: judged.why, figures: judged.among.toSorted().map(named) });
      return "waits";
    }
    for (const [fact, why] of judged.out) leftOut.set(fact, why);
    const same = [judged.counts, ...judged.alike];
    const counts = same.find((fact) => asked.has(fact)) ?? judged.counts;
    for (const fact of same) if (fact !== counts && asked.has(fact)) leftOut.set(fact, "counted_once");
    return counts;
  };
  const facts = [...figures].flatMap((states) => {
    const counts = counting(states);
    return counts === null || counts === "waits" ? [] : [seen(counts)];
  });
  // What is left out with the amount it adjusts comes to the same, whether that amount is one payment with another or not.
  const inPlay = new Set([...figures].filter((states) => settled.get(states) !== null));
  for (const states of inPlay)
    for (const { fact } of states) {
      const { adjusts } = seen(fact);
      if (adjusts !== null) inPlay.add(figureOf.get(adjusts) ?? []);
    }
  const among = new Set([...asked, ...[...inPlay].flat().map(({ fact }) => fact)]);
  const unsaid = answered.unsaid.length === 0 ? [] : statesOf(state.money, ctx, [...among], words).unsaid;
  const out = [...leftOut].filter(([id]) => figures.has(figureOf.get(id) ?? []));
  const apart = [...settled.keys()].filter((states) => !figures.has(states)).flat();
  const besides = [
    ...facts.map(({ id }) => id),
    ...out.map(([id]) => id),
    ...restedOn,
    ...apart.map(({ fact }) => fact),
  ];
  return {
    facts,
    withdrawn,
    leftOut: out.map(([id, why]) => ({ fact: seen(id), why })),
    beside: [...new Set(besides)].filter((id) => !given.has(id)),
    states: [...settled].flatMap(([states, counts]) => (counts === "waits" ? [] : states.map(({ fact }) => fact))),
    twice,
    waits: [...unsaid.map((some): Wait => ({ why: "one_or_two_unsaid", figures: some.map(named) })), ...waits],
  };
}

/** Money facts with all by which a call reads their figures, as far as it sees it: what they adjust, every other state of
 *  their figures, and each fact that members said to be one with one of these or another. An act that names a fact which
 *  the call doesn't see is none to it, so whoever loses sight of one of these may read the figures otherwise. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function factsBeside(
  state: AnalysisState,
  ctx: CallContext,
  given: Iterable<MoneyFactId>,
): ReadonlySet<MoneyFactId> {
  const facts = new Set(given);
  for (let many = -1; many !== facts.size; ) {
    many = facts.size;
    // A set goes on over what is added to it as it is gone through.
    for (const id of facts) {
      const fact = factOf(state.money, ctx, id);
      if (fact.ok && fact.value.adjusts !== null) facts.add(fact.value.adjusts);
    }
    for (const one of statesOf(state.money, ctx, [...facts], "all").held)
      for (const id of [
        ...(one?.states ?? []).map(({ fact }) => fact),
        ...(one?.others ?? []),
        ...(one?.said ?? []).flatMap((said) => said.facts),
      ])
        facts.add(id);
  }
  return facts;
}

// ---- tables and cited figures ----

/** What is told of a table that an input names, without its rows, or `null` where the call may not see it. */
export function tableTold(state: AnalysisState, ctx: CallContext, key: TableKey): Table | null {
  const whole = tableWhole(state.datasets, ctx, key);
  return whole.ok ? whole.value.table : null;
}

/** The document a table was read from, or `null`. */
function documentOf(state: AnalysisState, ctx: CallContext, table: TableKey): DocumentId | null {
  const told = countedOf(state.datasets, ctx, { table });
  return told.ok ? told.value.document : null;
}

/** The one period that a table as a whole is of, or `null`. */
export const wholeOf = ({ resolution }: Table) => {
  if (!("whole" in resolution)) return null;
  const { start, end } = resolution.whole;
  return { start, end };
};

/** An input that may be a state of the same as another: a table, or a cited figure of which something was read. */
type Side = { readonly name: string; readonly document: DocumentId | null; readonly standing: FigureStanding } & (
  | { readonly table: Table }
  | { readonly figure: Figure; readonly says: FigureSaid }
);

const same = (a: unknown, b: unknown) => canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);
/** A source's words for what it measures, letter case and spacing apart. */
const plain = (words: string) => words.toLowerCase().split(/\s+/).join(" ");

/** Whether two inputs are states of the same (rule: which figures a calculation counts). */
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
function areStates(a: Side, b: Side): boolean {
  if ("table" in a && "table" in b) {
    const [one, other] = [a.table, b.table];
    if (one.vintage !== null && other.vintage !== null && one.vintage.key === other.vintage.key)
      if (same(one.vintage.valid, other.vintage.valid)) return true;
    if (one.supersededBy === other.key || other.supersededBy === one.key) return true;
    if (one.unordered === other.key || other.unordered === one.key) return true;
    const names = (table: Table) => table.columns.map(({ name }) => name).toSorted();
    const whole = wholeOf(one);
    return a.standing !== b.standing && whole !== null && same(whole, wholeOf(other)) && same(names(one), names(other));
  }
  if (!("says" in a) || !("says" in b)) return false;
  if (a.says.measures === null || b.says.measures === null || plain(a.says.measures) !== plain(b.says.measures))
    return false;
  if (a.says.period === null || b.says.period === null) return false;
  const compared = comparePeriods(a.says.period, b.says.period);
  return "same" in compared && compared.same === "yes";
}

/** Which of two is the later: by the tables' own standing to each other, else by the dates of their documents. */
function orderAmong(state: AnalysisState, ctx: CallContext, sides: readonly Side[]) {
  const order = statedOrder(state.time, ctx, [...new Set(sides.flatMap(({ document }) => document ?? []))]);
  const dated = (side: Side): DocumentId | DocumentDated | null => {
    const byMember = "table" in side ? (side.table.sourceDate?.date ?? null) : null;
    return side.document === null || byMember === null ? side.document : { document: side.document, byMember };
  };
  return (a: Side, b: Side): "earlier" | "later" | "undetermined" => {
    if ("table" in a && "table" in b) {
      if (a.table.supersededBy === b.table.key) return "earlier";
      if (b.table.supersededBy === a.table.key) return "later";
    }
    const [one, other] = [dated(a), dated(b)];
    return one === null || other === null || a.document === b.document ? "undetermined" : order(one, other);
  };
}

/** The place of each side in the order of their dates, as `statesCounted` takes it: a later one the higher, and `null`
 *  for one that can't be set beside another of a higher place, or where the dates run in a ring. */
function placesOf(sides: readonly Side[], order: ReturnType<typeof orderAmong>): readonly (number | null)[] {
  const how = sides.map((a) => sides.map((b) => (a === b ? null : order(a, b))));
  const places = sides.map(() => 0);
  let hasMoved = true;
  for (let round = 0; hasMoved; round++) {
    if (round > sides.length) return sides.map(() => null);
    hasMoved = false;
    for (const [a, row] of how.entries())
      for (const [b, stands] of row.entries()) {
        const above = (places[b] ?? 0) + 1;
        if (stands !== "later" || (places[a] ?? 0) >= above) continue;
        places[a] = above;
        hasMoved = true;
      }
  }
  return places.map((place, a) =>
    how[a]?.some((stands, b) => stands === "undetermined" && (places[b] ?? 0) > place) ? null : place,
  );
}

/** What the inputs that are states of the same come to: the inputs left out whole, each with why; every input that has
 *  such another (`states`); the names that may be chosen by themselves (`choices`); and what is waited for. */
export type AcrossInputs = {
  readonly out: ReadonlyMap<string, StateLeftOutCode>;
  readonly states: readonly string[];
  readonly choices: readonly string[];
  readonly waits: readonly Wait[];
};

/** Judges the tables and the cited figures among the inputs by what was chosen. The call sees every one of them. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function acrossInputs(
  state: AnalysisState,
  ctx: CallContext,
  inputs: readonly { readonly name: string; readonly ref: InputRef }[],
  chosen: FiguresChosen,
): AcrossInputs {
  const choices: string[] = [];
  const sides = inputs.flatMap(({ name, ref }): readonly Side[] => {
    if ("table" in ref) {
      choices.push(name);
      const table = tableTold(state, ctx, ref.table);
      if (table === null) return [];
      return [{ name, table, standing: table.standing.standing, document: documentOf(state, ctx, ref.table) }];
    }
    if (!("figure" in ref)) return [];
    choices.push(name);
    const says = ref.says ?? null;
    if (says === null) return [];
    const { standing } = says.standing;
    return [{ name, says, standing, figure: ref.figure as unknown as Figure, document: ref.cites.document }];
  });
  const out = new Map<string, StateLeftOutCode>();
  const states: string[] = [];
  const waits: Wait[] = [];
  const left = new Set(sides);
  for (const first of sides) {
    if (!left.delete(first)) continue;
    const group = [first];
    for (const one of group)
      for (const other of left) if (areStates(one, other) && left.delete(other)) group.push(other);
    if (group.length === 1) continue;
    states.push(...group.map(({ name }) => name));
    const places = placesOf(group, orderAmong(state, ctx, group));
    // Two tables are one only where their bytes are, so each other one stands for an amount of its own.
    const keys = [...new Set(group.map((side) => ("table" in side ? side.table.key : "")))];
    const amount = (side: Side): Figure =>
      "table" in side ? { value: String(keys.indexOf(side.table.key)), sign: "+", precision: "exact" } : side.figure;
    const given = group.map((side, nth) => ({
      id: side.name,
      figure: amount(side),
      standing: side.standing,
      place: places[nth] ?? null,
    }));
    const picks = group.map(({ name }) => name).filter((name) => chosen.named.includes(name));
    const [pick] = picks;
    const judged = settle(given, pick === undefined ? chosen.states : { by: "state", state: pick });
    if ("why" in judged)
      waits.push({
        why: judged.why,
        figures: group
          .filter(({ name }) => judged.among.includes(name))
          .map((side) => ({
            input: side.name,
            fact: null,
            figure: "table" in side ? null : side.figure,
            period: "table" in side ? wholeOf(side.table) : side.says.period,
            standing: side.standing,
            source: side.document,
            lacks: [],
          })),
      });
    // Several chosen by themselves are set beside each other, and each counts.
    else for (const [name, why] of judged.out) if (!picks.includes(name)) out.set(name, why);
  }
  return { out, states, choices, waits };
}

// ---- what a refusal tells ----

/** The most figures one refusal names. */
const NAMED_MAX = 100;

/** A figure without the text it was read from. */
export function unprinted(figure: AsJson<Figure>): AsJson<Figure> {
  const { asRead: _, ...held } = figure;
  return held as AsJson<Figure>;
}

/** A figure as its source wrote it, or its digits with its unit; of a money fact, which is always held as printed, only
 *  where the print is kept from the call, and then after `~` where its source calls it approximate. */
function figureText(figure: Figure, isOfFact: boolean): string {
  if (figure.asRead !== undefined) return figure.asRead;
  const digits =
    "low" in figure ? `${figure.low} to ${figure.high}` : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  const isApproximate = "low" in figure ? figure.approximate === true : figure.precision === "approximate";
  const mark = isOfFact && isApproximate ? "~" : "";
  return [`${mark}${digits}`, figure.currency ?? figure.unit].filter((one) => one !== undefined).join(" ");
}

export const periodText = (period: FigurePeriod | null): string | null => {
  if (period === null) return null;
  if ("written" in period) return period.written;
  return "start" in period ? `${period.start} to ${period.end}` : period.value;
};

/** What is told of the figures that a calculation waits for: for each thing why, and then its figures, none leading. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
export function waitsTold(waits: readonly Wait[]): readonly RefusalFact[] {
  const told: RefusalFact[] = [];
  let room = NAMED_MAX;
  for (const { why, figures } of waits) {
    if (room === 0) break;
    told.push(why === "one_or_two_unsaid" ? part("reason", why) : reasonOf(why, CODES_OF.calc));
    for (const { input, fact, figure, period, standing, source, lacks } of figures.slice(0, room)) {
      told.push(inputNamed(input));
      if (fact !== null) told.push({ name: "money_fact", value: fact });
      if (figure !== null) told.push({ name: "figure", value: figureText(figure, fact !== null) });
      told.push(
        ...lacks,
        { name: "period", value: periodText(period) },
        { name: "standing", code: standing, owner: CODES_OF.calc },
      );
      if (source !== null) told.push({ name: "source", value: source });
      room--;
    }
  }
  const more = waits.reduce((sum, { figures }) => sum + figures.length, 0) - NAMED_MAX;
  return more > 0 ? [...told, { name: "more", value: more }] : told;
}

/** What is told where nothing counts of what a step adds up: the step, and each figure left out of it, with why. */
// canon:rwz6hm — A coarser figure is never turned into finer ones
export function nothingTold(step: string, figures: readonly InputFigures[]): readonly RefusalFact[] {
  const told: RefusalFact[] = [part("reason", "nothing_counts"), ...stepNamed(step)];
  const all = figures.flatMap(({ input, leftOut }) => leftOut.listed.map((one) => ({ input, ...one })));
  for (const { input, of, period, why } of all.slice(0, NAMED_MAX)) {
    told.push(inputNamed(input));
    if (of !== null) told.push("fact" in of ? { name: "money_fact", value: of.fact } : { name: "row", value: of.row });
    told.push({ name: "period", value: periodText(period) }, part("why", why));
  }
  const more = figures.reduce((sum, { leftOut }) => sum + leftOut.count, 0) - Math.min(all.length, NAMED_MAX);
  return more > 0 ? [...told, { name: "more", value: more }] : told;
}
