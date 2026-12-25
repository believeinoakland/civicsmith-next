// Date-times and their spans. Inside the package a value is a half-open span of instants `[lo, hi)` in seconds, an
// open or unknown EDTF end held as null, never a date. A day is its whole local day, never its midnight.
import type {
  DateTime,
  Jurisdiction,
  Precision,
  Reason,
  Refusal,
  Undetermined,
  Validity,
  ValidityBound,
  When,
} from "../contract.ts";
import { isObj, isRefusal, reason, refuse, undetermined } from "./answers.ts";
import { daySeconds, dayText, pad, parseDay } from "./days.ts";
import { readEdtf } from "./edtf.ts";
import { instantText, newZones, parseInstant, type Zones } from "./zone.ts";

export type SpanRefusal = Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported">;

/**
 * A value read as instants: `lo` and `hi` null at an open or unknown end; `twice` where a wall time occurs twice;
 * `imprecise` where the value lies somewhere between them and need not fill them.
 */
export interface Span {
  readonly lo: number | null;
  readonly hi: number | null;
  readonly dt: DateTime;
  /** The first and last local day of a value held in whole days. */
  readonly days?: readonly [number, number];
  readonly twice?: boolean;
  readonly imprecise?: boolean;
  readonly start?: "known" | "open" | "unknown";
  readonly end?: "known" | "open" | "unknown";
}

const precisions: readonly Precision[] = ["day", "minute", "second", "edtf"];
const minutePattern = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;
const secondPattern = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})$/;

export const zoneRefusal = (zs: Zones, zone: string): Refusal<"zone_invalid"> | null =>
  zs.isZone(zone) ? null : refuse("zone_invalid", zone);

/** The view's time zone, or null. */
export function viewZone(j: Jurisdiction | null | undefined): string | null {
  const tz = j?.view.time_zone;
  return isObj(tz) && typeof tz.value === "string" ? tz.value : null;
}

// The wall time `day`T`h:m:s` as seconds counted as though UTC, or null when not a real time.
function wallSeconds(day: string, h: number, m: number, s: number): number | null {
  const n = parseDay(day);
  if (n === null || h > 23 || m > 59 || s > 59) return null;
  return n * daySeconds + h * 3600 + m * 60 + s;
}

/** A date-time as a span of instants, or a refusal. An instant string is a second's span in UTC. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
export function spanOf(zs: Zones, x: When): Span | SpanRefusal {
  if (typeof x === "string") {
    const t = parseInstant(x);
    if (t === null) return refuse("date_invalid", x);
    return { lo: t, hi: t + 1, dt: { value: x, precision: "second", zone: "UTC" } };
  }
  const { value, precision, zone } = x;
  const z = zoneRefusal(zs, zone);
  if (z) return z;
  if (!precisions.includes(precision)) return refuse("date_invalid", value);
  if (precision === "day") {
    const n = parseDay(value);
    if (n === null) return refuse("date_invalid", value);
    return { lo: zs.startOfDay(n, zone), hi: zs.startOfDay(n + 1, zone), dt: x, days: [n, n] };
  }
  if (precision === "minute" || precision === "second") {
    const m = (precision === "minute" ? minutePattern : secondPattern).exec(value);
    if (!m) return refuse("date_invalid", value);
    const wall = wallSeconds(m[1] ?? "", Number(m[2]), Number(m[3]), m[4] === undefined ? 0 : Number(m[4]));
    if (wall === null) return refuse("date_invalid", value);
    const c = zs.wallToInstants(wall, zone);
    const first = c[0];
    const last = c[c.length - 1];
    if (first === undefined || last === undefined) return refuse("date_invalid", value);
    return { lo: first, hi: last + (precision === "minute" ? 60 : 1), dt: x, ...(c.length > 1 ? { twice: true } : {}) };
  }
  const r = readEdtf(value);
  if ("refused" in r) return r;
  const { uncertain, approximate, unspecified, season } = r.qualifiers;
  // A date-time written as EDTF is read to its day, and fills no more of it than its second.
  const imprecise = uncertain || approximate || unspecified || season || value.includes("T");
  return {
    lo: r.lo === null ? null : zs.startOfDay(r.lo, zone),
    hi: r.hi === null ? null : zs.startOfDay(r.hi + 1, zone),
    dt: x,
    ...(r.lo !== null && r.hi !== null ? { days: [r.lo, r.hi] } : {}),
    start: r.start,
    end: r.end,
    ...(imprecise ? { imprecise } : {}),
  };
}

const text = (t: number | null): string | null => (t === null ? null : instantText(t));

export function bounds(dt: When): { earliest: string | null; latest: string | null } | SpanRefusal {
  const s = spanOf(newZones(), dt);
  if (isRefusal(s)) return s;
  return { earliest: text(s.lo), latest: text(s.hi) };
}

/** Why an end of the value isn't known, or nothing where both are. */
export function openEnds(s: Span): Reason[] {
  if (s.lo !== null && s.hi !== null) return [];
  const kind = s.lo === null ? s.start : s.end;
  const code =
    s.lo === null ? (kind === "open" ? "start_open" : "start_unknown") : kind === "open" ? "end_open" : "end_unknown";
  return [reason(code, { value: s.dt.value })];
}

