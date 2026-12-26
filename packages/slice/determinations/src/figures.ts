// How a figure reads, and whether it moved since a member named it or last looked: the only place that asks a
// calculation or a money fact for either. Nothing is computed here.
import type { FigureStanding } from "@civicsmith/found-calc";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CalculationForCase, type CalculationId, calculationForCase } from "@civicsmith/substrate-analysis";
import { factOf, type MoneyFactId, type StandingPlaced, standingsPlaced, statesOf } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import type { FigureNow } from "./forms.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

// ---- what stood ----

/** What a pin holds, read by the sight of the whole record: whether a calculation was stale, `null` where that can't be
 *  read; or a fact's withdrawal, all that is said of its standing, that which holds first the first, and the other states
 *  of its figure. */
type Stood =
  | { readonly stale: boolean | null }
  | { readonly withdrawn: boolean; readonly standings: readonly StandingPlaced[]; readonly states: readonly string[] };
const pinned = (stood: Stood): C.FigurePin => canonicalJson(stood as JsonValue) as C.FigurePin;
/** A pin is made here alone, so one that doesn't read is a defect and throws. */
const readPin = (pin: C.FigurePin): Stood => JSON.parse(pin) as Stood;

/** The name by which a figure is pinned: the id of what it is from, which says by its prefix which of the two. */
export const figureName = (from: C.FigureFrom): string => ("calculation" in from ? from.calculation : from.fact);

type SeesDocument = (one: StandingPlaced) => boolean;
/** The standing that a call reads among those said: the first that it sees. */
const standingRead = (all: readonly StandingPlaced[], sees: SeesDocument): string => {
  const first = all.find(sees);
  return canonicalJson(first === undefined ? ["undetermined", "not_read"] : [first.standing, first.why]);
};
/** The other states of a fact's figure that a call sees. */
function otherStates(state: State, ctx: CallContext, fact: string): readonly string[] {
  const [held] = statesOf(state.given.money, ctx, [fact as MoneyFactId]).held;
  return (held?.states ?? []).map((one) => one.fact as string).filter((id) => id !== fact);
}
const isStale = (read: CalculationForCase): boolean => read.calculation.status === "stale";

/** What stands of a figure now, by the sight of the whole record. */
export function figurePin(state: State, from: C.FigureFrom): C.FigurePin {
  const whole = state.given.whole();
  if ("calculation" in from) {
    const read = calculationForCase(state.given.analysis, whole, from.calculation);
    return pinned({ stale: read.ok ? isStale(read.value) : null });
  }
  const fact = factOf(state.given.money, whole, from.fact);
  if (!fact.ok) return pinned({ withdrawn: true, standings: [], states: [] });
  return pinned({
    withdrawn: fact.value.withdrawn !== null,
    standings: standingsPlaced(state.given.money, whole, fact.value.id),
    states: [...otherStates(state, whole, from.fact)].sort(),
  });
}

/** What a call is told that moved of a figure since a pin: that its calculation became stale; or that the fact was
 *  withdrawn, came to read another standing, or was said to have other states, by those. Each goes by what the call sees
 *  alone: of the standing, by what it reads now of those said and what it would have read of those pinned. */
type Moves = {
  readonly stale: boolean;
  readonly withdrawn: boolean;
  readonly standing: boolean;
  readonly states: readonly string[];
};
const NOT_MOVED: Moves = Object.freeze({ stale: false, withdrawn: false, standing: false, states: [] });
function factMoves(
  was: Stood | null,
  now: Stood,
  read: { readonly isWithdrawn: boolean; readonly states: readonly string[]; readonly sees: SeesDocument },
): Moves {
  if (was === null || !("states" in was) || !("states" in now)) return NOT_MOVED;
  return {
    stale: false,
    withdrawn: read.isWithdrawn && !was.withdrawn,
    standing: standingRead(now.standings, read.sees) !== standingRead(was.standings, read.sees),
    states: read.states.filter((other) => !was.states.includes(other)),
  };
}
const isMoved = ({ stale, withdrawn, standing, states }: Moves): boolean =>
  stale || withdrawn || standing || states.length > 0;
