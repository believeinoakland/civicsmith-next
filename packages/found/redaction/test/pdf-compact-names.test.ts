// A simple font whose program is a compact one (Type 1C), as InDesign carries them: written anew in the copy with the
// glyphs of the letters left alone, by names made anew, whatever the glyphs were called.

import assert from "node:assert/strict";
import { test } from "node:test";
import { redactFile } from "../contract.ts";
import { ascii, content, font, type Glyph, glyphsIn, program, short, textIn } from "./compact-programs.ts";
import { area, copied, holds, pages } from "./support.ts";

const WORD = area(0, 132.5, 91, 202, 103);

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
      isNumbered ? { encoding: "numbered" } : {},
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

test("a compact program that lacks a letter's glyph, or makes it of itself and another, is left out, and its text still reads", async () => {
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
