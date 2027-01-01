// A date as the record holds it, written out: a day, a month or a year; one that is only about then; a span; or one that is
// open at an end.

import type { WordKey } from "@civicsmith/edge-words";
import { called, day, moment, said, together, type View } from "@civicsmith/ui-shell";

const gapless = called(" ");
/** One end of a date as a source gives it: the day, month or year, and how sure the source is of it. */
type Edge = { readonly on: string; readonly doubt: string };
/** What a date written as `found/civil-time` holds a band says: its two ends, each `null` where the band is open there
 *  and `unknown` where it ends on a day that isn't known; or `null` for a form that isn't read here. */
type Band = { readonly from: Edge | "unknown" | null; readonly to: Edge | "unknown" | null; readonly one: boolean };
const EDGE = /^(\d{4})(?:-(\d{2}|XX))?(?:-(\d{2}|XX))?([?~%])?$/;
function edgeOf(text: string): Edge | null {
  const [, year, month, date, doubt = ""] = EDGE.exec(text) ?? [];
  if (year === undefined || (month !== undefined && Number(month) > 12)) return null;
  return {
    on: [year, month, date]
      .slice(0, month === "XX" ? 1 : date === "XX" ? 2 : 3)
      .filter(Boolean)
      .join("-"),
    doubt,
  };
}
function bandOf(value: string): Band | null {
  const [from, to, ...rest] = value.split("/");
  if (from === undefined || rest.length > 0) return null;
  if (to === undefined) {
    const [, digits, doubt = ""] = /^(\d{2}XX|\d{3}X)([?~%])?$/.exec(value) ?? [];
    if (digits !== undefined)
      return {
        from: { on: digits.replaceAll("X", "0"), doubt },
        to: { on: digits.replaceAll("X", "9"), doubt },
        one: false,
      };
    const edge = edgeOf(value);
    return edge === null ? null : { from: edge, to: edge, one: true };
  }
  const end = (text: string): Edge | "unknown" | null | undefined =>
    text === ".." ? null : text === "" ? "unknown" : (edgeOf(text) ?? undefined);
  const [first, last] = [end(from), end(to)];
  return first === undefined || last === undefined ? null : { from: first, to: last, one: false };
}

/** The first and the last day of a date as it is written, `null` where an end is open or not known. */
export function daysOf(date: string): { readonly first: string; readonly last: string } | null {
  const { from = null, to = null } = bandOf(date) ?? {};
  if (from === null || to === null || from === "unknown" || to === "unknown") return null;
  const [year, month] = to.on.split("-").map(Number);
  return {
    first: `${from.on}-01-01`.slice(0, 10),
    last: to.on.length === 10 ? to.on : new Date(Date.UTC(year ?? 0, month ?? 12, 0)).toISOString().slice(0, 10),
  };
}

const DOUBTS: Readonly<Record<string, WordKey>> = {
  "~": "screen.subject.date-about",
  "?": "screen.subject.date-perhaps",
  "%": "screen.subject.date-perhaps-about",
};
const edgeSaid = ({ on, doubt }: Edge): View =>
  DOUBTS[doubt] === undefined ? day(on) : together(said(DOUBTS[doubt]), gapless, day(on));
const INSTANT = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
/** Shows a date, written out: an instant by its time in the team's zone, since the day it fell on turns on that; and one
 *  that is only about then, one of several, or open at an end, as that. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export function dateShown(date: string): View {
  if (INSTANT.test(date)) return moment(date);
  const band = bandOf(date);
  if (band === null) return day(date);
  const { from, to, one } = band;
  if (one && from !== null && from !== "unknown") return edgeSaid(from);
  if (from === null || from === "unknown")
    return to === null || to === "unknown"
      ? called(date)
      : together(
          edgeSaid(to),
          gapless,
          said(from === null ? "screen.subject.date-or-earlier" : "screen.subject.date-start-unknown"),
        );
  if (to === null || to === "unknown")
    return together(
      edgeSaid(from),
      gapless,
      said(to === null ? "screen.subject.date-or-later" : "screen.subject.date-end-unknown"),
    );
  return together(edgeSaid(from), called(" – "), edgeSaid(to));
}
/** Two bounds within a sentence: from the one until the other; `null` for one that isn't stated, which is said. */
export function fromUntil(from: View | null, to: View | null): View {
  const start = from === null ? null : together(said("screen.subject.from"), gapless, from);
  const end = to === null ? null : together(said("screen.subject.until"), gapless, to);
  if (start !== null && end !== null) return together(start, gapless, end);
  const [noStart, noEnd] = [said("screen.subject.no-start"), said("screen.subject.no-end")];
  return end === null ? together(start ?? noStart, called(", "), noEnd) : together(end, called(", "), noStart);
}
