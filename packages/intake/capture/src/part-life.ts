// The life of a page's part, as one table: where one may stand, what may happen to it there, and for each of these where
// it then stands and what its counts become. The plan of a page is one for all of its requests, and so is its next part:
// who is at that one, and what is counted of it, is said of the part and of no request. Nothing here reads or writes:
// `plan.ts` does what a line says, and is the one place that does. A test walks every line.
import type { NewPart, PartAtRow } from "./tables.ts";

/** Where a part stands that the plan is to bring in.
 *  - `to_come`: nobody is at it.
 *  - `asked`: a call has its claim, or had it and left no word: the claim then runs out by itself.
 *  - `held`, `not_held`: it is settled, for good.
 *
 *  A part that only a stylesheet names, and one that is no part to ask for, never stand here: the first is in no row
 *  until that stylesheet has come, and the second is told as not held from its page's filing on. */
export type PartPlace = "to_come" | "asked" | "held" | "not_held";

/** What is counted of a part, and how many times are the last. All of it goes as the part is settled. */
export const PART_LIMITS = {
  /** Calls that took it up, in a row, and left no word of it. */
  begun: 3,
  /** The browser's stops at it. */
  stopped: 3,
  /** Times the team's files were away as its bytes were to be read, or kept. */
  store: 3,
} as const;
export type PartCount = keyof typeof PART_LIMITS;
/** What is known of a part that isn't settled. */
export type PartAt = Pick<PartAtRow, "claim_mark" | "claim_until" | "tries">;
export const NOBODY_AT: PartAt = { claim_mark: null, claim_until: null, tries: null };
const countOf = ({ tries }: PartAt, count: PartCount): number => tries?.[count] ?? 0;
const isLast = (at: PartAt, count: PartCount): boolean => countOf(at, count) + 1 >= PART_LIMITS[count];

/** What is written of a part that is settled. */
export type PartSettled = Omit<NewPart, "document" | "seq" | "address" | "address_norm">;
type Nothing = Readonly<Record<never, never>>;
/** What each event brings with it. `settles`: what is told of the part where this settles it, by its address. */
export type PartGiven = {
  taken: Pick<PartAt, "claim_mark" | "claim_until"> & { readonly settles: PartTold };
  kept: { readonly settles: PartTold };
  lost: { readonly settles: PartTold };
  let_go: Nothing;
  put_down: Nothing;
  broke_off: Nothing;
  browser_stopped: Nothing;
  store_away: Nothing;
  closed: { readonly settles: PartTold };
};
export type PartTold = { readonly address: string; readonly part: PartSettled };
export type PartHappening = keyof PartGiven;
type Any = Partial<Pick<PartAt, "claim_mark" | "claim_until">> & { readonly settles?: PartTold };

const PART_FACTS = {
  /** The call that has the claim may be at it still. */
  // canon:amzw46 — A claim carries its time and expires by itself
  claim_runs: ({ claim_until }, _given, now) => claim_until !== null && Date.parse(claim_until) > now,
  begun_enough: (at) => countOf(at, "begun") >= PART_LIMITS.begun,
  stopped_last: (at) => isLast(at, "stopped"),
  store_last: (at) => isLast(at, "store"),
  has_file: (_at, { settles }) => settles?.part.capture != null,
} satisfies Readonly<Record<string, (at: PartAt, given: Any, now: number) => boolean>>;

/** One line: from any of these places, and where the facts hold, to another. */
export type PartLine = {
  readonly from: readonly PartPlace[];
  readonly when?: readonly (keyof typeof PART_FACTS)[];
  /** `same`: whoever is at it goes on with it. */
  readonly to: PartPlace | "same";
  /** What each count becomes: one more, or none. `back`: one less, as it was before it was
   *  taken up. `all`: every one is none. What isn't named stays as it is. */
  readonly counts?: Readonly<Partial<Record<PartCount, "up" | "back" | "none">>> | "all";
};
const SETTLED = { counts: "all" } as const;
const OPEN = ["to_come", "asked"] as const;

