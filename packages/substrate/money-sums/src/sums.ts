// Which facts of a question count, and whether they may be added: the one way by which every sum here goes, a
// contract's sides and its checks, a debt's schedule and the detectors among them. Exact decimals throughout; a sum is
// worked out where a reader needs one, and never held.
import {
  add,
  type Figure,
  type StateChosen,
  type StateLeftOutCode,
  type StatesWaitCode,
  statesCounted,
  sumRule,
} from "@civicsmith/found-calc";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AccountingPeriod, MoneyFact, MoneyFactId } from "@civicsmith/substrate-money";
import type {
  AmountCheckUndetermined,
  LeftOut,
  Suggested,
  SumAxis,
  SumChosen,
  Summable,
  WaitsOn,
} from "../contract.ts";
import { beside, type Lies, type Placed, periodAsked, suggested } from "./periods.ts";
import { byId, type Reading, type Stated, type StateRead } from "./reading.ts";
import type { SumsState } from "./state.ts";

/** How the facts of one payment, and any fact, may stand in a sum that doesn't simply count each: left out of it and
 *  named, or waited for; and the code by which a contract's side, a check and a detector say so where that is why there is
 *  no sum, `null` where it alone never is. */
// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:qpafme — Where the states of a figure differ in amount, a detector notices nothing and counts the case as undetermined
// canon:rwz6hm — A coarser figure is never turned into finer ones
const NO_SUM_SINCE: Readonly<Record<LeftOut["why"] | WaitsOn["why"], AmountCheckUndetermined | null>> = {
  // Left out: another amount of its figure counts, or its own once.
  counted_once: null,
  earlier_state: null,
  other_standing: null,
  other_state: null,
  // Where each is left out so, facts are held and none of them counts.
  adjusted_left_out: "nothing_counts",
  // Left out by its period.
  period_crosses_edge: "nothing_in_period",
  period_coarser: "nothing_in_period",
  period_outside: "nothing_in_period",
  // Waited for, until a member says whether it is one payment or two, or chooses, or the period can be placed.
  one_or_two_unsaid: "one_or_two_unsaid",
  choice_needed: "states_to_choose",
  choice_meets_none: "states_to_choose",
  choice_meets_several: "states_to_choose",
  latest_untold: "states_to_choose",
  period_asked_unread: "period_asked_unread",
};

/** One figure's part in a sum: the state that counts, with those of the same amount; or why it waits, for which states,
 *  and which of them the choice leaves open; or neither, where all of it is left out, with the state that counts
 *  instead where that one is answered apart. */
export type Part = { readonly left: readonly LeftOut[] } & (
  | { readonly counts: MoneyFact; readonly alike: readonly MoneyFactId[] }
  | { readonly waits: StatesWaitCode; readonly states: readonly StateRead[]; readonly open: readonly MoneyFactId[] }
  | { readonly none: true; readonly instead: MoneyFact | null }
);

/** The states of a figure that what was chosen leaves, as far as it settles them. */
export const leftOpen = (part: Part): readonly MoneyFactId[] =>
  "counts" in part ? [part.counts.id, ...part.alike] : "waits" in part ? part.open : [];

/** The facts of a question taken together. */
export type Taken = {
  readonly chosen: SumChosen;
  /** Every fact read: those asked in their order, then the other states of their figures. */
  readonly read: readonly MoneyFactId[];
  readonly counted: readonly { readonly figure: Stated; readonly fact: MoneyFact }[];
  readonly leftOut: readonly LeftOut[];
  readonly waitsOn: readonly WaitsOn[];
  /** What each figure comes to, but those left out by their period. */
  readonly parts: ReadonlyMap<Stated, Part>;
  readonly periodUndetermined: readonly MoneyFactId[];
  readonly differs: readonly { readonly axis: SumAxis; readonly values: readonly string[] }[];
  readonly overlapping: readonly MoneyFactId[];
  /** The periods of the question's facts, those left out for theirs among them; and whether these are all that stands in
   *  the way of adding them. */
  readonly periods: readonly AccountingPeriod[];
  readonly isPeriodAlone: boolean;
};

