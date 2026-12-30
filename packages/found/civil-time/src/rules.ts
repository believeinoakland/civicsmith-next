// Time rules counted the law's way on a jurisdiction's calendar. A rule is a `deadlines` entry of the view; every
// closed day, weekend, closure list, office hour, channel cutoff and receipt rule is read from the view, and each
// calendar entry's status from the caller's reader. "Now" is never read: `overdueOn` takes the caller's instant.
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type {
  DateTime,
  DependencyTrace,
  Due,
  DueAnswer,
  DueQuery,
  DueSetBy,
  ExtensionTrace,
  FactOf,
  Jurisdiction,
  LevelGiven,
  Note,
  Observed,
  Office,
  OwnDaysFrom,
  Refusal,
  Roll,
  RuleAnswer,
  RuleHead,
  RuleQuery,
  RuleTrace,
  RuleUndetermined,
  Side,
  Skipped,
  SpanAnswer,
  SpanUnit,
  StatedBy,
  TimeRule,
  TolledSpan,
  Undetermined,
  When,
} from "../contract.ts";
import {
  arr,
  isNo,
  isObj,
  isRefusal,
  isUndetermined,
  json,
  note,
  type Obj,
  reason,
  refuse,
  undetermined,
} from "./answers.ts";
import { type Calendar, calendar, calendarStated, closedAlso, missing, weekendsOf } from "./calendar.ts";
import { addMonths, civil, daySeconds, dayText, pad, parseDay, weekdayOf } from "./days.ts";
import { type Span, type SpanRefusal, spanOf, viewZone, zoneRefusal } from "./values.ts";
import { instantText, newZones, parseInstant, runtimeVersions, type Zones } from "./zone.ts";

type Units = "days" | "hours" | "business_hours" | "months" | "years";
const unitsList: readonly Units[] = ["days", "hours", "business_hours", "months", "years"];
type Direction = "forward" | "backward";

interface ReadRule {
  readonly units: Units;
  readonly amount: number;
  readonly direction: Direction;
  readonly count: "calendar" | "business" | null;
  readonly roll: boolean;
  readonly closures: string | null;
  readonly startDelay: { readonly days: number; readonly count: "calendar" | "business"; readonly said: Obj } | null;
}

const ruleInvalid = (field: string, code: Parameters<typeof reason>[0], fills: Record<string, string> = {}) =>
  undetermined("rule_invalid", reason(code, fills), [], field);

/** A rule read into the shape the counter takes, or undetermined naming the field at fault. */
// canon:z3v9ry — Rules count the law's way
function readRule(rule: TimeRule): ReadRule | Undetermined<"rule_invalid"> {
  const units = rule.units;
  const amount = rule.amount;
  if (!unitsList.includes(units as Units))
    return ruleInvalid("units", "rule_units", { units: String(units), allowed: unitsList.join(", ") });
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0)
    return ruleInvalid("amount", "rule_amount");
  const direction = rule.direction === undefined ? "forward" : rule.direction;
  if (direction !== "forward" && direction !== "backward")
    return ruleInvalid("direction", "rule_direction", { direction: String(direction) });
  const count = rule.count;
  if (units === "days") {
    if (count === undefined) return ruleInvalid("count", "rule_count_unstated");
    if (count !== "calendar" && count !== "business")
      return ruleInvalid("count", "rule_count", { count: String(count) });
  } else if (count !== undefined) return ruleInvalid("count", "rule_count_with_units", { units: String(units) });
  if (rule.roll !== undefined && typeof rule.roll !== "boolean") return ruleInvalid("roll", "rule_roll");
  if (rule.closures !== undefined && typeof rule.closures !== "string") return ruleInvalid("closures", "rule_closures");
  if (
    rule.due_at !== undefined &&
    rule.due_at !== "close_of_business" &&
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(rule.due_at))
  )
    return ruleInvalid("due_at", "rule_due_at");
  if (
    rule.applies_on !== undefined &&
    (!Array.isArray(rule.applies_on) || !rule.applies_on.every((d) => typeof d === "string" && d.length === 3))
  )
    return ruleInvalid("applies_on", "rule_applies_on");
  const ext = rule.extension;
  if (ext !== undefined && ext !== null) {
    if (!isObj(ext) || typeof ext.days !== "number" || !Number.isInteger(ext.days) || ext.days <= 0)
      return ruleInvalid("extension", "rule_extension_days");
    if (ext.count !== undefined && ext.count !== "calendar" && ext.count !== "business")
      return ruleInvalid("extension", "rule_extension_count", { count: String(ext.count) });
  }
  const delay = readStartDelay(rule, units as Units);
  if (delay !== null && "undetermined" in delay) return delay;
  return {
    units: units as Units,
    amount,
    direction,
    count: units === "days" ? (count as "calendar" | "business") : null,
    roll: rule.roll === true,
    closures: typeof rule.closures === "string" ? rule.closures : null,
    startDelay: delay,
  };
}

// By how many days a rule's time may start after the receipt it is counted from, or null where it starts then.
function readStartDelay(rule: TimeRule, units: Units): ReadRule["startDelay"] | Undetermined<"rule_invalid"> {
  const said = rule.start_delay;
  if (said === undefined || said === null) return null;
  const isOfHours = units === "hours" || units === "business_hours";
  if (isOfHours || !isObj(said)) return ruleInvalid("start_delay", "rule_start_delay");
  const { days, count } = said;
  if (
    typeof days !== "number" ||
    !Number.isInteger(days) ||
    days <= 0 ||
    (count !== "calendar" && count !== "business")
  )
    return ruleInvalid("start_delay", "rule_start_delay");
  return { days, count, said };
}

type Tolled = Map<number, TolledSpan>;

// The days of the tolled spans, inclusive; null where a span is not two days in order.
function tolledDays(tolled: readonly TolledSpan[]): Tolled | null {
  const set: Tolled = new Map();
  for (const s of tolled) {
    const a = parseDay(s.from);
    const b = parseDay(s.to);
    if (a === null || b === null || a > b) return null;
    for (let n = a; n <= b; n++) set.set(n, s);
  }
  return set;
}

const tolledSkip = (n: number, s: TolledSpan): Skipped => ({ day: dayText(n), why: "tolled", from: s.from, to: s.to });

interface Trace {
  skipped: Skipped[];
  roll: Roll[];
  notes: Note[];
}

// Counts `amount` days from day `n0` (excluded) in `dir`: every day for a calendar count, else the days not closed;
// tolled days never count. Each day passed over is traced.
function countDays(
  n0: number,
  amount: number,
  dir: number,
  business: boolean,
  cal: Calendar,
  tolled: Tolled,
  skipped: Skipped[],
): { day: number } | Undetermined {
  let n = n0;
  let k = 0;
  while (k < amount) {
    n += dir;
    const t = tolled.get(n);
    if (t) {
      skipped.push(tolledSkip(n, t));
      continue;
    }
    if (business) {
      const c = cal.closedOn(n);
      if ("undetermined" in c) return c;
      if (c.closed) {
        skipped.push(c.skip(n));
        continue;
      }
    }
    k++;
  }
  return { day: n };
}

// From a closed last day to the next (forward) or previous (backward) day that is not closed.
function rollDay(n: number, dir: number, cal: Calendar, rolled: Skipped[]): { day: number } | Undetermined {
  let m = n;
  for (let guard = 0; guard < 400; guard++) {
    const c = cal.closedOn(m);
    if ("undetermined" in c) return c;
    if (!c.closed) break;
    rolled.push(c.skip(m));
    m += dir;
  }
  return { day: m };
}

