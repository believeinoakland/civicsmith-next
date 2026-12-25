// EDTF (ISO 8601-2) level 1 read as a band of days. Level 0 (dates, date-times, intervals) is read too, since level 1
// contains it. Every level 2 feature is refused by name; anything else is not EDTF. A band's ends are day numbers; an
// open (`..`) or unknown (empty) interval end is null, never a date.
import type { Band, EdtfFeature, Refusal } from "../contract.ts";
import { refuse } from "./answers.ts";
import { dayNumber, dayText, monthLength } from "./days.ts";

type Qualifiers = { uncertain: boolean; approximate: boolean; unspecified: boolean; season: boolean };
type Read = { readonly lo: number; readonly hi: number; readonly q: Qualifiers; readonly timed?: true };
type EdtfRefusal = Refusal<"date_invalid" | "edtf_unsupported">;
type End = "known" | "open" | "unknown";

/** The days between which a band's first or last day lies, one day twice where it's known; `timed` where a date-time
 *  is written there, a second somewhere in that day. */
export interface EdgeDays {
  readonly lo: number;
  readonly hi: number;
  readonly timed: boolean;
}

export interface BandDays {
  readonly lo: number | null;
  readonly hi: number | null;
  readonly start: End;
  readonly end: End;
  /** Where its first day lies and where its last; null at an open or unknown end. */
  readonly edges: { readonly first: EdgeDays | null; readonly last: EdgeDays | null };
  readonly qualifiers: Qualifiers & { interval: boolean };
}

const level2 = (feature: EdtfFeature, whole: string): EdtfRefusal => refuse("edtf_unsupported", whole, { feature });

// Seasons 21 to 23 as the union of the northern hemisphere's meteorological and astronomical seasons, so no convention
// is chosen: each opens on the meteorological first day and closes on the latest day this century on which the
// solstice or equinox ending the astronomical season falls. Winter, 24, is taken apart below. While every profile is
// northern the bands are fixed here; the first profile south of the equator makes them profile data.
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
const seasons: Record<number, readonly [number, number, number, number]> = {
  21: [3, 1, 6, 21],
  22: [6, 1, 9, 23],
  23: [9, 1, 12, 22],
};

// Level 2 features, recognised before the level 1 grammar is tried, so each is refused by name.
function level2Feature(s: string): EdtfFeature | null {
  if (/[[\]{}]/.test(s)) return "set";
  if (/^-?Y-?\d+E\d+/.test(s) || /\dE\d/.test(s)) return "exponential_year";
  if (/\dS\d/.test(s)) return "significant_digits";
  for (const p of s.split("/")) {
    if (/[?~%]/.test(p.slice(0, -1))) return "component_qualifier";
    const g = /^-?\d{4}-(\d{2})[?~%]?$/.exec(p);
    if (g && Number(g[1]) >= 25 && Number(g[1]) <= 41) return "sub_year_grouping";
  }
  return null;
}

