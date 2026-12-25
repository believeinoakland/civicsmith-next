// What a member chose for a sum, read from outside: which states count, which facts by themselves, and at which resolution.
import {
  type FigureResolution,
  type FigureStanding,
  figureStandings,
  type PeriodOver,
  resolutionOrigins,
} from "@civicsmith/found-calc";
import { civilPeriodUnits } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { SumChosen } from "../contract.ts";
import { oneOf } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { namedFault } from "./periods.ts";
import { idText, isObject, keysAre, LIST_MAX } from "./shapes.ts";
import { field, tells, timeFault } from "./told.ts";

type Refused = "arguments_malformed" | "vocabulary_unknown" | "period_malformed";
type Read<T> = Outcome<T, Refused, OffendingItems>;

/** Nothing chosen: every figure by the one state it has, at its own period. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export const NOTHING_CHOSEN: SumChosen = { states: null, facts: [], resolution: { by: "natural" } };

function readStates(value: unknown): Read<SumChosen["states"]> {
  if (value === null) return accept(null);
  if (!isObject(value) || typeof value.by !== "string") return refuse("arguments_malformed");
  if (value.by === "latest") return keysAre(value, ["by"]) ? accept({ by: "latest" }) : refuse("arguments_malformed");
  // One state by itself is chosen among `facts`.
  if (value.by !== "standing") return refuse("vocabulary_unknown", tells(field("state_chosen")));
  if (!keysAre(value, ["by", "standing"])) return refuse("arguments_malformed");
  return oneOf<FigureStanding>(figureStandings, value.standing)
    ? accept({ by: "standing", standing: value.standing })
    : refuse("vocabulary_unknown", tells(field("standing")));
}

function readOver(value: unknown): Read<PeriodOver> {
  if (!isObject(value) || typeof value.unit !== "string") return refuse("arguments_malformed");
  const { unit, body, start, end } = value;
  if (unit === "named") {
    if (!keysAre(value, ["unit", "start", "end"]) || typeof start !== "string" || typeof end !== "string")
      return refuse("arguments_malformed");
    const wrong = namedFault(start, end);
    return wrong === null
      ? accept({ unit, start, end })
      : refuse("period_malformed", tells(field("period_asked"), timeFault(wrong)));
  }
  if (!oneOf(civilPeriodUnits, unit)) return refuse("vocabulary_unknown", tells(field("period_asked")));
  if (unit === "fiscal_year")
    return keysAre(value, ["unit", "body"]) && typeof body === "string" && body.trim() !== ""
      ? accept({ unit, body })
      : refuse("arguments_malformed");
  return keysAre(value, ["unit"]) ? accept({ unit }) : refuse("arguments_malformed");
}

function readResolution(value: unknown): Read<FigureResolution> {
  if (value === null) return accept({ by: "natural" });
  if (!isObject(value) || typeof value.by !== "string") return refuse("arguments_malformed");
  const { by } = value;
  if (!oneOf(resolutionOrigins, by)) return refuse("vocabulary_unknown", tells(field("resolution")));
  if (by === "natural") return keysAre(value, ["by"]) ? accept({ by }) : refuse("arguments_malformed");
  if (!keysAre(value, ["by", "over"])) return refuse("arguments_malformed");
  const over = readOver(value.over);
  return over.ok ? accept({ by, over: over.value }) : over;
}

/** What was chosen for a sum, from outside; `null` for nothing. Whether a fact chosen by itself is a state of a figure
 *  that the question reads is for the question to say. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export function readChosen(value: unknown): Read<SumChosen> {
  if (value === null || value === undefined) return accept(NOTHING_CHOSEN);
  if (!isObject(value) || !keysAre(value, ["states", "facts", "resolution"])) return refuse("arguments_malformed");
  const { facts } = value;
  if (!Array.isArray(facts) || facts.length > LIST_MAX || facts.some((one) => idText(one) === null))
    return refuse("arguments_malformed");
  const states = readStates(value.states);
  if (!states.ok) return states;
  const resolution = readResolution(value.resolution);
  if (!resolution.ok) return resolution;
  return accept({
    states: states.value,
    facts: [...new Set(facts as MoneyFactId[])],
    resolution: resolution.value,
  });
}
