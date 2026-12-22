// Dates as a document prints them in words: a weekday and a month named in the view's language. The names are the
// language's, never this package's; a view naming no language reads no such date.

import type { View } from "@civicsmith/found-jurisdictions";
import { languageEntries, languagePiece, vocabRegex } from "./vocab.ts";

/** A line that is a weekday, a month named in full, a day and a year (`Tuesday, March 3, 2026`); with `anyCase`, in any
 *  case. A view naming no weekday or month has a pattern that never matches. */
export function longDateLine(view: View, anyCase = false): RegExp {
  return new RegExp(
    `^${languagePiece(view, "weekdays")}, ${languagePiece(view, "months")} \\d{1,2}, \\d{4}$`,
    anyCase ? "i" : "",
  );
}

/** A dated line of print furniture: a weekday named in the view's language, then any capitalized word as the month, a
 *  day and a year (`Tuesday, Sept 3, 2026`). The month is a shape, not a word, as print furniture was always read; the
 *  weekday is the language's. */
export function datedFurnitureLine(view: View): RegExp {
  return new RegExp(`^${languagePiece(view, "weekdays")}, [A-Z][a-z]+ \\d{1,2}, \\d{4}$`);
}

/** A line of print furniture that is a capitalized word, a day and a year (`March 3, 2026`): a shape, holding no word. */
export const MONTH_DAY_YEAR_LINE = /^[A-Z][a-z]+ \d{1,2}, \d{4}$/;

/** The first month named in full with its day and year in a string, as `YYYY-MM-DD`, or null. */
export function longDate(view: View, s: string): string | null {
  const months = languageEntries(view, "months");
  const m = new RegExp(`(${languagePiece(view, "months")}) (\\d{1,2}), (\\d{4})`, "i").exec(String(s ?? ""));
  if (!m) return null;
  const name = m[1] ?? "";
  const month = months.find((w) => vocabRegex(w.pattern, (re) => `^(?:${re})$`, "i")?.test(name));
  if (!month || typeof month.value !== "number") return null;
  return new Date(Date.UTC(Number(m[3]), month.value - 1, Number(m[2]))).toISOString().slice(0, 10);
}
