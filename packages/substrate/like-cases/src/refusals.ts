// What a refused measure tells beyond its code, in `facts` as `kernel/ops` passes it on.
import type { Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type { MeasureRefused } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { refuse } from "./outcome.ts";
import type { Fault } from "./recipes.ts";

/** The most characters of what was given that a refusal says back. */
const SAID_MAX = 200;

/** Refuses a measure, naming why, and the column or the value. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function measureRefused({ reason, column, value }: Fault): Refused<MeasureRefused, OffendingItems> {
  const said = (name: "column" | "value", text: string | undefined) =>
    text === undefined ? [] : [{ name, value: text.slice(0, SAID_MAX) }];
  return refuse<MeasureRefused, OffendingItems>("measure_refused", {
    facts: [{ name: "reason", code: reason, owner: PACKAGE_NAME }, ...said("column", column), ...said("value", value)],
  });
}
