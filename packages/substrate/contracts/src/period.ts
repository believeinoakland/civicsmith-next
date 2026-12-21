// A contract's period: each bound read from outside, the order of the bounds judged, and the validity form made from
// them on every write, so the two are never set apart.
import { bounds, compare, type DateTime, type Precision, type Validity } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import type { Period, PeriodBound } from "../contract.ts";
import { isObject, passage } from "./passages.ts";

const PRECISIONS: readonly Precision[] = ["day", "minute", "second", "edtf"];

/** A bound from outside: `null` for not stated; or `undefined` where the value is neither `null` nor a date-time at
 *  its precision and zone (`value`) with the passage that states it (`cites`). */
export function boundOf(value: unknown): PeriodBound | undefined {
  if (value === null) return { stated: false };
  if (!isObject(value)) return undefined;
  if (Object.keys(value).some((key) => key !== "value" && key !== "cites")) return undefined;
  const at = value.value;
  if (!isObject(at) || Object.keys(at).some((key) => !["value", "precision", "zone"].includes(key))) return undefined;
  if (typeof at.value !== "string" || typeof at.zone !== "string" || typeof at.precision !== "string") return undefined;
  if (!(PRECISIONS as readonly string[]).includes(at.precision)) return undefined;
  const dateTime: DateTime = { value: at.value, precision: at.precision as Precision, zone: at.zone };
  if ("refused" in bounds(dateTime)) return undefined;
  const cites = passage(value.cites);
  if (cites === null) return undefined;
  return { stated: true, value: dateTime as AsJson<DateTime>, cites };
}

/** Whether the later bound falls wholly before the earlier: only a settled "before" inverts a period. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function inverted(earlier: PeriodBound, later: PeriodBound): boolean {
  if (!earlier.stated || !later.stated) return false;
  return compare(later.value as DateTime, earlier.value as DateTime) === "before";
}

/** Whether the end falls before the start, or the longest extension before the end (or, the end not stated, before
 *  the start). */
export function periodInverted(start: PeriodBound, end: PeriodBound, extension: PeriodBound): boolean {
  return inverted(start, end) || inverted(end.stated ? end : start, extension);
}

/** A bound in the validity form: the value spelled out with its precision and zone, or `null` for not stated. */
function validityBound(bound: PeriodBound): Validity["valid"]["from"] {
  return bound.stated ? { value: bound.value.value, precision: bound.value.precision, zone: bound.value.zone } : null;
}

/** A validity from one bound to another, its basis the passages its stated bounds cite. */
function validity(from: PeriodBound, to: PeriodBound): AsJson<Validity> {
  const basis: CitedPassage[] = [];
  for (const bound of [from, to]) if (bound.stated) basis.push(bound.cites);
  const made: Validity = {
    valid: { from: validityBound(from), to: validityBound(to) },
    basis: basis as unknown as JsonValue,
  };
  return made as AsJson<Validity>;
}

/** The period of the bounds given, with its validity form: `term` from the start to the end, `extended` from the start
 *  to the longest extension. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
export function periodOf(start: PeriodBound, end: PeriodBound, longestExtension: PeriodBound): Period {
  return {
    start,
    end,
    longestExtension,
    term: validity(start, end),
    extended: validity(start, longestExtension),
  };
}

/** The period of a contract none of whose bounds is stated. */
export const UNSTATED: Period = periodOf({ stated: false }, { stated: false }, { stated: false });
