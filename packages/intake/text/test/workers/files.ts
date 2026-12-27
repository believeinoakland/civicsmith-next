// Files made by hand as the programs that save them would, read through the ladder of `found/reading` with this
// program's own readers; and what an engine answers, which nobody here can run.
import assert from "node:assert/strict";
import {
  answerStep,
  beginReading,
  type FinishedReading,
  localReader,
  nextStep,
  type OcrWorkerAnswer,
  type OcrWorkerRefused,
  type ReadingAnswer,
  type ReadingPurpose,
} from "@civicsmith/found-reading";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { PieceGiven } from "../../contract.ts";
import { PROFILE } from "./pieces.ts";

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

/** A PDF of pages of one line each, `null` for one that is a picture; its first page links to an address, and it holds
 *  a file, does something as it is opened, and says who wrote it. */
export function pdfOf(pages: readonly (string | null)[]): Uint8Array {
  const stream = (data: string, more = "") => `<< ${more} /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const pageAt = (page: number) => 11 + 2 * page;
  const map =
    "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange end";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R /OpenAction 6 0 R /Names << /EmbeddedFiles << /Names [(a.txt) 8 0 R] >> >> >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, page) => `${pageAt(page)} 0 R`).join(" ")}] >>`,
    `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${"500 ".repeat(95)}] /ToUnicode 4 0 R >>`,
    stream(map),
    stream(
      "0".repeat(100),
      "/Type /XObject /Subtype /Image /Width 10 /Height 10 /ColorSpace /DeviceGray /BitsPerComponent 8",
    ),
    "<< /S /JavaScript /JS (app.alert\\(1\\)) >>",
    "<< /Type /Annot /Subtype /Link /Rect [40 690 200 720] /A << /S /URI /URI (https://port-ellery.example/a) >> >>",
    "<< /Type /Filespec /F (a.txt) /EF << /F 9 0 R >> >>",
    stream("hello", "/Type /EmbeddedFile"),
    "<< /Title (Agenda) /Author (Clerk) >>",

    ...pages.flatMap((words, page) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 3 0 R >> /XObject << /P1 5 0 R >> >> /Contents ${pageAt(page) + 1} 0 R ${page === 0 ? "/Annots [7 0 R]" : ""} >>`,
      stream(words === null ? "q 600 0 0 800 0 0 cm /P1 Do Q" : `BT /F1 12 Tf 50 700 Td (${words}) Tj ET`),
    ]),
  ];
  const body = objects.map((object, i) => `${i + 1} 0 obj\n${object}\nendobj\n`).join("");
  return bytesOf(`%PDF-1.7\n${body}trailer\n<< /Root 1 0 R /Info 10 0 R >>\n%%EOF\n`);
}

function crcOf(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
const little = (value: number, size: number): number[] =>
  Array.from({ length: size }, (_, n) => Math.floor(value / 256 ** n) % 256);
/** A ZIP of parts that are stored as they are, another one among them. */
export function zipOf(parts: Readonly<Record<string, string | Uint8Array>>): Uint8Array {
  const out: number[] = [];
  const directory: number[] = [];
  for (const [part, text] of Object.entries(parts)) {
    const [bytes, name] = [typeof text === "string" ? bytesOf(text) : text, bytesOf(part)];
    const sizes = [...little(bytes.length, 4), ...little(bytes.length, 4), ...little(name.length, 2), ...little(0, 2)];
    const same = [...little(20, 2), ...little(0, 8), ...little(crcOf(bytes), 4), ...sizes];
    directory.push(...little(0x02014b50, 4), ...little(20, 2), ...same, ...little(0, 10), ...little(out.length, 4));
    directory.push(...name);
    out.push(...little(0x04034b50, 4), ...same, ...name, ...bytes);
  }
  const count = little(Object.keys(parts).length, 2);
  const sizes = [...little(directory.length, 4), ...little(out.length, 4), ...little(0, 2)];
  return Uint8Array.from([
    ...out,
    ...directory,
    ...little(0x06054b50, 4),
    ...little(0, 4),
    ...count,
    ...count,
    ...sizes,
  ]);
}
/** A workbook of sheets, each with what stands in its markup, and hidden or not. */
export function workbookOf(sheets: Readonly<Record<string, { readonly xml: string; readonly isHidden?: true }>>) {
  const open = "http://schemas.openxmlformats.org";
  const saved = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const all = Object.entries(sheets).map(([name, sheet], i) => ({ name, ...sheet, id: i + 1 }));
  const rels = (list: readonly string[]) =>
    `<Relationships xmlns="${open}/package/2006/relationships">${list.join("")}</Relationships>`;
  const rel = (id: number, type: string, target: string) =>
    `<Relationship Id="rId${id}" Type="${open}/officeDocument/2006/relationships/${type}" Target="${target}"/>`;
  return zipOf({
    "[Content_Types].xml": `<Types xmlns="${open}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="${saved}.sheet.main+xml"/>${all.map(({ id }) => `<Override PartName="/xl/worksheets/sheet${id}.xml" ContentType="${saved}.worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": rels([rel(1, "officeDocument", "xl/workbook.xml")]),
    "xl/workbook.xml": `<workbook xmlns="${open}/spreadsheetml/2006/main" xmlns:r="${open}/officeDocument/2006/relationships"><sheets>${all.map(({ name, isHidden, id }) => `<sheet name="${name}" sheetId="${id}"${isHidden ? ' state="hidden"' : ""} r:id="rId${id}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": rels(all.map(({ id }) => rel(id, "worksheet", `worksheets/sheet${id}.xml`))),
    ...Object.fromEntries(
      all.map(({ id, xml }) => [
        `xl/worksheets/sheet${id}.xml`,
        `<worksheet xmlns="${open}/spreadsheetml/2006/main">${xml}</worksheet>`,
      ]),
    ),
  });
}

