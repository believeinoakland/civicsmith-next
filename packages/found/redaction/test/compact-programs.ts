// What the tests of compact font programs share: a program made glyph by glyph, a font that carries it, and a reader of a
// copy's program that is not the package's own.

import assert from "node:assert/strict";
import { openPdf, readPdf } from "@civicsmith/found-formats-pdf";
import type { Body } from "./support.ts";

const u16 = (...all: number[]): number[] => all.flatMap((n) => [(n >> 8) & 255, n & 255]);
export const short = (n: number): number[] => [28, ...u16(n)];
const long = (n: number): number[] => [29, ...u16(n >> 16, n & 0xffff)];
export const ascii = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));
const index = (items: readonly (readonly number[])[]): number[] => {
  if (items.length === 0) return [0, 0];
  let next = 1;
  const starts = [1, ...items.map((one) => (next += one.length))];
  return [...u16(items.length), 2, ...starts.flatMap((n) => u16(n)), ...items.flat()];
};

/** A glyph of a program: its name, or the number of one that every program knows; how long the one line is that it draws,
 *  or how it is written. */
export interface Glyph {
  readonly name: string | number;
  readonly drawn: number | readonly number[];
}
/** What a program says of its glyphs beside what they are: that it gives them the codes from 1 on, or has the encoding of
 *  expert fonts; that it names them by one of the two lists of such fonts; and that it has codes for them and no names. */
export interface Says {
  readonly encoding?: "numbered" | "expert";
  readonly list?: 1 | 2;
  readonly isByCodes?: boolean;
}
/** A compact program of these glyphs after the one for what is missing, each 600 wide, which is stated as so much more than
 *  a usual width that hangs on how many there are. */
export function program(glyphs: readonly Glyph[], { encoding, list, isByCodes }: Says = {}): Buffer {
  const own = glyphs.flatMap(({ name }) => (typeof name === "string" ? [name] : []));
  const beyond = glyphs.length;
  const drawn = (line: number): number[] => [...short(beyond), ...short(0), 22, ...short(line), 6, 14];
  const pieces = (at: readonly number[]): number[][] => [
    [
      ...[1, 0, 4, 2],
      ...index([ascii("ABCDEF+Zed")]),
      ...index([
        [
          // The collection of the codes, by the numbers of two texts.
          ...(isByCodes ? [...long(391), ...long(391), ...long(0), 12, 30] : []),
          ...[...long(list ?? at[0]!), 15],
          ...(encoding ? [...long(encoding === "expert" ? 1 : at[1]!), 16] : []),
          ...[...long(at[2]!), 17],
          ...[...long(6), ...long(at[3]!), 18],
        ],
      ]),
      ...index(own.map(ascii)),
      ...[0, 0],
    ],
    [0, ...u16(...glyphs.map(({ name }) => (typeof name === "string" ? 391 + own.indexOf(name) : name)))],
    [1, 1, 1, glyphs.length - 1],
    index([drawn(1), ...glyphs.map((one) => (typeof one.drawn === "number" ? drawn(one.drawn) : one.drawn))]),
    [...long(600 - beyond), 21],
  ];
  let end = 0;
  const ends = pieces([0, 0, 0, 0]).map((one) => (end += one.length));
  return Buffer.from(pieces(ends).flat());
}

const WIDTHS = `/FirstChar 0 /LastChar 255 /Widths [${"600 ".repeat(256)}]`;
/** A simple font that carries a program, with its map to letters. */
export const font = (encoding: string, file: Buffer, letters: ReadonlyMap<number, string>): Record<number, Body> => ({
  90:
    `<</Type /Font /Subtype /Type1 /BaseFont /ABCDEF+Zed ${encoding && `/Encoding ${encoding} `}${WIDTHS} ` +
    "/ToUnicode 91 0 R /FontDescriptor 101 0 R>>",
  91: {
    dict: "",
    data:
      `1 begincodespacerange <00> <ff> endcodespacerange ${letters.size} beginbfchar ` +
      `${[...letters].map(([code, s]) => `<${hex(code)}> <${[...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("")}>`).join(" ")} endbfchar`,
  },
  101: "<</Type /FontDescriptor /FontName /ABCDEF+Zed /Flags 4 /FontFile3 102 0 R>>",
  102: { dict: "/Subtype /Type1C", data: file },
});
const hex = (code: number): string => code.toString(16).padStart(2, "0");
/** One line in the area that is covered, and one below that stays, by their codes. */
export const content = (covered: readonly number[], left: readonly number[]): string =>
  `BT /F1 10 Tf 133 700 Td <${covered.map(hex).join("")}> Tj -33 -100 Td <${left.map(hex).join("")}> Tj ET`;

export const textIn = async (b: Uint8Array): Promise<string> => {
  const read = await readPdf(b);
  assert.ok(read.ok);
  return read.text.pages[0]!.text.trim();
};

/** The glyphs of a copy's compact program but for the one for what is missing: the code of each, its name or the number of
 *  that, and how it is written. In a composite font's the code is the number, and there is no other. */
export async function programIn(b: Uint8Array): Promise<{ code: number; name: string | number; outline: Buffer }[]> {
  const doc = (await openPdf(b))!;
  const file = doc.revision()!;
  for (const n of file.reached({ t: "dict", map: file.trailer })!.numbers) {
    const v = file.object(n);
    if (v === null || typeof v !== "object" || v.t !== "stream" || !/Type1C|Type0C/.test(JSON.stringify(v.dict)))
      continue;
    const d = Buffer.from((await doc.streamDecoded(v))!);
    // Each list states where its items begin in four bytes.
    const list = (at: number): { items: Buffer[]; end: number } => {
      const many = d.readUInt16BE(at);
      if (many === 0) return { items: [], end: at + 2 };
      const from = (i: number): number => at + 2 + 4 * (many + 1) + d.readUInt32BE(at + 3 + 4 * i);
      return { items: Array.from({ length: many }, (_, i) => d.subarray(from(i), from(i + 1))), end: from(many) };
    };
    const top = list(list(4).end);
    const texts = list(top.end).items.map(String);
    // Its first dictionary is of numbers of five bytes, and nothing else here.
    const places = new Map<number, number>();
    for (let i = 0, last = 0; i < top.items[0]!.length; ) {
      const b = top.items[0]![i]!;
      if (b === 29) last = top.items[0]!.readInt32BE(i + 1);
      else places.set(b === 12 ? 1200 + top.items[0]![i + 1]! : b, last);
      i += b === 29 ? 5 : b === 12 ? 2 : 1;
    }
    const [charset, encoding] = [places.get(15)!, places.get(16)];
    const outlines = list(places.get(17)!).items;
    if (encoding !== undefined) assert.equal(d[encoding + 1], outlines.length - 1);
    return outlines.slice(1).map((outline, i) => {
      const n = d.readUInt16BE(charset + 1 + 2 * i);
      return { code: encoding === undefined ? n : d[encoding + 2 + i]!, name: texts[n - 391] ?? n, outline };
    });
  }
  return [];
}
/** The same of glyphs that draw one line: how wide each is and how long that. */
export const glyphsIn = async (b: Uint8Array): Promise<unknown[]> =>
  (await programIn(b)).map(({ code, name, outline }) => [code, name, outline.readInt16BE(1), outline.readInt16BE(8)]);