function rollIfAsked(
  r: { roll: boolean },
  n: number,
  dir: number,
  cal: Calendar,
  trace: Trace,
): { day: number } | Undetermined {
  if (!r.roll) return { day: n };
  const rolled: Skipped[] = [];
  const out = rollDay(n, dir, cal, rolled);
  if ("undetermined" in out) return out;
  if (rolled.length) trace.roll.push({ from: dayText(n), to: dayText(out.day), passed: rolled });
  return out;
}

const find = (list: unknown, pred: (x: Obj) => boolean): Obj | null => arr(list).filter(isObj).find(pred) ?? null;

type OfficeFact = { readonly said: readonly Obj[] } | { readonly at: string };

// What the profiles say of one fact of an office, a counterparty by its role or a venue by its action kind; or, where
// they disagree, on what (`at`). A disagreement about another body's office of the same role isn't about this one.
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function officeFact(j: Jurisdiction, office: Office, fact: "hours" | "time_zone"): OfficeFact {
  const isRole = typeof office === "string";
  const its = isRole
    ? arr(j.view.counterparties).filter((x): x is Obj => isObj(x) && x.role === office)
    : arr(j.view.action_kinds).flatMap((x) => (isObj(x) && x.kind === office.venue && isObj(x.venue) ? [x.venue] : []));
  const paths = isRole
    ? its.map((x) => `counterparties[${office}/${String(x.body)}].${fact}`)
    : [
        `action_kinds[${String(office.venue)}].venue.${fact}`,
        ...(fact === "hours" ? [`action_kinds[${String(office.venue)}].venue`] : []),
      ];
  const withheld = j.conflicts.map((c) => c.at).filter((at) => paths.includes(at));
  if (withheld.length) return { at: withheld.join(", ") };
  return { said: its.flatMap((x) => (isObj(x[fact]) ? [x[fact]] : [])) };
}

type ZoneRead = { readonly zone: string | null } | { readonly at: string };

// The zone that the profiles give an office of its own, null where they give none; or, where they disagree, on what (`at`).
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function officeZone(zs: Zones, j: Jurisdiction, office: Office | null): ZoneRead {
  if (office === null) return { zone: null };
  const read = officeFact(j, office, "time_zone");
  if ("at" in read) return read;
  const zones = read.said.flatMap(({ value }) => (typeof value === "string" && zs.isZone(value) ? [value] : []));
  const [zone, ...others] = [...new Set(zones)];
  return others.length
    ? { at: typeof office === "string" ? "counterparties" : "action_kinds" }
    : { zone: zone ?? null };
}

// The action kind the rule applies to.
const kindOf = (j: Jurisdiction, rule: TimeRule): Obj | null =>
  find(j.view.action_kinds, (x) => x.kind === rule.applies_to);

type Holds = "yes" | "no" | "open";

// Whether a fact for the bodies of those levels holds for an office of that level: `open` where whose it is isn't said,
// or where the level isn't known and the fact isn't for every body that the kind's records laws bind.
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
function holdsFor(j: Jurisdiction, kind: Obj | null, given: unknown, level: LevelGiven): Holds {
  if (!Array.isArray(given)) return "open";
  const bodies: readonly unknown[] = given;
  if (level !== "unknown") return bodies.includes(level) ? "yes" : "no";
  const laws = arr(kind?.laws).map((name) => find(j.view.records_laws, (law) => law.name === name));
  const isForAll = (law: Obj | null): boolean =>
    law !== null &&
    isObj(law.binds) &&
    Array.isArray(law.binds.levels) &&
    law.binds.levels.every((one: unknown) => bodies.includes(one));
  return laws.length > 0 && laws.every(isForAll) ? "yes" : "open";
}

// Whether a rule's own practice calendar is the practice of an office of that level. A rule for the bodies of one level
// says by that whose it is.
function practiceHolds(j: Jurisdiction, rule: TimeRule, observed: Obj, level: LevelGiven): Holds {
  const own = arr(rule.bodies);
  return holdsFor(j, kindOf(j, rule), observed.bodies ?? (own.length === 1 ? own : null), level);
}

// The practice calendars that the profiles give the rule and disagree on, where one may be that of an office of that
// level: each list once, undetermined.
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function practicesWithheld(j: Jurisdiction, rule: TimeRule, level: LevelGiven): Observed[] {
  const at = `deadlines[${String(rule.rule)}/${String(rule.applies_to)}].observed`;
  const lists = j.conflicts
    .filter((c) => c.at === at)
    .flatMap((c) => c.values.map(({ value }) => value))
    .flatMap((one) =>
      isObj(one) && typeof one.closures === "string" && practiceHolds(j, rule, one, level) !== "no"
        ? [one.closures]
        : [],
    );
  const why = undetermined("fact_withheld", reason("practice_withheld", { at }));
  return [...new Set(lists)].map((closures) => ({ label: "observed_practice", closures, ...why }));
}

// The closure list by which the kind's venue tells its closed days, or null where the rule has no venue that names one.
function venueList(j: Jurisdiction, rule: TimeRule): string | null {
  const venue = kindOf(j, rule)?.venue;
  const receipt = isObj(venue) ? venue.receipt : null;
  return isObj(receipt) && typeof receipt.closures === "string" ? receipt.closures : null;
}

// Why the day of receipt can't be told: the profiles disagree on the venue, or on its cutoff or receipt rule, and one of
// them has a venue for an office of that level.
function receiptWithheld(j: Jurisdiction, kind: Obj, level: LevelGiven): Undetermined | null {
  const at = `action_kinds[${String(kind.kind)}].venue`;
  const isFor = (venue: unknown): boolean =>
    isObj(venue) && (level === "unknown" || !Array.isArray(venue.bodies) || venue.bodies.includes(level));
  const about = j.conflicts.filter((c) =>
    c.at === at
      ? c.values.some(({ value }) => isFor(value))
      : (c.at === `${at}.cutoff` || c.at === `${at}.receipt`) && isFor(kind.venue),
  );
  if (about.length === 0) return null;
  return undetermined("fact_withheld", reason("receipt_withheld", { at: about.map((c) => c.at).join(", ") }));
}

const dayDt = (n: number, zone: string): DateTime => ({ value: dayText(n), precision: "day", zone });

function minuteDt(zs: Zones, t: number, zone: string): DateTime {
  const w = zs.wallOf(t, zone);
  const n = Math.floor(w / daySeconds);
  const s = w - n * daySeconds;
  return {
    value: `${dayText(n)}T${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}`,
    precision: "minute",
    zone,
  };
}

// The due day at its time: `HH:MM`, or the close of business of the governing office's hours.
function dueAtTime(
  zs: Zones,
  rule: TimeRule,
  n: number,
  zone: string,
  j: Jurisdiction,
  office: Office | null,
  trace: Trace,
): DateTime {
  if (rule.due_at === undefined) return dayDt(n, zone);
  let hhmm = String(rule.due_at);
  if (rule.due_at === "close_of_business") {
    // An office's hours are by its own clock, so where its zone can't be told, neither can the time it closes.
    const its = officeZone(zs, j, office);
    const hours: OfficeFact = office === null ? { said: [] } : officeFact(j, office, "hours");
    const withheld = [its, hours].flatMap((one) => ("at" in one ? [one.at] : []));
    if (withheld.length) {
      trace.notes.push(note("close_of_business_withheld", { at: withheld.join(", ") }));
      return dayDt(n, zone);
    }
    if ("zone" in its) zone = its.zone ?? zone;
    const h = ("said" in hours && hours.said[0]) || null;
    const wd = weekdayOf(n);
    const closes = h
      ? arr(h.weekly)
          .filter(isObj)
          .filter((s) => s.day === wd)
          .map((s) => String(s.close))
      : [];
    const last = closes.sort().pop();
    if (last === undefined) {
      trace.notes.push(h ? note("close_of_business_no_opening", { weekday: wd }) : note("close_of_business_no_hours"));
      return dayDt(n, zone);
    }
    hhmm = last;
    trace.notes.push(note("close_of_business_at", { time: hhmm }));
  }
  const [hh, mm] = hhmm.split(":").map(Number);
  if (!zs.wallToInstants(n * daySeconds + (hh ?? 0) * 3600 + (mm ?? 0) * 60, zone).length) return dayDt(n, zone);
  return { value: `${dayText(n)}T${hhmm}`, precision: "minute", zone };
}

