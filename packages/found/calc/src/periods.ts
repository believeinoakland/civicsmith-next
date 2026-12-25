// The rows' own periods: how one is read, whether two are the same or overlap, which period asked for holds one, and which
// of several is the last. Every question of time is civil time's; what is held here is each distinct period once.
import {
  bounds,
  type CivilPeriod,
  civilPeriod,
  comparePeriods,
  type DateTime,
  fiscalPeriod,
  type Jurisdiction,
  localDay,
  namedPeriod,
} from "@civicsmith/found-civil-time";
import type { LeftOutCode, PeriodOver } from "../contract.ts";

/** A row's own period, read once for every row that has it. */
export interface OwnPeriod {
  readonly at: DateTime;
  /** Alike for two periods that are the same: their bounds where both are known exactly, else what is written. */
  readonly key: string;
  /** The instants it covers at most, in milliseconds, the second the first after it; infinite at an end not known. */
  readonly lo: number;
  readonly hi: number;
  /** Whether it is known exactly where it begins and ends. */
  readonly exact: boolean;
}

// An instant as civil time writes it (`[-]YYYY-MM-DDTHH:MM:SSZ`, a year of four digits or more) in milliseconds since
// 1970, set field by field so a year before 100 is not read as one of the 1900s.
export function instantMs(s: string): number {
  const m = /^(-?\d{4,})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z$/.exec(s);
  if (!m) return Number.NaN;
  const d = new Date(0);
  d.setUTCFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  d.setUTCHours(Number(m[4]), Number(m[5]), Number(m[6]), 0);
  return d.getTime();
}

// The same, turned round: an instant as civil time reads it.
function instantText(ms: number): string {
  const d = new Date(ms);
  const year = d.getUTCFullYear();
  const written = `${year < 0 ? "-" : ""}${String(Math.abs(year)).padStart(4, "0")}`;
  return `${written}${d.toISOString().slice(-20, -5)}Z`;
}

export function ownPeriod(at: DateTime): OwnPeriod {
  const written = `${at.precision} ${at.value} ${at.zone}`;
  const b = bounds(at);
  const end = (instant: string | null, unknown: number) => {
    const ms = instant === null ? Number.NaN : instantMs(instant);
    return Number.isFinite(ms) ? ms : unknown;
  };
  const lo = "refused" in b ? Number.NEGATIVE_INFINITY : end(b.earliest, Number.NEGATIVE_INFINITY);
  const hi = "refused" in b ? Number.POSITIVE_INFINITY : end(b.latest, Number.POSITIVE_INFINITY);
  // A period is surely the same as itself only where every reading of it is one.
  const self = comparePeriods(at, at);
  const exact = Number.isFinite(lo) && Number.isFinite(hi) && !("refused" in self) && self.same === "yes";
  return { at, key: exact ? `${lo} ${hi}` : written, lo, hi, exact };
}

/** Whether two periods that aren't the same overlap: `undefined` where it can't be told. */
export function overlap(a: OwnPeriod, b: OwnPeriod): boolean | undefined {
  if (a.hi <= b.lo || b.hi <= a.lo) return false;
  if (a.exact && b.exact) return true;
  const compared = comparePeriods(a.at, b.at);
  if ("refused" in compared) return undefined;
  return compared.overlapping === "yes" ? true : compared.overlapping === "no" ? false : undefined;
}

/** Those of the periods that may be the last (or, turned round, the first): each that no other surely comes after. */
export function outermost(periods: readonly OwnPeriod[], end: "last" | "first"): readonly OwnPeriod[] {
  if (end === "last") {
    const start = periods.reduce((most, { lo }) => Math.max(most, lo), Number.NEGATIVE_INFINITY);
    return periods.filter(({ hi }) => hi > start);
  }
  const stop = periods.reduce((least, { hi }) => Math.min(least, hi), Number.POSITIVE_INFINITY);
  return periods.filter(({ lo }) => lo < stop);
}

/** A period asked for as a date's text: its one day, or the interval of its first and last. */
export const periodText = ({ start, end }: CivilPeriod): string => (start === end ? start : `${start}/${end}`);

