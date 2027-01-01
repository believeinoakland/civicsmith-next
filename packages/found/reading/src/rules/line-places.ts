// Where the lines of a page stand on it: those of its own text, held to that text and to the page, and those that an
// engine read on its picture, by the place where that is painted.

import type { Unit } from "@civicsmith/found-formats";
import type { PicturePlaced } from "@civicsmith/found-formats-pdf";
import type { Rect } from "@civicsmith/found-passages";
import type { LadderPage, OcrLine, OcrWorkerAnswer } from "../../contract.ts";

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

/** Where a page's picture stands, without the page: a document may have as many as it has pages. */
export type PlacedAt = readonly [matrix: PicturePlaced["matrix"], seen: PicturePlaced["seen"]];

const thousandth = (value: number): number => Math.round(value * 1000) / 1000 + 0;
/** How much of a line may lie outside what is seen of its picture, of its shorter side: an edge's width and no letter. */
const SPARE = 1 / 4;

/** A rectangle of a page's picture as it was read, where that stands on the page; `null` where it isn't all seen there. */
function throughPicture(
  [left, top, right, bottom]: Rect,
  { width, height }: { readonly width: number; readonly height: number },
  turn: number,
  [matrix, seen]: PlacedAt,
): Rect | null {
  const [a, b, c, d, e, f] = matrix as [number, number, number, number, number, number];
  const corners = [
    [left / width, top / height],
    [right / width, bottom / height],
  ].map(([u = 0, v = 0]) => {
    // The picture was turned clockwise to be read: back to how it is stored, from its upper left corner.
    const [x, y] = turn === 90 ? [v, 1 - u] : turn === 180 ? [1 - u, 1 - v] : turn === 270 ? [1 - v, u] : [u, v];
    return [x * a + (1 - y) * c + e, x * b + (1 - y) * d + f] as const;
  });
  const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
  const at = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
  const spare = SPARE * Math.min(at[2] - at[0], at[3] - at[1]);
  const isSeen =
    at[0] + spare >= seen[0] && at[1] + spare >= seen[1] && at[2] - spare <= seen[2] && at[3] - spare <= seen[3];
  const shown = isSeen ? onPage(at, seen) : null;
  return shown && [thousandth(shown[0]), thousandth(shown[1]), thousandth(shown[2]), thousandth(shown[3])];
}

/** The lines that an engine read on a page's picture, each with the rectangle it stands in on the page; as they were
 *  given, on the picture, where that can't be told of every one. */
// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
// canon:8ghvb1 — Undetermined is a first-class answer
export function linesOnPage(
  lines: readonly OcrLine[],
  image: OcrWorkerAnswer["image"],
  picture: PlacedAt | null,
): readonly OcrLine[] {
  if (image === undefined || image.rotateDeg === null || picture === null) return lines;
  const turn = (image.rotateDeg + image.turnedDeg) % 360;
  const placed = lines.flatMap((line): OcrLine[] => {
    const { source } = line;
    const rect = source.space === "image-px" ? throughPicture(source.rect, image, turn, picture) : null;
    return rect === null ? [] : [{ ...line, source: { ...source, rect, space: "user" } }];
  });
  return placed.length === lines.length ? placed : lines;
}