interface FullTrace extends Trace {
  closures: string | null;
  anchorDay?: string | readonly [string, string];
  cutoff?: NonNullable<RuleTrace["cutoff"]>;
  receipt?: NonNullable<RuleTrace["receipt"]>;
  startDelay?: NonNullable<RuleTrace["startDelay"]>;
  officeZone?: string;
  officeClosures?: NonNullable<RuleTrace["officeClosures"]>;
}

type Counted = Undetermined | SpanRefusal;

interface AnchorDays {
  readonly first: number;
  readonly last: number;
}

// The days of receipt as the kind's venue moves them: past its cutoff, then by its receipt rule, each to the next day
// that is open by the closure list which that rule names (`cal`; null where it names none). `zone` is the venue's own,
// by whose clock its cutoff is.
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
function movedByVenue(
  zs: Zones,
  s: Span & { readonly lo: number },
  given: AnchorDays,
  zone: string,
  venue: Obj,
  cal: Calendar | null,
  trace: FullTrace,
): AnchorDays | Undetermined {
  let { first, last } = given;
  const receipt = isObj(venue.receipt) ? venue.receipt : null;
  if (receipt === null && !isObj(venue.cutoff)) return given;
  if (cal === null || receipt?.rule !== "next_business_day")
    return ruleInvalid("venue receipt", "rule_receipt", { rule: String(receipt?.rule ?? "") });
  if ((s.dt.precision === "minute" || s.dt.precision === "second") && isObj(venue.cutoff)) {
    const time = venue.cutoff.time;
    if (typeof time === "string") {
      const [h, m] = time.split(":").map(Number);
      const wall = zs.wallOf(s.lo, zone) - first * daySeconds;
      if (wall > (h ?? 0) * 3600 + (m ?? 0) * 60) {
        const r = rollDay(first + 1, 1, cal, []);
        if ("undetermined" in r) return r;
        trace.cutoff = { time, citation: json(venue.cutoff.citation), from: dayText(first), to: dayText(r.day) };
        first = last = r.day;
      }
    }
  }
  const f = rollDay(first, 1, cal, []);
  if ("undetermined" in f) return f;
  const l = rollDay(last, 1, cal, []);
  if ("undetermined" in l) return l;
  if (f.day !== first || l.day !== last)
    trace.receipt = {
      rule: "next_business_day",
      citation: json(receipt.citation),
      from: dayText(first),
      to: dayText(f.day),
    };
  return { first: f.day, last: l.day };
}

// Whether the law itself makes the move of the day of receipt that was traced, and not the office by a rule of its own.
const isMovedByLaw = (venue: Obj, trace: FullTrace): boolean =>
  [trace.cutoff && venue.cutoff, trace.receipt && venue.receipt].every((one) => !isObj(one) || one.set_by === "law");

// The first and last local day, in the governing zone, that the rule's time may be counted from: the anchor's own; those
// the venue moves them to, where it holds for the office and the law makes the move, or where the office's own practice
// is counted; both, where that isn't known, or where the move is the office's own; and then on to the last day the law
// lets the time start.
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
// canon:8ghvb1 — Undetermined is a first-class answer
function anchorDays(
  zs: Zones,
  anchor: When,
  zone: string,
  rule: TimeRule,
  delay: ReadRule["startDelay"],
  j: Jurisdiction,
  office: Office | null,
  level: LevelGiven,
  cal: Calendar,
  venueCal: Calendar | null,
  trace: FullTrace,
  isPractice = false,
): AnchorDays | Counted {
  const s = spanOf(zs, anchor);
  if (isRefusal(s)) return s;
  const { lo } = s;
  if (lo === null || s.hi === null)
    return undetermined("anchor_undetermined", reason("anchor_open_end", { value: s.dt.value }));
  const end = s.hi - 1;
  // Whole days have no time of day to read by another clock: they are the days they name, in their own zone.
  const isDay = s.dt.precision === "day" || s.dt.precision === "edtf";
  const daysIn = (of: string): AnchorDays => {
    if (s.dt.precision === "edtf")
      return { first: zs.localDayNumber(lo, s.dt.zone), last: zs.localDayNumber(end, s.dt.zone) };
    if (!isDay) return { first: zs.localDayNumber(lo, of), last: zs.localDayNumber(end, of) };
    const n = parseDay(s.dt.value) ?? 0;
    return { first: n, last: n };
  };
  const kind = rule.starts === "received" ? kindOf(j, rule) : null;
  const withheld = kind && receiptWithheld(j, kind, level);
  if (withheld) return withheld;
  const venue = kind && isObj(kind.venue) ? kind.venue : null;
  const holds = kind && venue ? holdsFor(j, kind, venue.bodies, level) : "no";
  // A request is received on the day it is where it arrives: at the venue, or else at the office.
  const its = rule.starts === "received" && !isDay ? officeZone(zs, j, office) : { zone: null };
  const there = kind && holds !== "no" && !isDay ? officeZone(zs, j, { venue: String(kind.kind) }) : { zone: null };
  const unsaid = "at" in there ? there : "at" in its && !(holds === "yes" && there.zone) ? its : null;
  if (unsaid && "at" in unsaid) return undetermined("fact_withheld", reason("receipt_withheld", { at: unsaid.at }));
  const officeIn = ("zone" in its ? its.zone : null) ?? zone;
  const venueIn = ("zone" in there ? there.zone : null) ?? officeIn;
  let days = daysIn(holds === "yes" ? venueIn : officeIn);
  const own = holds === "no" ? officeIn : venueIn;
  if (own !== zone) trace.officeZone = own;
  if (days.first !== days.last)
    trace.notes.push(note("anchor_spans_days", { from: dayText(days.first), to: dayText(days.last) }));
  if (venue && holds !== "no") {
    const moved = movedByVenue(zs, { ...s, lo }, daysIn(venueIn), venueIn, venue, venueCal, trace);
    if ("undetermined" in moved) return moved;
    if (holds === "yes" && (isPractice || isMovedByLaw(venue, trace))) days = moved;
    else if (moved.first !== days.first || moved.last !== days.last) {
      // The venue's day may be the earlier one, where its zone is behind the office's.
      days = { first: Math.min(days.first, moved.first), last: Math.max(days.last, moved.last) };
      trace.notes.push(
        note(holds === "yes" ? "receipt_rule_own" : "receipt_rule_open", {
          from: dayText(days.first),
          to: dayText(days.last),
        }),
      );
    }
  }
  if (delay === null) return days;
  const latest = countDays(days.last, delay.days, 1, delay.count === "business", cal, new Map(), []);
  if ("undetermined" in latest) return latest;
  const { days: many, count, said } = delay;
  const to = dayText(latest.day);
  trace.startDelay = {
    days: many,
    count,
    when: json(said.when),
    citation: json(said.citation),
    from: dayText(days.first),
    to,
  };
  trace.notes.push(note("start_may_be_later", { to, when: typeof said.when === "string" ? said.when : "" }));
  return { first: days.first, last: latest.day };
}