const dated = (value: string, zone: string): DateTime => ({
  value,
  precision: /^\d{4}-\d{2}-\d{2}$/.test(value) ? "day" : "edtf",
  zone,
});

// The days of a zone that a period touches, written in that zone; itself where it is written there already, and
// undefined where an end of it isn't known.
function daysIn(own: OwnPeriod, zone: string): DateTime | undefined {
  if (own.at.zone === zone) return own.at;
  if (!Number.isFinite(own.lo) || !Number.isFinite(own.hi)) return undefined;
  const first = localDay(instantText(own.lo), zone);
  const last = localDay(instantText(own.hi - 1000), zone);
  if (typeof first !== "string" || typeof last !== "string") return undefined;
  return dated(first === last ? first : `${first}/${last}`, zone);
}

/** Where a row's own period lies: in a period asked for; in none, and why; wholly outside the one named; or it can't be
 *  told. */
export type Placed = CivilPeriod | { readonly leftOut: LeftOutCode } | "outside" | "untold";

const within = (a: DateTime, b: DateTime) => {
  const compared = comparePeriods(a, b);
  return "refused" in compared ? undefined : compared.within;
};

/** Whether a row's own period may lie within a period asked for, of whole days in the zone. */
export const mayLieIn = (own: OwnPeriod, asked: CivilPeriod, zone: string): boolean =>
  within(own.at, dated(periodText(asked), zone)) !== "no";

const DAY = 86_400_000;
const dayMs = (day: string): number => instantMs(`${day}T00:00:00Z`);

/** Which period asked for holds a row's own. The periods asked for are of whole days in the zone given, the column's,
 *  whatever zone the row's own is written in. */
// canon:rwz6hm — A coarser figure is never turned into finer ones
export function place(own: OwnPeriod, over: PeriodOver, zone: string, jurisdiction: Jurisdiction | undefined): Placed {
  const inZone = (one: CivilPeriod) => dated(periodText(one), zone);
  if (over.unit === "named") {
    const named = namedPeriod(over.start, over.end);
    if ("refused" in named) return "untold";
    const compared = comparePeriods(own.at, inZone(named));
    if ("refused" in compared) return "untold";
    if (compared.within === "yes") return named;
    if (compared.within !== "no") return "untold";
    if (compared.overlapping === "no") return "outside";
    if (compared.overlapping !== "yes") return "untold";
    return { leftOut: within(inZone(named), own.at) === "yes" ? "period_coarser" : "period_crosses_edge" };
  }
  // A week or a fiscal year is a fact of the jurisdiction: with none given, in which the row lies can't be told.
  if ((over.unit === "fiscal_year" || over.unit === "week") && jurisdiction === undefined) return "untold";
  const date = daysIn(own, zone);
  if (date === undefined) return "untold";
  const found =
    over.unit === "fiscal_year"
      ? fiscalPeriod({ date, body: over.body, jurisdiction: jurisdiction as Jurisdiction })
      : over.unit === "week"
        ? civilPeriod({ date, unit: over.unit, jurisdiction: jurisdiction as Jurisdiction })
        : civilPeriod({ date, unit: over.unit });
  if ("refused" in found) return "untold";
  if (!("undetermined" in found)) return { unit: over.unit, start: found.start, end: found.end };
  const spanned = found.candidates?.map(({ start, end }): CivilPeriod => ({ unit: over.unit, start, end })) ?? [];
  const [first] = spanned;
  const last = spanned[spanned.length - 1];
  if (first === undefined || last === undefined) return "untold";
  // A period longer than the one asked for lies in none of those it spans; one not known exactly may lie in one.
  if (spanned.some((one) => within(own.at, inZone(one)) !== "no")) return "untold";
  const holdsOne =
    spanned.some((one) => within(inZone(one), own.at) === "yes") || dayMs(last.start) > dayMs(first.end) + DAY;
  return { leftOut: holdsOne ? "period_coarser" : "period_crosses_edge" };
}
