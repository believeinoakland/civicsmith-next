// How a date was worked out, read off the trace that `substrate/calendar` gives with it: what a member's file and the item
// of a date that passed say of it.
import type { DueDate } from "@civicsmith/substrate-calendar";
import type * as C from "../contract.ts";
import { isObject } from "./values.ts";

type Trace = Readonly<Record<string, unknown>>;
export const traceOf = (due: DueDate | null): Trace =>
  due !== null && "trace" in due && isObject(due.trace) ? due.trace : {};

/** Whether a member confirmed the calendar that business days were counted on; `null` where none were. */
// canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
export function isConfirmed(trace: Trace): boolean | null {
  if (trace.count !== "business") return null;
  const calendar = isObject(trace.calendar) ? trace.calendar : null;
  const entries = Array.isArray(calendar?.entries) ? calendar.entries.filter(isObject) : [];
  return entries.length > 0 && entries.every((one) => one.status === "confirmed" || one.status === "corrected");
}
/** The first and the last day that a time may be counted from, or `null` where none is told. */
export function countedFrom({ anchorDay: day }: Trace): readonly [string, string] | null {
  if (typeof day === "string") return [day, day];
  return Array.isArray(day) && day.length > 1 ? [String(day[0]), String(day[1])] : null;
}

type How = { readonly code: C.DateWorkedOutCode; readonly values: Readonly<Record<string, string>> };
/** What a date's basis and its count come to, as a code with what fills its sentence. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export function howWorkedOut(basis: C.ClockBasis, due: DueDate | null): How {
  const trace = traceOf(due);
  const confirmed = isConfirmed(trace);
  const on = confirmed === null ? "" : confirmed ? "_confirmed" : "_unconfirmed";
  const [first, last] = countedFrom(trace) ?? ["", ""];
  const from = first === last ? first : `${first} – ${last}`;
  const stated = (code: C.DateWorkedOutCode): How => ({ code, values: {} });
  switch (basis.basis) {
    case "rule": {
      if (!("rule" in basis)) return stated("stated_by_law");
      const citation = typeof trace.citation === "string" ? trace.citation : basis.rule.replaceAll("_", " ");
      return { code: `counted_by_law${on}`, values: { from, citation } };
    }
    case "dependency":
      return { code: `before_event${on}`, values: { from } };
    case "commitment":
      return stated(!("statedBy" in basis) ? "own_commitment" : `stated_by_${basis.statedBy}`);
    case "window":
      return stated("own_window");
    case "other_side":
      return stated("stated_by_them");
  }
}
