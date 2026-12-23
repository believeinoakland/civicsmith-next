// Zones. An instant is held inside the package as whole seconds since 1970-01-01T00:00:00Z; a zone's offset at an
// instant comes from `Intl.DateTimeFormat` with the IANA name, so the runtime's time-zone data answers, and its version
// is named in every trace. No clock is read: every instant comes from an argument.
//
// The offsets read are remembered only within one `Zones`, which each contract call makes afresh, so nothing outlives
// the call.
import type { Runtime } from "../contract.ts";
import { civil, dayNumber, daySeconds, monthLength, pad, yearText } from "./days.ts";

const hourSeconds = 3600;
// The range a JavaScript time value can hold, in seconds.
const intlLimit = 8.64e12;
const instantPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const zonePattern = /^[A-Za-z][A-Za-z0-9_+-]*(\/[A-Za-z0-9_+-]+)*$/;

// An hour whose two ends read the same offset holds it throughout, since no zone changes its offset twice within an
// hour; an hour holding a change keeps the second of the change, found once by bisection, and the offsets either side.
type Hour = number | { readonly at: number; readonly before: number; readonly after: number };

export interface Zones {
  /** Whether the zone is an IANA name the runtime knows (`Area/Location`, or `UTC`); never a bare offset. */
  isZone(zone: string): boolean;
  /** The zone's offset from UTC, in seconds, at instant `t`. */
  offsetAt(t: number, zone: string): number;
  /** The wall clock, as seconds counted as though UTC, that instant `t` shows in `zone`. */
  wallOf(t: number, zone: string): number;
  /** The local day on which `t` falls in `zone`. */
  localDayNumber(t: number, zone: string): number;
  /** Every instant at which `zone` shows the wall time `wall`: none in a spring gap, two in an autumn overlap. */
  wallToInstants(wall: number, zone: string): number[];
  /** The first instant of local day `n` in `zone`: its midnight, or the end of a gap that swallows midnight. */
  startOfDay(n: number, zone: string): number;
}

export function newZones(): Zones {
  const formatters = new Map<string, Intl.DateTimeFormat | null>();
  const hours = new Map<string, Map<number, Hour>>();

  function formatter(zone: string): Intl.DateTimeFormat | null {
    const held = formatters.get(zone);
    if (held !== undefined) return held;
    let f: Intl.DateTimeFormat | null = null;
    try {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hourCycle: "h23",
        era: "short",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      });
    } catch {
      f = null;
    }
    formatters.set(zone, f);
    return f;
  }

  function fromRuntime(f: Intl.DateTimeFormat, t: number): number {
    const v: Record<string, string> = {};
    for (const p of f.formatToParts(new Date(t * 1000))) v[p.type] = p.value;
    let y = Number(v.year);
    if (/^B/.test(v.era ?? "")) y = 1 - y;
    const wall =
      dayNumber(y, Number(v.month), Number(v.day)) * daySeconds +
      (Number(v.hour) % 24) * 3600 +
      Number(v.minute) * 60 +
      Number(v.second);
    return wall - t;
  }

  function hourOf(h: number, zone: string, f: Intl.DateTimeFormat): Hour {
    let c = hours.get(zone);
    if (!c) {
      c = new Map();
      hours.set(zone, c);
    }
    const held = c.get(h);
    if (held !== undefined) return held;
    const t0 = h * hourSeconds;
    const before = fromRuntime(f, t0);
    const after = fromRuntime(f, t0 + hourSeconds);
    let e: Hour;
    if (before === after) e = before;
    else {
      let lo = t0;
      let hi = t0 + hourSeconds;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (fromRuntime(f, mid) === before) lo = mid;
        else hi = mid;
      }
      e = { at: hi, before, after };
    }
    c.set(h, e);
    return e;
  }

  // UTC is asked of no runtime, whose answer costs many times the rest: a table of dates with no zone is read in it.
  const isZone = (zone: string): boolean =>
    zone === "UTC" || (zonePattern.test(zone) && formatter(zone) !== null);

  // Outside the range the runtime can format, 0: only an EDTF year far beyond any calendar reaches there.
  function offsetAt(t: number, zone: string): number {
    if (zone === "UTC") return 0;
    if (Math.abs(t) > intlLimit - 2 * daySeconds) return 0;
    const f = formatter(zone);
    if (f === null) return 0;
    const e = hourOf(Math.floor(t / hourSeconds), zone, f);
    return typeof e === "number" ? e : t < e.at ? e.before : e.after;
  }

  const wallOf = (t: number, zone: string): number => t + offsetAt(t, zone);
  const localDayNumber = (t: number, zone: string): number => Math.floor(wallOf(t, zone) / daySeconds);

  function wallToInstants(wall: number, zone: string): number[] {
    const offsets = new Set([
      offsetAt(wall - daySeconds, zone),
      offsetAt(wall, zone),
      offsetAt(wall + daySeconds, zone),
    ]);
    const out: number[] = [];
    for (const o of offsets) {
      const t = wall - o;
      if (wallOf(t, zone) === wall && !out.includes(t)) out.push(t);
    }
    return out.sort((a, b) => a - b);
  }

  function startOfDay(n: number, zone: string): number {
    const wall = n * daySeconds;
    const c = wallToInstants(wall, zone);
    if (c[0] !== undefined) return c[0];
    let lo = wall - 20 * 3600;
    let hi = wall + 20 * 3600;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (localDayNumber(mid, zone) >= n) hi = mid;
      else lo = mid;
    }
    return hi;
  }

  return { isZone, offsetAt, wallOf, localDayNumber, wallToInstants, startOfDay };
}

/** An instant as `YYYY-MM-DDTHH:MM:SSZ`; years outside 0000 to 9999 in the expanded form. */
export function instantText(t: number): string {
  const n = Math.floor(t / daySeconds);
  const s = t - n * daySeconds;
  const { y, m, d } = civil(n);
  return `${yearText(y)}-${pad(m)}-${pad(d)}T${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}Z`;
}

/** An instant string (`YYYY-MM-DDTHH:MM:SSZ`, naming a real second) as seconds, else null. */
export function parseInstant(s: string): number | null {
  if (!instantPattern.test(s)) return null;
  const y = Number(s.slice(0, 4));
  const mo = Number(s.slice(5, 7));
  const d = Number(s.slice(8, 10));
  const h = Number(s.slice(11, 13));
  const mi = Number(s.slice(14, 16));
  const se = Number(s.slice(17, 19));
  if (mo < 1 || mo > 12 || d < 1 || d > monthLength(y, mo)) return null;
  if (h > 23 || mi > 59 || se > 59) return null;
  return dayNumber(y, mo, d) * daySeconds + h * 3600 + mi * 60 + se;
}

/**
 * The runtime's time-zone data and ICU versions, or `unknown` where it does not state them. Read from the runtime's
 * own description, never from a clock.
 */
// canon:h2szh7 — Every answer counted on a rule or read from a profile carries a trace, down to the time-zone data's version
export function runtimeVersions(): Runtime {
  const p = (globalThis as { process?: { versions?: Record<string, unknown> } }).process;
  const v = p?.versions;
  const read = (k: string): string => (v && typeof v[k] === "string" && v[k] ? (v[k] as string) : "unknown");
  return { tz: read("tz"), icu: read("icu") };
}