// `isLater` marks the day that a last day may move on to, where the office itself may be closed on it.
type DueDay = { unrolled: number; day: number; isLater?: boolean };

// The day that a last day may move on to, null where it is sure to stay.
type MayMove = (n: number) => { day: number } | Undetermined | null;

// A day rule's due day from anchor day `a` (exclusive), before any extension: business days by `days`, the roll by `cal`.
function dueDay(
  r: ReadRule,
  a: number,
  cal: Calendar,
  days: Calendar,
  tolled: Tolled,
  trace: Trace,
): DueDay | { candidates: DueDay[] } | Undetermined {
  const dir = r.direction === "backward" ? -1 : 1;
  if (r.units === "days") {
    const c = countDays(a, r.amount, dir, r.count === "business", days, tolled, trace.skipped);
    if ("undetermined" in c) return c;
    const rolled = rollIfAsked(r, c.day, dir, cal, trace);
    if ("undetermined" in rolled) return rolled;
    return { unrolled: c.day, day: rolled.day };
  }
  const m = addMonths(a, (r.units === "years" ? 12 : 1) * r.amount * dir);
  // A tolled day inside the period adds a day to its end, past any further tolled days.
  const tollAfter = (n: number): number => {
    let end = n;
    let k = 0;
    for (const d of tolled.keys()) if ((dir > 0 && d > a && d <= end) || (dir < 0 && d < a && d >= end)) k++;
    for (let i = 0; i < k; i++) {
      end += dir;
      while (tolled.has(end)) end += dir;
    }
    if (k) trace.notes.push(note("tolled_days_added", { count: String(k) }));
    return end;
  };
  const one = (n0: number): DueDay | Undetermined => {
    const n = tollAfter(n0);
    const rolled = rollIfAsked(r, n, dir, cal, trace);
    if ("undetermined" in rolled) return rolled;
    return { unrolled: n, day: rolled.day };
  };
  if ("candidates" in m) {
    trace.notes.push(note("month_day_missing", { day: dayText(a) }));
    const out: DueDay[] = [];
    for (const c of m.candidates) {
      const d = one(c);
      if ("undetermined" in d) return d;
      out.push(d);
    }
    return { candidates: out };
  }
  return one(m.day);
}

// Hours from the anchor's instant: all of them (`hours`), or only those on days not closed (`business_hours`).
function countHours(
  zs: Zones,
  r: ReadRule,
  t0: number,
  zone: string,
  cal: Calendar,
  tolled: Tolled,
  trace: Trace,
): { t: number } | Undetermined {
  const dir = r.direction === "backward" ? -1 : 1;
  if (r.units === "hours" && !tolled.size) return { t: t0 + dir * r.amount * 3600 };
  let remaining = r.amount * 3600;
  let t = t0;
  for (let guard = 0; remaining > 0 && guard < 100000; guard++) {
    const n = dir > 0 ? zs.localDayNumber(t, zone) : zs.localDayNumber(t - 1, zone);
    const edge = dir > 0 ? zs.startOfDay(n + 1, zone) : zs.startOfDay(n, zone);
    const toll = tolled.get(n);
    let skip: Skipped | null = toll ? tolledSkip(n, toll) : null;
    if (!skip && r.units === "business_hours") {
      const c = cal.closedOn(n);
      if ("undetermined" in c) return c;
      if (c.closed) skip = c.skip(n);
    }
    if (skip) {
      trace.skipped.push(skip);
      t = edge;
      continue;
    }
    const avail = Math.abs(edge - t);
    if (avail >= remaining) {
      t += dir * remaining;
      remaining = 0;
    } else {
      remaining -= avail;
      t = edge;
    }
  }
  return { t };
}

// The checks that hold before any count: the rule's basis, and the computation it names.
// canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
function preconditions(rule: TimeRule, j: Jurisdiction): Undetermined | null {
  if (rule.basis === "UNMEASURED") return undetermined("unmeasured", reason("unmeasured"));
  if (rule.computation !== undefined) {
    const c = find(j.view.computation, (x) => x.key === rule.computation);
    if (!c) return missing(j, "computation", "computation", { computation: String(rule.computation) });
    if (c.rule !== "exclude_first_include_last")
      return ruleInvalid("computation", "rule_computation", { rule: String(c.rule) });
  }
  return null;
}

// Each once, in the order met: two counts of one rule pass over the same days.
const once = <T>(list: readonly T[]): T[] => [...new Map(list.map((one) => [JSON.stringify(one), one])).values()];

interface Base {
  due: Due;
  trace: FullTrace & { calendar: ReturnType<typeof calendarStated> };
  results?: DueDay[];
  cal: Calendar;
  days: Calendar;
  mayMove?: MayMove;
}

