// Periods of whole local days: the one that holds a date, one named by its two days, and how two of them stand to each
// other. A period whose ends aren't known is held by the earliest and the latest that each end may be, so an answer is
// given only where every reading of it agrees.
import type {
  CivilPeriod,
  CivilPeriodQuery,
  CivilPeriodTrace,
  PeriodGiven,
  PeriodsCompared,
  Reason,
  Refusal,
  Undetermined,
  Weekday,
  When,
} from "../contract.ts";
import { isObj, isRefusal, json, reason, refuse, undetermined } from "./answers.ts";
import { missing } from "./calendar.ts";
import { civil, dayNumber, dayText, monthLength, parseDayText, weekdayOf, weekdays } from "./days.ts";
import { openEnds, type Span, type SpanRefusal, spanOf } from "./values.ts";
import { newZones, runtimeVersions, type Zones } from "./zone.ts";

// A calendar day may be given bare, since a whole local day is the same day in every zone.
const isBareDay = (x: PeriodGiven): x is string => typeof x === "string" && x.length === 10;

export interface DaysHeld {
  readonly lo: number;
  readonly hi: number;
  readonly value: string;
}

/** The first and last local day a date may lie on, in its own zone. */
export function daysHeld(zs: Zones, date: When): DaysHeld | Undetermined<"not_settled"> | SpanRefusal {
  const s = spanOf(zs, isBareDay(date) ? { value: date, precision: "day", zone: "UTC" } : date);
  if (isRefusal(s)) return s;
  if (s.lo === null || s.hi === null) return undetermined("not_settled", reason("date_open_end"));
  const { value, zone } = s.dt;
  const [lo, hi] = s.days ?? [zs.localDayNumber(s.lo, zone), zs.localDayNumber(s.hi - 1, zone)];
  return { lo, hi, value };
}

// The first and last day of the unit's period that holds day `n`; `weekStart` is given for a week alone.
function around(n: number, unit: CivilPeriodQuery["unit"], weekStart: Weekday | null): readonly [number, number] {
  if (unit === "day") return [n, n];
  if (weekStart !== null) {
    const first = n - ((weekdays.indexOf(weekdayOf(n)) - weekdays.indexOf(weekStart) + 7) % 7);
    return [first, first + 6];
  }
  const { y, m } = civil(n);
  const months = unit === "month" ? 1 : unit === "quarter" ? 3 : 12;
  const from = m - ((m - 1) % months);
  const to = from + months - 1;
  return [dayNumber(y, from, 1), dayNumber(y, to, monthLength(y, to))];
}

// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
function weekStartOf(q: CivilPeriodQuery): Required<CivilPeriodTrace>["weekStart"] | Undetermined | null {
  if (q.unit !== "week") return null;
  const w = q.jurisdiction.view.week_start;
  const day = isObj(w) ? weekdays.find((d) => d === w.day) : undefined;
  if (!isObj(w) || day === undefined) return missing(q.jurisdiction, "week_start", "week_start");
  return { day, citation: json(w.citation), status: json(w.status), basis: json(w.basis) };
}

export function civilPeriod(
  q: CivilPeriodQuery,
): (CivilPeriod & { trace: CivilPeriodTrace }) | (Undetermined & { candidates?: CivilPeriod[] }) | SpanRefusal {
  const held = daysHeld(newZones(), q.date);
  if (!("lo" in held)) return held;
  const weekStart = weekStartOf(q);
  if (weekStart !== null && "undetermined" in weekStart) return weekStart;
  const at = (n: number): CivilPeriod => {
    const [start, end] = around(n, q.unit, weekStart?.day ?? null);
    return { unit: q.unit, start: dayText(start), end: dayText(end) };
  };
  const a = at(held.lo);
  const b = at(held.hi);
  if (a.start !== b.start)
    return {
      ...undetermined(
        "not_settled",
        reason("spans_periods", { value: held.value, unit: q.unit, start: a.start, start_2: b.start }),
      ),
      candidates: [a, b],
    };
  return { ...a, trace: { ...(weekStart ? { weekStart } : {}), runtime: runtimeVersions() } };
}