/** What an OCR engine of a version read on a page, `null` where it found nothing. */
export const engine =
  (version: string, words: string | null) =>
  (page: number): OcrWorkerAnswer | OcrWorkerRefused => {
    const made = { build: "o1", engine: { name: "tesseract", version } };
    if (words === null)
      return { ok: false, refused: "nothing-read", code: "nothing-read", ...made, legibility: { words: 0, read: 0 } };
    const line: OcrWorkerAnswer["lines"][number] = {
      text: words,
      confidence: { basis: "engine", value: 0.9 },
      source: { kind: "pdf-page", page, rect: [50, 690, 200, 710], space: "user" },
    };
    return { ok: true, ...made, page, lines: [line], legibility: { words: 1, read: 1 }, cap: "C", measuredBy: "m-1" };
  };
/** Reads a file to its end: gives each piece as it comes, and answers what the ladder says then. */
export async function readFile(
  bytes: Uint8Array,
  land: (given: PieceGiven) => void,
  ocr: ReturnType<typeof engine> | null = null,
  purpose: ReadingPurpose = { read: "whole", held: null },
): Promise<FinishedReading> {
  const begins = beginReading({
    capture: "a".repeat(64) as Sha256Hex as never,
    size: bytes.length,
    declaredType: null,
    charset: null,
    conversion: null,
    build: "b1",
    workers: { pdf: false, ocr: ocr !== null },
    confidenceFloor: null,
    purpose,
  });
  assert.ok(begins.ok, JSON.stringify(begins));
  const reader = localReader(bytes);
  const answerOf = async (step: ReturnType<typeof nextStep>): Promise<ReadingAnswer> => {
    switch (step.ask) {
      case "land": {
        const first = step.piece.first?.detection;
        const format = { ...PROFILE.format, format: first?.format ?? PROFILE.format.format };
        land({ piece: step.piece, profile: first ? { ...PROFILE, format } : null, digestChecked: true });
        return { to: "land", n: step.piece.n };
      }
      case "ocr-worker":
        assert.ok(ocr !== null);
        return { to: "ocr-worker", answer: ocr(step.page) };
      case "calibration":
        return { to: "calibration", answer: { ok: true, calibration: null } };
      case "format":
      case "piece":
      case "structure":
      case "pages":
        return await reader.answer(step);
      default:
        return assert.fail(`nobody answers ${step.ask}`);
    }
  };
  let { state } = begins;
  for (let i = 0; i < 40; i += 1) {
    const step = nextStep(state);
    if (step.ask === "nothing") return step.finished;
    const next = await answerStep(state, await answerOf(step));
    assert.ok(next.ok, step.ask);
    state = next.state;
  }
  return assert.fail("the reading never ended");
}
