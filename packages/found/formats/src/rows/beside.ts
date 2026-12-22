// What a sheet carries beside its cells: the notes on them, the words of its text boxes, and the headers and footers it
// prints with.

import type { SheetCellExtent } from "@civicsmith/found-passages";
import { corner as cornerOf, GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import type { Gathered } from "../office/parts.ts";
import { oneBranch, type PartReader } from "../office/scan.ts";
import { isVisible } from "../units.ts";
import { decodeEscapes, richTextReader } from "../xlsx.ts";
import { type Attr, attr, type XmlReader } from "../xml.ts";
import { cellPlace } from "./blocks.ts";
import { Hand, kept, type Taken } from "./held.ts";

/** A note on a cell, as the file states it; `at` is null where the file names no cell. */
export type SheetNote = {
  readonly at: SheetCellExtent | null;
  readonly author: string | null;
  readonly date: string | null;
  readonly text: string;
};

/** Reads a SpreadsheetML comments part; its authors, which every note may name, are kept in `taken`. */
export function notesReader(sheet: string, taken: Taken, take: (note: SheetNote) => void): XmlReader {
  const hand = new Hand(taken);
  const authors: string[] = [];
  let author: string | null = null;
  const note = (text: string, attrs: readonly Attr[]): void => {
    hand.empty();
    const at = cornerOf(attr(attrs, "ref") ?? "");
    const by = attr(attrs, "authorId");
    take({
      at: at === null ? null : cellPlace(sheet, at.row, at.column),
      author: (by !== null && /^\d+$/.test(by) ? authors[Number(by)] : undefined) || null,
      date: null,
      text: kept(text),
    });
  };
  const comments = richTextReader("comment", note, (chars) => hand.add(chars));
  return {
    open(name, attrs, self, ns) {
      if (name === "author") author = "";
      comments.open(name, attrs, self, ns);
    },
    close(name, ns) {
      if (name === "author" && author !== null) {
        taken.keep(author);
        authors.push(kept(author));
        hand.empty();
        author = null;
      }
      comments.close(name, ns);
    },
    text(t) {
      if (author !== null) {
        hand.add(t.length);
        author += t;
      }
      comments.text(t);
    },
  };
}

type Corner = { readonly row: number; readonly column: number };

/** The elements of a drawing part that may be hidden, with all that stands in them. */
const SHAPES: ReadonlySet<string> = new Set(["sp", "pic", "graphicFrame", "cxnSp", "grpSp"]);

/** Where something is drawn on a sheet: the cell its corner stands in, null for none, and whether the file hides it. */
export type DrawnAt = { readonly corner: Corner | null; readonly hidden: boolean };

/** Reads a drawing part: `take` is given each shape's words, a line a paragraph, and what the part says of its pictures
 * and other drawings; `uses`, the id of each relationship a chart or a diagram is drawn by; `shows`, each shape that
 * shows a picture. */
export function shapesReader(
  taken: Gathered,
  take: (kind: "text-box" | "picture-text", text: string, at: DrawnAt) => void,
  uses: (id: string, at: DrawnAt) => void = () => {},
  shows: (at: DrawnAt) => void = () => {},
): PartReader {
  const hand = new Hand(taken);
  let corners: { row: number; column: number } | null = null;
  let inFrom = false;
  let number: "row" | "col" | null = null;
  let digits = "";
  let body: string[] | null = null;
  let line = "";
  let inT = false;
  const corner = (): Corner | null =>
    corners !== null &&
    corners.row > 0 &&
    corners.row <= GRID_ROWS &&
    corners.column > 0 &&
    corners.column <= GRID_COLUMNS
      ? { ...corners }
      : null;
  // The shapes open, each with whether it or one around it is hidden; and the most ever open at once.
  const shapes: { readonly name: string; hidden: boolean; pictured: boolean }[] = [];
  let deepest = 0;
  // Whether the mark of a list is in hand, which may be a picture and shows none.
  let mark = false;
  const here = (): DrawnAt => ({ corner: corner(), hidden: shapes.at(-1)?.hidden ?? false });
  const end = (): void => {
    if (body === null) return;
    if (line !== "") body.push(line);
    line = "";
    const text = kept(body.join("\n"));
    body = null;
    hand.empty();
    if (/\S/.test(text)) take("text-box", text, here());
  };
  return oneBranch({
    open(name, attrs, empty) {
      if (SHAPES.has(name) && !empty) {
        shapes.push({ name, hidden: here().hidden, pictured: false });
        if (shapes.length > deepest) {
          deepest = shapes.length;
          taken.object();
        }
      }
      if (name === "chart" || name === "relIds") {
        const id = attrs.prefixed(name === "chart" ? "id" : "dm");
        if (id !== null) uses(id, here());
      }
      if (name === "buBlip") mark = !empty;
      else if (name === "blip" && !mark) {
        const shape = shapes.at(-1);
        if (shape?.pictured !== true) {
          if (shape !== undefined) shape.pictured = true;
          taken.object();
          shows(here());
        }
      }
      if (name === "cNvPr") {
        const shape = shapes.at(-1);
        if (shape !== undefined && /^(?:1|true)$/.test(attrs.get("hidden") ?? "")) shape.hidden = true;
        const said = [attrs.get("title"), attrs.get("descr")].filter((s) => s !== null && isVisible(s));
        if (said.length > 0) take("picture-text", said.join("\n"), here());
      } else if (name === "from") {
        inFrom = !empty;
        corners = { row: 0, column: 0 };
      } else if (inFrom && (name === "row" || name === "col")) {
        number = name;
        digits = "";
      } else if (name === "txBody") body = [];
      else if (body !== null && name === "t") inT = !empty;
      else if (body !== null && name === "br") {
        hand.add(1);
        line += "\n";
      } else if (body !== null && name === "p" && empty) {
        hand.add();
        body.push("");
      } else if (/^(?:absolute|oneCell|twoCell)Anchor$/.test(name)) corners = null;
    },
    close(name) {
      if (name === "buBlip") mark = false;
      else if (name === "from") inFrom = false;
      else if (shapes.at(-1)?.name === name) shapes.pop();
      else if (name === number) {
        // The file counts rows and columns from zero.
        const n = /^\s*\d{1,7}\s*$/.test(digits) ? Number(digits) + 1 : 0;
        if (corners !== null) corners[name === "row" ? "row" : "column"] = n;
        number = null;
      } else if (name === "txBody") end();
      else if (name === "t") inT = false;
      else if (name === "p" && body !== null) {
        hand.add();
        body.push(line);
        line = "";
      }
    },
    text(t) {
      if (number !== null && digits.length < 32) digits += t;
      else if (inT) {
        hand.add(t.length);
        line += t;
      }
    },
  });
}

// SpreadsheetML's codes in a header (ECMA-376 18.3.1.39): `&&` is an ampersand; `&L`, `&C` and `&R` begin its left,
// middle and right; every other names a font, a size, a color or a value put in when the page is printed.
const CODE = /&(?:&|"[^"]*"|K(?:[0-9A-Fa-f]{6}|\d\d[+-]\d{3})|\d+|[A-Za-z])/g;

/** A header's or footer's own words, a line for each of its sides that has any. */
export const headerText = (written: string): string => headerWords(decodeEscapes(written));

/** Whether a header or a footer, as written, shows a picture. */
export const headerPictured = (written: string): boolean => [...written.matchAll(CODE)].some(([code]) => code === "&G");

/** The same of one whose characters are all written as themselves. */
export function headerWords(written: string): string {
  return written
    .replace(CODE, (code) => (code === "&&" ? "&" : /^&[LCR]$/.test(code) ? "\n" : ""))
    .split("\n")
    .map((side) => side.trim())
    .filter((side) => /[\p{L}\p{N}]/u.test(side))
    .join("\n");
}
