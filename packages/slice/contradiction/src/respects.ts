// The respects in which two sides may differ and both be so, and what of the record's own bears on each.
import type { Respect, RespectFact, Side } from "../contract.ts";
import { isPlural } from "./sides.ts";

// canon:mb1ahy — Coordinate
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const RESPECTS: { readonly assertions: readonly Respect[]; readonly conclusions: readonly Respect[] } =
  Object.freeze({
    assertions: Object.freeze([
      "subject",
      "time_or_occasion",
      "scope",
      "meaning",
      "observer_or_method",
      "precision",
      "applicability",
    ] as const),
    conclusions: Object.freeze(["scope", "time_or_occasion", "standard", "evidence", "weighing"] as const),
  });
export const ALL_RESPECTS: readonly Respect[] = Object.freeze([
  ...new Set([...RESPECTS.assertions, ...RESPECTS.conclusions]),
]);

/** The respects offered for two sides. */
export const respectsFor = (a: Side, b: Side): readonly Respect[] =>
  isPlural(a, b) ? RESPECTS.conclusions : RESPECTS.assertions;

/** What of the record's own bears on a respect. That two figures of one precision differ is the conflict itself; and how
 *  settled their sources say that they are bears on none of these respects, so it isn't told here. */
export type Bearing = Exclude<RespectFact["what"], "amount" | "standing">;
/** The respect each thing the record holds bears on. */
export const FACT_RESPECT: Readonly<Record<Bearing, Respect>> = Object.freeze({
  document_date: "time_or_occasion",
  document_kind: "observer_or_method",
  entities: "subject",
  project: "scope",
  rounding: "precision",
  basis: "observer_or_method",
  period: "time_or_occasion",
  kind: "meaning",
  phase: "meaning",
  stage: "meaning",
  currency: "meaning",
  parties: "subject",
});
export const FACTS: readonly string[] = Object.freeze([...Object.keys(FACT_RESPECT), "amount"]);
