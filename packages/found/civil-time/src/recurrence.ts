// Bounded recurrences and fiscal periods. The RFC 5545 subset is FREQ (WEEKLY, MONTHLY, YEARLY), INTERVAL, BYDAY
// (with an ordinal), BYMONTHDAY, BYSETPOS, EXDATE and UNTIL; any other part is refused by name. Wall time is kept
// across daylight-saving changes.
import { bodyLevel, bodyLevels } from "@civicsmith/found-jurisdictions";
import type {
  FiscalPeriod,
  FiscalTrace,
  Instance,
  Jurisdiction,
  LevelGiven,
  Note,
  OfficeLevel,
  RecurrenceTrace,
  Refusal,
  Undetermined,
  Weekday,
  When,
} from "../contract.ts";
import { arr, isObj, isRefusal, json, note, type Obj, reason, refuse, undetermined } from "./answers.ts";
import {
  addMonths,
  civil,
  dayNumber,
  daySeconds,
  dayText,
  monthLength,
  pad,
  parseDay,
  weekdayOf,
  weekdays,
} from "./days.ts";
import { daysHeld } from "./periods.ts";
import { type Span, type SpanRefusal, spanOf, zoneRefusal } from "./values.ts";
import { instantText, newZones, runtimeVersions, type Zones } from "./zone.ts";

const subset = ["FREQ", "INTERVAL", "BYDAY", "BYMONTHDAY", "BYSETPOS", "EXDATE", "UNTIL"];
type Freq = "WEEKLY" | "MONTHLY" | "YEARLY";
const freqs: readonly string[] = ["WEEKLY", "MONTHLY", "YEARLY"];
const maxInstances = 500;
const maxMonths = 24;
const rruleDays: Record<string, Weekday> = {
  SU: "sun",
  MO: "mon",
  TU: "tue",
  WE: "wed",
  TH: "thu",
  FR: "fri",
  SA: "sat",
};

type RecurrenceRefusal = Refusal<"date_invalid" | "rrule_unsupported">;
const unsupported = (part: string): RecurrenceRefusal => refuse("rrule_unsupported", undefined, { part });
const bad = (part: string): RecurrenceRefusal => refuse("date_invalid", part);

interface Stamp {
  readonly day: number;
  readonly sec?: number;
  readonly utc?: boolean;
}

// An RFC 5545 local or UTC date or date-time (`YYYYMMDD`, `YYYYMMDDTHHMMSS[Z]`).
function readStamp(s: string): Stamp | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(s);
  if (!m) return null;
  const day = parseDay(`${m[1]}-${m[2]}-${m[3]}`);
  if (day === null) return null;
  if (m[4] === undefined) return { day };
  return { day, sec: Number(m[4]) * 3600 + Number(m[5]) * 60 + Number(m[6]), utc: Boolean(m[7]) };
}

interface Rrule {
  readonly freq: Freq;
  readonly interval: number;
  readonly byday: readonly { readonly n: number | null; readonly day: Weekday }[] | null;
  readonly bymonthday: readonly number[] | null;
  readonly bysetpos: readonly number[] | null;
  readonly until: Stamp | null;
  readonly exdates: readonly Stamp[];
}

