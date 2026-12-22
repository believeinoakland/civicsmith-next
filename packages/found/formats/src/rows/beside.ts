// What a sheet carries beside its cells: the notes on them, the words of its text boxes, and the headers and footers it
// prints with.

import type { SheetCellExtent } from "@civicsmith/found-passages";
import { corner, GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import { oneBranch, type PartReader } from "../office/scan.ts";
import { richTextReader } from "../xlsx.ts";
import { attr, type XmlReader } from "../xml.ts";
import { cellPlace } from "./blocks.ts";

/** A note on a cell, as the file states it; `at` is null where the file names no cell. */
export type SheetNote = {
  readonly at: SheetCellExtent | null;
  readonly author: string | null;
  readonly date: string | null;
  readonly text: string;
};

/** Reads a SpreadsheetML comments part. */
export function notesReader(sheet: string, take: (note: SheetNote) => void): XmlReader {
  const authors: string[] = [];
  let author: string | null = null;
  const comments = richTextReader("comment", (text, attrs) => {
    const at = corner(attr(attrs, "ref") ?? "");
    const by = attr(attrs, "authorId");
    take({
      at: at === null ? null : cellPlace(sheet, at.row, at.column),
      author: (by !== null && /^\d+$/.test(by) ? authors[Number(by)] : undefined) || null,
      date: null,
      text,
    });
  });
  return {
    open(name, attrs, self, ns) {
      if (name === "author") author = "";
      comments.open(name, attrs, self, ns);
    },
    close(name, ns) {
      if (name === "author" && author !== null) {
        authors.push(author);
        author = null;
      }
      comments.close(name, ns);
    },
    text(t) {
      if (author !== null) author += t;
      comments.text(t);
    },
  };
}

/** Reads a drawing part: `take` is given each shape's words, a line a paragraph, and the cell its corner stands in. */
export function shapesReader(
  take: (text: string, at: { readonly row: number; readonly column: number } | null) => void,
): PartReader {
  let corners: { row: number; column: number } | null = null;
  let inFrom = false;
  let number: "row" | "col" | null = null;
  let digits = "";
  let body: string[] | null = null;
  let line = "";
  let inT = false;
  const end = (): void => {
    if (body === null) return;
    const at =
      corners !== null &&
      corners.row > 0 &&
      corners.row <= GRID_ROWS &&
      corners.column > 0 &&
      corners.column <= GRID_COLUMNS
        ? corners
        : null;
    const text = body.join("\n");
    body = null;
    if (/\S/.test(text)) take(text, at === null ? null : { ...at });
  };
  return oneBranch({
    open(name, _attrs, empty) {
      if (name === "from") {
        inFrom = !empty;
        corners = { row: 0, column: 0 };
      } else if (inFrom && (name === "row" || name === "col")) {
        number = name;
        digits = "";
      } else if (name === "txBody") body = [];
      else if (body !== null && name === "t") inT = !empty;
      else if (body !== null && name === "br") line += "\n";
      else if (body !== null && name === "p" && empty) body.push("");
      else if (/^(?:absolute|oneCell|twoCell)Anchor$/.test(name)) corners = null;
    },
    close(name) {
      if (name === "from") inFrom = false;
      else if (name === number) {
        // The file counts rows and columns from zero.
        const n = /^\s*\d{1,7}\s*$/.test(digits) ? Number(digits) + 1 : 0;
        if (corners !== null) corners[name === "row" ? "row" : "column"] = n;
        number = null;
      } else if (name === "txBody") end();
      else if (name === "t") inT = false;
      else if (name === "p" && body !== null) {
        body.push(line);
        line = "";
      }
    },
    text(t) {
      if (number !== null && digits.length < 32) digits += t;
      else if (inT) line += t;
    },
  });
}

// SpreadsheetML's codes in a header (ECMA-376 18.3.1.39): `&&` is an ampersand; `&L`, `&C` and `&R` begin its left,
// middle and right; every other names a font, a size, a color or a value put in when the page is printed.
const CODE = /&(?:&|"[^"]*"|K(?:[0-9A-Fa-f]{6}|\d\d[+-]\d{3})|\d+|[A-Za-z])/g;

/** A header's or footer's own words, a line for each of its sides that has any. */
export function headerText(written: string): string {
  return written
    .replace(CODE, (code) => (code === "&&" ? "&" : /^&[LCR]$/.test(code) ? "\n" : ""))
    .split("\n")
    .map((side) => side.trim())
    .filter((side) => /[\p{L}\p{N}]/u.test(side))
    .join("\n");
}
