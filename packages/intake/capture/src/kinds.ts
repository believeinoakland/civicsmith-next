// What a file's bytes show it to be: the kind its size is held to, how it is opened where it is an archive, and
// whether it is a page. The name it came with is never asked, and nothing of its content is given out.
import { detectFormat, type FormatKey, type UnreadFormat } from "@civicsmith/found-formats";
import { decodeText, type PackedFormat, type RangeSource, type Source } from "@civicsmith/found-formats-container";
import { stackRegistry } from "@civicsmith/found-recognisers";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { CaptureLimits, SizedKind } from "../contract.ts";

const { archive, csv, document, image, pdf, text } = readBounds;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export const CAPTURE_LIMITS: CaptureLimits = Object.freeze({
  pdf: pdf.bytes.standard,
  text: text.bytes.standard,
  sheet: csv.bytes.standard,
  image: image.cover_bytes.standard,
  archive: archive.uploaded_bytes.standard,
  other: document.part_bytes.standard,
  documentPages: document.pages.standard,
  sheetRows: csv.rows.standard,
  archiveUnpacked: archive.unpacked_bytes.standard,
  archiveFiles: archive.members.standard,
  archiveDepth: archive.depth.standard,
});

/** The largest file of any kind. */
export const LARGEST = CAPTURE_LIMITS.archive;

/** How an archive is opened: a ZIP by its own directory, any other from its front. */
export type Opened = "zip" | PackedFormat;

/** The largest page whose markup is read here: over it, a page is held whole as a file like any other. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const PAGE_READ_MAX = readBounds.render.dom_bytes.standard;

/** What a file's bytes were found to be. */
export type Shown = {
  readonly sized: SizedKind;
  readonly archive: Opened | null;
  readonly page: boolean;
  /** The format, where it is one `found/formats` reads; `null` for any other, and for what can't be told. */
  readonly format: FormatKey | null;
};

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
const SHEETS: readonly (FormatKey | UnreadFormat)[] = ["xlsx", "xls", "ods", "legacy-excel", "xlsb", "delimited"];
const PICTURES: readonly (FormatKey | UnreadFormat)[] = [
  "jpeg",
  "png",
  "gif",
  "tiff",
  "webp",
  "heic",
  "avif",
  "bmp",
  "jp2",
  "ico",
];
const PACKED: readonly PackedFormat[] = ["tar", "seven-zip", "gzip", "bzip2", "xz", "zstd"];
const TEXTS: readonly (FormatKey | UnreadFormat)[] = [
  "docx",
  "doc",
  "pptx",
  "odt",
  "odp",
  "html",
  "text",
  "json",
  "xml",
  "rtf",
  "email",
  "legacy-word",
  "legacy-powerpoint",
  "legacy-office",
];

function sizedAs(format: FormatKey | UnreadFormat): SizedKind {
  if (format === "pdf") return "pdf";
  if (format === "zip" || format === "rar" || (PACKED as readonly string[]).includes(format)) return "archive";
  if (SHEETS.includes(format)) return "sheet";
  if (PICTURES.includes(format)) return "image";
  return TEXTS.includes(format) ? "text" : "other";
}

const NOTHING: Shown = { sized: "other", archive: null, page: false, format: null };

/** What a whole file is, by its bytes; the media type it came with is weighed only where they carry no signature, so
 *  that a page with no declaration of its own is still a page. */
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
export async function shownBy(source: Source, mediaType: string | null, bytes: number): Promise<Shown | "unreadable"> {
  const found = await detectFormat(source, mediaType);
  if (!found.ok) return found.code === "source-unreadable" ? "unreadable" : NOTHING;
  const format = found.format ?? found.unread;
  const sized = sizedAs(format);
  const packed = PACKED.find((one) => one === format) ?? null;
  return {
    sized,
    archive: format === "zip" ? "zip" : packed,
    page: format === "html" && bytes <= PAGE_READ_MAX,
    format: found.format,
  };
}

/** The kind a file's first bytes show, beside the media type it came with, or `null` where only the whole can: a ZIP
 *  may be a document, a spreadsheet or an archive, and its directory is at its end. */
export async function shownByHead(
  head: Uint8Array,
  total: number | null,
  mediaType: string | null,
): Promise<SizedKind | null> {
  const source: RangeSource = {
    size: total ?? head.length,
    read: (offset, length) => head.subarray(offset, offset + length),
  };
  const found = await detectFormat(source, mediaType);
  if (!found.ok) return null;
  const sized = sizedAs(found.format ?? found.unread);
  return found.format === "zip" ? null : sized;
}

/** The character set a media type names. */
export const charsetOf = (mediaType: string | null): string | null =>
  /;\s*charset\s*=\s*"?([^\s;"]+)/i.exec(mediaType ?? "")?.[1] ?? null;

/** A page's bytes as text, or `null` where they are in no encoding known here. */
export function pageText(bytes: Uint8Array, charset: string | null): string | null {
  const decoded = decodeText(bytes, { kind: "html", declared: charset });
  return decoded.ok ? decoded.text : null;
}

/** Whether a page is only an application's shell. */
// canon:v4374t — A shell is recognized and not captured as evidence
export const isShell = (html: string, address: string | null): boolean =>
  stackRegistry().identify({ text: html, locator: address }).shell === true;
