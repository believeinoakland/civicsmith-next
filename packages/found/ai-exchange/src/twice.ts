// Asking twice and comparing (Bob, 31 December 2026: "Build it"), for work whose answers code can't prove wrong: two
// exchanges that don't know of each other, the second with its papers in another order; what both come to stands; and where
// they differ, one message more, which shows both readings and says of neither that it is at fault. Like the exchange that it
// is made of, it calls nobody, and its state is plain data.
import { type Finding, isFlaw } from "./codes.ts";
import {
  begin,
  type Ended,
  formOf,
  type Kind,
  type Limits,
  type Message,
  next,
  type Outcome,
  outcomeOf,
  type State,
  take,
  type Values,
} from "./exchange.ts";
import { type JsonValue, type Repair, readReply } from "./read.ts";

const BOTH = ["first", "second"] as const;
type Which = (typeof BOTH)[number];
type Third = {
  readonly value: JsonValue;
  readonly open: string | null;
  readonly fact: string | null;
  readonly findings: readonly Finding[];
};
/** A kind of work that is asked twice. */
export type TwiceKind = Kind & { readonly twice: NonNullable<Kind["twice"]> };
export type Twice = {
  /** What the order of the second one's papers was made from. */
  readonly seed: string;
  readonly first: State;
  readonly second: State;
  /** The elements on which the two differ, or `null` before they are compared. */
  readonly differ: readonly string[] | null;
  /** What waits for its reply. */
  readonly waits: readonly Message[];
  /** What came back on those that differ. */
  readonly third: { readonly [id: string]: Third } | null;
  readonly repairs: readonly Repair[];
  readonly ended: boolean;
};
export type TwiceOutcome = Omit<Outcome, "elements" | "ended"> & {
  readonly ended: Ended | "readings_differ";
  readonly elements: readonly {
    readonly id: string;
    readonly value: JsonValue;
    readonly open: string | null;
    /** What the chosen reading rests on that no source says. */
    readonly fact: string | null;
    readonly findings: readonly Finding[];
    readonly chosen: Which | "third";
    /** All that were given, whichever was chosen. */
    readonly readings: { readonly first: JsonValue; readonly second: JsonValue; readonly third?: JsonValue };
  }[];
};
/** What would stand after one asking, after two that were compared, and after the third: of the elements in `open` no answer
 *  is settled, and the first one's stands beside that. */
export type Stage = { readonly values: Values; readonly open: readonly string[]; readonly calls: readonly string[] };