// The rule's parts, or a refusal naming the first part outside the subset.
function readRrule(text: string): Rrule | RecurrenceRefusal {
  const parts: Record<string, string> = {};
  const exdates: string[] = [];
  for (const raw of text.split(/\r?\n|;(?=[A-Z]+[=:])/)) {
    let line = raw.trim();
    if (!line) continue;
    if (/^RRULE:/i.test(line)) line = line.slice(6);
    if (/^EXDATE[;:]/i.test(line)) {
      exdates.push(...line.replace(/^EXDATE(;[^:]*)?:/i, "").split(","));
      continue;
    }
    for (const p of line.split(";")) {
      if (!p) continue;
      const eq = p.indexOf("=");
      if (eq < 1) return bad(p);
      const k = p.slice(0, eq).toUpperCase();
      const v = p.slice(eq + 1);
      if (!subset.includes(k)) return unsupported(k);
      if (k === "EXDATE") {
        exdates.push(...v.split(","));
        continue;
      }
      if (parts[k] !== undefined) return bad(k);
      parts[k] = v;
    }
  }
  const freq = parts.FREQ;
  if (!freq) return bad("FREQ");
  if (!freqs.includes(freq)) return unsupported(`FREQ=${freq}`);
  const interval = parts.INTERVAL === undefined ? 1 : Number(parts.INTERVAL);
  if (!Number.isInteger(interval) || interval < 1) return bad("INTERVAL");
  let byday: { n: number | null; day: Weekday }[] | null = null;
  if (parts.BYDAY !== undefined) {
    byday = [];
    for (const d of parts.BYDAY.split(",")) {
      const m = /^([+-]?\d{1,2})?(SU|MO|TU|WE|TH|FR|SA)$/.exec(d);
      if (!m || (m[1] !== undefined && (Number(m[1]) === 0 || Math.abs(Number(m[1])) > 53))) return bad(`BYDAY=${d}`);
      if (m[1] !== undefined && freq === "WEEKLY") return bad(`BYDAY=${d}`);
      byday.push({ n: m[1] === undefined ? null : Number(m[1]), day: rruleDays[m[2] ?? ""] as Weekday });
    }
  }
  let bymonthday: number[] | null = null;
  if (parts.BYMONTHDAY !== undefined) {
    bymonthday = parts.BYMONTHDAY.split(",").map(Number);
    if (!bymonthday.every((n) => Number.isInteger(n) && n !== 0 && Math.abs(n) <= 31)) return bad("BYMONTHDAY");
  }
  let bysetpos: number[] | null = null;
  if (parts.BYSETPOS !== undefined) {
    bysetpos = parts.BYSETPOS.split(",").map(Number);
    if (!bysetpos.every((n) => Number.isInteger(n) && n !== 0 && Math.abs(n) <= 366)) return bad("BYSETPOS");
  }
  let until: Stamp | null = null;
  if (parts.UNTIL !== undefined) {
    until = readStamp(parts.UNTIL);
    if (!until) return bad("UNTIL");
  }
  const ex: Stamp[] = [];
  for (const e of exdates) {
    const s = readStamp(e.trim());
    if (!s) return bad(`EXDATE=${e}`);
    ex.push(s);
  }
  return { freq: freq as Freq, interval, byday, bymonthday, bysetpos, until, exdates: ex };
}

const nth = (all: readonly number[], n: number): number | undefined => (n > 0 ? all[n - 1] : all[all.length + n]);

function weekdaysIn(first: number, len: number, day: Weekday): number[] {
  const all: number[] = [];
  for (let i = 0; i < len; i++) if (weekdayOf(first + i) === day) all.push(first + i);
  return all;
}

// The days one period yields, sorted, after BYSETPOS.
function periodDays(r: Rrule, start: number, dtDay: number): number[] {
  const { m: dm, d: dd } = civil(dtDay);
  const monthDays = (y: number, m: number): number[] => {
    const len = monthLength(y, m);
    const first = dayNumber(y, m, 1);
    let set: number[] | null = null;
    if (r.bymonthday)
      set = r.bymonthday
        .map((k) => (k > 0 ? k : len + k + 1))
        .filter((k) => k >= 1 && k <= len)
        .map((k) => first + k - 1);
    if (r.byday) {
      const bd: number[] = [];
      for (const { n, day } of r.byday) {
        const all = weekdaysIn(first, len, day);
        if (n === null) bd.push(...all);
        else {
          const x = nth(all, n);
          if (x !== undefined) bd.push(x);
        }
      }
      set = set ? set.filter((x) => bd.includes(x)) : bd;
    }
    return set ?? (dd <= len ? [first + dd - 1] : []);
  };
  let out: number[];
  if (r.freq === "WEEKLY") {
    const want = new Set(r.byday ? r.byday.map((b) => b.day) : [weekdayOf(dtDay)]);
    out = [0, 1, 2, 3, 4, 5, 6].map((i) => start + i).filter((n) => want.has(weekdayOf(n)));
    const bmd = r.bymonthday;
    if (bmd)
      out = out.filter((n) => {
        const c = civil(n);
        const len = monthLength(c.y, c.m);
        return bmd.some((k) => (k > 0 ? k : len + k + 1) === c.d);
      });
  } else if (r.freq === "MONTHLY") {
    const c = civil(start);
    out = monthDays(c.y, c.m);
  } else {
    const y = civil(start).y;
    if (!r.byday && !r.bymonthday) out = dm === 2 && dd === 29 && monthLength(y, 2) < 29 ? [] : [dayNumber(y, dm, dd)];
    else if (r.byday && !r.bymonthday && r.byday.some((b) => b.n !== null)) {
      const first = dayNumber(y, 1, 1);
      const len = dayNumber(y + 1, 1, 1) - first;
      out = [];
      for (const { n, day } of r.byday) {
        const all = weekdaysIn(first, len, day);
        if (n === null) out.push(...all);
        else {
          const x = nth(all, n);
          if (x !== undefined) out.push(x);
        }
      }
    } else {
      out = [];
      for (let m = 1; m <= 12; m++) out.push(...monthDays(y, m));
    }
  }
  out = [...new Set(out)].sort((a, b) => a - b);
  if (r.bysetpos) {
    const pick: number[] = [];
    for (const k of r.bysetpos) {
      const x = nth(out, k);
      if (x !== undefined) pick.push(x);
    }
    out = [...new Set(pick)].sort((a, b) => a - b);
  }
  return out;
}

