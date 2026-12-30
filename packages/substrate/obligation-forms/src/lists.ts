// The closed lists of an obligation's words and an occurrence's.
import type * as C from "../contract.ts";

// canon:75wxfn — Modality, of an obligation
export const MODALITIES: readonly C.Modality[] = Object.freeze(["duty", "prohibition", "power"]);

// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
export const SOURCE_KINDS: readonly C.SourceKind[] = Object.freeze([
  "norm",
  "court",
  "recommendation",
  "practice",
  "dependency",
  "clause",
]);

// canon:tkkqcg — State, of an occurrence
export const OCCURRENCE_STATES: readonly C.OccurrenceState[] = Object.freeze([
  "met",
  "met_late",
  "overdue",
  "pending",
  "discharged",
  "undetermined",
]);

export const TRANSITION_CAUSES: readonly C.TransitionCause[] = Object.freeze([
  "first_derived",
  "due_passed",
  "due_may_have_passed",
  "matched",
  "evidence_read",
  "source_changed",
]);

// canon:8ghvb1 — Undetermined is a first-class answer
export const CONDITION_UNDETERMINED: readonly C.ConditionUndetermined[] = Object.freeze([
  "amount_not_held",
  "currency_differs",
  "amount_unsettled",
  "limit_not_held",
]);