// One evaluation of a read rule against one closure list, the day of receipt being moved on the venue's own. `by` says
// what is counted beside the rule itself: the office's own practice, or the rule with its business days told by another
// calendar, the last day still rolling on the list.
function evaluateOn(
  zs: Zones,
  r: ReadRule,
  rule: TimeRule,
  anchor: When,
  j: Jurisdiction,
  office: Office | null,
  level: LevelGiven,
  tolled: Tolled,
  factOf: FactOf | null,
  list: string | null,
  zone: string,
  by: { readonly isPractice?: boolean; readonly days?: Calendar } = {},
): Base | Counted {
  const trace: FullTrace = { closures: list, skipped: [], roll: [], notes: [] };
  const listed = calendar(j, list, office, factOf);
  const counting = by.days ?? listed;
  // The office's own closed days move the law's last day alone: a practice is by its own list.
  const isMoved = !by.isPractice && r.roll && closesByOffice(j, rule);
  const closing = isMoved ? (officeClosing(rule, level) ?? null) : null;
  const own = closing === null ? null : calendar(j, closing.closures, office, factOf);
  if (closing !== null) trace.officeClosures = closing;
  const cal = own === null ? listed : closedAlso(listed, own);
  const needsCal = r.units === "business_hours" || r.count === "business" || r.roll;
  if (needsCal && !(isObj(j.view.weekend) && Array.isArray(j.view.weekend.days)))
    return missing(j, "weekend", "weekend_counting");
  if (r.units === "hours" || r.units === "business_hours") {
    const s = spanOf(zs, anchor);
    if (isRefusal(s)) return s;
    if (s.dt.precision !== "minute" && s.dt.precision !== "second")
      return undetermined(
        "anchor_undetermined",
        reason("anchor_hours_precision", { value: s.dt.value, precision: s.dt.precision }),
      );
    if (s.lo === null || s.hi === null)
      return undetermined("anchor_undetermined", reason("anchor_open_end", { value: s.dt.value }));
    if (s.twice) trace.notes.push(note("anchor_twice", { value: s.dt.value, zone: s.dt.zone }));
    const ends = s.twice ? [s.lo, s.hi - 60] : [s.lo];
    const out: DateTime[] = [];
    for (const t0 of ends) {
      const h = countHours(zs, r, t0, zone, cal, tolled, trace);
      if ("undetermined" in h) return h;
      out.push(minuteDt(zs, h.t, zone));
    }
    const due: Due = out.length > 1 ? { candidates: out } : (out[0] as DateTime);
    return { due, trace: { ...trace, calendar: calendarStated(cal) }, cal, days: counting };
  }
  const waits = venueList(j, rule);
  const venueCal = waits === null ? null : waits === list ? listed : calendar(j, waits, office, factOf);
  const a = anchorDays(zs, anchor, zone, rule, r.startDelay, j, office, level, listed, venueCal, trace, by.isPractice);
  if (isNo(a)) return a;
  if (Array.isArray(rule.applies_on)) {
    const wd = weekdayOf(a.first);
    const days = rule.applies_on.map(String).join(", ");
    if (a.first !== a.last) return undetermined("rule_not_applicable", reason("not_applicable_span", { days }));
    if (!rule.applies_on.includes(wd))
      return undetermined("rule_not_applicable", reason("not_applicable_day", { days, weekday: wd }));
  }
  // Where the office's own closed days aren't known, it may be closed on the last day, which is then the next open one.
  // An office whose level isn't known may go by any of the lists that the rule names.
  const dir = r.direction === "backward" ? -1 : 1;
  const others =
    isMoved && level === "unknown"
      ? arr(rule.office_closures).flatMap((x) =>
          isObj(x) && typeof x.closures === "string" ? [calendar(j, x.closures, office, factOf)] : [],
        )
      : [];
  const anyOf = others.reduce(closedAlso, cal);
  const mayMove: MayMove = (n) =>
    !isMoved || (own !== null && !("undetermined" in own.closedOn(n))) ? null : rollDay(n + dir, dir, anyOf, []);
  trace.anchorDay = a.first === a.last ? dayText(a.first) : [dayText(a.first), dayText(a.last)];
  const results: DueDay[] = [];
  for (const n of a.first === a.last ? [a.first] : [a.first, a.last]) {
    const d = dueDay(r, n, cal, counting, tolled, trace);
    if ("undetermined" in d) return d;
    if ("candidates" in d) results.push(...d.candidates);
    else results.push(d);
  }
  const moved = laterDays(
    results.map(({ day }) => day),
    mayMove,
    trace,
  );
  if ("undetermined" in moved) return moved;
  results.push(...results.flatMap((d) => moved.of(d.day).map((day) => ({ ...d, day, isLater: true }))));
  trace.skipped = once(trace.skipped);
  trace.roll = once(trace.roll);
  const stated = calendarStated({
    ...cal,
    read: [
      ...new Set([
        ...cal.read,
        ...counting.read,
        ...(own?.read ?? []),
        ...others.flatMap((one) => one.read),
        ...(venueCal?.read ?? []),
      ]),
    ],
  });
  const days = results.map((x) => x.day).sort((x, y) => x - y);
  const lo = days[0] ?? 0;
  const hi = days[days.length - 1] ?? lo;
  const due: Due =
    lo === hi
      ? dueAtTime(zs, rule, lo, zone, j, office, trace)
      : {
          candidates: [
            dueAtTime(zs, rule, lo, zone, j, office, trace),
            dueAtTime(zs, rule, hi, zone, j, office, trace),
          ],
        };
  return { due, trace: { ...trace, calendar: stated }, results, cal, days: counting, mayMove };
}

// The later day that each of those last days may move on to, noted where one may.
// canon:8ghvb1 — Undetermined is a first-class answer
function laterDays(
  days: readonly number[],
  mayMove: MayMove,
  trace: Trace,
): { of(day: number): readonly number[] } | Undetermined {
  const later = new Map<number, number>();
  for (const day of days) {
    const to = mayMove(day);
    if (to === null) continue;
    if ("undetermined" in to) return to;
    later.set(day, to.day);
  }
  const all = [...later].flat().sort((x, y) => x - y);
  const [first, last] = [all[0], all[all.length - 1]];
  if (first !== undefined && last !== undefined)
    trace.notes.push(note("office_closures_open", { from: dayText(first), to: dayText(last) }));
  return {
    of: (day) => {
      const to = later.get(day);
      return to === undefined ? [] : [to];
    },
  };
}

// The extension counted from the original due as the rule counts; the sources leave open whether it starts from the
// last day before its roll or after it, so both readings are kept, and where they agree, one date.
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
function extend(
  zs: Zones,
  r: ReadRule,
  rule: TimeRule,
  ext: Obj,
  base: Base,
  j: Jurisdiction,
  office: Office | null,
  tolled: Tolled,
  zone: string,
): { due: Due; trace: ExtensionTrace } | Undetermined {
  const count = ext.count === "business" || ext.count === "calendar" ? ext.count : (r.count ?? "calendar");
  const days = Number(ext.days);
  const dir = r.direction === "backward" ? -1 : 1;
  const t: Trace = { skipped: [], roll: [], notes: [] };
  const results = base.results ?? [];
  const from = new Map<number, number>();
  for (const s of new Set(results.flatMap((x) => [x.unrolled, x.day]))) {
    const c = countDays(s, days, dir, count === "business", base.days, tolled, t.skipped);
    if ("undetermined" in c) return c;
    const rolled = rollIfAsked(r, c.day, dir, base.cal, t);
    if ("undetermined" in rolled) return rolled;
    from.set(s, rolled.day);
  }
  t.skipped = once(t.skipped);
  t.roll = once(t.roll);
  const moved = laterDays([...from.values()], base.mayMove ?? (() => null), t);
  if ("undetermined" in moved) return moved;
  const out = [...from.values()].flatMap((day) => [day, ...moved.of(day)]).sort((x, y) => x - y);
  const lo = out[0] ?? 0;
  const hi = out[out.length - 1] ?? lo;
  // An uncertain due day leaves the extension's uncertain too, and that is no silence of the rule on where it starts.
  if (results.some((x) => !x.isLater && from.get(x.unrolled) !== from.get(x.day)))
    t.notes.push(note("extension_start_open"));
  const trace: ExtensionTrace = { days, count, when: json(ext.when), citation: json(ext.citation), ...t };
  const due: Due =
    lo === hi ? dueAtTime(zs, rule, lo, zone, j, office, t) : { candidates: [dayDt(lo, zone), dayDt(hi, zone)] };
  return { due, trace };
}

const datesOf = (d: Due): readonly DateTime[] => ("candidates" in d ? d.candidates : [d]);

const reaches = (d: Due, from: string): boolean => datesOf(d).some((x) => x.value.slice(0, 10) >= from);

// Two readings of one due date: the date where they agree, else the earliest and the latest.
function either(a: Due, b: Due): Due {
  const all = [...datesOf(a), ...datesOf(b)].sort((x, y) => (x.value < y.value ? -1 : x.value > y.value ? 1 : 0));
  const lo = all[0] as DateTime;
  const hi = all[all.length - 1] as DateTime;
  return lo.value === hi.value ? lo : { candidates: [lo, hi] };
}

const spanned = (d: Due): { from: string; to: string } => {
  const all = datesOf(d).map((x) => x.value.slice(0, 10));
  return { from: all[0] ?? "", to: all[all.length - 1] ?? "" };
};

// A count with a second one beside it: both days where they differ, and the note that says why.
function besideOther<T extends { readonly due: Due; readonly trace: { readonly notes: readonly Note[] } }>(
  one: T,
  other: Due,
): T {
  const due = either(one.due, other);
  const [was, is] = [spanned(one.due), spanned(due)];
  if (was.from === is.from && was.to === is.to) return one;
  const notes = [...one.trace.notes, note("business_days_open", is)];
  return { ...one, due, trace: { ...one.trace, notes } };
}

