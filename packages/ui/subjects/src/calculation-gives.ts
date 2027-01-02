// What a member's spreadsheet comes to: the cells in which its results stand, each with the value that the file itself
// holds there, which nobody here worked out.
import type { Workbook } from "@civicsmith/substrate-analysis";
import { called, fold, layout, row, strong, subsection, type View, type ViewPart } from "@civicsmith/ui-shell";
import { note } from "./parts.ts";

/** How many cells stand open; the rest is folded beneath them. */
const OPEN = 20;

/** The cells its results stand in, in the file's order, and what of them isn't shown. Which of several is the result is
 *  never said, since the file doesn't say it. Nothing where they aren't told (`null`): that is so of a call for which
 *  something of the spreadsheet is kept inside the team, and never of a member's, so it is never told as none. */
// canon:x6e7zq — Calculation
// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
// canon:8ghvb1 — Undetermined is a first-class answer
export function bookGives({ results, bindings }: Pick<Workbook, "results" | "bindings">): ViewPart {
  if (results === null) return null;
  const { cells, more, untold, allRead } = results;
  const rows = cells.map(
    ({ sheet, cell, value }): View =>
      row({ key: `${sheet}!${cell}`, words: called(`${sheet}!${cell}`), end: strong(called(value)) }),
  );
  const isTied = bindings.some(({ withdrawn }) => withdrawn === null);
  const isNone = cells.length + more + untold === 0 && allRead;
  return subsection(
    "screen.calculation.book-gives",
    isNone ? note("screen.calculation.book-gives-none") : null,
    rows.length === 0 ? null : note("screen.calculation.book-gives-says"),
    rows.length === 0 || !isTied ? null : note("screen.calculation.book-gives-tied"),
    rows.length === 0 ? null : layout("sheet", ...rows.slice(0, OPEN)),
    rows.length <= OPEN
      ? null
      : fold(
          "book-gives",
          { key: "screen.calculation.book-gives-rest", values: { count: rows.length - OPEN } },
          layout("sheet", ...rows.slice(OPEN)),
        ),
    more === 0 ? null : note({ key: "screen.calculation.book-gives-more", values: { count: more } }),
    untold === 0 ? null : note({ key: "screen.calculation.book-gives-untold", values: { count: untold } }),
    allRead ? null : note("screen.calculation.book-gives-unsure"),
  );
}
