// A simple font whose program is a compact one (Type 1C), as InDesign carries them: written anew in the copy with the
// glyphs of the letters left alone, by names made anew, whatever the glyphs were called.

import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdf, readPdf } from "@civicsmith/found-formats-pdf";
import { redactFile } from "../contract.ts";
import { area, type Body, copied, holds, pages } from "./support.ts";

const WORD = area(0, 132.5, 91, 202, 103);

const u16 = (...all: number[]): number[] => all.flatMap((n) => [(n >> 8) & 255, n & 255]);
const short = (n: number): number[] => [28, ...u16(n)];
const long = (n: number): number[] => [29, ...u16(n >> 16, n & 0xffff)];
const ascii = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));
const index = (items: readonly (readonly number[])[]): number[] => {
  if (items.length === 0) return [0, 0];
  let next = 1;
  const starts = [1, ...items.map((one) => (next += one.length))];
  return [...u16(items.length), 2, ...starts.flatMap((n) => u16(n)), ...items.flat()];
};

/** A glyph of a program: its name, or the number of one that every program knows; how long the one line is that it draws,
 *  or how it is written. */
interface Glyph {
  readonly name: string | number;
  readonly drawn: number | readonly number[];
}
/** A compact program of these glyphs after the one for what is missing, each 600 wide, which is stated as so much more than
 *  a usual width that hangs on how many there are. With `isNumbered` its own encoding gives them the codes from 1 on. */
