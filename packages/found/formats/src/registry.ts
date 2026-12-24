// The format registry: the one place a format's name, media types, signature, main part and limit are written. The
// container reader is given the office rows and knows no format of its own; detection and opening read the rest.

import type { Flavour, ImageTypes, OdfFlavour, OpcFlavour } from "@civicsmith/found-formats-container";
import type { FormatKey, FormatRow, OtherFormat, UnreadFormat } from "../contract.ts";
import { MAIN_STREAM } from "./doc/names.ts";
import { beginsAsDos } from "./doc/older/dos.ts";
import { beginsAsMacintosh } from "./doc/older/macintosh.ts";
import { beginsAsWindows } from "./doc/older/windows.ts";
import { OLE_SIGNATURE } from "./ole/index.ts";
import {
  carries,
  type Head,
  isBitmap,
  isIcon,
  opensMail,
  opensPage,
  opensPdf,
  opensRtf,
  opensXml,
} from "./openings.ts";
import { beginsAsOlderExcel } from "./xls/older.ts";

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
 * macro-enabled and template twins read as their plain row with a variant, the binary workbook, which has no reader,
 * then OpenDocument. */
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
  opc("xlsb", "application/vnd.ms-excel.sheet.binary.macroEnabled.main", "xl/workbook.bin"),
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml", docx, "dotx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml", pptx, "potx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml", pptx, "ppsx"),
  odf("odt", "application/vnd.oasis.opendocument.text"),
  odf("ods", "application/vnd.oasis.opendocument.spreadsheet"),
  odf("odp", "application/vnd.oasis.opendocument.presentation"),
]);

const OTHER_FORMATS: ReadonlySet<string> = new Set<OtherFormat>([
  "zip",
  "docx",
  "doc",
  "pptx",
  "odt",
  "odp",
  "legacy-powerpoint",
  "legacy-office",
]);

/** Whether a container's format is one a readable container may be that is no spreadsheet. */
export const isOtherFormat = (format: string): format is OtherFormat => OTHER_FORMATS.has(format);