type DaysRefusal = Refusal<"date_invalid" | "range_inverted">;

function readDays(start: string, end: string): readonly [number, number] | DaysRefusal {
  const a = parseDayText(start);
  if (a === null) return refuse("date_invalid", start);
  const b = parseDayText(end);
  if (b === null) return refuse("date_invalid", end);
  return a > b ? refuse("range_inverted", start) : [a, b];
}

// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
export function namedPeriod(start: string, end: string): CivilPeriod | DaysRefusal {
  const days = readDays(start, end);
  return "refused" in days ? days : { unit: "named", start, end };
}

// ---- Two periods ----

// The earliest and latest instant each end of a period may be: equal where the end is known.
interface Ends {
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly whys: readonly Reason[];
}

const zoneOf = (x: PeriodGiven): string | null =>
  typeof x === "string" ? (isBareDay(x) ? null : "UTC") : "precision" in x ? x.zone : null;

function endsOf(zs: Zones, x: PeriodGiven, zone: string): Ends | SpanRefusal | DaysRefusal {
  if (typeof x === "object" && !("precision" in x)) {
    const days = readDays(x.start, x.end);
    if ("refused" in days) return days;
    const from = zs.startOfDay(days[0], zone);
    const to = zs.startOfDay(days[1] + 1, zone);
    return { from: [from, from], to: [to, to], whys: [] };
  }
  const s = spanOf(zs, isBareDay(x) ? { value: x, precision: "day", zone } : x);
  if (isRefusal(s)) return s;
  const lo = s.lo ?? Number.NEGATIVE_INFINITY;
  const hi = s.hi ?? Number.POSITIVE_INFINITY;
  const loose = s.imprecise === true || s.twice === true;
  return {
    from: s.lo !== null && !loose ? [lo, lo] : [lo, hi - 1],
    to: s.hi !== null && !loose ? [hi, hi] : [lo + 1, hi],
    whys: [...openEnds(s), ...(loose ? [whyLoose(s)] : [])],
  };
}

const whyLoose = (s: Span): Reason =>
  s.twice
    ? reason("wall_time_twice", { value: s.dt.value, zone: s.dt.zone })
    : reason("period_imprecise", { value: s.dt.value });

type Known = "yes" | "no" | null;

const both = (a: Known, b: Known): Known =>
  a === "no" || b === "no" ? "no" : a === "yes" && b === "yes" ? "yes" : null;
const not = (a: Known): Known => (a === null ? null : a === "yes" ? "no" : "yes");

function lies(a: Ends, b: Ends): Known {
  if (b.from[1] <= a.from[0] && a.to[1] <= b.to[0]) return "yes";
  if (a.from[1] < b.from[0] || a.to[0] > b.to[1]) return "no";
  return null;
}

function meets(a: Ends, b: Ends): Known {
  if (a.from[1] < b.to[0] && b.from[1] < a.to[0]) return "yes";
  if (a.from[0] >= b.to[1] || b.from[0] >= a.to[1]) return "no";
  return null;
}

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function comparePeriods(a: PeriodGiven, b: PeriodGiven): PeriodsCompared | SpanRefusal | DaysRefusal {
  const zs = newZones();
  const ea = endsOf(zs, a, zoneOf(b) ?? "UTC");
  if ("refused" in ea) return ea;
  const eb = endsOf(zs, b, zoneOf(a) ?? "UTC");
  if ("refused" in eb) return eb;
  // Two periods known exactly leave nothing open, so there is a reason wherever an answer is.
  const [first = reason("overlap"), ...rest] = [...ea.whys, ...eb.whys];
  const told = (k: Known) => k ?? undetermined("not_settled", first, rest);
  const within = lies(ea, eb);
  const same = both(within, lies(eb, ea));
  return { within: told(within), same: told(same), overlapping: told(both(meets(ea, eb), not(same))) };
}