// The instant of wall time `sec` on day `n` in `zone`: the first when it occurs twice, the time after the gap when
// the clocks skip it (RFC 5545 §3.3.5).
function instantOn(zs: Zones, n: number, sec: number, zone: string): { t: number; shifted?: boolean } {
  const wall = n * daySeconds + sec;
  const c = zs.wallToInstants(wall, zone);
  if (c[0] !== undefined) return { t: c[0] };
  return { t: wall - zs.offsetAt(wall - daySeconds, zone), shifted: true };
}

// A string `dtstart`, `from` or `to` read in the recurrence's zone: a local date-time, a day, or an instant.
function readWhen(zs: Zones, w: When, zone: string): Span | SpanRefusal {
  if (typeof w !== "string") return spanOf(zs, w);
  if (/T/.test(w) && !/Z$/.test(w))
    return spanOf(zs, { value: w, precision: w.length > 16 ? "second" : "minute", zone });
  if (w.length === 10) return spanOf(zs, { value: w, precision: "day", zone });
  return spanOf(zs, w);
}

/** The instances of a recurrence between two dates, within at most 24 months after `from` or 500 instances. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
export function expandRecurrence(q: {
  readonly rrule: string;
  readonly dtstart: When;
  readonly zone: string;
  readonly from: When;
  readonly to: When;
}):
  | { instances: Instance[]; truncated: boolean; trace: RecurrenceTrace }
  | Undetermined<"not_settled">
  | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported" | "rrule_unsupported"> {
  const zs = newZones();
  const { zone } = q;
  const zr = zoneRefusal(zs, zone);
  if (zr) return zr;
  const r = readRrule(q.rrule);
  if (isRefusal(r)) return r;
  const ds = readWhen(zs, q.dtstart, zone);
  if (isRefusal(ds)) return ds;
  const fs = readWhen(zs, q.from, zone);
  if (isRefusal(fs)) return fs;
  const ts = readWhen(zs, q.to, zone);
  if (isRefusal(ts)) return ts;
  if (ds.lo === null || fs.lo === null || ts.hi === null) return undetermined("not_settled", reason("window_open_end"));
  const dsLo = ds.lo;
  const fsLo = fs.lo;
  const tsHi = ts.hi;
  const wallStart = dsLo + zs.offsetAt(dsLo, zone);
  const dtDay = Math.floor(wallStart / daySeconds);
  const sec = ds.dt.precision === "day" ? 0 : wallStart - dtDay * daySeconds;
  const fromDay = Math.floor((fsLo + zs.offsetAt(fsLo, zone)) / daySeconds);
  const later = addMonths(fromDay, maxMonths);
  const limitDay = "day" in later ? later.day : later.candidates[1];
  const limitWall = limitDay * daySeconds;
  const limit = Math.min(tsHi, zs.wallToInstants(limitWall, zone)[0] ?? limitWall - zs.offsetAt(limitWall, zone));
  const until = r.until;
  const untilT =
    until?.sec === undefined
      ? null
      : until.utc
        ? until.day * daySeconds + until.sec
        : instantOn(zs, until.day, until.sec, zone).t;
  const untilDay = until ? until.day : null;
  const exT = new Set<number>();
  const exDays = new Set<number>();
  for (const e of r.exdates) {
    if (e.sec === undefined) exDays.add(e.day);
    else exT.add(e.utc ? e.day * daySeconds + e.sec : instantOn(zs, e.day, e.sec, zone).t);
  }
  // Period starts: the week (from Monday), month or year holding dtstart, stepped by INTERVAL, skipped ahead to `from`.
  const c0 = civil(dtDay);
  const periodStart = (k: number): number => {
    if (r.freq === "WEEKLY") return dtDay - ((weekdays.indexOf(weekdayOf(dtDay)) + 6) % 7) + 7 * k * r.interval;
    if (r.freq === "MONTHLY") {
      const idx = c0.y * 12 + c0.m - 1 + k * r.interval;
      return dayNumber(Math.floor(idx / 12), (((idx % 12) + 12) % 12) + 1, 1);
    }
    return dayNumber(c0.y + k * r.interval, 1, 1);
  };
  const shortest = r.freq === "WEEKLY" ? 7 : r.freq === "MONTHLY" ? 28 : 365;
  const longest = r.freq === "WEEKLY" ? 7 : r.freq === "MONTHLY" ? 31 : 366;
  let k = 0;
  if (fromDay - dtDay > 2 * shortest * r.interval)
    k = Math.max(0, Math.floor((fromDay - dtDay) / (longest * r.interval)) - 1);
  const instances: Instance[] = [];
  const notes: Note[] = [];
  let truncated = false;
  for (let guard = 0; guard < 100000; guard++, k++) {
    const p = periodStart(k);
    if (p * daySeconds - 14 * 3600 >= limit) {
      truncated = limit < tsHi;
      break;
    }
    if (untilDay !== null && p > untilDay) break;
    let stop = false;
    for (const n of periodDays(r, p, dtDay)) {
      if (n < dtDay) continue;
      const it = instantOn(zs, n, sec, zone);
      if (it.t < dsLo) continue;
      if (untilT !== null ? it.t > untilT : untilDay !== null && n > untilDay) {
        stop = true;
        break;
      }
      if (it.t >= limit) {
        if (limit < tsHi) truncated = true;
        stop = true;
        break;
      }
      if (it.t < fsLo) continue;
      if (exDays.has(n) || exT.has(it.t)) {
        notes.push(note("excluded", { day: dayText(n) }));
        continue;
      }
      if (instances.length >= maxInstances) {
        truncated = true;
        stop = true;
        break;
      }
      if (it.shifted) notes.push(note("wall_time_shifted", { day: dayText(n), zone }));
      const w = it.t + zs.offsetAt(it.t, zone);
      const wn = Math.floor(w / daySeconds);
      const ws = w - wn * daySeconds;
      const isDay = ds.dt.precision === "day";
      instances.push({
        value: isDay ? dayText(wn) : `${dayText(wn)}T${pad(Math.floor(ws / 3600))}:${pad(Math.floor(ws / 60) % 60)}`,
        precision: isDay ? "day" : "minute",
        zone,
        instant: instantText(it.t),
      });
    }
    if (stop) break;
  }
  if (truncated)
    notes.push(
      instances.length >= maxInstances
        ? note("stopped_at_instances", { instances: String(maxInstances) })
        : note("stopped_at_months", { months: String(maxMonths) }),
    );
  const trace: RecurrenceTrace = {
    rrule: q.rrule,
    dtstart: q.dtstart,
    zone,
    from: q.from,
    to: q.to,
    limits: { months: maxMonths, instances: maxInstances },
    notes,
    runtime: runtimeVersions(),
  };
  return { instances, truncated, trace };
}

// ---- Fiscal periods ----

interface Period extends FiscalPeriod {
  readonly startN: number;
  readonly endN: number;
}

function periodFor(y: number, f: Obj): Period {
  const [mm = 1, dd = 1] = String(f.start).split("-").map(Number);
  const start = dayNumber(y, mm, Math.min(dd, monthLength(y, mm)));
  const next = dayNumber(y + 1, mm, Math.min(dd, monthLength(y + 1, mm)));
  const endY = civil(next - 1).y;
  const named = f.named_by === "start" ? y : endY;
  const label = String(typeof f.label === "string" ? f.label : "FY{year}")
    .replace(/\{start\}/g, String(y))
    .replace(/\{end\}/g, String(endY))
    .replace(/\{start2\}/g, String(y).slice(-2))
    .replace(/\{end2\}/g, String(endY).slice(-2))
    .replace(/\{year\}/g, String(named));
  return { label, start: dayText(start), end: dayText(next - 1), startN: start, endN: next - 1 };
}

type YearRead = { readonly year: Obj; readonly level?: OfficeLevel };
type NoYear = Undetermined<"fact_withheld" | "fact_absent">;

const yearForm = (f: Obj): string => JSON.stringify([f.start, f.named_by, f.label]);

/** The fiscal year a body goes by: its own; else that of the bodies of its level, by the level's entry or by the one of
 *  the bodies that no profile names (`*`), where it is for that level. Where the level isn't known, it is told only if
 *  bodies of every level have one year. One that is withheld, alone or with the whole section, is never passed over for
 *  the next, and another body's says nothing of this one. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:8ghvb1 — Undetermined is a first-class answer
function yearOfBody(j: Jurisdiction, body: string, given: LevelGiven | undefined): YearRead | NoYear {
  const list = arr(j.view.fiscal_year).filter(isObj);
  const withheld = (key: string, level?: OfficeLevel): NoYear | null => {
    // The year of whoever is not named is a level's too, where one of the profiles says that it is for that level.
    const isOfLevel = (values: Jurisdiction["conflicts"][number]["values"]): boolean =>
      values.length === 0 ||
      values.some(({ value }) => !isObj(value) || !Array.isArray(value.bodies) || value.bodies.includes(level));
    const at = j.conflicts
      .filter(
        (c) =>
          c.at === "fiscal_year" ||
          c.at === `fiscal_year[${key}]` ||
          (level !== undefined && c.at === "fiscal_year[*]" && isOfLevel(c.values)),
      )
      .map((c) => c.at);
    if (!at.length) return null;
    return undetermined("fact_withheld", reason("fiscal_year_withheld", { body, at: [...new Set(at)].join(", ") }));
  };
  const absent: NoYear = undetermined("fact_absent", reason("fiscal_year_absent", { body }));
  const own = list.find((x) => x.body === body);
  if (own) return { year: own };
  const ownWithheld = withheld(body);
  if (ownWithheld) return ownWithheld;
  if (body === "*") return absent;
  const every = list.find((x) => x.body === "*");
  // One that says of no level was stated by the caller for whatever is asked: no profile holds such a one.
  if (every && !Array.isArray(every.bodies)) return { year: every };
  const atLevel = (level: OfficeLevel): YearRead | NoYear => {
    // An entry of the level's own is held only where every profile that speaks of the level agrees with it.
    const its = list.find((x) => x.level === level);
    if (its) return { year: its, level };
    const no = withheld(level, level);
    if (no) return no;
    return every && arr(every.bodies).includes(level) ? { year: every, level } : absent;
  };
  const level = given !== undefined && given !== "unknown" ? given : bodyLevel(j.view, body);
  if (level !== null) return atLevel(level);
  let same: Obj | null = null;
  for (const one of bodyLevels) {
    const read = atLevel(one);
    if ("undetermined" in read) return read;
    if (same && yearForm(same) !== yearForm(read.year)) return absent;
    same ??= read.year;
  }
  return same ? { year: same } : absent;
}

/** The fiscal period holding a date, from the fiscal year its body goes by. */
// canon:8x80j0 — Fiscal period
export function fiscalPeriod(q: {
  readonly date: When;
  readonly body: string;
  readonly level?: LevelGiven;
  readonly jurisdiction: Jurisdiction;
}):
  | (FiscalPeriod & { trace: FiscalTrace })
  | (Undetermined & { candidates?: FiscalPeriod[]; trace?: FiscalTrace })
  | SpanRefusal {
  const { body, jurisdiction: j } = q;
  const read = yearOfBody(j, body, q.level);
  if ("undetermined" in read) return read;
  const { year: f, level } = read;
  if (
    typeof f.start !== "string" ||
    !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(f.start) ||
    (f.named_by !== "start" && f.named_by !== "end")
  )
    return undetermined("fact_invalid", reason("fiscal_year_form", { body }));
  const held = daysHeld(newZones(), q.date);
  if (!("lo" in held)) return held;
  const { lo, hi, value } = held;
  const yearOf = (n: number): Period => {
    const y = civil(n).y;
    const p = periodFor(y, f);
    return n >= p.startN ? p : periodFor(y - 1, f);
  };
  const a = yearOf(lo);
  const b = yearOf(hi);
  const out = (p: Period): FiscalPeriod => ({ label: p.label, start: p.start, end: p.end });
  const trace: FiscalTrace = {
    // A level's own year names no body, so the one asked stands for it: asked again, it has the same year.
    body: typeof f.body === "string" ? f.body : body,
    ...(level === undefined ? {} : { level }),
    start: f.start,
    namedBy: f.named_by,
    status: json(f.status),
    basis: json(f.basis),
    runtime: runtimeVersions(),
  };
  if (a.startN !== b.startN)
    return {
      ...undetermined("not_settled", reason("spans_two_fiscal_years", { value, label: a.label, label_2: b.label })),
      candidates: [out(a), out(b)],
      trace,
    };
  return { ...out(a), trace };
}
