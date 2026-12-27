// The facts of one question, each with the figure it states: its other states, asked for or not, and what the
// adjustments among them adjust. All of it is asked of money in one call, which alone says which facts are one figure;
// here is only what may be read off the states taken together.
import { bounds } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import {
  type AccountingPeriod,
  type Basis,
  type DebtPart,
  type FactsGiven,
  type FigureState,
  factOf,
  type MoneyFact,
  type MoneyFactId,
  type StatesAnswered,
  statesOf,
} from "@civicsmith/substrate-money";
import { isSettled, type Placed } from "./periods.ts";
import type { SumsState } from "./state.ts";

/** One state of a figure, with its fact. */
export type StateRead = { readonly fact: MoneyFact; readonly state: FigureState };

/** One figure as the call sees it: its standing states, in id order; none where its only fact is withdrawn. What is read
 *  off them is worked out once, since a detector asks it of every figure held, again and again. What one state leaves
 *  open, another may state, one that is answered apart (`apart`) too, and no two of them differ in it. */
export class Stated {
  readonly states: readonly StateRead[];
  readonly ids: readonly MoneyFactId[];
  /** The figure's other states, where some are answered apart: not this one's to add, but a choice is among them too. */
  readonly apart: readonly StateRead[];
  readonly #isSettled: (period: Placed) => boolean;
  #period: AccountingPeriod | null | undefined;
  #periodKey: string | null | undefined;

  constructor(states: readonly StateRead[], isSettled: (period: Placed) => boolean, apart: readonly StateRead[] = []) {
    this.states = states;
    this.apart = apart;
    this.ids = states.map(({ fact }) => fact.id);
    this.#isSettled = isSettled;
  }

  /** The first of what the states say of something, where any says it. */
  #firstSaid<T>(said: (fact: MoneyFact) => T | null): T | null {
    for (const { fact } of [...this.states, ...this.apart]) {
      const value = said(fact);
      if (value !== null) return value;
    }
    return null;
  }

  get basis(): Basis {
    return this.#firstSaid(({ basis }) => (basis === "undetermined" ? null : basis)) ?? "undetermined";
  }

  get debtPart(): DebtPart | null {
    return this.#firstSaid(({ debtPart }) => debtPart);
  }

  /** The figure's period: one that is placed, and whose bounds are known, before any other. */
  get period(): AccountingPeriod | null {
    this.#period ??=
      this.#firstSaid(({ period }) => (period.period !== null && this.#isSettled(period.period) ? period : null)) ??
      this.#firstSaid(({ period }) => (period.period !== null ? period : null)) ??
      this.#firstSaid(({ period }) => period);
    return this.#period;
  }

  /** Whether the period is placed, and its bounds are known. */
  get isSettled(): boolean {
    const period = this.period?.period ?? null;
    return period !== null && this.#isSettled(period);
  }

  /** The period as one text: the instants it covers, where its bounds are known; else as it is written; `null` where it
   *  isn't placed. */
  get periodKey(): string | null {
    if (this.#periodKey !== undefined) return this.#periodKey;
    const period = this.period?.period ?? null;
    const covers = period === null ? null : bounds(period);
    this.#periodKey =
      period === null || covers === null
        ? null
        : this.isSettled && !("refused" in covers)
          ? `${covers.earliest}/${covers.latest}`
          : JSON.stringify([period.value, period.precision, period.zone]);
    return this.#periodKey;
  }

  /** The figure without some of its states, and one of those by themselves. */
  parted(apart: ReadonlySet<string>): readonly [Stated, Stated] {
    const gone = this.states.filter(({ fact }) => apart.has(fact.id));
    const kept = this.states.filter((one) => !gone.includes(one));
    return [new Stated(kept, this.#isSettled, gone), new Stated(gone, this.#isSettled, kept)];
  }

  /** The fund that the figure names as payer or payee. */
  fund(side: "payer" | "payee"): string | null {
    return this.#firstSaid((fact) => {
      const party = fact[side];
      return party.stated ? party.fund : null;
    });
  }

  /** The entity that the figure names as payer or payee, or else the fund. */
  end(side: "payer" | "payee"): string | null {
    return this.#firstSaid((fact) => {
      const party = fact[side];
      return party.stated ? (party.entity ?? party.fund) : null;
    });
  }
}

export const byId = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => byId(a.document, b.document));
}

export class Reading {
  readonly #state: SumsState;
  readonly #ctx: CallContext;
  readonly #facts = new Map<string, MoneyFact | null>();
  readonly #figures = new Map<string, Stated>();
  /** For each of the facts that may state one payment with another, though nobody has said whether they do, all that
   *  hang together so. */
  readonly #unsaid: ReadonlyMap<string, StatesAnswered["unsaid"][number]>;
  /** Whether the call may not see something that an answer over these facts turns on. It is told to no caller. */
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  readonly isUnseen: boolean;
  /** The facts whose sight the answer turns on: those given, the other states of their figures, and what any of these
   *  adjusts. */
  readonly restsOn: readonly MoneyFactId[];
  readonly #held: StatesAnswered["held"];
  readonly #gone: readonly RemovedNote[];

