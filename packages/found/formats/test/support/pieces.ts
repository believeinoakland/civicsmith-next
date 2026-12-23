// What the tests of documents read by pieces share: markup repeated, and a document read whole in a Worker's memory.
import assert from "node:assert/strict";
import type * as C from "../../contract.ts";
import { DOCX_MAIN, opc } from "./files.ts";
import { type Many, manyWithin } from "./small-heap.ts";

export const times = (count: number, one: (n: number) => string): string =>
  Array.from({ length: count }, (_, n) => one(n)).join("");

/** Reads a document to its end: no two things have one place, and each is numbered among its kind. */
export const within = async (bytes: Uint8Array, format: C.DocumentFormat): Promise<Many> => {
  const came = await manyWithin(128, { bytes, format });
  assert.ok("kinds" in came, JSON.stringify(came).slice(0, 500));
  assert.deepEqual([came.alike, came.beside.misnumbered], [0, 0], format);
  return came;
};

/** As `within`, and all that hang in the body say where, but for those said to. */
export const readMany = async (bytes: Uint8Array, format: C.DocumentFormat, unanchored = 0): Promise<Many> => {
  const came = await manyWithin(128, { bytes, format });
  assert.ok("kinds" in came, JSON.stringify(came).slice(0, 500));
  // No two things have one place, and all that hang in the body say where, but for those said to.
  assert.deepEqual(
    [came.alike, came.unanchored, came.beside.misnumbered, came.beside.astray],
    [0, unanchored, 0, 0],
    format,
  );
  return came;
};

export const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
export const run = (words: string): string => `<w:r><w:t>${words}</w:t></w:r>`;
export const docx = (body: string, parts: readonly { name: string; data: string | Uint8Array }[] = []): Uint8Array =>
  opc(DOCX_MAIN, "word/document.xml", parts, `<w:document ${W}><w:body>${body}</w:body></w:document>`);

export const NAMED = "<dc:creator>A Clerk</dc:creator><dc:date>2024-01-01T00:00:00</dc:date>";
export const remark = `<office:annotation>${NAMED}<text:p>r</text:p></office:annotation>`;
