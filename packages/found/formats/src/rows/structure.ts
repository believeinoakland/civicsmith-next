// What the structure of every workbook states in one form: the facts its places are judged against, what it hides, and
// its notes.

import type { SheetFacts } from "@civicsmith/found-passages";
import type { DocumentStructure, EnvelopeRead, HiddenPart } from "../../contract.ts";
import { partNames } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import type { SheetNote } from "./beside.ts";

/** What a workbook's places are judged against. Its images are known by their hash, so where they could not all be read
 * no list of what it holds is given. */
export const sheetFacts = (
  sheets: ReadonlyMap<string, SheetFacts>,
  file: OfficeFile,
  images: DocumentStructure["images"],
): DocumentStructure["facts"] => ({
  container: "spreadsheet",
  pages: null,
  pageBoxes: null,
  paragraphs: null,
  slides: null,
  shapes: null,
  tables: null,
  sheets,
  parts: images === null ? null : [...partNames(file), ...images.map((i) => i.part)],
  pageImages: null,
});

/** A hidden part as an item of the envelope. */
// canon:vkfdk1 — What the envelope adds
export const hiddenOfEnvelope = (hidden: HiddenPart): EnvelopeRead => ({
  ...{ item: "hidden-part", hidden, place: null, at: null },
  ...{ author: null, date: null, initials: null, text: null },
});

/** A note as an item of the envelope, the `n`th of its part. */
export const noteOfEnvelope = (note: SheetNote, sheet: string, part: string, n: number): EnvelopeRead => ({
  item: "comment",
  place: {
    kind: "envelope",
    ref: `comment on ${note.at?.ref ?? sheet}`,
    item: "comment",
    part,
    at: null,
    name: null,
    n,
  },
  at: note.at,
  author: note.author,
  date: note.date,
  initials: null,
  text: note.text,
});