// A count that tells of the calendar entries which a second one read too.
function readBoth(one: Base, other: Base): Base {
  const [a, b] = [one.trace.calendar, other.trace.calendar];
  const stated = { ...a, entries: once([...a.entries, ...b.entries]), notes: once([...a.notes, ...b.notes]) };
  return { ...one, trace: { ...one.trace, calendar: stated } };
}

// The closure list that an office of that level itself goes by, where the rule's practice names it; else null.
function ownList(j: Jurisdiction, rule: TimeRule, level: LevelGiven): string | null {
  const own = rule.observed;
  if (!isObj(own) || typeof own.closures !== "string") return null;
  return practiceHolds(j, rule, own, level) === "yes" ? own.closures : null;
}

// Whether the law moves the rule's last day past a day on which the office itself is closed: the profiles say by whose
// list, or disagree on it.
const closesByOffice = (j: Jurisdiction, rule: TimeRule): boolean =>
  arr(rule.office_closures).length > 0 ||
  j.conflicts.some(({ at }) => at === `deadlines[${String(rule.rule)}/${String(rule.applies_to)}].office_closures`);

// Whose closed days are holidays for the rule's last day beside its own list, where the rule says so for an office of
// that level: the law makes them so where the office asked is itself closed all day.
function officeClosing(rule: TimeRule, level: LevelGiven): RuleTrace["officeClosures"] | null {
  const its = find(rule.office_closures, (x) => arr(x.bodies).includes(level));
  return its && typeof its.closures === "string" ? { closures: its.closures, citation: json(its.citation) } : null;
}

// The local days a rule's time starts on, or null where they can't be told.
function startDays(q: RuleQuery): { first: string; last: string } | null {
  if (isUndetermined(q.anchor)) return null;
  const zs = newZones();
  const { rule, anchor, jurisdiction: j } = q;
  const zone = viewZone(j) ?? (typeof anchor === "string" ? "UTC" : anchor.zone);
  if (zoneRefusal(zs, zone)) return null;
  const list = typeof rule.closures === "string" ? rule.closures : null;
  const cal = calendar(j, list, q.office ?? null, q.factOf ?? null);
  const delay = readStartDelay(rule, rule.units as Units);
  if (delay !== null && "undetermined" in delay) return null;
  const trace: FullTrace = { closures: list, skipped: [], roll: [], notes: [] };
  const waits = venueList(j, rule);
  const venueCal = waits === null ? null : calendar(j, waits, q.office ?? null, q.factOf ?? null);
  const a = anchorDays(zs, anchor, zone, rule, delay, j, q.office ?? null, q.level, cal, venueCal, trace);
  return isNo(a) ? null : { first: dayText(a.first), last: dayText(a.last) };
}

/** A rule counted by the text in force: its earlier one, its later one, or both where the time runs across the change. */
// canon:9d0fng — Where a source leaves an extension's start open, both readings are counted and the due date is uncertain
export function evaluateRule(q: RuleQuery): RuleAnswer | RuleUndetermined | SpanRefusal {
  const { amended, ...earlier } = q.rule;
  if (amended === undefined || amended === null) return countRule(q);
  if (!isObj(amended) || typeof amended.from !== "string" || parseDay(amended.from) === null)
    return ruleInvalid("amended", "rule_amended");
  const { from, ...changed } = amended;
  const start = startDays({ ...q, rule: earlier });
  const byLater = () => countRule({ ...q, rule: { ...earlier, ...changed } as TimeRule });
  if (start && start.first >= from) return byLater();
  const held = countRule({ ...q, rule: earlier });
  if (isNo(held)) return held;
  const extended = held.extension;
  const isDueOpen = start === null || start.last >= from || reaches(held.due, from);
  if (!isDueOpen && !(extended && reaches(extended.due, from))) return held;
  const later = byLater();
  if (isNo(later)) {
    if (isDueOpen || isRefusal(later)) return later;
    const { extension: _, ...rest } = held;
    return { ...rest, trace: { ...held.trace, extension: later } };
  }
  const extension =
    extended && later.extension
      ? { ...extended, due: either(extended.due, later.extension.due) }
      : (extended ?? later.extension);
  // What leaves the later text's own day open leaves the day between the two texts open too.
  const openDays = (t: { readonly notes: readonly Note[] }) =>
    t.notes.filter((n) => n.code === "business_days_open" || n.code === "office_closures_open");
  const [was, is] = [held.trace.extension, later.trace.extension];
  const extensionTrace =
    was && is && !isUndetermined(was) && !isUndetermined(is)
      ? { extension: { ...was, notes: [...was.notes, ...openDays(is)] } }
      : {};
  return {
    ...held,
    due: isDueOpen ? either(held.due, later.due) : held.due,
    trace: {
      ...held.trace,
      ...extensionTrace,
      notes: [...held.trace.notes, note("rule_amended_open", { from }), ...(isDueOpen ? openDays(later.trace) : [])],
      amended: later.trace,
    },
    ...(extension ? { extension } : {}),
    ...(held.observed && isDueOpen
      ? {
          observed: held.observed.map((o) => {
            const other = later.observed?.find((x) => x.closures === o.closures);
            if (!("due" in o) || other === undefined) return o;
            return "due" in other ? { ...o, due: either(o.due, other.due) } : other;
          }),
        }
      : {}),
  };
}

