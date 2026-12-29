// The acts that a measure counts, one by one, each with what a column of people says of it and the person it is of: for
// whoever tells its numbers outside the team. It is told to nobody.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { CalculationId } from "@civicsmith/substrate-analysis";
import { NOT_STATED } from "@civicsmith/substrate-datasets";
import { entityOf } from "@civicsmith/substrate-entities";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
import type { ActBehind, ActsMoved, LikeCases, Measure, MeasureRefused, NotAMeasure } from "../contract.ts";
import { isOfPeople, type Over, overCalculation } from "./asked.ts";
import { type Acts, actsIn, countedIn, partsOf, type Row, stepOf } from "./behind.ts";
import { accept, refuse } from "./outcome.ts";
import type { Fault } from "./recipes.ts";
import { measureRefused } from "./refusals.ts";
import { LikeCasesState } from "./state.ts";

/** Why the acts of a measure can't be given by a column of people, or `null` where they can. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
function notBy(over: Over, by: string): Fault | null {
  const { measures, within } = over.measure;
  // Whether an act counts there hangs on the others, so none has a part of its own.
  if (measures.kind === "consistency") return { reason: "no_part_of_its_own" };
  if (!isOfPeople(over, by)) return { reason: "not_of_people", column: by };
  if (measures.kind === "reasons_repeated" && by !== "reason") return { reason: "two_of_people", column: by };
  const other = within.find(({ column }) => column !== by && isOfPeople(over, column));
  return other === undefined ? null : { reason: "two_of_people", column: other.column };
}

/** The place of the number that each act counts in, by its event: the part measured, then the rest, of the acts before
 *  the day and then of those since where there are both. */
function placesOf(measure: Measure, acts: Acts, counted: readonly Row[]): ReadonlyMap<string, number> {
  const eventsOf = (step: string) => stepOf(measure, acts, step).rows.map(({ event }) => String(event));
  if (measure.measures.kind === "reasons_repeated") {
    const repeated = new Set(stepOf(measure, acts, "repeated").rows.map(({ reason }) => reason));
    return new Map(counted.map(({ event, reason }) => [String(event), repeated.has(reason) ? 0 : 1]));
  }
  return new Map(
    partsOf(measure).flatMap(([whole, part], i) => {
      const parts = new Set(eventsOf(part));
      return eventsOf(whole).map((event) => [event, 2 * i + (parts.has(event) ? 0 : 1)] as const);
    }),
  );
}

export function actsBehind(
  likeCases: LikeCases,
  ctx: CallContext,
  calculation: CalculationId,
  by: string,
): Outcome<
  { readonly acts: readonly ActBehind[]; readonly numbers: 2 | 4 },
  "calculation_unknown" | NotAMeasure | MeasureRefused | ActsMoved,
  OffendingItems
> {
  const state = LikeCasesState.of(likeCases);
  const read = overCalculation(state, ctx, calculation);
  if (!read.ok) return read;
  const { over } = read.value;
  if (over === null) return refuse("not_a_measure");
  const fault = notBy(over, by);
  if (fault !== null) return measureRefused(fault);

  const { entities, time } = state.given;
  const acts = actsIn(over.whole);
  const today = new Map<string, EventId>();
  for (const { event } of acts.rows) {
    const held = eventOf(time, ctx, event);
    if (!held.ok) return refuse("acts_moved");
    today.set(String(event), held.value.id);
  }
  if (new Set(today.values()).size !== today.size) return refuse("acts_moved");

  // Whether a value may be told by itself is judged beside the others.
  // canon:8g2s0y — Other numbers by race, ethnicity, sex, age or the like over the same acts are published only where they differ by ten people or more
  const measure: Measure = { ...over.measure, within: over.measure.within.filter(({ column }) => column !== by) };
  const { counted } = countedIn(measure, acts);
  const places = placesOf(measure, acts, counted);
  const isOf = ({ [by]: cell, reason_said }: Row): ActBehind["is"] =>
    cell === ""
      ? // canon:0qkhff — That an office stated no reason is a member's word on a document they read
        { none: by === "reason" && reason_said === "none_stated" ? "not_stated" : "not_told" }
      : by === "subject_class" && cell === NOT_STATED
        ? { none: "not_stated" }
        : { value: String(cell) };
  const personOf = (cell: unknown): string | null => {
    const read = String(cell)
      .split("; ")
      .filter((id) => id !== "")
      .map((id) => entityOf(entities, ctx, id));
    const ids = new Set(read.map((one) => (one.ok ? one.value.id : null)));
    const [one = null] = ids;
    return ids.size === 1 ? one : null;
  };
  return accept({
    acts: counted.map((row): ActBehind => {
      const event = String(row.event);
      const [act, counts] = [today.get(event), places.get(event)];
      if (act === undefined || counts === undefined) throw new TypeError("like-cases: a counted act counts nowhere");
      return { act, counts, is: isOf(row), person: personOf(row.subject) };
    }),
    numbers: over.measure.measures.kind === "before_after" ? 4 : 2,
  });
}