const AXES: Readonly<Record<Exclude<SumAxis, "period">, (figure: Stated) => string>> = {
  kind: ({ states }) => states[0]?.fact.kind ?? "",
  phase: ({ states }) => states[0]?.fact.phase ?? "",
  stage: ({ states }) => states[0]?.fact.stage ?? "",
  basis: ({ basis }) => basis,
  currency: ({ states }) => states[0]?.fact.figure.currency ?? "",
};

/** The axes of a figure but its period, as one text. */
export const axesOf = (figure: Stated): string => JSON.stringify(Object.values(AXES).map((of) => of(figure)));

/** A period as shown: its value, with its fiscal label where it has one. */
export function periodShown({ period, fiscal }: AccountingPeriod): string {
  const value = period?.value ?? "undetermined";
  return fiscal === null ? value : `${fiscal.label} (${value})`;
}

/** What of a fact's question is settled figure by figure: which state of each counts, once it is known which of the
 *  facts that it adjusts do. */
class Parts {
  readonly #reading: Reading;
  readonly #chosen: SumChosen;
  readonly #isAsked: (figure: Stated) => boolean;
  readonly #known = new Map<Stated, Part>();

  constructor(reading: Reading, chosen: SumChosen, isAsked: (figure: Stated) => boolean) {
    this.#reading = reading;
    this.#chosen = chosen;
    this.#isAsked = isAsked;
  }

  of(figure: Stated): Part {
    const known = this.#known.get(figure);
    if (known !== undefined) return known;
    const part = this.#settle(figure);
    this.#known.set(figure, part);
    return part;
  }