function program(glyphs: readonly Glyph[], isNumbered = false): Buffer {
  const own = glyphs.flatMap(({ name }) => (typeof name === "string" ? [name] : []));
  const beyond = glyphs.length;
  const drawn = (line: number): number[] => [...short(beyond), ...short(0), 22, ...short(line), 6, 14];
  const pieces = (at: readonly number[]): number[][] => [
    [
      ...[1, 0, 4, 2],
      ...index([ascii("ABCDEF+Zed")]),
      ...index([
        [
          ...[...long(at[0]!), 15],
          ...(isNumbered ? [...long(at[1]!), 16] : []),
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
const font = (encoding: string, file: Buffer, letters: ReadonlyMap<number, string>): Record<number, Body> => ({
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
const content = (covered: readonly number[], left: readonly number[]): string =>
  `BT /F1 10 Tf 133 700 Td <${covered.map(hex).join("")}> Tj -33 -100 Td <${left.map(hex).join("")}> Tj ET`;

const textIn = async (b: Uint8Array): Promise<string> => {
  const read = await readPdf(b);
  assert.ok(read.ok);
  return read.text.pages[0]!.text.trim();
};

/** The glyphs of a copy's compact program by its own codes: the name of each, how wide it is and how long its line. */
async function glyphsIn(b: Uint8Array): Promise<unknown[]> {
  const doc = (await openPdf(b))!;
  const file = doc.revision()!;
  for (const n of file.reached({ t: "dict", map: file.trailer })!.numbers) {
    const v = file.object(n);
    if (v === null || typeof v !== "object" || v.t !== "stream" || !JSON.stringify(v.dict).includes("Type1C")) continue;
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
      else places.set(b, last);
      i += b === 29 ? 5 : 1;
    }
    const [charset, encoding] = [places.get(15)!, places.get(16)!];
    const outlines = list(places.get(17)!).items;
    assert.equal(d[encoding + 1], outlines.length - 1);
    return outlines.slice(1).map((one, i) => {
      const n = d.readUInt16BE(charset + 1 + 2 * i);
      return [d[encoding + 2 + i], texts[n - 391] ?? n, one.readInt16BE(1), one.readInt16BE(8)];
    });
  }
  return [];
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a simple font's compact program written anew is the same whatever was covered, and its letters still read", async () => {
  const LEFT = "ebra puck";
  const usedOf = (word: string): readonly string[] => [...new Set(word + LEFT)].sort();
  const at = (c: string): number => c.charCodeAt(0);
  const byRank = (word: string, isNumbered: boolean, encoding: string): Uint8Array => {
    const used = usedOf(word);
    const codes = (s: string): number[] => [...s].map((c) => used.indexOf(c) + 1);
    const file = program(
      used.map((c, i) => ({ name: `g${i + 1}`, drawn: at(c) })),
      isNumbered,
    );
    const letters = new Map(used.map((c, i) => [i + 1, c]));
    return pages([{ content: content(codes(word), codes(LEFT)) }], font(encoding, file, letters));
  };
  const ways: Record<string, (word: string) => Uint8Array> = {
    "by names that are numbers": (word) =>
      byRank(
        word,
        false,
        `<</Differences [1 ${usedOf(word)
          .map((_, i) => `/g${i + 1}`)
          .join(" ")}]>>`,
      ),
    "by the program's own encoding": (word) => byRank(word, true, ""),
    "by an encoding everybody knows": (word) => {
      const used = usedOf(word);
      // A letter's name has the number of its place from the blank on.
      const file = program(used.map((c) => ({ name: at(c) - 31, drawn: at(c) })));
      const letters = new Map(used.map((c) => [at(c), c]));
      return pages([{ content: content(ascii(word), ascii(LEFT)) }], font("/WinAnsiEncoding", file, letters));
    },
  };
  for (const [how, file] of Object.entries(ways)) {
    const [one, other] = await Promise.all(
      ["Zo", "dig"].map(async (word) => copied(await redactFile(file(word), [WORD]))),
    );
    assert.equal(holds(one!.bytes), holds(other!.bytes), how);
    assert.deepEqual(one!.bytes, other!.bytes, how);
    assert.equal(await textIn(one!.bytes), LEFT, how);
    const lines = (await glyphsIn(one!.bytes)).map((glyph) => (glyph as number[])[3]);
    assert.deepEqual(lines, [...new Set(LEFT)].sort().map(at), how);
  }
});

test("glyphs without a plain Latin name keep their outlines, by names of the copy's own", async () => {
  // Two joined letters, a hyphen named by its number, and Greek.
  const glyphs = [
    { name: "J", drawn: 100 },
    { name: "K", drawn: 200 },
    { name: "T_h", drawn: 300 },
    { name: "uni2010", drawn: 400 },
    { name: "Theta", drawn: 500 },
    { name: 34, drawn: 700 },
  ];
  const letters = new Map([
    ...([
      [1, "Th"],
      [2, "\u2010"],
      [3, "\u0398"],
    ] as const),
    ...([
      [65, "A"],
      [74, "J"],
      [75, "K"],
    ] as const),
  ]);
  const encoding = "<</Differences [1 /T_h /uni2010 /Theta 65 /A 74 /J /K]>>";
  const file = pages([{ content: content([74, 75], [65, 1, 3, 2]) }], font(encoding, program(glyphs), letters));
  const r = copied(await redactFile(file, [WORD]));
  assert.deepEqual(await glyphsIn(r.bytes), [
    [1, 34, 600, 700],
    [2, "g2", 600, 300],
    [3, "uni0398", 600, 500],
    [4, "uni2010", 600, 400],
  ]);
  assert.match(await textIn(r.bytes), /^ATh\u0398/);
  assert.deepEqual(r.leftOut, ["fonts"]);
});

test("a compact program that lacks a letter's glyph, or makes it of two others, is left out, and its text still reads", async () => {
  const [a, b] = [
    { name: 34, drawn: 100 },
    { name: 35, drawn: 200 },
  ];
  const ofTwo = { name: 35, drawn: [...short(0), ...short(0), ...short(65), ...short(66), 14] };
  const letters = new Map([
    [65, "A"],
    [66, "B"],
    [74, "J"],
  ] as const);
  const copy = async (glyphs: readonly Glyph[]) => {
    const file = pages(
      [{ content: content([74, 74], [65, 66]) }],
      font("/WinAnsiEncoding", program([...glyphs, { name: 43, drawn: 300 }]), letters),
    );
    const { bytes } = copied(await redactFile(file, [WORD]));
    assert.equal(await textIn(bytes), "AB");
    return holds(bytes).includes("/FontFile3");
  };
  assert.deepEqual([await copy([a, b]), await copy([a]), await copy([a, ofTwo])], [true, false, false]);
});
