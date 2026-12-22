// The format registry: the one place a format's name, media types, signature, main part and limit are written. The
// container reader is given the office rows and knows no format of its own; detection and opening read the rest.

import type { Flavour, ImageTypes, OdfFlavour, OpcFlavour } from "@civicsmith/found-formats-container";
import type { FormatKey, FormatRow, OtherFormat, UnreadFormat } from "../contract.ts";

const docx = "word/document.xml";
const xlsx = "xl/workbook.xml";
const pptx = "ppt/presentation.xml";

const opc = (flavour: string, mainContentType: string, conventionalMainPart: string, variant?: string): OpcFlavour =>
  variant === undefined
    ? { partMap: "opc", flavour, mainContentType, conventionalMainPart }
    : { partMap: "opc", flavour, variant, mainContentType, conventionalMainPart };

const odf = (flavour: string, mimetype: string): OdfFlavour => ({
  partMap: "odf",
  flavour,
  mimetype,
  conventionalMainPart: "content.xml",
});

// canon:y8r3mz — A format is known in one place, its registry entry
// canon:cbrvsx — Office and OpenDocument containers
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
/** Every office row, so a container of another office format is named as what it is: the plain OPC rows, the
 * macro-enabled and template twins read as their plain row with a variant, then OpenDocument. */
export const FLAVOURS: readonly Flavour[] = Object.freeze([
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml", docx),
  opc("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml", xlsx),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml", pptx),
  opc("docx", "application/vnd.ms-word.document.macroEnabled.main+xml", docx, "docm"),
  opc("docx", "application/vnd.ms-word.template.macroEnabledTemplate.main+xml", docx, "dotm"),
  opc("xlsx", "application/vnd.ms-excel.sheet.macroEnabled.main+xml", xlsx, "xlsm"),
  opc("xlsx", "application/vnd.ms-excel.template.macroEnabled.main+xml", xlsx, "xltm"),
  opc("xlsx", "application/vnd.ms-excel.addin.macroEnabled.main+xml", xlsx, "xlam"),
  opc("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml", xlsx, "xltx"),
  opc("pptx", "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml", pptx, "pptm"),
  opc("pptx", "application/vnd.ms-powerpoint.template.macroEnabled.main+xml", pptx, "potm"),
  opc("pptx", "application/vnd.ms-powerpoint.slideshow.macroEnabled.main+xml", pptx, "ppsm"),
  opc("pptx", "application/vnd.ms-powerpoint.addin.macroEnabled.main+xml", pptx, "ppam"),
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml", docx, "dotx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml", pptx, "potx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml", pptx, "ppsx"),
  odf("odt", "application/vnd.oasis.opendocument.text"),
  odf("ods", "application/vnd.oasis.opendocument.spreadsheet"),
  odf("odp", "application/vnd.oasis.opendocument.presentation"),
]);

const OTHER_FORMATS: ReadonlySet<string> = new Set<OtherFormat>(["zip", "docx", "pptx", "odt", "odp"]);

/** Whether a container's format is one a readable ZIP may be that is no spreadsheet. */
export const isOtherFormat = (format: string): format is OtherFormat => OTHER_FORMATS.has(format);

/** The XLSX package's media type, as a written spreadsheet is served. */
export const XLSX_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
/** The main content type an XLSX package's workbook part declares. */
export const XLSX_MAIN_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";

/** The leading bytes of formats a delimited file never begins with: ZIP, PDF, the compound file of legacy office,
 * PNG, JPEG, GIF, GZIP and RAR. */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
