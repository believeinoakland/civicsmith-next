// The words of `found/passages`'s codes.

import type * as Passages from "@civicsmith/found-passages";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Passages.RectSpace
  | At<Passages.ImageMemberExtent, "citedAs">
  | At<Passages.ImagePaintedExtent, "citedAs">
  | Passages.EnvelopeItem
  | Passages.BoundLevel
  | Passages.BoundUnchecked
  | Passages.CitedAs
  | At<Passages.ExtentBounds, "within">
  | At<Passages.ExtentOutside, "code">
  | At<Passages.ExtentWrongContainer, "code">
  | Passages.ExtentKind
  | At<Passages.ExtentNotAContainer, "code">
  | At<Passages.ExtentNoImagePainted, "code">
  | At<Passages.ExtentUnreadable, "code">
  | At<Passages.ExtentUnproduced, "code">
  | At<Passages.ExtentFieldInvalid, "code">
  | Passages.ExtentFieldFault
  | At<Passages.ExtentNotUserSpace, "code">
  | At<Passages.ExtentRefMissing, "code">
  | Passages.InstrumentKeyUndetermined
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  user: "shape",
} as const satisfies Unworded<Met>;

export const passages = vocabulary<Met, typeof UNMET>()({
  container_kind: "what kind of file it is",
  page_count: "how many pages there are",
  page_box: "how large the page is",
  paragraph_count: "how many paragraphs there are",
  slide_count: "how many slides there are",
  shape_list: "what stands on the slide",
  table_count: "how many tables there are",
  table_grid: "how large the table is",
  sheet_list: "which sheets there are",
  sheet_grid: "how large the sheet is",
  part_list: "which parts there are",
  envelope_items: "what the file says about itself",
  page_images: "which pictures the page has",
  part_elements: "what the part holds",
  run_count: "how many pieces of text there are",
  not_held: "It isn't held.",
  format_unbounded: "A file of this kind does not say.",
  text: "Its words",
  bytes: "The picture itself",
  envelope: "What the file says about itself",
  inside: "The place lies inside the document.",
  undetermined: "Undetermined",
  jurisdiction_unstated: "because it isn't said whose contract it is",
  jurisdiction_withheld: "because the places your team works in disagree on how contracts are numbered there",
  citation_unmatched: "because its number is not written in a known way",
  source_keyless: "because contracts there have no numbers",
  number_unstated: "because no number is given",
  "tracked-change": "Tracked change",
  comment: "Comment",
  "core-property": "What the file says about itself",
  "speaker-note": "Speaker's note",
  document: "The whole document",
  "pdf-page": "A page",
  "sheet-cell": "A cell",
  "sheet-range": "Several cells",
  "slide-shape": "An object on a slide",
  "doc-para": "A paragraph",
  "doc-table": "A table",
  image: "A picture",
  "doc-part": "A part",
  extent_outside: "The place lies outside the document.",
  extent_wrong_container: "A document of this kind has no places like that.",
  extent_not_a_container: "The document holds no pictures of its own.",
  extent_no_image_painted: "The page shows no picture at that place.",
  extent_unreadable: "The place can't be read.",
  extent_unproduced: "Nothing here reads places like that yet.",
  extent_field_invalid: "Part of the place is missing or can't be read.",
  extent_not_user_space: "The place is not measured as this document is.",
  extent_ref_missing: "The place does not say what it is in.",
  missing: "It is missing.",
  not_whole: "It is not a whole number.",
  not_a1: "It is not the name of a cell, such as B7.",
  not_rect: "It is not a rectangle.",
  blank: "It is empty.",
  not_listed: "It is not one of the choices.",
  unknown: "It is not known.",
});

export const passagesContainerKind = vocabulary<Codes<Passages.ContainerKind>>()({
  pdf: "a PDF",
  image: "a picture",
  "word-processing": "a word-processing document",
  spreadsheet: "a spreadsheet",
  presentation: "a presentation",
  "web-page": "a web page",
  "plain-text": "a text file",
});

export const passagesUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