// One date of level 0 or 1 with an optional whole-date qualifier, as inclusive day numbers.
function readDate(s: string, whole: string): Read | EdtfRefusal {
  const invalid = refuse("date_invalid", whole);
  const q: Qualifiers = { uncertain: false, approximate: false, unspecified: false, season: false };
  let t = s;
  const qm = /[?~%]$/.exec(t);
  if (qm) {
    t = t.slice(0, -1);
    if (qm[0] !== "~") q.uncertain = true;
    if (qm[0] !== "?") q.approximate = true;
  }
  let m = /^Y(-?)(\d+)$/.exec(t);
  if (m) {
    const digits = m[2] ?? "";
    if (digits.length <= 4) return invalid;
    const y = (m[1] ? -1 : 1) * Number(digits);
    if (!Number.isSafeInteger(y) || Math.abs(y) > 1e12) return invalid;
    return { lo: dayNumber(y, 1, 1), hi: dayNumber(y, 12, 31), q };
  }
  m = /^(-?)(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z|[+-]\d{2}(?::?\d{2})?)?$/.exec(t);
  if (m) {
    if (qm) return invalid;
    const y = (m[1] ? -1 : 1) * Number(m[2]);
    const mo = Number(m[3]);
    const d = Number(m[4]);
    if (mo < 1 || mo > 12 || d < 1 || d > monthLength(y, mo)) return invalid;
    if (Number(m[5]) > 23 || Number(m[6]) > 59 || Number(m[7]) > 59) return invalid;
    const n = dayNumber(y, mo, d);
    return { lo: n, hi: n, q, timed: true };
  }
  m = /^(-?)(\d{4}|\d{3}X|\d{2}XX)(?:-(\d{2}|XX)(?:-(\d{2}|XX))?)?$/.exec(t);
  if (!m) {
    if (/X/.test(t) && /^-?[\dX]{4}(-[\dX]{2}){0,2}$/.test(t)) return level2("unspecified_digits", whole);
    return invalid;
  }
  const neg = Boolean(m[1]);
  const ys = m[2] ?? "";
  const ms = m[3];
  const ds = m[4];
  if (/X/.test(ys)) {
    if (ms !== undefined) return level2("unspecified_digits", whole);
    q.unspecified = true;
    const lo = Number(ys.replace(/X/g, "0"));
    const hi = Number(ys.replace(/X/g, "9"));
    const a = neg ? -hi : lo;
    const b = neg ? -lo : hi;
    return { lo: dayNumber(a, 1, 1), hi: dayNumber(b, 12, 31), q };
  }
  const y = (neg ? -1 : 1) * Number(ys);
  if (ms === undefined) return { lo: dayNumber(y, 1, 1), hi: dayNumber(y, 12, 31), q };
  if (ms === "XX") {
    if (ds !== undefined && ds !== "XX") return level2("unspecified_digits", whole);
    q.unspecified = true;
    return { lo: dayNumber(y, 1, 1), hi: dayNumber(y, 12, 31), q };
  }
  const mo = Number(ms);
  if (mo >= 21 && mo <= 24) {
    if (ds !== undefined) return invalid;
    q.season = true;
    // Winter, 24: from 1 December of the year before to 21 March of the year after, so both conventions for which
    // winter a year names, and both for where winter ends, lie within it.
    if (mo === 24) return { lo: dayNumber(y - 1, 12, 1), hi: dayNumber(y + 1, 3, 21), q };
    const [m1, d1, m2, d2] = seasons[mo] as readonly [number, number, number, number];
    return { lo: dayNumber(y, m1, d1), hi: dayNumber(y, m2, d2), q };
  }
  if (mo >= 25 && mo <= 41) return level2("sub_year_grouping", whole);
  if (mo < 1 || mo > 12) return invalid;
  if (ds === undefined) return { lo: dayNumber(y, mo, 1), hi: dayNumber(y, mo, monthLength(y, mo)), q };
  if (ds === "XX") {
    q.unspecified = true;
    return { lo: dayNumber(y, mo, 1), hi: dayNumber(y, mo, monthLength(y, mo)), q };
  }
  const d = Number(ds);
  if (d < 1 || d > monthLength(y, mo)) return invalid;
  return { lo: dayNumber(y, mo, d), hi: dayNumber(y, mo, d), q };
}

type EndRead = Read | EdtfRefusal | { readonly kind: "open" | "unknown" };

// A date marked uncertain or approximate, one with digits left open, and a season lie somewhere between their bounds.
function edge(x: Read, side: "lo" | "hi"): EdgeDays {
  const loose = x.q.uncertain || x.q.approximate || x.q.unspecified || x.q.season;
  return { lo: loose ? x.lo : x[side], hi: loose ? x.hi : x[side], timed: x.timed === true };
}

/** The band as day numbers, or a refusal. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function readEdtf(s: string): BandDays | EdtfRefusal {
  if (s === "" || /\s/.test(s)) return refuse("date_invalid", s);
  const f = level2Feature(s);
  if (f) return level2(f, s);
  const parts = s.split("/");
  if (parts.length > 2) return refuse("date_invalid", s);
  if (parts.length === 1) {
    const r = readDate(s, s);
    if ("refused" in r) return r;
    return {
      lo: r.lo,
      hi: r.hi,
      start: "known",
      end: "known",
      edges: { first: edge(r, "lo"), last: edge(r, "hi") },
      qualifiers: { ...r.q, interval: false },
    };
  }
  const end = (p: string): EndRead => (p === ".." ? { kind: "open" } : p === "" ? { kind: "unknown" } : readDate(p, s));
  const a = end(parts[0] ?? "");
  const b = end(parts[1] ?? "");
  if ("refused" in a) return a;
  if ("refused" in b) return b;
  if ("kind" in a && "kind" in b) return refuse("date_invalid", s);
  if ("lo" in a && "hi" in b && a.lo > b.hi) return refuse("date_invalid", s);
  const q = { uncertain: false, approximate: false, unspecified: false, season: false, interval: true };
  for (const x of [a, b]) {
    if ("q" in x) {
      q.uncertain ||= x.q.uncertain;
      q.approximate ||= x.q.approximate;
      q.unspecified ||= x.q.unspecified;
      q.season ||= x.q.season;
    }
  }
  return {
    lo: "kind" in a ? null : a.lo,
    hi: "kind" in b ? null : b.hi,
    start: "kind" in a ? a.kind : "known",
    end: "kind" in b ? b.kind : "known",
    edges: { first: "kind" in a ? null : edge(a, "lo"), last: "kind" in b ? null : edge(b, "hi") },
    qualifiers: q,
  };
}

export function parseEdtf(s: string): Band | EdtfRefusal {
  const r = readEdtf(s);
  if ("refused" in r) return r;
  return {
    earliest: r.lo === null ? null : dayText(r.lo),
    latest: r.hi === null ? null : dayText(r.hi),
    qualifiers: { ...r.qualifiers, start: r.start, end: r.end },
  };
}