/** What is pinned of a figure by a member who looked at it as `was` had it: what stands now of whatever they see, and as
 *  it was of the rest. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function settled(was: Stood | null, now: Stood, moves: Moves, sees: SeesDocument): Stood {
  if (was === null) return now;
  if ("stale" in was) return "stale" in now && now.stale === true && was.stale !== true && !moves.stale ? was : now;
  if (!("states" in now)) return now;
  return {
    withdrawn: was.withdrawn || moves.withdrawn,
    standings: [...was.standings.filter((one) => !sees(one)), ...now.standings.filter(sees)].sort(
      (one, other) => other.place - one.place,
    ),
    states: [...was.states, ...moves.states].sort(),
  };
}

// ---- as it is read ----

/** What stands behind a calculation's result, with its result and what it is out of. */
export type CalculationRead = C.Behind & {
  readonly value: C.FigureRead["value"];
  readonly outOf: C.FigureRead["value"];
  readonly grade: C.FigureRead["grade"];
};
const UNREAD: CalculationRead = Object.freeze({
  chosen: null,
  standings: null,
  stale: null,
  value: null,
  outOf: null,
  grade: null,
});
/** A calculation as a call reads it; one it can't read has `null` for all that its result would say. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function calculationRead(
  state: State,
  ctx: CallContext,
  id: string,
): Outcome<CalculationRead, "calculation_unknown" | "calculation_stale"> {
  const read = calculationForCase(state.given.analysis, ctx, id);
  if (!read.ok) return refuse(read.code);
  const { results, terms, grade } = read.value.calculation;
  const told = new Set<string>();
  for (const { standings } of results.figures ?? [])
    for (const [standing, count] of Object.entries(standings)) if (count > 0) told.add(standing);
  return accept({
    chosen: terms.figures,
    standings: results.figures === null ? null : ([...told].sort() as readonly FigureStanding[]),
    stale: isStale(read.value),
    value: results.value,
    outOf: results.denominator === null ? null : { figure: results.denominator },
    grade: grade.grade,
  });
}
export const calculationUnread = (): CalculationRead => UNREAD;

const NOTHING: C.FigureRead = Object.freeze({ from: null, value: null, grade: null });

/** It moved when its calculation became stale; or when the fact was withdrawn, came to read another standing, or was
 *  said to have another state (`Moves`). `pin` is of what this call was told, where it moved since `stood`. */
// canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
export const figureNow: FigureNow = (eyes, from, stood) => {
  const { state, ctx } = eyes;
  const now = readPin(figurePin(state, from));
  const was = stood === null ? null : readPin(stood);
  /** With no `sees` the call sees nothing of the figure, and settles nothing. */
  const answer = (figure: C.FigureRead, moves: Moves = NOT_MOVED, sees: SeesDocument = () => false) =>
    accept({ figure, moved: isMoved(moves), pin: pinned(settled(was, now, moves, sees)) });
  if (eyes.tellsOfSource(figureName(from))) return answer(NOTHING);

  if ("calculation" in from) {
    const read = calculationRead(state, ctx, from.calculation);
    if (!read.ok && stood === null) return refuse(read.code);
    if (!read.ok && read.code === "calculation_unknown") return answer(NOTHING);
    const { value, grade, chosen, standings, stale } = read.ok ? read.value : UNREAD;
    const calculation = from.calculation as CalculationId;
    const hasGoneStale = was !== null && "stale" in was && was.stale !== true && stale === true;
    const figure = { from: { calculation, chosen, standings, stale }, value, grade };
    return answer(figure, { ...NOT_MOVED, stale: hasGoneStale });
  }

  const read = factOf(state.given.money, ctx, from.fact);
  if (!read.ok) return stood === null ? refuse("fact_unknown") : answer(NOTHING);
  const fact = read.value;
  const isWithdrawn = fact.withdrawn !== null;
  if (isWithdrawn && stood === null) return refuse("fact_withdrawn");
  const others = otherStates(state, ctx, from.fact);
  const told = others.filter((other) => !eyes.tellsOfSource(other));
  const figure: C.FigureRead = {
    from: {
      fact: fact.id,
      standing: fact.standing.standing,
      why: "why" in fact.standing ? fact.standing.why : null,
      otherStates: told.length > 0 ? "held" : others.length > 0 ? "withheld" : "none_said",
    },
    value: isWithdrawn ? null : { figure: fact.figure },
    grade: isWithdrawn ? null : fact.grade.reading,
  };
  const sees: SeesDocument = ({ document }) => document === null || eyes.sees(document);
  return answer(figure, factMoves(was, now, { isWithdrawn, states: told, sees }), sees);
};
