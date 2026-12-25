// What a member chose of a calculation's figures, and what they read of a figure they cite: each read from outside, or
// from what is held; and whether a recipe does what the terms say of it.
import {
  type Combining,
  checkRecipe,
  combinings,
  type FigureStanding,
  figureStandings,
  type PeriodOver,
  type Recipe,
} from "@civicsmith/found-calc";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import type { FigureSaid, FiguresChosen, RefusedPart, Terms } from "../contract.ts";
import { allOf } from "./figures.ts";
import { dateTimeOf, idText, isObject, json, keysAre, memberText } from "./shapes.ts";

/** What holds where a member said nothing: each figure stands for its own period, and no state is chosen. */
// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
export const NOTHING_CHOSEN: FiguresChosen = Object.freeze({
  resolution: Object.freeze({ by: "natural" }),
  combining: null,
  states: null,
  named: Object.freeze([]),
});

/** What was chosen of a held calculation's figures, or `null` for one made before it was asked: that one is worked out
 *  again as it was made, with none of its figures judged. */
export const chosenHeld = (row: Row): FiguresChosen | null =>
  json<{ readonly figures?: FiguresChosen }>(row.terms).figures ?? null;

/** A held calculation's terms, whenever it was made. Nobody was asked of a workbook's figures, and nothing is said of
 *  what its formulas make of them. */
export const termsHeld = (row: Row): Terms => ({
  ...json<Terms>(row.terms),
  figures: chosenHeld(row) ?? (row.workbook === null ? NOTHING_CHOSEN : null),
});

/** Whether a value is a period that figures may be combined over, by the grammar's own check of a grouping. */
const isOver = (value: unknown): value is PeriodOver =>
  isObject(value) &&
  checkRecipe({
    method: "bio-calc/2",
    inputs: [{ name: "rows", kind: "table" }],
    steps: [{ as: "over", op: "group", from: "rows", by: [], over: value, measure: { op: "count" } }],
    output: "over",
  }).ok;

/** What is wrong with a choice given: its form, or which part of it. */
type ChoiceFault =
  | "arguments_malformed"
  | { readonly code: "date_malformed" | "vocabulary_unknown"; readonly field: RefusedPart }
  | { readonly code: "recipe_refused"; readonly reason: RefusedPart };

/** What is chosen, from outside: whatever is left out isn't chosen. */
export function choiceOf(value: unknown): FiguresChosen | { readonly fault: ChoiceFault } {
  const fault = (one: ChoiceFault) => ({ fault: one });
  if (value === undefined || value === null) return NOTHING_CHOSEN;
  if (!isObject(value) || !keysAre(value, [], ["resolution", "combining", "states", "named"]))
    return fault("arguments_malformed");
  const combining = value.combining ?? null;
  if (combining !== null && !(combinings as readonly unknown[]).includes(combining))
    return fault({ code: "vocabulary_unknown", field: "combining" });
  const named = value.named ?? [];
  if (!Array.isArray(named) || !named.every((one) => idText(one) !== null) || new Set(named).size !== named.length)
    return fault("arguments_malformed");
  const states = value.states ?? null;
  if (states !== null) {
    if (!isObject(states)) return fault("arguments_malformed");
    const isLatest = states.by === "latest" && keysAre(states, ["by"]);
    if (!isLatest && !(states.by === "standing" && keysAre(states, ["by", "standing"])))
      return fault("arguments_malformed");
    if (!isLatest && !figureStandings.includes(states.standing as FigureStanding))
      return fault({ code: "vocabulary_unknown", field: "state_chosen" });
  }
  const resolution = value.resolution ?? NOTHING_CHOSEN.resolution;
  if (!isObject(resolution)) return fault("arguments_malformed");
  const isNatural = resolution.by === "natural" && keysAre(resolution, ["by"]);
  if (!isNatural) {
    if (!["asked", "accepted"].includes(String(resolution.by)) || !keysAre(resolution, ["by", "over"]))
      return fault("arguments_malformed");
    if (!isOver(resolution.over)) return fault({ code: "date_malformed", field: "resolution" });
  }
  if (isNatural && combining !== null) return fault({ code: "recipe_refused", reason: "resolution_differs" });
  return {
    resolution: resolution as unknown as FiguresChosen["resolution"],
    combining: combining as Combining | null,
    states: states as FiguresChosen["states"],
    named: named as readonly string[],
  };
}

/** What a member read of a figure they cite, from outside, or `undefined` where it isn't of its form. */
export function saidOfFigure(value: unknown): FigureSaid | null | undefined {
  if (value === undefined || value === null) return null;
  if (!isObject(value) || !keysAre(value, ["measures", "period", "standing"])) return undefined;
  const measures = value.measures === null ? null : memberText(value.measures);
  const period = value.period === null ? null : dateTimeOf(value.period);
  if ((measures === null && value.measures !== null) || (period === null && value.period !== null)) return undefined;
  const said = value.standing;
  if (!isObject(said) || !figureStandings.includes(said.standing as FigureStanding)) return undefined;
  if (said.standing === "undetermined")
    return keysAre(said, ["standing"]) ? { measures, period, standing: { standing: "undetermined" } } : undefined;
  const words = keysAre(said, ["standing", "words"]) ? memberText(said.words) : null;
  if (words === null) return undefined;
  return { measures, period, standing: { standing: said.standing as Exclude<FigureStanding, "undetermined">, words } };
}

/** The period the figures are combined over, or `null` at the natural resolution. */
export const overOf = (chosen: FiguresChosen): PeriodOver | null =>
  chosen.resolution.by === "natural" ? null : chosen.resolution.over;

/** Whether a recipe does what the terms say of its figures, so that what shows with the result is what was done: every
 *  grouping over a period is over the one chosen, in that way, or is none where none was chosen; and where one was, each
 *  table with periods of its own (`dated`) comes to the output only through such a grouping, and one of them in the way
 *  chosen. */
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
export function doesAsChosen(recipe: Recipe, chosen: FiguresChosen, dated: ReadonlySet<string>): boolean {
  const over = overOf(chosen);
  const isSame = (one: PeriodOver): boolean =>
    canonicalJson(one as unknown as JsonValue) === canonicalJson(over as unknown as JsonValue);
  const groups = new Map(
    recipe.steps.flatMap((one) =>
      one.op === "group" && one.over !== undefined ? [[one.as, { over: one.over, way: one.measure.op }] as const] : [],
    ),
  );
  if (over === null) return groups.size === 0;
  if ([...groups.values()].some((one) => !isSame(one.over) || (one.way !== "count" && one.way !== chosen.combining)))
    return false;
  const steps = new Map(recipe.steps.map((one) => [one.as, one]));
  const ways = new Set<string>();
  // What the output rests on, down to the groupings over the period.
  const under = new Set([recipe.output]);
  for (const name of under) {
    const group = groups.get(name);
    const step = steps.get(name);
    if (group !== undefined) ways.add(group.way);
    else if (step !== undefined) for (const one of allOf(step)) under.add(one);
    else if (dated.has(name)) return false;
  }
  return ways.size > 0 && (chosen.combining === null || ways.has(chosen.combining));
}
