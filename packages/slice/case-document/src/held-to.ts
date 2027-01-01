// How what a calculation counted lies to the period that it is stated for. That period is what a member wrote, and holds
// nothing by itself: so wherever it isn't simply so that all of it lies within, the case says that beside the period.
import { type DateTime, parseEdtf } from "@civicsmith/found-civil-time";
import type { CaseCalculation, InputFigures } from "@civicsmith/slice-case-facts";
import type { Say } from "@civicsmith/slice-case-words";

type Days = { readonly start: string | null; readonly end: string | null };
/** The first and the last whole day of a period, `null` for an end left open; or `null` where they aren't known as days: a
 *  time of a day, a period that is only about then, and an end that isn't known. */
// canon:8ghvb1 — Undetermined is a first-class answer
function wholeDaysOf({ value, precision }: DateTime): Days | null {
  if (precision === "day") return { start: value, end: value };
  const band = precision === "edtf" && !value.includes("T") ? parseEdtf(value) : null;
  if (band === null || "refused" in band) return null;
  const { start, end, uncertain, approximate, unspecified, season } = band.qualifiers;
  if (uncertain || approximate || unspecified || season || start === "unknown" || end === "unknown") return null;
  return { start: band.earliest, end: band.latest };
}
const isWithin = (one: Days, period: Days): boolean =>
  (period.start === null || (one.start !== null && one.start >= period.start)) &&
  (period.end === null || (one.end !== null && one.end <= period.end));

/** What is said of it, each where it holds:
 *  1. the figures of an input that counted reach outside: from when to when those of all inputs do;
 *  2. the day of some isn't known: how many;
 *  3. nothing tells of some whether they lie within: of a set or a sample, of a workbook, where the figures or the days of the
 *     period aren't told, and of another calculation, whose span is only the period that a member named for it, unless
 *     what it counted was held to days within;
 *  4. only another period than that one was counted.
 *  Nothing is said of a result that is undetermined, nor where all that was counted lies within. */
// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:8ghvb1 — Undetermined is a first-class answer
export function heldToWords(say: Say, one: CaseCalculation): readonly string[] {
  if (one.workbook !== null) return [say("label.held_unlooked")];
  const { results, figures, terms, period } = one;
  if (results.output.is === "undetermined") return [];
  const days = wholeDaysOf(period);
  const counted = (figures ?? []).filter(({ count }) => count > 0);
  const spans = counted.flatMap(({ span }) => (span === null ? [] : [span]));
  const from = spans.map((span) => span.from).sort()[0];
  const to = spans
    .map((span) => span.to)
    .sort()
    .at(-1);
  const isBeyond = days !== null && from !== undefined && to !== undefined && !isWithin({ start: from, end: to }, days);
  const isHeld = ({ chosen }: InputFigures): boolean => {
    const over = chosen === null || chosen.resolution.by === "natural" ? null : chosen.resolution.over;
    return over?.unit === "named" && days !== null && isWithin(over, days);
  };
  const isUnlooked =
    figures === undefined ||
    (days === null && counted.length > 0) ||
    counted.some(({ span, unplaced }) => span === null && unplaced === 0) ||
    (!isBeyond && counted.some((its) => its.workedOut === true && !isHeld(its)));
  const unplaced = counted.reduce((all, its) => all + its.unplaced, 0);
  const chosen = terms.figures;
  const over = chosen === undefined || chosen.resolution.by === "natural" ? null : chosen.resolution.over;
  const isOnly = over?.unit === "named" && !(days !== null && over.start === days.start && over.end === days.end);
  return [
    ...(isBeyond ? [say("label.held_beyond", { from, to })] : []),
    ...(unplaced === 0 ? [] : [say("label.held_unplaced", { count: unplaced })]),
    ...(isUnlooked ? [say("label.held_unlooked")] : []),
    ...(isOnly ? [say("label.held_only", { from: over.start, to: over.end })] : []),
  ];
}
