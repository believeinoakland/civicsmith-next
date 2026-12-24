// What kind a file is, and the largest file of each kind that is taken in. Pure.
import type { Detection, FormatKey, UnreadFormat } from "@civicsmith/found-formats";
import type { PackedFormat } from "@civicsmith/found-formats-container";
import { type BoundRef, readBounds } from "@civicsmith/found-runtime-limits";
import type * as C from "../contract.ts";

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const CAPTURE_LIMITS: C.CaptureLimits = Object.freeze({
  pdf: readBounds.pdf.bytes.standard,
  text: readBounds.text.bytes.standard,
  sheet: readBounds.workbook.bytes.standard,
  image: readBounds.image.cover_bytes.standard,
  archive: readBounds.archive.uploaded_bytes.standard,
  // A kind with no row of its own is held to a document's size.
  other: readBounds.document.clean_bytes.standard,
  documentPages: readBounds.document.pages.standard,
  sheetRows: readBounds.csv.rows.standard,
  archiveUnpacked: readBounds.archive.unpacked_bytes.standard,
  archiveFiles: readBounds.archive.members.standard,
  archiveDepth: readBounds.archive.depth.standard,
});
/** The largest file of any kind: what is refused before its kind is known. */
export const LARGEST_FILE: number = Math.max(
  ...(["pdf", "text", "sheet", "image", "archive", "other"] as const).map((kind) => CAPTURE_LIMITS[kind]),
);

/** How an archive that is opened is packed. */
export type Packed = "zip" | PackedFormat;
/** What a file's bytes show it to be: its format, or a recognized one with no reader; how it is packed, for an archive
 *  that is opened; whether it is a page; and the kind it is held to a size by. */
export type FileKind = {
  readonly format: FormatKey | null;
  readonly unread: UnreadFormat | null;
  readonly packed: Packed | null;
  readonly page: boolean;
  readonly sized: C.SizedKind;
};

const SIZED: Partial<Record<BoundRef[0], C.SizedKind>> = {
  pdf: "pdf",
  text: "text",
  json: "text",
  xml: "text",
  csv: "sheet",
  workbook: "sheet",
  image: "image",
  archive: "archive",
};
const UNREAD: Partial<Record<UnreadFormat, C.SizedKind>> = {
  "legacy-excel": "sheet",
  xlsb: "sheet",
  gif: "image",
  tiff: "image",
  webp: "image",
  heic: "image",
  avif: "image",
  bmp: "image",
  jp2: "image",
  ico: "image",
  gzip: "archive",
  "seven-zip": "archive",
  tar: "archive",
  bzip2: "archive",
  xz: "archive",
  zstd: "archive",
};
const PACKED: ReadonlySet<UnreadFormat | null> = new Set<UnreadFormat>([
  "gzip",
  "seven-zip",
  "tar",
  "bzip2",
  "xz",
  "zstd",
]);
/** The refusals of a damaged ZIP that `archiveEntries` tells of: it is an archive all the same, refused as it is listed. */
const DAMAGED_ZIP: ReadonlySet<string> = new Set([
  "too-short-for-zip",
  "eocd-not-found",
  "zip64-record-invalid",
  "multi-disk-unsupported",
  "central-directory-truncated",
  "over-limit",
]);
const SHEET_TYPE = /^(?:text|application)\/(?:x-)?(?:csv|(?:tab|comma)-separated-values)$/;
const SHEET_NAME = /\.(?:csv|tsv|tab)$/i;

/** The kind a file of a format is held to a size by. Text is text by its bytes alone, so its type or its name's ending
 *  says where it is a sheet's, whose limit is the lower. */
export function sizedKindOf(
  format: FormatKey | null,
  mediaType: string | null,
  more: { readonly unread?: UnreadFormat | null; readonly name?: string | null } = {},
): C.SizedKind {
  if (format === null) return (more.unread && UNREAD[more.unread]) || "other";
  const type = (mediaType ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  if (format === "text" && (SHEET_TYPE.test(type) || SHEET_NAME.test(more.name ?? ""))) return "sheet";
  return SIZED[LIMITED_BY[format]] ?? "other";
}
const LIMITED_BY: Readonly<Record<FormatKey, BoundRef[0]>> = {
  delimited: "csv",
  xlsx: "workbook",
  ods: "workbook",
  xls: "workbook",
  docx: "office",
  doc: "office",
  pptx: "office",
  odt: "office",
  odp: "office",
  html: "text",
  text: "text",
  json: "json",
  xml: "xml",
  pdf: "pdf",
  jpeg: "image",
  png: "image",
  zip: "archive",
};

/** What a detection says of a file, or `null` where its bytes could not be read, which says nothing of it. */
export function kindFrom(found: Detection, mediaType: string | null, name: string | null): FileKind | null {
  if (!found.ok && found.code === "source-unreadable") return null;
  const damaged = !found.ok && found.code === "format-undetermined" && DAMAGED_ZIP.has(found.detail);
  const format = found.ok ? found.format : damaged ? "zip" : null;
  const unread = found.ok && found.format === null ? found.unread : null;
  return {
    format: damaged ? null : format,
    unread,
    packed: format === "zip" ? "zip" : PACKED.has(unread) ? (unread as PackedFormat) : null,
    page: format === "html",
    sized: sizedKindOf(format, mediaType, { unread, name }),
  };
}

export const limitFor = (kind: C.SizedKind): number => CAPTURE_LIMITS[kind];
/** The code for a file of a kind that is over its limit, or `null`. */
export const overLimit = (kind: C.SizedKind, bytes: number): C.OverLimit | null =>
  bytes > limitFor(kind) ? `over_limit_${kind}` : null;
