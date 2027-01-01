// The rarer kinds of compact (CFF) program: one that makes an accented letter of two others, one with the names and the
// encoding of fonts of small capitals and the like, and one that a simple font can't ask for its glyphs.

import assert from "node:assert/strict";
import { test } from "node:test";
import { redactFile } from "../contract.ts";
import { content, font, type Glyph, glyphsIn, program, programIn, short } from "./compact-programs.ts";
import { area, type Body, copied, holds, pages, refused } from "./support.ts";

const WORD = area(0, 132.5, 91, 202, 103);
const shorts = (...all: number[]): number[] => all.flatMap(short);

/** Every way that a line or a curve may be written, once: by its numbers and its operator. All together they end 227
 *  aside of where they begin and 207 above it. */
const WAYS = [
  ...[...shorts(1, 2, 3, 4), 5, ...shorts(10, 20, 30), 6, ...shorts(1, 2, 3), 7],
  ...[...shorts(1, 2, 3, 4, 5, 6), 8, ...shorts(1, 2, 3, 4, 5, 6, 7, 8), 24, ...shorts(1, 2, 3, 4, 5, 6, 7, 8), 25],
  ...[...shorts(1, 2, 3, 4, 5), 26, ...shorts(1, 2, 3, 4, 5), 27],
  ...[...shorts(1, 2, 3, 4, 5, 6, 7, 8, 9), 30, ...shorts(1, 2, 3, 4, 5), 31],
  ...[...shorts(1, 2, 3, 4, 5, 6, 7), 12, 34, ...shorts(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 50), 12, 35],
  ...[...shorts(1, 2, 3, 4, 5, 6, 7, 8, 9), 12, 36, ...shorts(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11), 12, 37],
];
/** An "e", with stems and a mask of them; an acute, whose width is the usual one; the letter made of both by their codes
 *  in the standard encoding, the accent 30 aside and 40 up; and the letters "b" and "c", of one line each. */
const MADE: readonly Glyph[] = [
  { name: 70, drawn: [...shorts(5, 10, 20), 18, ...shorts(0, 30), 19, 0xc0, ...shorts(100, 50), 21, ...WAYS, 14] },
  { name: 125, drawn: [...shorts(7, 9), 21, ...short(200), 6, 14] },
  { name: "made", drawn: [...shorts(5, 30, 40, 101, 194), 14] },
  { name: 67, drawn: 0x5a5a },
  { name: 68, drawn: 0x3c3c },
];
/** That letter written out: 600 wide, and the accent's first move from where the "e" has ended, at 327 and 257. */
const WRITTEN = [
  ...short(600),
  ...shorts(100, 50),
  21,
  ...WAYS,
  ...shorts(30 + 7 - 327, 40 + 9 - 257),
  21,
  ...short(200),
  6,
  14,
];

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a letter made of two others is written out, and no covered letter is left in the copy, nor what it is made of", async () => {
  const letters = new Map([
    [1, "e"],
    [2, "\u00b4"],
    [3, "\u1ebd"],
    [4, "b"],
    [5, "c"],
  ]);
  const simple = font("<</Differences [1 /e /acute /made /b /c]>>", program(MADE), letters);
  const copies = await Promise.all(
    [
      [4, 1],
      [5, 1, 5],
    ].map(
      async (covered) => copied(await redactFile(pages([{ content: content(covered, [3]) }], simple), [WORD])).bytes,
    ),
  );
  assert.deepEqual(copies[0], copies[1]);
  const left = await programIn(copies[0]!);
  assert.deepEqual(
    left.map(({ code, name, outline }) => [code, name, [...outline]]),
    [[1, "uni1EBD", WRITTEN]],
  );
  const all = holds(copies[0]!);
  for (const gone of ["made", "acute", "\x1cZZ\x06", "\x1c<<\x06"]) assert.ok(!all.includes(gone), gone);
});

test("a composite font's letter made of two others is written out, where its program names its glyphs", async () => {
  const composite: Record<number, Body> = {
    ...font("", program(MADE), new Map()),
    90:
      "<</Type /Font /Subtype /Type0 /BaseFont /ABCDEF+Zed /Encoding /Identity-H /DescendantFonts [92 0 R] " +
      "/ToUnicode 91 0 R>>",
    91: {
      dict: "",
      data: "1 begincodespacerange <0000> <ffff> endcodespacerange 2 beginbfchar <0003> <1ebd> <0004> <0062> endbfchar",
    },
    92:
      "<</Type /Font /Subtype /CIDFontType0 /BaseFont /ABCDEF+Zed /DW 600 /FontDescriptor 101 0 R " +
      "/CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>>>>",
    102: { dict: "/Subtype /CIDFontType0C", data: program(MADE) },
  };
  const { bytes } = copied(await redactFile(pages([{ content: content([0, 4, 0, 4], [0, 3]) }], composite), [WORD]));
  assert.deepEqual(
    (await programIn(bytes)).map(({ outline }) => [...outline]),
    [WRITTEN],
  );
});

test("glyphs by the lists and the encoding of expert fonts keep their outlines", async () => {
  // Each draws a line as long as its place in the list; the names are the list's own.
  const many = (n: number): Glyph[] => Array.from({ length: n }, (_, i) => ({ name: 0, drawn: i + 1 }));
  const copy = async (encoding: string, file: Buffer, covered: number, left: number, letter: string) => {
    const made = font(
      encoding,
      file,
      new Map([
        [covered, "x"],
        [left, letter],
      ] as const),
    );
    return glyphsIn(
      copied(await redactFile(pages([{ content: content([covered, covered], [left]) }], made), [WORD])).bytes,
    );
  };
  // The code of "a" shows a small "A", the 55th after the one for what is missing.
  assert.deepEqual(await copy("", program(many(165), { list: 1, encoding: "expert" }), 98, 97, "\u1d00"), [
    [1, "uni1D00", 600, 55],
  ]);
  assert.deepEqual(
    await copy("<</Differences [1 /threeoldstyle /a]>>", program(many(86), { list: 2 }), 2, 1, "\u1d07"),
    [[1, "uni1D07", 600, 15]],
  );
});

test("a simple font whose program has codes for its glyphs and no names, by which no reader shows them, gives no copy", async () => {
  const letters = new Map([
    [1, "\u1d00"],
    [2, "b"],
  ]);
  const file = (isByCodes: boolean): Uint8Array => {
    const glyphs = [1, 2].map((n) => ({ name: `g${n}`, drawn: n }));
    const made = font("", program(glyphs, { encoding: "numbered", isByCodes }), letters);
    return pages([{ content: content([2, 2], [1]) }], made);
  };
  assert.match(refused(await redactFile(file(true), [WORD])), /^[a-z_]+\/font_tells\//);
  assert.equal(refused(await redactFile(file(false), [WORD])), "copied");
});
