// What holds a place: the page, sheet, slide, paragraph, table or container part within which alone `found/passages`
// relates two places. Units are found by it, so that a place is set against a few of them and never against all.
import { type DocPartExtent, type Extent, extentCovers } from "@civicsmith/found-passages";

export function regionOf(place: Extent): string {
  switch (place.kind) {
    case "document":
      return "document";
    case "pdf-page":
      return `page:${place.page}`;
    case "sheet-cell":
    case "sheet-range":
      return `sheet:${place.sheet}`;
    case "slide-shape":
      return `slide:${place.slide}`;
    case "doc-para":
      return `para:${place.para}`;
    case "doc-table":
      return `table:${place.table}`;
    case "image":
      return place.page === undefined ? `member:${place.part}` : `page:${place.page}`;
    case "doc-part":
      return `part:${place.part}`;
    case "envelope":
      return `envelope:${place.part}`;
  }
}
/** Whether a place covers another. The grammar does not relate the runs of a text outside the body, whose element names
 *  the run (`footnote 3, part 2`), to the element they are of, so that is told here. */
export const covers = (outer: Extent, inner: Extent): boolean =>
  extentCovers(outer, inner) || (outer.kind === "doc-part" && inner.kind === "doc-part" && isRunOf(outer, inner));
const isRunOf = (whole: DocPartExtent, run: DocPartExtent): boolean =>
  run.part === whole.part && run.element.startsWith(`${whole.element}, part `);

// ---- cells ----

/** A block of cells by its first and last row and column, from 1. */
export type Block = { readonly top: number; readonly left: number; readonly bottom: number; readonly right: number };
const columnOf = (letters: string): number =>
  [...letters].reduce((column, letter) => column * 26 + letter.charCodeAt(0) - 64, 0);
const lettersOf = (column: number): string =>
  column <= 0 ? "" : lettersOf(Math.floor((column - 1) / 26)) + String.fromCharCode(65 + ((column - 1) % 26));
/** A cell or a range in A1 notation, which `readExtent` found to read, as a block. */
export function blockOf(a1: string): Block {
  const corners = a1
    .replaceAll("$", "")
    .toUpperCase()
    .split(":")
    .map((corner) => /^([A-Z]+)(\d+)$/.exec(corner))
    .map((found) => ({ row: Number(found?.[2]), column: columnOf(found?.[1] ?? "") }));
  const rows = corners.map((corner) => corner.row);
  const columns = corners.map((corner) => corner.column);
  return {
    top: Math.min(...rows),
    left: Math.min(...columns),
    bottom: Math.max(...rows),
    right: Math.max(...columns),
  };
}
export const rangeOf = ({ top, left, bottom, right }: Block): string =>
  `${lettersOf(left)}${top}:${lettersOf(right)}${bottom}`;
/** The cells two blocks share, `null` for none. */
export function shared(one: Block, other: Block): Block | null {
  const top = Math.max(one.top, other.top);
  const left = Math.max(one.left, other.left);
  const bottom = Math.min(one.bottom, other.bottom);
  const right = Math.min(one.right, other.right);
  return top > bottom || left > right ? null : { top, left, bottom, right };
}