/** The XLSX package's media type, as a written spreadsheet is served. */
export const XLSX_MEDIA_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
/** The main content type an XLSX package's workbook part declares. */
export const XLSX_MAIN_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";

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
  // canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
  row(
    {
      format: "doc",
      mediaType: "application/msword",
      container: "word-processing",
      reader: "found/formats",
      limit: ["office", "bytes"],
      readBy: "elements",
    },
    "application/x-msword",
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
  row(
    {
      format: "xls",
      mediaType: "application/vnd.ms-excel",
      container: "spreadsheet",
      reader: "found/formats",
      limit: ["workbook", "bytes"],
      readBy: "elements",
    },
    "application/msexcel",
    "application/x-msexcel",
    "application/x-excel",
  ),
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
  // Word's and Excel's own types are their readers', whichever version wrote the file.
  "legacy-word": [],
  "legacy-excel": [],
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
  tar: ["application/x-tar", "application/x-gtar"],
  bzip2: ["application/x-bzip2", "application/x-bzip"],
  xz: ["application/x-xz"],
  zstd: ["application/zstd"],
  sqlite: ["application/vnd.sqlite3", "application/x-sqlite3"],
  xlsb: [macro("excel", "sheet.binary")],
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

/** What stays claimed by a declared type even where the bytes are no text: a delimited file's reader keeps the grid
 * and states the cells it cannot decode. */
export const CLAIMED_UNDECODED: ReadonlySet<FormatKey> = new Set<FormatKey>(["delimited"]);
/** The recognized types with no reader whose bytes, being a text, need carry nothing that identifies them. */
export const UNSIGNED_UNREAD: ReadonlySet<UnreadFormat> = new Set<UnreadFormat>(["email"]);
/** What a text is that nothing says more of. */
export const PLAIN_TEXT: Named = Object.freeze({ format: "text" });

/** What a container's format, as a row of `FLAVOURS` names it, is here: null for one that is neither. */
export function namedAs(flavour: string): Named | null {
  const known = rowOf(flavour);
  if (known !== null) return { format: known.format };
  return Object.hasOwn(UNREAD_TYPES, flavour) ? { unread: flavour as UnreadFormat } : null;
}

const LEGACY: ReadonlySet<UnreadFormat> = new Set<UnreadFormat>(["legacy-word", "legacy-excel", "legacy-powerpoint"]);

/** The legacy office kind a declared type names, or null. */
export const legacyOf = (declared: Named | null): UnreadFormat | null => {
  if (declared === null) return null;
  if ("format" in declared) return LEGACY_OF[declared.format] ?? null;
  return LEGACY.has(declared.unread) ? declared.unread : null;
};
// What a file declared as one of these is called where it is not in the form its reader reads.
const LEGACY_OF: { readonly [F in FormatKey]?: UnreadFormat } = { doc: "legacy-word", xls: "legacy-excel" };

/** What the root of a compound file holds that tells which office program wrote it, asked in this order. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
export const COMPOUND_STREAMS: readonly (Named & { readonly stream: string })[] = Object.freeze([
  { stream: MAIN_STREAM, format: "doc" },
  // A file for both Excel 97 and Excel 5 holds the workbook twice, and the later form is read.
  { stream: "Workbook", format: "xls" },
  // Excel 5 and 95.
  { stream: "Book", format: "xls" },
  { stream: "PowerPoint Document", unread: "legacy-powerpoint" },
]);

/** What a compound file is that none of those tells: a mail message, an encrypted office file, or another program's. */
export const COMPOUND: Named = Object.freeze({ unread: "legacy-office" });

const ascii = (s: string): readonly number[] => Array.from(s, (c) => c.charCodeAt(0));

/** A signature: what it names, the bytes at an offset that say so, and, where those are too few to be sure, what else
 * the head must hold. `kindDeclared` marks the compound file, whose kind the declared type tells where it is too damaged to
 * be looked into. */
export type Signature = Named & {
  readonly at: number;
  readonly bytes: readonly number[];
  readonly holds?: (head: Uint8Array) => boolean;
  readonly kindDeclared?: true;
};

// The brands at byte 8 of an ISO media file that is a still picture.
const HEIC_BRANDS = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1"];
const AVIF_BRANDS = ["avif", "avis"];
const branded = (unread: UnreadFormat, brands: readonly string[]): Signature[] =>
  brands.map((brand) => ({ unread, at: 4, bytes: ascii(`ftyp${brand}`) }));

/** The signatures at a fixed place in a file's first bytes, in the order they are asked. A ZIP that holds members is
 * not here: its own parts say what it is. */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
export const SIGNATURES: readonly Signature[] = Object.freeze<Signature[]>([
  { format: "jpeg", at: 0, bytes: [0xff, 0xd8, 0xff] },
  { format: "png", at: 0, bytes: [0x89, 0x50, 0x4e, 0x47] },
  { unread: "gif", at: 0, bytes: ascii("GIF87a") },
  { unread: "gif", at: 0, bytes: ascii("GIF89a") },
  { unread: "tiff", at: 0, bytes: [0x49, 0x49, 0x2a, 0x00] },
  { unread: "tiff", at: 0, bytes: [0x4d, 0x4d, 0x00, 0x2a] },
  { unread: "tiff", at: 0, bytes: [0x49, 0x49, 0x2b, 0x00] },
  { unread: "tiff", at: 0, bytes: [0x4d, 0x4d, 0x00, 0x2b] },
  { unread: "jp2", at: 0, bytes: [0, 0, 0, 0x0c, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a] },
  { unread: "jp2", at: 0, bytes: [0xff, 0x4f, 0xff, 0x51] },
  { unread: "webp", at: 0, bytes: ascii("RIFF"), holds: (head) => carries(head, ascii("WEBP"), 8) },
  ...branded("heic", HEIC_BRANDS),
  ...branded("avif", AVIF_BRANDS),
  { unread: "bmp", at: 0, bytes: ascii("BM"), holds: isBitmap },
  { unread: "ico", at: 0, bytes: [0, 0, 1, 0], holds: isIcon },
  { unread: "gzip", at: 0, bytes: [0x1f, 0x8b] },
  // `BZh` and a digit, then the mark of its first block, or, in one that holds nothing, of its end.
  {
    unread: "bzip2",
    at: 0,
    bytes: ascii("BZh"),
    holds: (head) => carries(head, [0x31, 0x41, 0x59, 0x26, 0x53, 0x59], 4),
  },
  {
    unread: "bzip2",
    at: 0,
    bytes: ascii("BZh"),
    holds: (head) => carries(head, [0x17, 0x72, 0x45, 0x38, 0x50, 0x90], 4),
  },
  { unread: "xz", at: 0, bytes: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00] },
  { unread: "zstd", at: 0, bytes: [0x28, 0xb5, 0x2f, 0xfd] },
  { unread: "rar", at: 0, bytes: [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07] },
  { unread: "seven-zip", at: 0, bytes: [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] },
  // The mark of a TAR's first header, followed by a NUL or, in GNU's form, a space.
  { unread: "tar", at: 257, bytes: ascii("ustar"), holds: (head) => head[262] === 0 || head[262] === 0x20 },
  { unread: "sqlite", at: 0, bytes: ascii("SQLite format 3\0") },
  // A ZIP with no members is its end record alone.
  { format: "zip", at: 0, bytes: [0x50, 0x4b, 0x05, 0x06] },
  // Word for DOS; Write for Windows begins alike.
  { format: "doc", at: 0, bytes: [0x31, 0xbe, 0, 0, 0, 0xab], holds: beginsAsDos },
  // Word for Windows 1 and 2.
  { format: "doc", at: 0, bytes: [0x9b, 0xa5], holds: beginsAsWindows },
  { format: "doc", at: 0, bytes: [0xdb, 0xa5], holds: beginsAsWindows },
  // Word 1, 3, and 4 and 5 for the Macintosh.
  { format: "doc", at: 0, bytes: [0xfe, 0x32, 0], holds: beginsAsMacintosh },
  { format: "doc", at: 0, bytes: [0xfe, 0x34, 0], holds: beginsAsMacintosh },
  { format: "doc", at: 0, bytes: [0xfe, 0x37, 0], holds: beginsAsMacintosh },
  // Excel 2, 3 and 4, before the compound file.
  { format: "xls", at: 0, bytes: [0x09, 0, 4, 0], holds: beginsAsOlderExcel },
  { format: "xls", at: 0, bytes: [0x09, 2, 6, 0], holds: beginsAsOlderExcel },
  { format: "xls", at: 0, bytes: [0x09, 4, 6, 0], holds: beginsAsOlderExcel },
  // The compound file Office wrote before 2007, which mail messages and encrypted office files are too.
  { unread: "legacy-office", at: 0, bytes: OLE_SIGNATURE, kindDeclared: true },
]);

/** The formats told by how their first bytes open rather than by bytes at a fixed place, in the order they are asked. */
export const OPENINGS: readonly (Named & { readonly opens: (head: Head) => boolean })[] = Object.freeze([
  { format: "html", opens: opensPage },
  { format: "pdf", opens: opensPdf },
  { unread: "rtf", opens: opensRtf },
  { format: "xml", opens: opensXml },
  { unread: "email", opens: opensMail },
]);

/** The leading bytes a delimited file never begins with: a ZIP's, a PDF's, and each signature above that is sure by its
 * leading bytes alone. Two letters of a table may be how an old Word file begins, so such a row states what else it
 * `holds`. */
export const BINARY_SIGNATURES: readonly (readonly number[])[] = Object.freeze([
  [0x50, 0x4b, 0x03, 0x04],
  ascii("%PDF-"),
  ...SIGNATURES.filter((s) => s.at === 0 && s.holds === undefined).map((s) => s.bytes),
]);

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
  pict: "image/x-pict",
  wmf: "image/wmf",
  emz: "image/x-emz",
  wmz: "image/x-wmz",
});
