// The words of `found/formats`'s codes.

import type * as Formats from "@civicsmith/found-formats";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Formats.UnreadFormat
  | Formats.DocumentCode
  | At<Formats.OverLimit, "code">
  | Formats.PartCode
  | Formats.PartDetail
  | At<Formats.Detection, "code">
  | Formats.FormatKey
  | Formats.SheetFormat
  | Formats.DetectedBy
  | Formats.DeclaredAgrees
  | Formats.FormatUndeterminedDetail
  | Formats.DelimiterName
  | Formats.DelimiterCode
  | Formats.UnreadCode
  | Formats.CellUndeterminedCode
  | Formats.UnitKind
  | Formats.CellKind
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "formats-container": [
    "part-absent",
    "local-header-invalid",
    "member-truncated",
    "member-encrypted",
    "inflate-failed",
    "crc-mismatch",
    "unsupported-compression-method",
    "size-mismatch",
    "over-inline-bound",
    "content-types-unreadable",
    "content-types-unparseable",
    "declared-main-part-absent",
    "opc-main-part-unrecognized",
    "odf-mimetype-not-first",
    "odf-mimetype-not-stored",
    "odf-mimetype-oversized",
    "odf-mimetype-unreadable",
    "odf-mimetype-unrecognized",
    "odf-manifest-absent",
    "odf-mimetype-absent",
    "not-a-zip",
    "too-short-for-zip",
    "eocd-not-found",
    "zip64-record-invalid",
    "multi-disk-unsupported",
    "central-directory-truncated",
  ],
} as const satisfies Elsewhere<Met>;

export const formats = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    "legacy-word": "Word document (old format)",
    "legacy-excel": "Excel workbook (old format)",
    "legacy-powerpoint": "PowerPoint presentation (old format)",
    "legacy-office": "Office document (old format)",
    rtf: "Rich text (RTF)",
    email: "Email message",
    gif: "GIF picture",
    tiff: "TIFF picture",
    webp: "WebP picture",
    heic: "HEIC photo",
    avif: "AVIF picture",
    bmp: "BMP picture",
    jp2: "JPEG 2000 picture",
    ico: "Icon",
    gzip: "gzip file",
    rar: "RAR archive",
    "seven-zip": "7z archive",
    tar: "TAR archive",
    bzip2: "bzip2 file",
    xz: "XZ file",
    zstd: "Zstandard file",
    sqlite: "SQLite database",
    xlsb: "Excel binary workbook",
    empty: "The file is empty.",
    "source-unreadable": "The file could not be read.",
    "format-differs": "The file is not of the kind it was said to be.",
    "encoding-unsupported": "The text is written in a way that can't be read here.",
    "cursor-differs": "The file changed while it was being read.",
    "reader-failed": "The program that reads this kind of file failed.",
    "over-limit": "The file is larger than can be read here.",
    "part-unreadable": "A part of the file could not be read.",
    "part-undecodable": "The letters in a part of the file could not be made out.",
    "part-malformed": "A part of the file is damaged.",
    "rels-unparseable": "The list that joins the file's parts is damaged.",
    "format-undetermined": "It can't be told what kind of file this is.",
    docx: "Word document",
    doc: "Word document (old format)",
    pptx: "PowerPoint presentation",
    odt: "OpenDocument text",
    odp: "OpenDocument presentation",
    html: "Web page",
    text: "Text file",
    json: "JSON file",
    xml: "XML file",
    pdf: "PDF",
    jpeg: "JPEG picture",
    png: "PNG picture",
    zip: "ZIP archive",
    delimited: "Table in a text file",
    xlsx: "Excel workbook",
    ods: "OpenDocument spreadsheet",
    xls: "Excel workbook (old format)",
    signature: "by the first bytes of the file",
    parts: "by the parts it is made of",
    "declared-type": "by what its source said",
    content: "by what is in it",
    same: "Its source says the same.",
    other: "Its source says it is something else.",
    none: "Its source does not say.",
    "no-evidence": "because nothing in the file says so",
    comma: "Comma",
    semicolon: "Semicolon",
    tab: "Tab",
    pipe: "Vertical bar",
    "delimiter-too-few-records": "because there are too few rows to tell",
    "delimiter-tied": "because two signs could be what separates the columns",
    "delimiter-none-consistent": "because no sign separates every row alike",
    "part-partly-decoded": "Some letters in a part could not be made out.",
    "part-not-opened": "A part was not opened.",
    "list-numbers-unread": "The numbers of a list could not be worked out.",
    "symbols-unread": "Some symbols could not be read as letters.",
    "hidden-words-kept": "Words the document hides are included.",
    "hidden-words-untold": "Whether the document hides any words could not be told.",
    "styles-untold": "Which parts of the document are headings, numbered or hidden could not be told for certain.",
    "deleted-words-untold": "Whether words struck out in the document were deleted could not be told.",
    "tag-over-limit": "A piece of the page's code was too long to read.",
    "markup-unterminated": "The page's code breaks off.",
    "furniture-kept": "Menus and other surroundings of the page are included.",
    "picture-unread": "A picture was not read.",
    "slide-order-unread": "The order of the slides could not be told.",
    "links-unread": "The links could not be read.",
    "properties-unread": "What the file says about itself could not be read.",
    "cells-undetermined": "Some cells could not be read.",
    "encoding-undetermined": "because it can't be told how its letters are written",
    "not-us-ascii": "because it holds letters the file says it does not use",
    "invalid-utf8": "because its letters are damaged",
    "invalid-utf16": "because its letters are damaged",
    "shared-string-absent": "because its text is missing from the file",
    "formula-uncached": "because the file holds its formula and not the result",
    "formula-unreadable": "because its formula can't be read",
    "cell-type-unknown": "because it is of an unknown kind",
    body: "Text",
    heading: "Heading",
    "table-cell": "Cell in a table",
    "table-row": "Row in a table",
    "sheet-rows": "Rows of a sheet",
    footnote: "Footnote",
    endnote: "Endnote",
    header: "Top of the page",
    footer: "Foot of the page",
    "text-box": "Text box",
    "graphic-text": "Text in a drawing",
    "master-text": "Text from the template",
    comment: "Comment",
    "tracked-deletion": "Deleted text, still tracked",
    "speaker-note": "Speaker's note",
    "cell-note": "Note on a cell",
    "picture-text": "Description of a picture",
    date: "Date",
    boolean: "Yes or no",
    error: "Error value",
  },
  ELSEWHERE,
);