// A rule counted by the one text it is given.
function countRule(q: RuleQuery): RuleAnswer | RuleUndetermined | SpanRefusal {
  const zs = newZones();
  const { rule, anchor, jurisdiction: j } = q;
  const office = q.office ?? null;
  const factOf = q.factOf ?? null;
  if (isUndetermined(anchor)) return undetermined("anchor_undetermined", anchor.why);
  const r = readRule(rule);
  if ("undetermined" in r) return r;
  const pre = preconditions(rule, j);
  if (pre) return pre;
  const tolledList = q.tolled ?? [];
  const tolled = tolledDays(tolledList);
  if (tolled === null) return refuse("date_invalid");
  const anchorZone = typeof anchor === "string" ? "UTC" : anchor.zone;
  const zone = viewZone(j) ?? anchorZone;
  const zr = zoneRefusal(zs, zone);
  if (zr) return zr;
  const head: RuleHead = {
    rule: json(rule.rule),
    appliesTo: json(rule.applies_to),
    citation: json(rule.citation),
    status: json(rule.status),
    basis: json(rule.basis),
    starts: json(rule.starts),
    units: r.units,
    amount: r.amount,
    count: r.count,
    direction: r.direction,
    computation: json(rule.computation),
    anchor,
    zone,
    zoneFrom: viewZone(j) ? "jurisdiction" : "anchor",
    office,
    level: q.level,
    tolled: tolledList,
    runtime: runtimeVersions(),
  };
  const onList = (by?: Parameters<typeof evaluateOn>[11]) =>
    evaluateOn(zs, r, rule, anchor, j, office, q.level, tolled, factOf, r.closures, zone, by);
  const counted = onList();
  if (isRefusal(counted)) return counted;
  if ("undetermined" in counted) return { ...counted, trace: head };
  // Where the law doesn't say whose business days it means, they may be the office's own too: those are counted beside,
  // and where they aren't known, weekends alone are left out, so no later day is told as sure.
  // canon:8ghvb1 — Undetermined is a first-class answer
  let other: Base | null = null;
  if (rule.business_days === "unstated" && r.units === "days") {
    const list = ownList(j, rule, q.level);
    const own = list === null ? null : onList({ days: calendar(j, list, office, factOf) });
    const least = own === null || isNo(own) ? onList({ days: weekendsOf(j, office, factOf) }) : own;
    if (isRefusal(least)) return least;
    if ("undetermined" in least) return { ...least, trace: head };
    other = least;
  }
  const base = other === null ? counted : besideOther(readBoth(counted, other), other.due);
  let trace: RuleTrace = { ...head, ...base.trace };
  let extension: RuleAnswer["extension"];
  const ext = rule.extension;
  if (isObj(ext) && r.units !== "hours" && r.units !== "business_hours" && base.results) {
    const extended = (from: Base) => extend(zs, r, rule, ext, from, j, office, tolled, zone);
    let ex = extended(base);
    if (other !== null && !("undetermined" in ex)) {
      let beside = extended(other);
      if ("undetermined" in beside) beside = extended({ ...other, days: weekendsOf(j, office, factOf) });
      ex = "undetermined" in beside ? beside : besideOther(ex, beside.due);
    }
    if ("undetermined" in ex) trace = { ...trace, extension: ex };
    else {
      trace = { ...trace, extension: ex.trace };
      extension = { due: ex.due, when: json(ext.when), citation: json(ext.citation) };
    }
  }
  // A practice calendar (the rule's `observed`, or one the caller names) is answered beside the rule, never as it.
  const practices: { list: string; basis: JsonValue; status: JsonValue }[] = [];
  const obs = rule.observed;
  const holds = isObj(obs) ? practiceHolds(j, rule, obs, q.level) : "no";
  if (isObj(obs) && typeof obs.closures === "string" && holds !== "no")
    practices.push({ list: obs.closures, basis: json(obs.basis), status: json(obs.status) });
  if (typeof q.practice === "string" && !practices.some((p) => p.list === q.practice))
    practices.push({ list: q.practice, basis: null, status: null });
  const observed: Observed[] = practicesWithheld(j, rule, q.level).filter((one) => one.closures !== q.practice);
  if (r.units !== "hours") {
    for (const p of practices) {
      if (p.list !== q.practice && holds === "open") {
        const why = reason("practice_unstated");
        observed.push({ label: "observed_practice", closures: p.list, ...undetermined("fact_absent", why) });
        continue;
      }
      const o = evaluateOn(
        zs,
        { ...r, closures: p.list },
        rule,
        anchor,
        j,
        office,
        q.level,
        tolled,
        factOf,
        p.list,
        zone,
        { isPractice: true },
      );
      if (isNo(o)) observed.push({ label: "observed_practice", closures: p.list, ...o });
      else
        observed.push({
          label: "observed_practice",
          closures: p.list,
          basis: p.basis,
          status: p.status,
          due: o.due,
          trace: { ...head, ...o.trace },
        });
    }
  }
  return {
    due: base.due,
    trace,
    ...(extension ? { extension } : {}),
    ...(observed.length ? { observed } : {}),
  };
}

// ---- Due dates and their basis kinds ----

// No jurisdiction: every local fact is absent, so only a calendar count without a roll is answered.
const noJurisdiction: Jurisdiction = { view: {} as Jurisdiction["view"], conflicts: [] };

/** What sets a stated date, by whose it is. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:fgdedr — Only a rule may be called a deadline the law sets
const STATED = {
  law: { basisKind: "rule", lawSet: true, statedBy: "law" },
  report: { basisKind: "commitment", lawSet: false, statedBy: "report" },
  contract: { basisKind: "commitment", lawSet: false, statedBy: "contract" },
  body: { basisKind: "commitment", lawSet: false, statedBy: "body" },
  team: { basisKind: "window", lawSet: false, statedBy: "team" },
} as const satisfies Readonly<Record<StatedBy, DueSetBy>>;
/** What sets a date that is counted. */
const COUNTED = {
  rule: { basisKind: "rule", lawSet: true },
  dependency: { basisKind: "dependency", lawSet: false },
} as const satisfies Readonly<Record<string, DueSetBy>>;

/** What sets a due date, by its basis kind and whose day it is where one is stated. */
export function setBy(
  asked:
    | { readonly basis: "rule"; readonly statedBy?: "law" }
    | { readonly basis: "commitment"; readonly statedBy?: "report" | "contract" }
    | { readonly basis: "window" | "dependency" },
): DueSetBy {
  switch (asked.basis) {
    case "rule":
      return asked.statedBy === undefined ? COUNTED.rule : STATED[asked.statedBy];
    case "commitment":
      return STATED[asked.statedBy ?? "body"];
    case "window":
      return STATED.team;
    case "dependency":
      return COUNTED.dependency;
  }
}

// How many days a text of its own gives, counted as a rule is, for no level: no venue moves the day counted from. Where
// every day counts and the last is a closed one, whether the text lets it move isn't said, so both days are kept; and
// where the closed days aren't known, the later one has no end, since nobody knows when the office is open again.
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
// canon:8ghvb1 — Undetermined is a first-class answer
function ownDays(q: Extract<DueQuery, OwnDaysFrom>): DueAnswer {
  const set = "statedBy" in q ? STATED[q.statedBy] : STATED.body;
  const { basisKind, statedBy } = set;
  const { after, from: anchor, jurisdiction, office } = q;
  const factOf = q.factOf ?? null;
  const counted = (roll: boolean) => {
    const { days: amount, count } = after;
    const rule = { rule: null, units: "days", amount, count, direction: "forward", roll, starts: "act" };
    const cited = { ...rule, citation: q.citation } as TimeRule;
    return evaluateRule({ rule: cited, anchor, jurisdiction, office, level: "unknown", factOf });
  };
  const held = counted(false);
  if (isNo(held)) return { ...held, ...set };
  const told = (due: Due, notes: readonly Note[] = [], by: RuleTrace = held.trace): DueAnswer => {
    const calendar = by.calendar === undefined ? {} : { calendar: by.calendar };
    const trace = { ...held.trace, ...calendar, notes: [...held.trace.notes, ...notes], basisKind, statedBy };
    return { due, ...set, trace };
  };
  if (after.count === "business") return told(held.due);
  const moved = counted(true);
  if (isRefusal(moved)) return { ...moved, ...set };
  if (!("undetermined" in moved)) {
    const due = either(held.due, moved.due);
    const [was, is] = [spanned(held.due), spanned(due)];
    const notes = was.to === is.to ? [] : [note("last_day_closed", { from: was.to, to: is.to })];
    return told(due, notes, moved.trace);
  }
  const [first, last] = [datesOf(held.due)[0], parseDay(spanned(held.due).to)];
  if (first === undefined || last === null) return { ...moved, ...set };
  const next = rollDay(last + 1, 1, weekendsOf(jurisdiction, office, factOf), []);
  if ("undetermined" in next) return { ...moved, ...set };
  const to = dayText(next.day);
  const later: DateTime = { value: `${to}/..`, precision: "edtf", zone: first.zone };
  return told({ candidates: [first, later] }, [note("last_day_unknown", { from: dayText(last), to })]);
}

/** A due date with what sets it: a rule counted, a date or a number of days stated, or a lead counted back from an
 *  event. */