/** Before or after where the spans do not overlap; otherwise undetermined, naming the open end or the overlap. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export function compareSpans(a: Span, b: Span): "before" | "after" | Undetermined<"not_settled"> {
  if (a.hi !== null && b.lo !== null && a.hi <= b.lo) return "before";
  if (b.hi !== null && a.lo !== null && b.hi <= a.lo) return "after";
  const [first, ...rest] = [...openEnds(a), ...openEnds(b)];
  if (first) return undetermined("not_settled", first, rest);
  if (a.dt.value === b.dt.value && a.dt.precision === b.dt.precision)
    return undetermined("not_settled", reason("same_value", { value: a.dt.value, precision: a.dt.precision }));
  return undetermined(
    "not_settled",
    reason("overlap", {
      value: a.dt.value,
      precision: a.dt.precision,
      zone: a.dt.zone,
      value_2: b.dt.value,
      precision_2: b.dt.precision,
      zone_2: b.dt.zone,
    }),
  );
}

export function compare(a: When, b: When): "before" | "after" | Undetermined<"not_settled"> | SpanRefusal {
  const zs = newZones();
  const sa = spanOf(zs, a);
  if (isRefusal(sa)) return sa;
  const sb = spanOf(zs, b);
  if (isRefusal(sb)) return sb;
  return compareSpans(sa, sb);
}

export const isCalendarDate = (s: unknown): boolean => parseDay(s) !== null;

export function localDay(instant: string, zone: string): string | Refusal<"date_invalid" | "zone_invalid"> {
  const zs = newZones();
  const t = parseInstant(instant);
  if (t === null) return refuse("date_invalid", instant);
  return zoneRefusal(zs, zone) ?? dayText(zs.localDayNumber(t, zone));
}

export function localClock(
  instant: string,
  zone: string,
): { hour: number; minute: number } | Refusal<"date_invalid" | "zone_invalid"> {
  const zs = newZones();
  const t = parseInstant(instant);
  if (t === null) return refuse("date_invalid", instant);
  const z = zoneRefusal(zs, zone);
  if (z) return z;
  const secondOfDay = ((zs.wallOf(t, zone) % daySeconds) + daySeconds) % daySeconds;
  return { hour: Math.floor(secondOfDay / 3600), minute: Math.floor(secondOfDay / 60) % 60 };
}

export function dayRange(
  fromDay: string,
  toDay: string,
  zone: string,
  asOf: string,
): { start: string; end: string; asOf: string } | Refusal<"date_invalid" | "zone_invalid" | "range_inverted"> {
  const zs = newZones();
  const a = parseDay(fromDay);
  if (a === null) return refuse("date_invalid", fromDay);
  const b = parseDay(toDay);
  if (b === null) return refuse("date_invalid", toDay);
  const z = zoneRefusal(zs, zone);
  if (z) return z;
  const at = parseInstant(asOf);
  if (at === null) return refuse("date_invalid", asOf);
  if (a > b) return refuse("range_inverted", fromDay);
  return {
    start: instantText(zs.startOfDay(a, zone)),
    end: instantText(zs.startOfDay(b + 1, zone)),
    asOf: instantText(at),
  };
}

export function joinLocal(
  date: string,
  time: string,
  zone: string,
): DateTime | (Undetermined<"not_settled"> & { candidates?: string[] }) | Refusal<"date_invalid" | "zone_invalid"> {
  const zs = newZones();
  const dm = /^(\d{4}-\d{2}-\d{2})(?:T00:00:00)?$/.exec(date.trim());
  const day = dm ? parseDay(dm[1]) : null;
  if (!dm || day === null) return refuse("date_invalid", date);
  const tm = /^(\d{1,2})\s*:\s*(\d{2})\s*([ap])\.?\s*m\.?$/i.exec(time.trim());
  const h12 = Number(tm?.[1]);
  const mm = Number(tm?.[2]);
  if (!tm || h12 < 1 || h12 > 12 || mm > 59) return refuse("date_invalid", time);
  const z = zoneRefusal(zs, zone);
  if (z) return z;
  const h = (h12 % 12) + ((tm[3] ?? "").toLowerCase() === "p" ? 12 : 0);
  const value = `${dm[1]}T${pad(h)}:${tm[2]}`;
  const c = zs.wallToInstants(day * daySeconds + h * 3600 + mm * 60, zone);
  if (!c.length) return undetermined("not_settled", reason("wall_time_skipped", { value, zone }));
  if (c.length > 1)
    return {
      ...undetermined("not_settled", reason("wall_time_twice", { value, zone })),
      candidates: c.map(instantText),
    };
  return { value, precision: "minute", zone };
}

// ---- Validity ----

type BoundSpan = Span | SpanRefusal | Refusal<"bound_both"> | Undetermined<"not_settled"> | { readonly none: true };

function boundSpan(zs: Zones, b: ValidityBound, precision: Precision | "instant", zone: string | null): BoundSpan {
  if (b === null || b === undefined) return { none: true };
  if (typeof b === "string") {
    if (precision === "instant") return spanOf(zs, b);
    return spanOf(zs, { value: b, precision, zone: zone ?? "" });
  }
  const hasValue = b.value !== undefined && b.value !== null;
  const hasEvent = b.event !== undefined && b.event !== null;
  if (hasValue && hasEvent) return refuse("bound_both");
  if (hasValue) return boundSpan(zs, b.value ?? null, b.precision ?? precision, b.zone ?? zone);
  if (hasEvent) {
    if (b.at === undefined || b.at === null)
      return undetermined(
        "not_settled",
        reason("event_unresolved", { event: b.event ?? "", ...(b.edge ? { edge: b.edge } : {}) }),
      );
    return spanOf(zs, b.at);
  }
  return { none: true };
}

/** `in`, `out` or undetermined, comparing as `compare` does; a bound not stated is never "always". */
// canon:88e4xr — The engine takes a view of the jurisdiction and answers in local days, periods and validity
export function validAt(
  validity: Validity,
  date: When,
  options: { readonly jurisdiction?: Jurisdiction } = {},
):
  | "in"
  | "out"
  | Undetermined<"not_settled">
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported" | "bound_both"> {
  const zs = newZones();
  const v = validity.valid;
  const zone = v.zone ?? viewZone(options.jurisdiction);
  const precision = v.precision ?? "day";
  const needZone = [v.from, v.to].some(
    (b) => typeof b === "string" || (isObj(b) && b.value !== undefined && b.value !== null && !b.zone),
  );
  if (needZone && !zone) return undetermined("not_settled", reason("zone_unstated"));
  if (needZone && zone) {
    const z = zoneRefusal(zs, zone);
    if (z) return z;
  }
  const d = spanOf(zs, date);
  if (isRefusal(d)) return d;
  const from = boundSpan(zs, v.from, precision, zone);
  const to = boundSpan(zs, v.to, precision, zone);
  if (isRefusal(from)) return from;
  if (isRefusal(to)) return to;
  if ("lo" in from && from.lo !== null && d.hi !== null && d.hi <= from.lo) return "out";
  if ("lo" in to && to.hi !== null && d.lo !== null && d.lo >= to.hi) return "out";
  const whys: Reason[] = [];
  const within = (b: BoundSpan, side: "from" | "to"): boolean => {
    if ("none" in b) {
      whys.push(reason(side === "from" ? "start_unstated" : "end_unstated"));
      return false;
    }
    if ("undetermined" in b) {
      whys.push(b.why);
      return false;
    }
    if (!("lo" in b)) return false;
    const ok =
      side === "from" ? b.lo !== null && d.lo !== null && d.lo >= b.lo : b.hi !== null && d.hi !== null && d.hi <= b.hi;
    if (!ok)
      whys.push(reason(side === "from" ? "overlaps_start" : "overlaps_end", { value: d.dt.value, bound: b.dt.value }));
    return ok;
  };
  const a = within(from, "from");
  const b = within(to, "to");
  const [first, ...rest] = whys;
  if (a && b) return "in";
  return undetermined("not_settled", first ?? reason("start_unstated"), rest);
}
