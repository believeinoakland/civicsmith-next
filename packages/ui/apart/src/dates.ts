// When something held, in words: a date as a source gives it, and two bounds with what isn't stated of them.

import type { WordKey } from "@civicsmith/edge-words";
import { called, day, moment, said, together, undetermined, type View } from "@civicsmith/ui-shell";
import type { Band, Bound, DateEdge, Valid } from "../contract.ts";
import { gapless } from "./names.ts";

/** A bound's date as it is held, and `null` where none is known: none is stated, or the event that sets it has none. */
export function dateOf(bound: Bound): string | null {
  if (bound === null || typeof bound === "string") return bound;
  if (typeof bound.value === "string") return bound.value;
  const at = bound.at ?? null;
  return at === null ? null : typeof at === "string" ? at : at.value;
}

const EDGE = /^(\d{4})(?:-(\d{2}|XX))?(?:-(\d{2}|XX))?([?~%])?$/;
function edgeOf(text: string): DateEdge | null {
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
export function bandOf(value: string): Band | null {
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
  const end = (text: string): DateEdge | "unknown" | null | undefined =>
    text === ".." ? null : text === "" ? "unknown" : (edgeOf(text) ?? undefined);
  const [first, last] = [end(from), end(to)];
  return first === undefined || last === undefined ? null : { from: first, to: last, one: false };
}

const DOUBTS: Readonly<Record<string, WordKey>> = {
  "~": "screen.subject.date-about",
  "?": "screen.subject.date-perhaps",
  "%": "screen.subject.date-perhaps-about",
};
const edgeSaid = ({ on, doubt }: DateEdge): View =>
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
/** When something held: from when, and until when. An end that isn't stated is said to be so, and never read as "now". */
// canon:gje7x7 — Undetermined
export function period({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  if (from === null && to === null)
    return together(
      said("screen.subject.when-held"),
      gapless,
      undetermined(said(byEvent(valid.from) || byEvent(valid.to) ? "screen.subject.event-undated" : NO_DATES)),
    );
  return periodSaid({ valid });
}
/** The same in plain words, for a list to choose from, where nothing explains itself. */
export function periodSaid({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  const start = byEvent(valid.from) ? "screen.subject.start-by-event" : "screen.subject.no-start";
  const end = byEvent(valid.to) ? "screen.subject.end-by-event" : "screen.subject.no-end";
  if (from === null && to === null) return together(said(start), called(", "), said(end));
  if (from !== null && to !== null) return together(dateShown(from), called(" – "), dateShown(to));
  return from !== null
    ? together(said("screen.subject.from"), gapless, dateShown(from), called(", "), said(end))
    : together(said("screen.subject.until"), gapless, dateShown(to as string), called(", "), said(start));
}
const NO_DATES = "screen.subject.no-dates";
/** Whether an event is stated to set a bound: where that event has no day, the bound is stated and its day isn't known. */
const byEvent = (bound: Bound): boolean =>
  bound !== null && typeof bound !== "string" && (bound.event ?? null) !== null;