// canon:f1g411 — Every due date carries its basis kind from the start
export function due(q: DueQuery): DueAnswer {
  if ("rule" in q) return { ...evaluateRule(q), ...COUNTED.rule };
  if ("after" in q) return ownDays(q);
  if (q.basis !== "dependency") {
    const set = "statedBy" in q ? STATED[q.statedBy] : q.basis === "commitment" ? STATED.body : STATED.team;
    const s = spanOf(newZones(), q.date);
    if (isRefusal(s)) return { ...s, ...set };
    const { basisKind, statedBy } = set;
    const citation = q.basis === "window" ? {} : { citation: q.citation };
    return { due: s.dt, ...set, trace: { basisKind, statedBy, date: q.date, ...citation, runtime: runtimeVersions() } };
  }
  // A dependency is the date of the event it precedes, less its lead counted as a rule counts, so it moves with it.
  const l = typeof q.lead === "number" ? { amount: q.lead, count: "calendar" as const } : q.lead;
  const units = l.units ?? "days";
  const rule: TimeRule = {
    rule: "dependency",
    units,
    amount: l.amount,
    ...(units === "days" ? { count: l.count ?? "calendar" } : {}),
    direction: "backward",
    roll: l.roll === true,
    ...(l.closures === undefined ? {} : { closures: l.closures }),
    citation: json(q.why),
    starts: "act",
  };
  const r = evaluateRule({
    rule,
    anchor: q.precedes,
    jurisdiction: q.jurisdiction ?? noJurisdiction,
    level: "unknown",
    office: q.office ?? null,
    factOf: q.factOf ?? null,
    tolled: q.tolled ?? [],
  });
  if (isNo(r)) return { ...r, ...COUNTED.dependency };
  const trace: DependencyTrace = { ...r.trace, basisKind: "dependency", precedes: q.precedes, why: q.why };
  return { due: r.due, ...COUNTED.dependency, trace };
}

// ---- Overdue ----

type Past =
  { over: boolean; day: string; zone: string } | { over: boolean; instant: string } | Undetermined | SpanRefusal;

/** Overdue on the local day in the due's zone; for an uncertain due, by side. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export function overdueOn(q: {
  readonly due: Due | { readonly due: Due } | Undetermined;
  readonly at: string;
  readonly side: Side;
}): "overdue" | "not_overdue" | Undetermined | SpanRefusal {
  const zs = newZones();
  let d = q.due;
  if (isUndetermined(d)) return undetermined("due_undetermined", d.why, d.also ?? []);
  if ("due" in d) d = d.due;
  const t = parseInstant(q.at);
  if (t === null) return refuse("date_invalid", q.at);
  const past = (dt: DateTime): Past => {
    const s = spanOf(zs, dt);
    if (isRefusal(s)) return s;
    if (s.hi === null) return undetermined("due_undetermined", reason("due_open_end", { value: s.dt.value }));
    if (s.dt.precision === "day" || s.dt.precision === "edtf") {
      const z = s.dt.zone;
      const day = zs.localDayNumber(t, z);
      return { over: day > zs.localDayNumber(s.hi - 1, z), day: dayText(day), zone: z };
    }
    return { over: t >= s.hi, instant: instantText(t) };
  };
  if ("candidates" in d) {
    const e = d.candidates[0];
    const l = d.candidates[d.candidates.length - 1];
    if (!e || !l) return refuse("date_invalid");
    const pe = past(e);
    const pl = past(l);
    if (isNo(pe)) return pe;
    if (isRefusal(pl)) return pl;
    // Asked before the latest, which may have no end.
    if (!pe.over) return "not_overdue";
    if (isNo(pl)) return pl;
    if (q.side === "group" || pl.over) return "overdue";
    return undetermined(
      "possibly_overdue",
      "day" in pe
        ? reason("possibly_overdue_day", { value: e.value, value_2: l.value, day: pe.day, zone: pe.zone })
        : reason("possibly_overdue_instant", { value: e.value, value_2: l.value, instant: pe.instant }),
    );
  }
  const p = past(d);
  if (isNo(p)) return p;
  return p.over ? "overdue" : "not_overdue";
}

// ---- Spans ----

function monthsBetween(a: number, b: number): number {
  const x = civil(a);
  const y = civil(b);
  let m = (y.y - x.y) * 12 + (y.m - x.m);
  if (m > 0 && y.d < x.d) m--;
  if (m < 0 && y.d > x.d) m++;
  return m;
}

export function span(
  a: When,
  b: When,
  opts: {
    readonly unit: SpanUnit;
    readonly jurisdiction?: Jurisdiction | null;
    readonly office?: Office | null;
    readonly closures?: string | null;
    readonly factOf?: FactOf | null;
  },
): SpanAnswer | Undetermined | Refusal<"date_invalid" | "zone_invalid" | "edtf_unsupported"> {
  const zs = newZones();
  const { unit } = opts;
  const sa = spanOf(zs, a);
  if (isRefusal(sa)) return sa;
  const sb = spanOf(zs, b);
  if (isRefusal(sb)) return sb;
  for (const s of [sa, sb])
    if (s.lo === null || s.hi === null) return undetermined("open_end", reason("span_open_end", { value: s.dt.value }));
  const aLo = sa.lo as number;
  const aHi = sa.hi as number;
  const bLo = sb.lo as number;
  const bHi = sb.hi as number;
  const skipped: Skipped[] = [];
  const trace = { unit, a, b, runtime: runtimeVersions(), skipped };
  if (unit === "hours") {
    const pts = (s: Span, lo: number, hi: number): [number, number] =>
      s.dt.precision === "minute"
        ? [lo, s.twice ? hi - 60 : lo]
        : s.dt.precision === "second"
          ? [lo, s.twice ? hi - 1 : lo]
          : [lo, hi];
    const [a0, a1] = pts(sa, aLo, aHi);
    const [b0, b1] = pts(sb, bLo, bHi);
    const h = (x: number) => Math.trunc(x / 3600);
    return { min: h(b0 - a1), max: h(b1 - a0), trace };
  }
  const days = (s: Span, lo: number, hi: number): [number, number] => {
    const n = parseDay(s.dt.value);
    return s.dt.precision === "day" && n !== null
      ? [n, n]
      : [zs.localDayNumber(lo, s.dt.zone), zs.localDayNumber(hi - 1, s.dt.zone)];
  };
  const [a0, a1] = days(sa, aLo, aHi);
  const [b0, b1] = days(sb, bLo, bHi);
  if (unit === "days") return { min: b0 - a1, max: b1 - a0, trace };
  if (unit === "months" || unit === "years") {
    const vals = [monthsBetween(a1, b0), monthsBetween(a0, b1), monthsBetween(a0, b0), monthsBetween(a1, b1)];
    const k = unit === "years" ? 12 : 1;
    return { min: Math.trunc(Math.min(...vals) / k), max: Math.trunc(Math.max(...vals) / k), trace };
  }
  const j = opts.jurisdiction;
  if (!j) return undetermined("fact_absent", reason("span_needs_jurisdiction"));
  if (!(isObj(j.view.weekend) && Array.isArray(j.view.weekend.days))) return missing(j, "weekend", "weekend");
  const cal = calendar(j, opts.closures ?? null, opts.office ?? null, opts.factOf ?? null);
  // Business days after x up to and including y, x excluded as a rule counts; negative when y is before x.
  const between = (x: number, y: number): number | Undetermined => {
    const dir = y >= x ? 1 : -1;
    let k = 0;
    for (let n = x + dir; dir > 0 ? n <= y : n >= y; n += dir) {
      const c = cal.closedOn(n);
      if ("undetermined" in c) return c;
      if (c.closed) skipped.push(c.skip(n));
      else k++;
    }
    return dir * k;
  };
  const lo = between(a1, b0);
  if (typeof lo !== "number") return lo;
  const hi = a0 === a1 && b0 === b1 ? lo : between(a0, b1);
  if (typeof hi !== "number") return hi;
  return { min: Math.min(lo, hi), max: Math.max(lo, hi), trace: { ...trace, calendar: calendarStated(cal) } };
}
