// What a refusal tells beyond its code, for whoever has to put right what was refused: which field, which limit, what is
// wrong with it. A field and a reason are codes, whose words stand at the edge with this package's others.
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";
import { PROSE_MAX } from "./shapes.ts";

/** The packages whose own codes say what is wrong with a figure or a recipe, and with a date. */
const CALC: PackageName = must(parsePackageName("@civicsmith/found-calc"), "a package name");
const CIVIL_TIME: PackageName = must(parsePackageName("@civicsmith/found-civil-time"), "a package name");

/** A field of an act of money's, by the code the edge has its words for. */
export type Field =
  | "act"
  | "balance_class"
  | "basis"
  | "buys"
  | "debt_part"
  | "figure"
  | "fiscal_body"
  | "fiscal_label"
  | "fund_type"
  | "kind"
  | "label"
  | "method"
  | "payee_identifier"
  | "payee_identifier_kind"
  | "payee_written"
  | "payer_identifier"
  | "payer_identifier_kind"
  | "payer_written"
  | "period"
  | "phase"
  | "purpose"
  | "quantity"
  | "reason"
  | "stage"
  | "standing"
  | "standing_passage"
  | "standing_words";

/** What money itself finds wrong, where the packages beneath read what was given. */
export type Fault =
  | "body_year_unstated"
  | "currency_missing"
  | "label_other_time"
  | "label_outside_year"
  | "label_yearless"
  | "not_money"
  | "not_a_quantity"
  | "period_unstated"
  | "team_zone_unstated"
  | "year_unstated"
  | "years_differ";

/** A refusal's detail of the facts given, in their order. */
export const tells = (...facts: readonly RefusalFact[]): OffendingItems => ({ facts });

export const field = (code: Field): RefusalFact => ({ name: "field", code });
/** One thing in which two facts differ, by the code of what it is. */
export const axis = (code: string): RefusalFact => ({ name: "axis", code });
export const fault = (code: Fault): RefusalFact => ({ name: "reason", code });
export const calcFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CALC });
export const timeFault = (code: string): RefusalFact => ({ name: "reason", code, owner: CIVIL_TIME });

/** Which text is refused, and of one past its limit its size and the limit, never the text. A text is judged and sized
 *  without the spaces around it. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function textTold(code: Field, given: unknown, max = PROSE_MAX): OffendingItems {
  const size = typeof given === "string" ? given.trim().length : 0;
  if (size <= max) return tells(field(code));
  return tells(field(code), { name: "size", value: size }, { name: "bound", value: max });
}