/** The table. Of the lines of one event the first that fits is taken; where none fits, the event can't be. */
export const PART_LIFE = {
  /** A call would take it up. It is counted before the source is asked, or what is held is read: where that ends this
   *  very call, nothing else ever says so. Begun so often, it is settled without being read: as held where a rendering
   *  of the page loaded it. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:mqs8ht — A failed supporting file is recorded as failed
  taken: {
    yields: { from: ["asked"], when: ["claim_runs"], to: "same" },
    loaded: { from: OPEN, when: ["begun_enough", "has_file"], to: "held", ...SETTLED },
    given_up: { from: OPEN, when: ["begun_enough"], to: "not_held", ...SETTLED },
    begins: { from: OPEN, to: "asked", counts: { begun: "up" } },
  },
  kept: { held: { from: ["asked"], to: "held", ...SETTLED } },
  lost: { told: { from: ["asked"], to: "not_held", ...SETTLED } },
  /** What stood in the way says nothing of the part: a host or a browser that holds back, a login, the order, the
   *  page's own visit; or the request whose call it was brings it in no more. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  let_go: { free: { from: ["asked"], to: "to_come", counts: { begun: "none" } } },
  /** The page itself is to be asked for, or visited, before the part can be. What ends the call there is counted of the
   *  request, and nothing of it says anything of the part, which the call then takes up again. */
  put_down: { free: { from: ["asked"], to: "to_come", counts: { begun: "back" } } },
  /** The call threw at it: that it was begun stays counted. */
  broke_off: { free: { from: ["asked"], to: "to_come" } },
  /** The last time, whoever is at it settles it. */
  browser_stopped: {
    last: { from: ["asked"], when: ["stopped_last"], to: "same", counts: { stopped: "up" } },
    again: { from: ["asked"], to: "to_come", counts: { begun: "none", stopped: "up" } },
  },
  /** The last time, whoever is at it asks the source for what was to be read here, or settles what came. What came was
   *  carried whole, so the browser's stops before it are not in a row with those after it. */
  store_away: {
    last: { from: ["asked"], when: ["store_last"], to: "same", counts: { store: "up" } },
    again: { from: ["asked"], to: "to_come", counts: { begun: "none", stopped: "none", store: "up" } },
  },
  /** Nobody brings in the page's parts any more. */
  // canon:mqs8ht — A failed supporting file is recorded as failed
  closed: {
    loaded: { from: OPEN, when: ["has_file"], to: "held", ...SETTLED },
    given_up: { from: OPEN, to: "not_held", ...SETTLED },
  },
} as const satisfies { readonly [E in PartHappening]: Readonly<Record<string, PartLine>> };

/** The event's line that fits, and what is then known of the part, `null` for nothing: it is settled, or nobody is at it
 *  and nothing is counted. */
export type PartMoved = { readonly name: string; readonly line: PartLine; readonly to: PartAt | null };

/** What an event makes of a part as it stands, or `null` where the table has no line for that. */
export function movePart<E extends PartHappening>(
  at: PartAt,
  place: PartPlace,
  event: E,
  given: PartGiven[E],
  now: number,
): PartMoved | null {
  const lines: Readonly<Record<string, PartLine>> = PART_LIFE[event];
  const brought: Any = given;
  const found = Object.entries(lines).find(
    ([, { from, when = [] }]) => from.includes(place) && when.every((fact) => PART_FACTS[fact](at, brought, now)),
  );
  if (found === undefined) return null;
  const [name, line] = found;
  if (line.to === "held" || line.to === "not_held") return { name, line, to: null };
  const tries: Record<string, number> = line.counts === "all" ? {} : { ...at.tries };
  for (const [count, becomes] of Object.entries(line.counts === "all" ? {} : (line.counts ?? {}))) {
    const is = becomes === "none" ? 0 : (tries[count] ?? 0) + (becomes === "up" ? 1 : -1);
    if (is > 0) tries[count] = is;
    else delete tries[count];
  }
  const counted = Object.keys(tries).length === 0 ? null : tries;
  const { claim_mark, claim_until } = line.to === "same" ? at : line.to === "asked" ? brought : NOBODY_AT;
  if (claim_mark == null && counted === null) return { name, line, to: null };
  return { name, line, to: { claim_mark: claim_mark ?? null, claim_until: claim_until ?? null, tries: counted } };
}
