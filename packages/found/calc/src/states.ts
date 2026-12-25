// The words for a figure's standing, for the resolution it is used at and for how figures are combined; and the one
// judgment of which state of a figure counts for a choice.
import type {
  Combining,
  Figure,
  FigureInvalid,
  FigureReading,
  FigureResolution,
  FigureStanding,
  StateChosen,
  StateCounted,
  StateGiven,
  StateLeftOutCode,
  StatesWait,
  StatesWaitCode,
} from "../contract.ts";
import { compareDecimals } from "./decimal.ts";
import { figureReading } from "./figures.ts";

export const figureStandings: readonly FigureStanding[] = Object.freeze([
  "partial",
  "preliminary",
  "final",
  "amended",
  "undetermined",
] as const);

export const resolutionOrigins: readonly FigureResolution["by"][] = Object.freeze([
  "natural",
  "asked",
  "accepted",
] as const);

export const combinings: readonly Combining[] = Object.freeze([
  "sum",
  "last",
  "first",
  "average",
  "highest",
  "lowest",
] as const);

export const stateChoices: readonly StateChosen["by"][] = Object.freeze(["latest", "standing", "state"] as const);

/** Whether two readings state one amount: nothing a figure says of itself tells them apart. */
export const sameAmount = (a: FigureReading, b: FigureReading): boolean =>
  compareDecimals(a.lo, b.lo) === 0 &&
  compareDecimals(a.hi, b.hi) === 0 &&
  a.precision === b.precision &&
  a.approximate === b.approximate &&
  a.unit === b.unit &&
  a.currency === b.currency;

/** Whether figures, all of them sound, state one amount. */
export function oneAmount(figures: readonly Figure[]): boolean {
  const readings = figures.map((figure) => figureReading(figure) as FigureReading);
  const [first] = readings;
  return first === undefined || readings.every((one) => sameAmount(first, one));
}

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function statesCounted<Id extends string>(
  states: readonly [StateGiven<Id>, ...StateGiven<Id>[]],
  chosen: StateChosen<Id> | null,
): StateCounted<Id> | StatesWait<Id> | FigureInvalid {
  for (const { figure } of states) {
    const read = figureReading(figure);
    if (!read.ok) return read;
  }
  type State = StateGiven<Id>;
  const isOneAmount = (some: readonly State[]) => oneAmount(some.map(({ figure }) => figure));
  const waits = (code: StatesWaitCode, among: readonly State[]): StatesWait<Id> => ({
    ok: false,
    code,
    among: among.map(({ id }) => id),
  });
  const counts = (met: readonly State[], why: StateLeftOutCode): StateCounted<Id> => {
    const [one, ...alike] = met as readonly [State, ...State[]];
    return {
      ok: true,
      counts: one.id,
      alike: alike.map(({ id }) => id),
      leftOut: states.filter((state) => !met.includes(state)).map(({ id }) => ({ state: id, why })),
    };
  };
  if (chosen === null) return isOneAmount(states) ? counts(states, "other_state") : waits("choice_needed", states);
  if (chosen.by === "latest") {
    const last = states.reduce((most, { place }) => Math.max(most, place ?? most), Number.NEGATIVE_INFINITY);
    // One out of order may be later than the last of those in order.
    const met = states.filter(({ place }) => place === null || place === last);
    if (!isOneAmount(met)) return waits("latest_untold", met);
    // Of one amount, the state known to be the latest stands for it where there is one.
    return counts(
      [...met].sort((a, b) => Number(a.place === null) - Number(b.place === null)),
      "earlier_state",
    );
  }
  const met = states.filter((state) =>
    chosen.by === "standing" ? state.standing === chosen.standing : state.id === chosen.state,
  );
  // Where every state says one amount there is nothing to choose.
  if (met.length === 0) return isOneAmount(states) ? counts(states, "other_state") : waits("choice_meets_none", states);
  if (!isOneAmount(met)) return waits("choice_meets_several", met);
  return counts(met, chosen.by === "standing" ? "other_standing" : "other_state");
}