  /** Whether the amount that a fact adjusts counts, or stands outside what is asked; `true` for one that adjusts none, and
   *  while it isn't settled which amount counts, since the sum then waits for that. */
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  #isAdjustedIn({ adjusts }: MoneyFact): boolean {
    if (adjusts === null) return true;
    const adjusted = this.#reading.fact(adjusts);
    const figure = this.#reading.figureOf(adjusts);
    if (adjusted === null || figure === null) return false;
    const isOneAmount = (other: MoneyFact) => sameAmount(adjusted, other);
    if (!this.#isAsked(figure))
      return figure.states.some(({ fact }) => (fact.id === adjusts || isOneAmount(fact)) && this.#isAdjustedIn(fact));
    const part = this.of(figure);
    if ("waits" in part) return true;
    if ("none" in part) return part.instead !== null && isOneAmount(part.instead);
    return part.counts.id === adjusts || part.alike.includes(adjusts) || isOneAmount(part.counts);
  }

  /** A choice is among all the states of a figure, those answered apart too: where one of these is chosen, none here
   *  counts. With nothing chosen, the figure stands by the states here. */
  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  #settle(figure: Stated): Part {
    const all = [...figure.states, ...figure.apart].sort((a, b) => byId(a.fact.id, b.fact.id));
    const own = all.find(({ fact }) => this.#chosen.facts.includes(fact.id));
    const choice: StateChosen<MoneyFactId> | null =
      own === undefined ? this.#chosen.states : { by: "state", state: own.fact.id };
    const among = choice === null ? figure.states : all;
    const kept = among.filter(({ fact }) => this.#isAdjustedIn(fact));
    const gone = figure.states.filter((one) => !kept.includes(one));
    const left: LeftOut[] = gone.map(({ fact }) => ({ fact: fact.id, why: "adjusted_left_out" }));
    const [first, ...rest] = kept;
    if (first === undefined) return { none: true, left, instead: null };
    if (own !== undefined && !kept.includes(own))
      return {
        none: true,
        left: [
          ...left,
          ...kept.flatMap((one) =>
            figure.states.includes(one) ? [{ fact: one.fact.id, why: "other_state" as const }] : [],
          ),
        ],
        instead: null,
      };
    const given = ({ fact, state }: StateRead) => ({
      id: fact.id,
      figure: fact.figure as Figure,
      standing: state.standing.standing,
      place: state.place,
    });
    const judged = statesCounted([given(first), ...rest.map(given)], choice);
    if (!judged.ok && "among" in judged) return { waits: judged.code, states: kept, open: judged.among, left };
    // A held figure that can't be read as one is told where it is added or compared.
    const [counts, alike, others] = judged.ok
      ? [judged.counts, judged.alike, judged.leftOut]
      : [first.fact.id, rest.map(({ fact }) => fact.id), []];
    const met = kept.filter(({ fact }) => fact.id === counts || alike.includes(fact.id));
    const once = met.filter((one) => figure.states.includes(one));
    left.push(
      ...others.flatMap(({ state, why }: { state: MoneyFactId; why: StateLeftOutCode }) =>
        figure.ids.includes(state) ? [{ fact: state, why }] : [],
      ),
    );
    if (once.length === 0) return { none: true, left, instead: met[0]?.fact ?? null };
    // Of the states of one amount, the one that leaves least open stands for them.
    const [by = first] = [...once].sort(
      (a, b) => statedBy(b.fact) - statedBy(a.fact) || Number(b.fact.id === counts) - Number(a.fact.id === counts),
    );
    left.push(
      ...once.flatMap(({ fact }) => (fact === by.fact ? [] : [{ fact: fact.id, why: "counted_once" as const }])),
    );
    return { counts: by.fact, alike: once.flatMap(({ fact }) => (fact === by.fact ? [] : [fact.id])), left };
  }
}

/** Whether two facts state one amount, as `found/calc` reads it. */
const sameAmount = (a: MoneyFact, b: MoneyFact): boolean => {
  const given = ({ id, figure }: MoneyFact) => ({
    id,
    figure: figure as Figure,
    standing: "undetermined" as const,
    place: null,
  });
  return statesCounted([given(a), given(b)], null).ok;
};

/** How much a fact states of what another state of its figure may leave open. */
const statedBy = ({ basis, period, debtPart }: MoneyFact): number =>
  Number(basis !== "undetermined") + Number(period.period !== null) + Number(debtPart !== null);

const isLeftByPeriod = (lies: Lies | null): lies is Extract<Lies, { readonly out: unknown }> =>
  lies !== null && typeof lies === "object" && "out" in lies;

/** The figures of a question that count for what was chosen, those left out and why, and what stands in the way of
 *  adding them. First goes out what lies outside the period asked for; then of each figure one state counts; then every
 *  axis is judged over what counts and what waits. `besides` are the facts of the question's other side, or of its other
 *  rows, which aren't added here, and by which an adjustment here counts, or doesn't, or waits. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
export function take(
  state: SumsState,
  reading: Reading,
  asked: readonly string[],
  chosen: SumChosen,
  besides: readonly string[] = [],
): Taken {
  const figures = reading.figuresOf(asked);
  const over = chosen.resolution.by === "natural" ? null : chosen.resolution.over;
  const lies = over === null ? null : periodAsked(state, over);
  const placed = new Map<Stated, Lies | null>();
  const placeOf = (figure: Stated): Lies | null => {
    const known = placed.get(figure);
    if (known !== undefined || lies === null) return known ?? null;
    const period = figure.period?.period ?? null;
    const place = period === null ? "undetermined" : lies(period);
    placed.set(figure, place);
    return place;
  };
  const questioned = new Set([...figures, ...reading.figuresOf(besides)]);
  const isWithin = (figure: Stated) => questioned.has(figure) && !isLeftByPeriod(placeOf(figure));
  const parts = new Parts(reading, chosen, isWithin);

  const leftOut: LeftOut[] = [];
  const waitsOn: WaitsOn[] = [];
  const counted: { figure: Stated; fact: MoneyFact }[] = [];
  if (over !== null && lies === null) waitsOn.push({ why: "period_asked_unread", over });
  const play: Stated[] = [];
  const settled = new Map<Stated, Part>();
  const waiting: Extract<WaitsOn, { readonly states: unknown }>[] = [];
  for (const figure of figures) {
    const where = placeOf(figure);
    if (isLeftByPeriod(where)) {
      leftOut.push(...figure.ids.map((fact) => ({ fact, why: where.out })));
      continue;
    }
    const part = parts.of(figure);
    settled.set(figure, part);
    leftOut.push(...part.left);
    if ("none" in part) continue;
    play.push(figure);
    if ("waits" in part) waiting.push({ why: part.waits, states: part.states.map((one) => one.state) });
    else counted.push({ figure, fact: part.counts });
  }
  // An adjustment of an amount beside waits with it, since it counts only while that amount does.
  const resting = withAdjusted(reading, play, (figure) => {
    if (!isWithin(figure)) return figure.states;
    const open = leftOpen(parts.of(figure));
    return figure.states.filter(({ fact }) => open.includes(fact.id));
  });
  for (const figure of resting) {
    if (settled.has(figure) || !isWithin(figure)) continue;
    const part = parts.of(figure);
    if (!("waits" in part) || waiting.some(({ states }) => states[0]?.fact === part.states[0]?.fact.id)) continue;
    waiting.push({ why: part.waits, states: part.states.map((one) => one.state) });
  }
  waitsOn.push(
    ...unsaidIn(reading, play).map((facts) => ({ why: "one_or_two_unsaid" as const, facts: [...facts].sort() })),
    ...waiting,
  );

  // Named by the fact that counts, or where the figure waits, by each of its states.
  const names = (figure: Stated): readonly MoneyFactId[] => {
    const part = parts.of(figure);
    return "counts" in part ? [part.counts.id] : figure.ids;
  };
  const differs: { axis: SumAxis; values: readonly string[] }[] = [];
  for (const [axis, of] of Object.entries(AXES) as [SumAxis, (figure: Stated) => string][]) {
    const values = [...new Set(play.map(of))];
    if (values.length > 1) differs.push({ axis, values });
  }
  const areOthersAlike = differs.length === 0;
  const unplaced = new Set<Stated>();
  const known: { figure: Stated; period: AccountingPeriod; placed: Placed }[] = [];
  if (over === null || lies !== null)
    for (const figure of play) {
      const period = figure.period;
      if (period === null || period.period === null || placeOf(figure) === "undetermined") unplaced.add(figure);
      else known.push({ figure, period, placed: period.period });
    }
  const stand = beside(known.map((one) => one.placed));
  const at = (places: Iterable<number>) => [...places].sort((a, b) => a - b).flatMap((one) => known[one] ?? []);
  if (over === null) {
    if (stand.different.length > 1)
      differs.push({ axis: "period", values: at(stand.different).map(({ period }) => periodShown(period)) });
  } else {
    const held = new Set(
      known.flatMap(({ figure }) => {
        const where = placeOf(figure);
        return where !== null && typeof where === "object" && "within" in where
          ? [`${where.within.start}/${where.within.end}`]
          : [];
      }),
    );
    if (held.size > 1) differs.push({ axis: "period", values: [...held].sort() });
  }
  for (const { figure } of at(over === null ? stand.unsure : stand.mayOverlap)) unplaced.add(figure);
  const inPlay = new Set(play);
  const ofAll = figures.filter((figure) => !isWithin(figure) || inPlay.has(figure));
  return {
    chosen,
    read: [...new Set([...(asked as readonly MoneyFactId[]), ...figures.flatMap(({ ids }) => ids)])],
    counted,
    leftOut,
    waitsOn,
    parts: settled,
    periodUndetermined: play.filter((figure) => unplaced.has(figure)).flatMap(names),
    differs,
    overlapping: at(stand.overlapping).flatMap(({ figure }) => names(figure)),
    periods: ofAll.flatMap((figure) => figure.period ?? []),
    // A balance isn't added up over time.
    isPeriodAlone: areOthersAlike && differs.length > 0 && !play.some((figure) => AXES.kind(figure) === "balance"),
  };
}

/** The figures given, and those that the states of each that `from` tells adjust, at any depth. */
function withAdjusted(
  reading: Reading,
  play: Iterable<Stated>,
  from: (figure: Stated) => readonly StateRead[],
): ReadonlySet<Stated> {
  const all = new Set(play);
  // A set goes on over what is added to it as it is gone through.
  for (const figure of all)
    for (const { fact } of from(figure)) {
      const adjusted = fact.adjusts === null ? null : reading.figureOf(fact.adjusts);
      if (adjusted !== null) all.add(adjusted);
    }
  return all;
}

/** The facts of the figures given, and of those that they adjust outside of them, that may state one payment though
 *  nobody has said so. */
export function unsaidIn(reading: Reading, play: Iterable<Stated>): readonly (readonly MoneyFactId[])[] {
  return reading.unsaidAmong(withAdjusted(reading, play, ({ states }) => states));
}

/** The shortest longer period suggested for the sums of one question, where of one or more of them the periods are all that
 *  stands in the way: one that holds the facts of every sum, so that accepting it leaves none out; or where none does, one
 *  by which each of those that wait for it can be added. */
// canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
export function suggestedFor(state: SumsState, ctx: CallContext, taken: readonly Taken[]): Suggested | null {
  const needing = taken.filter((one) => one.isPeriodAlone);
  if (needing.length === 0) return null;
  const by = (some: readonly Taken[]) =>
    suggested(
      state,
      ctx,
      some.map(({ periods }) => periods),
    );
  return by(taken) ?? (needing.length < taken.length ? by(needing) : null);
}

/** Whether facts taken together may be summed. */
// canon:hbn2e5 — A total across axes is refused, and the refusal names the axis
// canon:rja616 — Transfers between funds are flagged when amounts are summed across a whole city
// canon:8ghvb1 — Undetermined is a first-class answer
export function summableOf(state: SumsState, ctx: CallContext, taken: Taken): Summable {
  const { chosen, leftOut, counted, waitsOn, periodUndetermined, differs, overlapping } = taken;
  if (differs.length > 0 || overlapping.length > 0 || (counted.length === 0 && waitsOn.length === 0))
    return { chosen, leftOut, summable: false, differs, overlapping, suggested: suggestedFor(state, ctx, [taken]) };
  if (periodUndetermined.length > 0 || waitsOn.length > 0)
    return { chosen, leftOut, summable: "undetermined", periodUndetermined, waitsOn };
  return {
    chosen,
    leftOut,
    summable: true,
    counted: counted.map(({ fact }) => fact.id),
    // By any state of the figure, since the one that counts may leave its sides open.
    transfersBetweenFunds: counted
      .filter(
        ({ figure, fact }) =>
          fact.kind === "transfer" && figure.fund("payer") !== null && figure.fund("payee") !== null,
      )
      .map(({ fact }) => fact.id),
  };
}

/** Why facts taken together have no sum, or `null` where they have one: `empty` where there are none; and where each is
 *  left out, since what it adjusts doesn't count, before one is for its period. */
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export function sumRefused<Empty extends string>(taken: Taken, empty: Empty): AmountCheckUndetermined | Empty | null {
  const { counted, leftOut, waitsOn, periodUndetermined, differs, overlapping } = taken;
  const [other] = differs.filter(({ axis }) => axis !== "period");
  if (other !== undefined) return sumRule.find(([field]) => field === other.axis)?.[1] ?? "sum_mixed_kind";
  if (overlapping.length > 0) return "sum_periods_overlap";
  if (differs.length > 0) return "sum_mixed_period";
  if (periodUndetermined.length > 0) return "period_undetermined";
  const [waits] = waitsOn;
  if (waits !== undefined) return NO_SUM_SINCE[waits.why] ?? empty;
  if (counted.length > 0) return null;
  const since = new Set(leftOut.map(({ why }) => NO_SUM_SINCE[why]));
  return since.has("nothing_counts") ? "nothing_counts" : ([...since].find((one) => one !== null) ?? empty);
}

/** The sum of the facts that count, or why there is none; no fact has no sum, never zero. A rounded figure widens the sum
 *  into a range where half its unit no longer holds every reading. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export function sumOf<Empty extends string>(
  taken: Taken,
  empty: Empty,
): Outcome<Figure, AmountCheckUndetermined | Empty> {
  const refused = sumRefused(taken, empty);
  if (refused !== null) return { ok: false, code: refused };
  let total: Figure | null = null;
  for (const { fact } of taken.counted) {
    const { asRead: _read, ...bare } = fact.figure;
    const next: ReturnType<typeof add> = total === null ? (bare as Figure) : add(total, bare as Figure);
    if ("ok" in next) return { ok: false, code: next.code };
    total = next;
  }
  return total === null ? { ok: false, code: empty } : { ok: true, value: total };
}