export const BINARY_SIGNATURES: readonly (readonly number[])[] = Object.freeze([
  [0x50, 0x4b, 0x03, 0x04],
  [0x25, 0x50, 0x44, 0x46, 0x2d],
  [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  [0x89, 0x50, 0x4e, 0x47],
  [0xff, 0xd8, 0xff],
  [0x47, 0x49, 0x46, 0x38],
  [0x1f, 0x8b],
  [0x52, 0x61, 0x72, 0x21],
]);

const office = "application/vnd.openxmlformats-officedocument";
const odfType = "application/vnd.oasis.opendocument";
// Declared types are compared in lower case, and written so.
const macro = (program: string, kind: string): string => `application/vnd.ms-${program}.${kind}.macroenabled.12`;

const row = (r: Omit<FormatRow, "declaredTypes">, ...also: string[]): FormatRow =>
  Object.freeze({ ...r, declaredTypes: Object.freeze([r.mediaType, ...also]) });

// Pictures come first, since a picture may carry another format's opening words in a comment; the plain ZIP comes last,
// since every office file is one.
export const formatRows: readonly FormatRow[] = Object.freeze([
  row(
    {
      format: "jpeg",
      mediaType: "image/jpeg",
      container: "image",
      reader: "found/images",
      limit: ["image", "cover_bytes"],
      readBy: "pages",
    },
    "image/jpg",
    "image/pjpeg",
  ),
  row(
    {
      format: "png",
      mediaType: "image/png",
      container: "image",
      reader: "found/images",
      limit: ["image", "cover_bytes"],
      readBy: "pages",
    },
    "image/x-png",
  ),
  row(
    {
      format: "html",
      mediaType: "text/html",
      container: "web-page",
      reader: "found/formats",
      limit: ["text", "bytes"],
      readBy: "windows",
    },
    "application/xhtml+xml",
  ),
  row(
    {
      format: "pdf",
      mediaType: "application/pdf",
      container: "pdf",
      reader: "found/formats-pdf",
      limit: ["pdf", "bytes"],
      readBy: "pages",
    },
    "application/x-pdf",
  ),
  row(
    {
      format: "docx",
      mediaType: `${office}.wordprocessingml.document`,
      container: "word-processing",
      reader: "found/formats",
      limit: ["office", "bytes"],
      readBy: "elements",
    },
    `${office}.wordprocessingml.template`,
    macro("word", "document"),
    macro("word", "template"),
  ),
  row(
    {
      format: "xlsx",
      mediaType: XLSX_MEDIA_TYPE,
      container: "spreadsheet",
      reader: "found/formats",
      limit: ["workbook", "bytes"],
      readBy: "elements",
    },
    `${office}.spreadsheetml.template`,
    macro("excel", "sheet"),
    macro("excel", "template"),
    macro("excel", "addin"),
  ),
  row(
    {
      format: "pptx",
      mediaType: `${office}.presentationml.presentation`,
      container: "presentation",
      reader: "found/formats",
      limit: ["office", "bytes"],
      readBy: "elements",
    },
    `${office}.presentationml.template`,
    `${office}.presentationml.slideshow`,
    macro("powerpoint", "presentation"),
    macro("powerpoint", "template"),
    macro("powerpoint", "slideshow"),
    macro("powerpoint", "addin"),
  ),
  row({
    format: "odt",
    mediaType: `${odfType}.text`,
    container: "word-processing",
    reader: "found/formats",
    limit: ["office", "bytes"],
    readBy: "elements",
  }),
  row({
    format: "ods",
    mediaType: `${odfType}.spreadsheet`,
    container: "spreadsheet",
    reader: "found/formats",
    limit: ["workbook", "bytes"],
    readBy: "elements",
  }),
  row({
    format: "odp",
    mediaType: `${odfType}.presentation`,
    container: "presentation",
    reader: "found/formats",
    limit: ["office", "bytes"],
    readBy: "elements",
  }),
  row(
    {
      format: "delimited",
      mediaType: "text/csv",
      container: "spreadsheet",
      reader: "found/formats",
      limit: ["csv", "bytes"],
      readBy: "windows",
    },
    "application/csv",
    "application/x-csv",
    "text/x-csv",
    "text/comma-separated-values",
    "text/x-comma-separated-values",
    "text/tab-separated-values",
  ),
  row(
    {
      format: "json",
      mediaType: "application/json",
      container: "plain-text",
      reader: "found/formats",
      limit: ["json", "bytes"],
      readBy: "windows",
    },
    "text/json",
    "application/geo+json",
    "application/ld+json",
    "application/jsonl",
    "application/x-ndjson",
  ),
  row(
    {
      format: "xml",
      mediaType: "application/xml",
      container: "plain-text",
      reader: "found/formats",
      limit: ["xml", "bytes"],
      readBy: "windows",
    },
    "text/xml",
    "application/atom+xml",
    "application/rss+xml",
    "application/vnd.google-earth.kml+xml",
    "image/svg+xml",
  ),
  row(
    {
      format: "text",
      mediaType: "text/plain",
      container: "plain-text",
      reader: "found/formats",
      limit: ["text", "bytes"],
      readBy: "windows",
    },
    "text/markdown",
    "text/x-markdown",
    "text/yaml",
    "text/x-yaml",
    "application/yaml",
    "application/x-yaml",
    "text/calendar",
    "text/vcard",
    "text/x-vcard",
    "text/vtt",
    "application/x-subrip",
    "application/mbox",
  ),
  row(
    {
      format: "zip",
      mediaType: "application/zip",
      container: null,
      reader: "found/formats-container",
      limit: ["archive", "uploaded_bytes"],
      readBy: null,
    },
    "application/x-zip-compressed",
    "application/x-zip",
  ),
]);

const rowsByFormat: ReadonlyMap<string, FormatRow> = new Map(formatRows.map((r) => [r.format, r]));

/** A format's row, or null for a name that is none. */
export const rowOf = (format: string): FormatRow | null => rowsByFormat.get(format) ?? null;

/** The declared types of the recognized types that have no reader. */
const UNREAD_TYPES: Readonly<Record<UnreadFormat, readonly string[]>> = {
  "legacy-word": ["application/msword", "application/x-msword"],
  "legacy-excel": ["application/vnd.ms-excel", "application/msexcel", "application/x-msexcel", "application/x-excel"],
  "legacy-powerpoint": ["application/vnd.ms-powerpoint", "application/mspowerpoint"],
  "legacy-office": ["application/vnd.ms-outlook", "application/x-ole-storage"],
  rtf: ["application/rtf", "text/rtf", "text/richtext"],
  email: ["message/rfc822"],
  gif: ["image/gif"],
  tiff: ["image/tiff"],
  webp: ["image/webp"],
  heic: ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"],
  avif: ["image/avif", "image/avif-sequence"],
  bmp: ["image/bmp", "image/x-bmp", "image/x-ms-bmp"],
  jp2: ["image/jp2", "image/jpx", "image/jpm", "image/j2k"],
  ico: ["image/x-icon", "image/vnd.microsoft.icon"],
  gzip: ["application/gzip", "application/x-gzip"],
  rar: ["application/vnd.rar", "application/x-rar-compressed", "application/x-rar"],
  "seven-zip": ["application/x-7z-compressed"],
};

/** What a declared type names: a format with a row, a recognized type with no reader, or null for neither. */
export type Named = { readonly format: FormatKey } | { readonly unread: UnreadFormat };

const namedByType: ReadonlyMap<string, Named> = new Map<string, Named>([
  ...Object.entries(UNREAD_TYPES).flatMap(([unread, types]) =>
    types.map((t): [string, Named] => [t, { unread: unread as UnreadFormat }]),
  ),
  ...formatRows.flatMap((r) => r.declaredTypes.map((t): [string, Named] => [t, { format: r.format }])),
]);

/** What a type as declared names, its case, its parameters and the space around it aside. */
export function declaredAs(type: unknown): Named | null {
  if (typeof type !== "string") return null;
  const semicolon = type.indexOf(";");
  return namedByType.get((semicolon < 0 ? type : type.slice(0, semicolon)).trim().toLowerCase()) ?? null;
}

/** The formats whose bytes need carry nothing that identifies them, so a declared type alone may claim them. */
// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
export const UNSIGNED: ReadonlySet<FormatKey> = new Set<FormatKey>(["html", "delimited", "json", "xml", "text"]);

const ascii = (s: string): readonly number[] => Array.from(s, (c) => c.charCodeAt(0));

/** A signature: what it names and the bytes at an offset that say so. */
export type Signature = Named & { readonly at: number; readonly bytes: readonly number[] };

/** The signatures at a fixed place in a file's first bytes, in the order they are asked. */
export const SIGNATURES: readonly Signature[] = Object.freeze([
  { format: "jpeg", at: 0, bytes: [0xff, 0xd8, 0xff] },
  { format: "png", at: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { unread: "gif", at: 0, bytes: ascii("GIF87a") },
  { unread: "gif", at: 0, bytes: ascii("GIF89a") },
  { unread: "tiff", at: 0, bytes: [0x49, 0x49, 0x2a, 0x00] },
  { unread: "tiff", at: 0, bytes: [0x4d, 0x4d, 0x00, 0x2a] },
  { unread: "tiff", at: 0, bytes: [0x49, 0x49, 0x2b, 0x00] },
  { unread: "tiff", at: 0, bytes: [0x4d, 0x4d, 0x00, 0x2b] },
  { unread: "jp2", at: 0, bytes: [0, 0, 0, 0x0c, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a] },
  { unread: "jp2", at: 0, bytes: [0xff, 0x4f, 0xff, 0x51] },
  { unread: "gzip", at: 0, bytes: [0x1f, 0x8b, 0x08] },
  { unread: "rar", at: 0, bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] },
  { unread: "seven-zip", at: 0, bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
]);

/** The compound file Office wrote before 2007, which mail messages and encrypted office files are too. */
export const COMPOUND_FILE: readonly number[] = Object.freeze([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

/** The brands at byte 8 of an ISO media file that is a still picture. */
export const PICTURE_BRANDS: Readonly<Record<string, UnreadFormat>> = {
  heic: "heic",
  heix: "heic",
  hevc: "heic",
  hevx: "heic",
  heim: "heic",
  heis: "heic",
  mif1: "heic",
  msf1: "heic",
  avif: "avif",
  avis: "avif",
};

/** The image members of an office container, by file extension. */
export const IMAGE_TYPES: ImageTypes = Object.freeze({
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jpe: "image/jpeg",
  gif: "image/gif",
  bmp: "image/bmp",
  tif: "image/tiff",
  tiff: "image/tiff",
  svg: "image/svg+xml",
  webp: "image/webp",
  emf: "image/emf",
  wmf: "image/wmf",
  emz: "image/x-emz",
  wmz: "image/x-wmz",
});