/** A number that a text alone decides, as good as by chance. */
function markOf(text: string): number {
  let hash = 0x811c9dc5;
  for (const sign of text) hash = Math.imul(hash ^ (sign.codePointAt(0) ?? 0), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  return (hash ^ (hash >>> 16)) >>> 0;
}
/** The same things in another order, which a seed alone decides. */
export function inOtherOrder<T extends string>(all: readonly T[], seed: string): readonly T[] {
  const other = all
    .map((one, at) => ({ one, at, mark: markOf(`${seed}/${one}`) }))
    .sort((a, b) => a.mark - b.mark || a.at - b.at)
    .map(({ one }) => one);
  return other.every((one, at) => one === all[at]) ? [...all].reverse() : other;
}

const kindOf = (kind: TwiceKind, seed: string, which: Which): Kind =>
  which === "first" ? kind : kind.twice.inOrder(seed);
const waitsOf = (state: Pick<Twice, Which>): readonly Message[] =>
  BOTH.flatMap((which) => state[which].waits.map((one) => ({ ...one, id: `${which}/${one.id}` })));

export function beginTwice(kind: TwiceKind, seed: string): Twice {
  const [first, second] = BOTH.map((which) => next(kindOf(kind, seed, which), begin()).state) as [State, State];
  return {
    ...{ seed, first, second, differ: null, third: null, repairs: [], ended: false },
    waits: waitsOf({ first, second }),
  };
}

type Pair = { readonly first: Outcome["elements"][number]; readonly second: Outcome["elements"][number] };
function pairsOf(kind: TwiceKind, state: Twice): ReadonlyMap<string, Pair> {
  const [first, second] = BOTH.map((which) => outcomeOf(kindOf(kind, state.seed, which), state[which])?.elements ?? []);
  return new Map(
    (first ?? []).flatMap((one) => {
      const other = second?.find(({ id }) => id === one.id);
      return other === undefined ? [] : [[one.id, { first: one, second: other }] as const];
    }),
  );
}

/** Once both have come to their end: what both say stands, and the rest is asked once more. */
function compare(kind: TwiceKind, state: Twice): Twice {
  // Of one that only one of the two answered, there are no two readings to compare.
  const differing = [...pairsOf(kind, state)].filter(
    ([, { first, second }]) =>
      first.value !== null &&
      second.value !== null &&
      kind.twice.labelOf(first.value) !== kind.twice.labelOf(second.value),
  );
  const differ = differing.map(([id]) => id);
  if (differ.length === 0) return { ...state, differ, waits: [], ended: true };
  const readings = new Map(
    // In an order that the seed decides, and that tells nothing of whose each is. By their words alone the one that names more
    // would always stand first.
    differing.map(([id, pair]) => {
      const [one = "", two = ""] = BOTH.map((which) => kind.twice.sayOf(pair[which].value)).sort();
      return [id, markOf(`${state.seed}/${id}`) % 2 === 0 ? ([one, two] as const) : ([two, one] as const)];
    }),
  );
  const elements = kind.elements.filter(({ id }) => differ.includes(id));
  const said = `${kind.twice.asksThird(readings)}\n\n${formOf(elements, "afresh", kind.hasFacts)}`;
  const third: Message = {
    ...{ id: "third", purpose: "third", try: state.first.try + state.second.try + 1, way: "afresh" },
    ...{ told: kind.told, said, elements: differ },
  };
  return { ...state, differ, waits: [third] };
}

/** Takes the replies to all that waits. `limits.tries` holds for all calls together, the third asking among them. */
export function takeTwice(kind: TwiceKind, state: Twice, replies: ReadonlyMap<string, string>, limits: Limits): Twice {
  if (state.ended) return state;
  if (state.differ !== null) {
    const elements = kind.elements.filter(({ id }) => state.differ?.includes(id));
    const read = readReply(replies.get("third") ?? "", elements, true, kind.hasFacts);
    return {
      ...{ ...state, waits: [], ended: true },
      third: Object.fromEntries(
        [...read.items].map(([id, { value, open, fact, findings }]) => [id, { value, open, fact, findings }]),
      ),
      repairs: [...read.repairs, ...[...read.items.values()].flatMap(({ repairs }) => repairs)],
    };
  }
  let left = limits.tries - 1 - state.first.try - state.second.try;
  const taken = { first: state.first, second: state.second };
  for (const which of BOTH) {
    const before = state[which];
    const own = new Map(before.waits.map(({ id }) => [id, replies.get(`${which}/${id}`) ?? ""]));
    taken[which] = take(kindOf(kind, state.seed, which), before, own, { ...limits, tries: before.try + left });
    left -= taken[which].try - before.try;
  }
  const now: Twice = { ...state, ...taken, waits: waitsOf(taken) };
  return now.waits.length === 0 ? compare(kind, now) : now;
}

/** What it came to, or `null` before its end. */
export function outcomeOfTwice(kind: TwiceKind, state: Twice): TwiceOutcome | null {
  if (!state.ended) return null;
  const elements = [...pairsOf(kind, state)].map(([id, pair]): TwiceOutcome["elements"][number] => {
    const { first, second } = pair;
    const readings = { first: first.value, second: second.value };
    const third = state.third?.[id];
    const written = ({ value, open, fact, findings }: Pair["first"]) => ({ id, value, open, fact, findings });
    if (third === undefined) {
      const which = first.value === null && second.value !== null ? "second" : "first";
      return { ...written(pair[which]), chosen: which, readings };
    }
    const all = { ...readings, third: third.value };
    const isSettled =
      third.value !== null &&
      !third.findings.some(isFlaw) &&
      [first.value, second.value].some((one) => kind.twice.labelOf(one) === kind.twice.labelOf(third.value));
    const beside: readonly Finding[] = third.open === null ? [] : [{ code: "not_settled", words: third.open }];
    if (isSettled)
      return {
        ...{ id, value: third.value, open: third.open, fact: third.fact, findings: [{ code: "no_check" }, ...beside] },
        ...{ chosen: "third", readings: all },
      };
    const { value, open, fact, findings } = written(first);
    return {
      ...{ id, value, open: third.open ?? open, fact, chosen: "first", readings: all },
      findings: [{ code: "readings_differ" }, ...findings.filter(({ code }) => code !== "not_settled"), ...beside],
    };
  });
  const lacking = elements.filter(({ findings }) => findings.some(isFlaw)).map(({ id }) => id);
  const isOpen = elements.some(({ findings }) => findings.some(({ code }) => code === "readings_differ"));
  const ends = [state.first.ended, state.second.ended].filter((one) => one !== null);
  const repairs = [...state.first.repairs, ...state.second.repairs, ...state.repairs];
  return {
    ended: isOpen ? "readings_differ" : lacking.length === 0 ? "met" : (ends.find((one) => one !== "met") ?? "met"),
    tries: state.first.try + state.second.try + (state.third === null ? 0 : 1),
    ...{ elements, lacking },
    repairs: Object.fromEntries(
      [...new Set(repairs)].map((one) => [one, repairs.filter((each) => each === one).length]),
    ),
  };
}

/** The three ways, reckoned from one exchange, with the messages that each would have needed. */
export function stagesOf(kind: TwiceKind, state: Twice): { readonly [way in "one" | "two" | "three"]: Stage } | null {
  const outcome = outcomeOfTwice(kind, state);
  if (outcome === null) return null;
  const valuesOf = (from: (one: TwiceOutcome["elements"][number]) => JsonValue): Values =>
    new Map(outcome.elements.flatMap((one) => (from(one) === null ? [] : [[one.id, from(one)] as const])));
  const callsOf = (which: Which): readonly string[] =>
    Array.from({ length: state[which].try }, (_, n) => `${which}/try-${n + 1}`);
  const both = [...callsOf("first"), ...callsOf("second")];
  return {
    one: { values: valuesOf(({ readings }) => readings.first), open: [], calls: callsOf("first") },
    two: {
      values: valuesOf(({ readings }) => readings.first ?? readings.second),
      ...{ open: state.differ ?? [], calls: both },
    },
    three: {
      values: valuesOf(({ value }) => value),
      open: outcome.elements
        .filter(({ findings }) => findings.some(({ code }) => code === "readings_differ"))
        .map(({ id }) => id),
      calls: [...both, ...(state.third === null ? [] : ["third"])],
    },
  };
}
