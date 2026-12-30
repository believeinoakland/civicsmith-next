// Whether one body is part of another on a day, by the lines between the two: the table of the contract's rule "what a
// body is part of". Pure: nothing here reads storage or the clock.
import type { DateTime, Validity, ValidityBound, When } from "@civicsmith/found-civil-time";
import { parseEdtf } from "@civicsmith/found-civil-time";
import type { PartLine } from "../contract.ts";
import { calendarDate, dayBand } from "./shapes.ts";

/** The days that a line's first or last day may be, as they are written; `null` at a side on which it may be any. */
type May = { readonly earliest: string | null; readonly latest: string | null };
const ANY: May = { earliest: null, latest: null };

const DAY_MS = 86_400_000;
const beside = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** The days that a date may be. An instant names no zone, and may be the day before or after wherever it was; one known
 *  only roughly, or of a year not written in four digits, may be any. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
function mayBe(when: When): May {
  if (typeof when === "string") {
    const day = when.slice(0, 10);
    return calendarDate(day) ? { earliest: beside(day, -1), latest: beside(day, 1) } : ANY;
  }
  if (when.precision === "edtf") {
    const band = parseEdtf(when.value);
    if ("refused" in band || band.qualifiers.uncertain || band.qualifiers.approximate) return ANY;
  }
  const { earliest, latest } = dayBand(when);
  return { earliest: calendarDate(earliest) ? earliest : null, latest: calendarDate(latest) ? latest : null };
}

/** The days that a line's first or last day may be; `null` where the line states none. An event without a day may have
 *  been on any. */
function boundOf(bound: ValidityBound, { valid }: Validity): May | null {
  const at = (value: string, own: { readonly precision?: DateTime["precision"]; readonly zone?: string } = {}): May => {
    const precision = own.precision ?? valid.precision ?? "day";
    return mayBe(precision === "instant" ? value : { value, precision, zone: own.zone ?? valid.zone ?? "UTC" });
  };
  if (bound === null) return null;
  if (typeof bound === "string") return at(bound);
  if (typeof bound.value === "string") return at(bound.value, bound);
  return bound.at === undefined || bound.at === null ? ANY : mayBe(bound.at);
}

/** A line with what its first and last day may be, whether it has both within which the day surely lies, and the days on
 *  which it shows the one to be part of the other: none outside those on which it surely held. */
type Read = {
  readonly line: PartLine;
  readonly first: May | null;
  readonly last: May | null;
  readonly shows: readonly string[];
};

function read(line: PartLine): Read {
  const first = boundOf(line.valid.valid.from, line.valid);
  const last = boundOf(line.valid.valid.to, line.valid);
  const since = (day: string): boolean => first === null || (first.latest !== null && first.latest <= day);
  const until = (day: string): boolean => last === null || (last.earliest !== null && day <= last.earliest);
  const days = [first?.latest ?? null, last?.earliest ?? null, line.shownOn];
  return { line, first, last, shows: days.filter((day): day is string => day !== null && since(day) && until(day)) };
}

/** The days on which what a line tells may turn: each day that its first or its last may be at the latest or earliest, its
 *  paper's own day, and the day after each. Between two of these it tells the same on every day. */
export function turnsOf(line: PartLine): readonly string[] {
  const { first, last } = read(line);
  return withNext([first?.earliest, first?.latest, last?.earliest, last?.latest, line.shownOn]);
}
/** Each of these days that is one, and the day after it. */
export const withNext = (days: readonly (string | null | undefined)[]): readonly string[] =>
  days.flatMap((day) => (day != null && calendarDate(day) ? [day, beside(day, 1)] : []));

/** Whether the line surely had not begun on the day, or had surely ended; never of one that ends before it begins. */
function isOutside({ first, last }: Read, day: string): boolean {
  if (first?.earliest != null && last?.latest != null && last.latest < first.earliest) return false;
  return (first?.earliest != null && day < first.earliest) || (last?.latest != null && last.latest < day);
}

/** Whether, of what a line shows on the earlier day and what one shows on the later, this line may end the one or begin
 *  the other in between: end from the earlier day on and before the later, or begin after the earlier and up to it. */
const mayBreak = ({ first, last }: Read, earlier: string, later: string): boolean =>
  (last !== null &&
    (last.earliest === null || last.earliest < later) &&
    (last.latest === null || last.latest >= earlier)) ||
  (first !== null &&
    (first.earliest === null || first.earliest <= later) &&
    (first.latest === null || first.latest > earlier));

/** Whether the one is part of the other on the day by the lines between them, and, where it is, those that show it.
 *  The nearest days on either side are enough: a wider pair has all between that these have. */
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
export function partOn(
  lines: readonly PartLine[],
  day: string,
): { readonly part: "yes" | "no" | "not_known"; readonly by: readonly PartLine[] } {
  const reads = lines.map(read);
  const showing = (on: (day: string) => boolean) => reads.filter(({ shows }) => shows.some(on)).map(({ line }) => line);
  const holding = reads.filter(({ first, last, shows }) => {
    const isWithin = first?.latest != null && first.latest <= day && last?.earliest != null && day <= last.earliest;
    return isWithin || shows.includes(day);
  });
  if (holding.length > 0) return { part: "yes", by: holding.map(({ line }) => line) };
  const days = reads.flatMap(({ shows }) => shows).sort();
  const earlier = days.findLast((one) => one < day);
  const later = days.find((one) => one > day);
  if (earlier !== undefined && later !== undefined && !reads.some((one) => mayBreak(one, earlier, later)))
    return { part: "yes", by: showing((one) => one === earlier || one === later) };
  return { part: reads.every((one) => isOutside(one, day)) ? "no" : "not_known", by: [] };
}
