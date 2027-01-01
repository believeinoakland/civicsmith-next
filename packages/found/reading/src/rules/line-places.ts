// Where the lines of a page's own text stand, held to that text and to the page.

import type { Unit } from "@civicsmith/found-formats";
import type { Rect } from "@civicsmith/found-passages";
import type { LadderPage, OcrLine } from "../../contract.ts";

const hasLetter = (line: string): boolean => /\S/u.test(line);
/** The lines of a page's text that have a letter, as its line feeds part it. */
const linesIn = (text: string): readonly string[] => text.split("\n").filter(hasLetter);

/** What of a rectangle lies on a page, `null` for nothing. */
function onPage(rect: Rect, box: Rect | null): Rect | null {
  if (!rect.every(Number.isFinite)) return null;
  const [left, bottom, right, top] =
    box === null
      ? rect
      : ([
          Math.max(rect[0], Math.min(box[0], box[2])),
          Math.max(rect[1], Math.min(box[1], box[3])),
          Math.min(rect[2], Math.max(box[0], box[2])),
          Math.min(rect[3], Math.max(box[1], box[3])),
        ] as const);
  return left < right && bottom < top ? [left, bottom, right, top] : null;
}

/** The rectangle of each line of a page's text that has a letter; none at all, unless they are of these very lines and
 *  each lies on the page, and the text is one unit: one of several holds no rectangle, since no reader says in which of
 *  them a line stands. So a rectangle never reads as less than is there, or as the words of another reading. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function placesOf({ text, lines }: LadderPage, units: readonly Unit[], box: Rect | null): readonly Rect[] {
  if (lines == null || units.length !== 1 || units[0]?.text !== text) return [];
  const written = text.split("\n");
  if (lines.length !== written.length || !written.every((line, at) => hasLetter(line) === (lines[at] !== null)))
    return [];
  const places = lines.flatMap((rect) => (rect === null ? [] : [onPage(rect, box)]));
  return places.every((one) => one !== null) ? places : [];
}

/** The lines of a page's text, each with its rectangle. No engine stands behind them, so none has a confidence. */
// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
export const placedLines = (page: number, text: string, places: readonly Rect[]): readonly OcrLine[] =>
  linesIn(text).flatMap((line, at) => {
    const rect = places[at];
    return rect === undefined
      ? []
      : [{ text: line, confidence: "none", source: { kind: "pdf-page", page, rect, space: "user" } }];
  });
