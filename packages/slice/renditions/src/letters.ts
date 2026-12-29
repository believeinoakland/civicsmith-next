// What is covered in a document, by its letters: where they stand in a text, and which part of a document may hold them.
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import type { Stretch } from "@civicsmith/found-redaction";
import type { RemovalPlace } from "@civicsmith/intake-withholding";

/** What is covered, by its letters, with the part of the document each stands in, once for each place it stands at;
 *  none for what a machine read in a picture, where the place alone says what is left out, nor for a number told apart
 *  from what is joined to it, which stands where that does. */
export type Letters = { readonly letters: string; readonly at: readonly Extent[] };

/** A text's letters and digits alone, by which an address is told however it is spaced and marked, with where in the text
 *  each stands. */
function lettersOf(text: string): { readonly letters: string; readonly at: readonly number[] } {
  let letters = "";
  const at: number[] = [];
  for (const { 0: one, index } of text.matchAll(/[\p{L}\p{N}]/gu)) {
    const small = one.toLowerCase();
    letters += small;
    for (let i = 0; i < small.length; i++) at.push(index);
  }
  return { letters, at };
}

export const bare = (text: string): string => lettersOf(text).letters;

/** Where the letters given stand in a text. Figures that run on into theirs make another number. */
export function placesOf(text: string, sought: readonly string[]): readonly Stretch[] {
  const { letters, at } = lettersOf(text);
  const isFigure = (one: string | undefined): boolean => one !== undefined && /\p{N}/u.test(one);
  return sought.flatMap((one) => {
    const found: Stretch[] = [];
    for (let i = letters.indexOf(one); one !== "" && i >= 0; i = letters.indexOf(one, i + 1)) {
      const end = i + one.length;
      const [from, last] = [at[i], at[end - 1]];
      if (from === undefined || last === undefined) continue;
      const runsOn =
        (isFigure(letters[i]) && isFigure(letters[i - 1]) && at[i - 1] === from - 1) ||
        (isFigure(letters[end - 1]) && isFigure(letters[end]) && at[end] === last + 1);
      if (!runsOn) found.push({ from, to: last + ((text.codePointAt(last) ?? 0) > 0xffff ? 2 : 1) });
    }
    return found;
  });
}

/** Whether a place covered by hand may stand in a unit: the unit is of that place, or that place of it. An area is of its
 *  page, wherever on it. */
export function mayHold(unit: Extent, place: RemovalPlace): boolean {
  if (place.at === "metadata") return false;
  if (place.at !== "extent") return unit.kind === "document" || (unit.kind === "pdf-page" && unit.page === place.page);
  return mayHoldPart(unit, place.extent as unknown as Extent);
}

/** The same of a part of the document, by its extent. Cells need share but one with it, since a range marked may run over
 *  several blocks of rows; and a long slide is read in runs, of which no place says in which a shape of it stands. */
export function mayHoldPart(unit: Extent, part: Extent): boolean {
  if (part.kind === "pdf-page") return unit.kind === "pdf-page" && unit.page === part.page;
  const [cells, marked] = [cellsOf(unit), cellsOf(part)];
  if (cells !== null && marked !== null)
    return (
      cells.sheet === marked.sheet &&
      cells.left <= marked.right &&
      marked.left <= cells.right &&
      cells.top <= marked.bottom &&
      marked.top <= cells.bottom
    );
  const [one, other] = [slideWhole(unit), slideWhole(part)];
  return extentCovers(one, other) || extentCovers(other, one);
}

const slideWhole = (place: Extent): Extent => {
  if (place.kind !== "slide-shape") return place;
  const { run: _, ...whole } = place;
  return whole;
};

/** The cells a place of a sheet is, `null` for any other place. */
function cellsOf(place: Extent) {
  if (place.kind !== "sheet-cell" && place.kind !== "sheet-range") return null;
  const corners = (place.kind === "sheet-cell" ? place.cell : place.range)
    .replace(/[$\s]/g, "")
    .toUpperCase()
    .split(":");
  const at = corners.map((corner) => {
    const [, letters = "", row = ""] = /^([A-Z]+)(\d+)$/.exec(corner) ?? [];
    return { column: [...letters].reduce((sum, one) => sum * 26 + one.charCodeAt(0) - 64, 0), row: Number(row) };
  });
  const [columns, rows] = [at.map(({ column }) => column), at.map(({ row }) => row)];
  return {
    sheet: place.sheet.trim(),
    left: Math.min(...columns),
    right: Math.max(...columns),
    top: Math.min(...rows),
    bottom: Math.max(...rows),
  };
}