  /** Given with facts that were asked for by what they concern: whether one of those is unseen, and what the call is told
   *  went of them. */
  constructor(
    state: SumsState,
    ctx: CallContext,
    given: readonly MoneyFact[],
    { unseen = false, removed = [] }: Partial<Pick<FactsGiven, "unseen" | "removed">> = {},
  ) {
    this.#gone = removed;
    this.#state = state;
    this.#ctx = ctx;
    for (const fact of given) this.#facts.set(fact.id, fact);
    let asked = this.withAdjusted(given.map(({ id }) => id));
    let answered = statesOf(state.money, ctx, asked);
    for (;;) {
      // Another state may be one payment with a fact that the one asked for isn't, and may adjust what that one doesn't.
      const states = answered.held.flatMap((held) => held?.states ?? []).map(({ fact }) => fact);
      const more = this.withAdjusted([...asked, ...states]);
      if (more.length === asked.length) break;
      asked = more;
      answered = statesOf(state.money, ctx, asked);
    }
    const settled = new Map<string, boolean>();
    const isKnown = (period: Placed): boolean => {
      const written = JSON.stringify([period.value, period.precision, period.zone]);
      const answer = settled.get(written) ?? isSettled(period);
      settled.set(written, answer);
      return answer;
    };
    const known = new Map<string, Stated>();
    for (const [at, id] of asked.entries()) {
      const states = (answered.held[at]?.states ?? [])
        .flatMap((one) => {
          const fact = this.#fact(one.fact);
          return fact === null ? [] : [{ fact, state: one }];
        })
        .sort((a, b) => byId(a.fact.id, b.fact.id));
      const key = states[0]?.fact.id ?? id;
      const figure = known.get(key) ?? new Stated(states, isKnown);
      known.set(key, figure);
      for (const one of [id, ...figure.ids]) this.#figures.set(one, figure);
    }
    this.#unsaid = new Map(answered.unsaid.flatMap((group) => group.map((id) => [id, group] as const)));
    this.isUnseen = unseen || answered.unseen;
    this.restsOn = asked;
    this.#held = answered.held;
  }

  /** What the call is told went of the facts asked for, which count no more; and of these facts' standings and of what was
   *  said of their figures' states, by which it was told which of them count. It is for the answer to one call, and for nothing that a detector keeps. */
  // canon:tnxf4b — The removal of cited material is never silent
  get removed(): readonly RemovedNote[] {
    return oneEach([
      ...this.#gone,
      ...this.#held.flatMap((held) => [
        ...(held?.removed ?? []),
        ...(held?.states ?? []).flatMap(({ standingRemoved }) => standingRemoved),
      ]),
    ]);
  }

  #fact(id: string): MoneyFact | null {
    const known = this.#facts.get(id);
    if (known !== undefined) return known;
    const read = factOf(this.#state.money, this.#ctx, id);
    const fact = read.ok ? read.value : null;
    this.#facts.set(id, fact);
    return fact;
  }

  /** The facts named, and what each adjusts, at any depth. */
  withAdjusted(ids: readonly MoneyFactId[]): readonly MoneyFactId[] {
    const all = new Set<MoneyFactId>(ids);
    // A set goes on over what is added to it as it is gone through.
    for (const id of all) {
      const adjusted = this.#fact(id)?.adjusts ?? null;
      if (adjusted !== null) all.add(adjusted);
    }
    return [...all];
  }

  /** The figure a fact states, or `null` where the call may not see the fact. */
  figureOf(id: string): Stated | null {
    return this.#fact(id) === null ? null : (this.#figures.get(id) ?? null);
  }

  /** A fact that was read, withdrawn or not, or `null` where the call may not see it. */
  fact(id: string): MoneyFact | null {
    return this.#fact(id);
  }

  /** The figures that the facts named state, each once. */
  figuresOf(ids: readonly string[]): readonly Stated[] {
    return [...new Set(ids.flatMap((id) => this.figureOf(id) ?? []))];
  }

  /** Answers some states apart from the figures that they are of, each of which stands by the rest from now on. */
  setApart(ids: readonly MoneyFactId[]): void {
    const apart = new Set<string>(ids);
    for (const figure of this.figuresOf(ids))
      for (const part of figure.parted(apart)) for (const id of part.ids) this.#figures.set(id, part);
  }

  /** Of the states of the figures named, those that may state one payment, in groups, judged among themselves: of two that
   *  are held together only by a third, nothing is left unsaid where that one isn't asked about. */
  unsaidAmong(figures: Iterable<Stated>): readonly (readonly MoneyFactId[])[] {
    if (this.#unsaid.size === 0) return [];
    const asked = new Map<readonly MoneyFactId[], MoneyFactId[]>();
    for (const { ids } of figures)
      for (const id of ids) {
        const group = this.#unsaid.get(id);
        if (group === undefined) continue;
        const some = asked.get(group);
        if (some === undefined) asked.set(group, [id]);
        else some.push(id);
      }
    return [...asked].flatMap(([group, some]) => {
      if (some.length === group.length) return [group];
      return some.length < 2 ? [] : statesOf(this.#state.money, this.#ctx, some).unsaid;
    });
  }
}
