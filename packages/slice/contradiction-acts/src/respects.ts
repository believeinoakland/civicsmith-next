// The respects in which two sides may differ and both be so.
import type { Respect, RespectFact, Side } from "@civicsmith/slice-contradiction";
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
      "standing",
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

/** What the record may fill in for a respect, by its name. That two figures of one precision differ is the conflict
 *  itself, and shows nothing. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export const FACTS: readonly RespectFact["what"][] = Object.freeze([
  "document_date",
  "document_kind",
  "entities",
  "project",
  "standing",
  "amount",
  "rounding",
  "basis",
  "period",
  "kind",
  "phase",
  "stage",
  "currency",
  "parties",
] as const);
