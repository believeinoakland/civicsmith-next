// The format registry's rows for the office containers: the one place their content types, media types and main
// parts are named. The container reader is given this table and knows no format of its own.

import type { Flavour, OdfFlavour, OpcFlavour } from "@civicsmith/found-formats-container";
import type { OtherFormat } from "../contract.ts";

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
