// Whether what an owner gives as a validity is one, judged with no moment asked.
import { bounds, compare, type DateTime, type Validity, type When } from "@civicsmith/found-civil-time";
import { isObject, type Loose } from "./answer.ts";

/** The zones furthest from UTC on either side, in which a validity that leaves its zone to the jurisdiction is read. */
const FURTHEST = ["Etc/GMT+12", "Etc/GMT-14"] as const;

const isTextOrAbsent = (value: unknown): boolean => value === undefined || typeof value === "string";
const stated = (value: unknown): boolean => value !== undefined && value !== null;

/** Whether a value has the shape of a date-time, whatever it says. */
const isWhen = (value: unknown): value is When =>
  typeof value === "string" ||
  (isObject(value) && [value.value, value.precision, value.zone].every((part) => typeof part === "string"));

/** Whether a value has the shape of a bound: a text, `null`, or a value or an event spelled out, never both. */
function isBound(bound: unknown): bound is Validity["valid"]["from"] {
  if (bound === null || typeof bound === "string") return true;
  if (!isObject(bound) || ![bound.precision, bound.zone, bound.edge].every(isTextOrAbsent)) return false;
  if (stated(bound.value) && stated(bound.event)) return false;
  return (
    [bound.value, bound.event].every((part) => part === null || isTextOrAbsent(part)) &&
    (!stated(bound.at) || isWhen(bound.at))
  );
}

/** A bound as a date-time, read in `zone` where neither it nor its validity states one, or `null` where it states no
 *  time. */
function whenOf(bound: Validity["valid"]["from"], valid: Validity["valid"], zone: string): When | null {
  if (bound === null) return null;
  const spelled = typeof bound === "string" ? { value: bound } : bound;
  if (!stated(spelled.value)) return stated(spelled.event) ? (spelled.at ?? null) : null;
  const value = spelled.value as string;
  const precision = spelled.precision ?? valid.precision ?? "day";
  if (precision === "instant") return value;
  return { value, precision, zone: spelled.zone ?? valid.zone ?? zone } satisfies DateTime;
}

/** Whether a value is a validity: its two bounds stated, each a real time, an event or `null`, and its end not before
 *  its start in any zone it may be read in. */
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
export function isValidity(value: unknown): boolean {
  if (!isObject(value) || !isObject(value.valid)) return false;
  const valid: Loose = value.valid;
  if (![valid.precision, valid.zone].every(isTextOrAbsent) || !isBound(valid.from) || !isBound(valid.to)) return false;
  const given = valid as Validity["valid"];
  const read = FURTHEST.map((zone) => [whenOf(given.from, given, zone), whenOf(given.to, given, zone)] as const);
  if (read.flat().some((when) => when !== null && "refused" in bounds(when))) return false;
  return !read.every(([from, to]) => from !== null && to !== null && compare(from, to) === "after");
}
