// Periods of whole local days: the one that holds a date, one named by its two days, and how two of them stand to each
// other. A period whose ends aren't known is held by the instants between which each end lies, and by whether it falls
// only between two days, so an answer is given wherever every reading agrees, and only there.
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
import type { EdgeDays } from "./edtf.ts";
import { openEnds, type SpanRefusal, spanOf } from "./values.ts";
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
):
  | (CivilPeriod & { trace: CivilPeriodTrace })
  | (Undetermined & { candidates?: CivilPeriod[]; trace?: CivilPeriodTrace })
  | SpanRefusal {
  const held = daysHeld(newZones(), q.date);
  if (!("lo" in held)) return held;
  const weekStart = weekStartOf(q);
  if (weekStart !== null && "undetermined" in weekStart) return weekStart;
  const at = (n: number): CivilPeriod => {
    const [start, end] = around(n, q.unit, weekStart?.day ?? null);
    return { unit: q.unit, start: dayText(start), end: dayText(end) };
  };
  const trace: CivilPeriodTrace = { ...(weekStart ? { weekStart } : {}), runtime: runtimeVersions() };
  const a = at(held.lo);
  const b = at(held.hi);
  if (a.start !== b.start)
    return {
      ...undetermined(
        "not_settled",
        reason("spans_periods", { value: held.value, unit: q.unit, start: a.start, start_2: b.start }),
      ),
      candidates: [a, b],
      trace,
    };
  return { ...a, trace };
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

// Where an end of a period lies: at the earliest and the latest, equal where it's known. With a zone it falls only
// where a local day of that zone begins; with none, at any second between.
interface Edge {
  readonly min: number;
  readonly max: number;
  readonly zone: string | null;
}

// One reading of a period: its first instant, the first instant after it, and whether it's a single second.
interface Ends {
  readonly from: Edge;
  readonly to: Edge;
  readonly second: boolean;
}

interface Read {
  /** More than one where a wall time came twice. */
  readonly readings: readonly Ends[];
  readonly whys: readonly Reason[];
}

const zoneOf = (x: PeriodGiven): string | null =>
  typeof x === "string" ? (isBareDay(x) ? null : "UTC") : "precision" in x ? x.zone : null;

// The earliest that the edge may be, no earlier than `t`: past its `max` where there is none.
function notBefore(zs: Zones, e: Edge, t: number): number {
  const v = Math.max(t, e.min);
  if (e.zone === null || !Number.isFinite(v)) return v;
  const n = zs.localDayNumber(v, e.zone);
  const s = zs.startOfDay(n, e.zone);
  return s >= v ? s : zs.startOfDay(n + 1, e.zone);
}

// The latest that the edge may be, no later than `t`: before its `min` where there is none.
function notAfter(zs: Zones, e: Edge, t: number): number {
  const v = Math.min(t, e.max);
  return e.zone === null || !Number.isFinite(v) ? v : zs.startOfDay(zs.localDayNumber(v, e.zone), e.zone);
}

const known = (from: number, to: number, zone: string | null): Ends => ({
  from: { min: from, max: from, zone },
  to: { min: to, max: to, zone },
  second: to - from === 1,
});

// The two ends of an EDTF value, neither reaching past what the other allows.
function edgesOf(zs: Zones, first: EdgeDays | null, last: EdgeDays | null, zone: string): Omit<Ends, "second"> {
  const at = (n: number) => zs.startOfDay(n, zone);
  const open: Edge = { min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY, zone };
  const from: Edge =
    first === null
      ? open
      : first.timed
        ? { min: at(first.lo), max: at(first.hi + 1) - 1, zone: null }
        : { min: at(first.lo), max: at(first.hi), zone };
  const to: Edge =
    last === null
      ? open
      : last.timed
        ? { min: at(last.lo) + 1, max: at(last.hi + 1), zone: null }
        : { min: at(last.lo + 1), max: at(last.hi + 1), zone };
  return {
    from: { ...from, max: notAfter(zs, from, to.max - 1) },
    to: { ...to, min: notBefore(zs, to, from.min + 1) },
  };
}

function endsOf(zs: Zones, x: PeriodGiven, zone: string): Read | SpanRefusal | DaysRefusal {
  if (typeof x === "object" && !("precision" in x)) {
    const days = readDays(x.start, x.end);
    if ("refused" in days) return days;
    return { readings: [known(zs.startOfDay(days[0], zone), zs.startOfDay(days[1] + 1, zone), zone)], whys: [] };
  }
  const s = spanOf(zs, isBareDay(x) ? { value: x, precision: "day", zone } : x);
  if (isRefusal(s)) return s;
  const { value, precision, zone: own } = s.dt;
  if (s.edges) {
    const { first, last } = s.edges;
    const { from, to } = edgesOf(zs, first, last, own);
    const loose = (first !== null && from.min !== from.max) || (last !== null && to.min !== to.max);
    return {
      readings: [{ from, to, second: first?.timed === true && !value.includes("/") }],
      whys: [...openEnds(s), ...(loose ? [reason("period_imprecise", { value })] : [])],
    };
  }
  // Only an EDTF value has an open end.
  const lo = s.lo ?? Number.NEGATIVE_INFINITY;
  const hi = s.hi ?? Number.POSITIVE_INFINITY;
  if (!s.twice) return { readings: [known(lo, hi, precision === "day" ? own : null)], whys: [] };
  const length = precision === "minute" ? 60 : 1;
  return {
    readings: [known(lo, lo + length, null), known(hi - length, hi, null)],
    whys: [reason("wall_time_twice", { value, zone: own })],
  };
}

type Known = "yes" | "no" | null;

const both = (a: Known, b: Known): Known =>
  a === "no" || b === "no" ? "no" : a === "yes" && b === "yes" ? "yes" : null;
const not = (a: Known): Known => (a === null ? null : a === "yes" ? "no" : "yes");

// Whether a period of these ends is longer than a second however it's read.
const outlastsSecond = (a: Ends): boolean => (a.from.zone !== null && a.to.zone !== null) || a.to.min - a.from.max > 1;

function lies(zs: Zones, a: Ends, b: Ends): Known {
  if (b.from.max <= a.from.min && a.to.max <= b.to.min) return "yes";
  if (b.second && outlastsSecond(a)) return "no";
  // The longest that the first may be inside the longest that the second may be.
  const from = notBefore(zs, a.from, b.from.min);
  const to = notAfter(zs, a.to, b.to.max);
  return from > a.from.max || to < a.to.min || from >= to ? "no" : null;
}

// The earliest instant, no earlier than `t`, at which both edges may fall, or null. Days of two zones begin together
// on some dates and not on others, so they are gone through; two ends both open are taken to meet somewhere.
function shared(zs: Zones, a: Edge, b: Edge, t: number): number | null {
  const max = Math.min(a.max, b.max);
  let v = Math.max(t, a.min, b.min);
  while (v <= max) {
    const next = notBefore(zs, b, notBefore(zs, a, v));
    if (next === v || max === Number.POSITIVE_INFINITY) return next;
    v = next;
  }
  return null;
}

function equals(zs: Zones, a: Ends, b: Ends, within: Known): Known {
  const mutual = both(within, lies(zs, b, a));
  if (mutual !== null) return mutual;
  const from = shared(zs, a.from, b.from, Number.NEGATIVE_INFINITY);
  return from === null || shared(zs, a.to, b.to, from + 1) === null ? "no" : null;
}

function meets(a: Ends, b: Ends): Known {
  if (a.from.max < b.to.min && b.from.max < a.to.min) return "yes";
  if (a.from.min >= b.to.max || b.from.min >= a.to.max) return "no";
  return null;
}

function stand(zs: Zones, a: Ends, b: Ends): { readonly [k in keyof PeriodsCompared]: Known } {
  const within = lies(zs, a, b);
  const same = equals(zs, a, b, within);
  // Two single seconds are the same or apart.
  return { within, same, overlapping: a.second && b.second ? "no" : both(meets(a, b), not(same)) };
}

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function comparePeriods(a: PeriodGiven, b: PeriodGiven): PeriodsCompared | SpanRefusal | DaysRefusal {
  const zs = newZones();
  const ra = endsOf(zs, a, zoneOf(b) ?? "UTC");
  if ("refused" in ra) return ra;
  const rb = endsOf(zs, b, zoneOf(a) ?? "UTC");
  if ("refused" in rb) return rb;
  const all = ra.readings.flatMap((x) => rb.readings.map((y) => stand(zs, x, y)));
  // Two periods known exactly leave nothing open, so there is a reason wherever an answer is.
  const [first = reason("overlap"), ...rest] = [...ra.whys, ...rb.whys];
  const told = (of: keyof PeriodsCompared) => {
    const answers = new Set(all.map((x) => x[of]));
    const [only] = answers;
    return (answers.size === 1 && only) || undetermined("not_settled", first, rest);
  };
  return { within: told("within"), same: told("same"), overlapping: told("overlapping") };
}
