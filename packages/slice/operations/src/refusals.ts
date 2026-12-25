// Refusals that tell what was wrong beyond their code.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { RefusedWhy } from "@civicsmith/kernel-ops";
import {
  type AddressClosed,
  type FieldFinding,
  type FieldsRefused,
  REASON_MAX,
  type ReasonMalformed,
} from "@civicsmith/slice-standing-acts";
import { refuse } from "./outcome.ts";
import { said } from "./values.ts";

type Told<C extends string> = Refused<C, Pick<RefusedWhy, "facts">>;

/** The refusal of a reason that is blank or too long, with its size and the bound where it is over that; or `null`. */
export function unfitReason(reason: string): Told<ReasonMalformed> | null {
  if (said(reason, REASON_MAX)) return null;
  if (reason.length <= REASON_MAX) return refuse("reason_malformed", {});
  const facts = [
    { name: "size", value: reason.length },
    { name: "bound", value: REASON_MAX },
  ];
  return refuse("reason_malformed", { facts });
}

/** The refusal of fields, naming each that is wrong and what is. */
export const fieldsRefused = (findings: readonly FieldFinding[]): Told<FieldsRefused> =>
  refuse("fields_refused", {
    facts: findings.flatMap(({ field, fault }) => [
      { name: "field", value: field },
      { name: "reason", code: fault },
    ]),
  });

/** The refusal of addresses that are closed, naming each: the caller gave them, or reads them in the act. */
export const addressesClosed = (closed: readonly string[]): Told<AddressClosed> =>
  refuse("address_closed", { facts: closed.map((value) => ({ name: "value", value })) });
