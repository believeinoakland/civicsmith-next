// What a file is, by its bytes, and the largest of each kind.
import { detectFormat, type FormatKey, formatRows } from "@civicsmith/found-formats";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type * as C from "../contract.ts";

type Source = Parameters<typeof detectFormat>[0];
type Detected = Awaited<ReturnType<typeof detectFormat>>;
type Unread = Extract<Detected, { readonly format: null }>["unread"];
/** What a file is: the kind it is held to a size by, and its format. */
export type What = { readonly kind: C.SizedKind; readonly format: FormatKey | null };

/** The kind of a format, by the limit its whole file has. */
const BY_LIMIT: Readonly<Record<string, C.SizedKind>> = {
  pdf: "pdf",
  text: "text",
  json: "text",
  xml: "text",
  csv: "sheet",
  tsv: "sheet",
  workbook: "sheet",
  image: "image",
  archive: "archive",
};
const BY_FORMAT = new Map<FormatKey, C.SizedKind>(
  formatRows.map(({ format, limit: [kind] }) => [format, BY_LIMIT[kind] ?? "other"]),
);
const BY_UNREAD: Readonly<Partial<Record<Unread, C.SizedKind>>> = {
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
  rar: "archive",
  "seven-zip": "archive",
  tar: "archive",
  bzip2: "archive",
  xz: "archive",
  zstd: "archive",
};

/** Tells what a file is, or `null` where its bytes could not be read. Asked of a file's first part, it answers the kind
 *  whose limit the file can't be under in the end: a ZIP whose directory hasn't come, as one that is damaged, is an
 *  archive, the largest there is, and what it holds may make it a smaller kind once it is whole. */
export async function whatIs(source: Source): Promise<What | null> {
  const found = await detectFormat(source, null);
  if (found.ok)
    return found.format === null
      ? { kind: BY_UNREAD[found.unread] ?? "other", format: null }
      : { kind: BY_FORMAT.get(found.format) ?? "other", format: found.format };
  if (found.code === "source-unreadable") return null;
  const isZip = found.code === "format-undetermined" && found.detail !== "no-evidence";
  return { kind: isZip ? "archive" : "other", format: null };
}

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const CAPTURE_LIMITS: typeof C.CAPTURE_LIMITS = Object.freeze({
  pdf: readBounds.pdf.bytes.standard,
  text: readBounds.text.bytes.standard,
  sheet: readBounds.workbook.bytes.standard,
  image: readBounds.image.cover_bytes.standard,
  archive: readBounds.archive.uploaded_bytes.standard,
  other: readBounds.office.bytes.standard,
  documentPages: readBounds.document.pages.standard,
  sheetRows: readBounds.csv.rows.standard,
  archiveUnpacked: readBounds.archive.unpacked_bytes.standard,
  archiveFiles: readBounds.archive.members.standard,
  archiveDepth: readBounds.archive.depth.standard,
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
/** The refusal of a file of a kind and size, or `null` for one within its limit. */
export const overLimit = (kind: C.SizedKind, bytes: number): C.OverLimit | null =>
  bytes > CAPTURE_LIMITS[kind] ? `over_limit_${kind}` : null;
