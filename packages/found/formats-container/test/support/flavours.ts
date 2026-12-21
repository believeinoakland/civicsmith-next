// A flavour table and image types as a format registry gives them: the container knows no format of its own.
import type { Flavour, ImageTypes, OdfFlavour, OpcFlavour } from "../../contract.ts";

const docx = "word/document.xml";
const xlsx = "xl/workbook.xml";
const pptx = "ppt/presentation.xml";
const opc = (flavour: string, mainContentType: string, conventionalMainPart: string, variant?: string): OpcFlavour => ({
  partMap: "opc",
  flavour,
  ...(variant ? { variant } : {}),
  mainContentType,
  conventionalMainPart,
});
const odf = (flavour: string, mimetype: string): OdfFlavour => ({
  partMap: "odf",
  flavour,
  mimetype,
  conventionalMainPart: "content.xml",
});

export const ooxmlFlavours: readonly OpcFlavour[] = [
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml", docx),
  opc("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml", xlsx),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml", pptx),
];

export const odfFlavours: readonly OdfFlavour[] = [
  odf("odt", "application/vnd.oasis.opendocument.text"),
  odf("ods", "application/vnd.oasis.opendocument.spreadsheet"),
  odf("odp", "application/vnd.oasis.opendocument.presentation"),
];

/** Every row: the plain OPC rows, the macro-enabled, template and show rows read as their twins, then OpenDocument. */
export const containerFlavours: readonly Flavour[] = [
  ...ooxmlFlavours,
  opc("docx", "application/vnd.ms-word.document.macroEnabled.main+xml", docx, "docm"),
  opc("docx", "application/vnd.ms-word.template.macroEnabledTemplate.main+xml", docx, "dotm"),
  opc("xlsx", "application/vnd.ms-excel.sheet.macroEnabled.main+xml", xlsx, "xlsm"),
  opc("xlsx", "application/vnd.ms-excel.template.macroEnabled.main+xml", xlsx, "xltm"),
  opc("xlsx", "application/vnd.ms-excel.addin.macroEnabled.main+xml", xlsx, "xlam"),
  opc("pptx", "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml", pptx, "pptm"),
  opc("pptx", "application/vnd.ms-powerpoint.template.macroEnabled.main+xml", pptx, "potm"),
  opc("pptx", "application/vnd.ms-powerpoint.slideshow.macroEnabled.main+xml", pptx, "ppsm"),
  opc("pptx", "application/vnd.ms-powerpoint.addin.macroEnabled.main+xml", pptx, "ppam"),
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml", docx, "dotx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml", pptx, "potx"),
  opc("pptx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml", pptx, "ppsx"),
  ...odfFlavours,
];

export const imageTypes: ImageTypes = Object.freeze({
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
