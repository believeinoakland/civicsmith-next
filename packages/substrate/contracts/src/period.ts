// A contract's period: each bound read from outside, the order of the bounds judged, the validity form made from them
// on every write (and again on every read, from the bounds the call may see), so the two are never set apart.
import { bounds, compare, type DateTime, type Precision, type Validity } from "@civicsmith/found-civil-time";
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { ClauseRef, Period, PeriodBound } from "../contract.ts";
import { isObject } from "./passages.ts";

const PRECISIONS: readonly Precision[] = ["day", "minute", "second", "edtf"];

/** A bound as given: not stated; or a value with the clause that states it, named by its version and path within the
 *  contract's own instrument, which the act adds. */
export type GivenBound =
  | { readonly stated: false }
  | {
      readonly stated: true;
      readonly value: AsJson<DateTime>;
      readonly cites: { readonly version: number; readonly path: PortionPath };
    };

/** A bound from outside: `null` for not stated; or `undefined` where the value is neither `null` nor a date-time at
 *  its precision and zone (`value`) with the clause that states it (`cites`, its `version` and `path`). */
export function boundOf(value: unknown): GivenBound | undefined {
  if (value === null) return { stated: false };
  if (!isObject(value)) return undefined;
  if (Object.keys(value).some((key) => key !== "value" && key !== "cites")) return undefined;
  const at = value.value;
  if (!isObject(at) || Object.keys(at).some((key) => !["value", "precision", "zone"].includes(key))) return undefined;
  if (typeof at.value !== "string" || typeof at.zone !== "string" || typeof at.precision !== "string") return undefined;
  if (!(PRECISIONS as readonly string[]).includes(at.precision)) return undefined;
  const dateTime: DateTime = { value: at.value, precision: at.precision as Precision, zone: at.zone };
  if ("refused" in bounds(dateTime)) return undefined;
  const cites = value.cites;
  if (!isObject(cites) || Object.keys(cites).some((key) => key !== "version" && key !== "path")) return undefined;
  const parsed = parsePortionPath(cites.path);
  const path = parsed.ok ? parsed.path : null;
  const version = cites.version;
  if (path === null || typeof version !== "number" || !Number.isSafeInteger(version) || version < 1) return undefined;
  return { stated: true, value: dateTime as AsJson<DateTime>, cites: { version, path } };
}

/** Whether the later bound falls wholly before the earlier: only a settled "before" inverts a period. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function inverted(earlier: PeriodBound, later: PeriodBound): boolean {
  if (earlier.stated !== true || later.stated !== true) return false;
  return compare(later.value as DateTime, earlier.value as DateTime) === "before";
}

/** Whether the end falls before the start, or the longest extension before the end (or, the end not stated, before
 *  the start). */
export function periodInverted(start: PeriodBound, end: PeriodBound, extension: PeriodBound): boolean {
  return inverted(start, end) || inverted(end.stated === true ? end : start, extension);
}

/** A bound in the validity form: the value spelled out with its precision and zone, or `null` for one not stated or
 *  withheld. */
function validityBound(bound: PeriodBound): Validity["valid"]["from"] {
  return bound.stated === true
    ? { value: bound.value.value, precision: bound.value.precision, zone: bound.value.zone }
    : null;
}

/** A validity from one bound to another, its basis the clauses its stated bounds cite. */
function validity(from: PeriodBound, to: PeriodBound): AsJson<Validity> {
  const basis: ClauseRef[] = [];
  for (const bound of [from, to]) if (bound.stated === true) basis.push(bound.cites);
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

/** Each bound's name, as what went from it is told by. */
export type BoundName = "start" | "end" | "longest_extension";

/** The period as a call reads it: each stated bound whose clause it may not see withheld, with what it is told went
 *  there; one not stated withheld too where the call is told that something went from it, since what stated it then isn't
 *  there to be read; and the validity form made again from the bounds it reads, so a withheld bound's value and clause
 *  reach no "as of" read. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function periodSeen(
  period: Period,
  sees: (clause: ClauseRef) => boolean,
  removed: (name: BoundName, clause: ClauseRef | null) => readonly RemovedNote[],
): Period {
  const seen = (name: BoundName, bound: PeriodBound): PeriodBound => {
    if (bound.stated === true)
      return sees(bound.cites) ? bound : { stated: "withheld", removed: removed(name, bound.cites) };
    const told = bound.stated === false ? removed(name, null) : [];
    return told.length === 0 ? bound : { stated: "withheld", removed: told };
  };
  const start = seen("start", period.start);
  const end = seen("end", period.end);
  const extension = seen("longest_extension", period.longestExtension);
  if (start === period.start && end === period.end && extension === period.longestExtension) return period;
  return periodOf(start, end, extension);
}
