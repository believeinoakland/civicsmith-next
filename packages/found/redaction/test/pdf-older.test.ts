// A simple font whose program is of the oldest kind (Type 1), as LaTeX and LibreOffice carry them: the letters left stand
// in the copy in a compact program, drawn as they were, whatever their glyphs were called.

import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdf, readPdf } from "@civicsmith/found-formats-pdf";
import { redactFile } from "../contract.ts";
import { area, type Body, copied, holds, pages, refused } from "./support.ts";

const WORD = area(0, 132.5, 91, 202, 103);

/** What the format writes in secret: some bytes before it, and each hidden by those before. */
function secret(plain: Buffer, key: number, before = 4): Buffer {
  let r = key;
  return Buffer.from(
    [...Buffer.alloc(before, 90), ...plain].map((b) => {
      const c = b ^ (r >> 8);
      r = ((c + r) * 52_845 + 22_719) & 65_535;
      return c;
    }),
  );
}
/** A glyph's code: numbers, each in five bytes, and the operators by their names. */
const OPERATORS: Readonly<Record<string, readonly number[]>> = {
  ...{ hstem: [1], vmoveto: [4], rlineto: [5], hlineto: [6], rrcurveto: [8], closepath: [9], callsubr: [10] },
  ...{ return: [11], hsbw: [13], endchar: [14], rmoveto: [21], hvcurveto: [31], seac: [12, 6], div: [12, 12] },
  ...{ callothersubr: [12, 16], pop: [12, 17], setcurrentpoint: [12, 33] },
};
const code = (said: string): Buffer =>
  Buffer.from(
    said.split(" ").flatMap((one) => {
      const n = Number(one);
      return OPERATORS[one] ?? [255, (n >> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255];
    }),
  );

/** The parts that every program has for its shallow curves and for other stems. */
const PARTS = [
  "3 0 callothersubr pop pop setcurrentpoint return",
  "0 1 callothersubr return",
  "0 2 callothersubr return",
  "return",
  "1 3 callothersubr pop callsubr return",
];
interface Made {
  readonly parts?: readonly string[];
  /** How many bytes stand before each glyph, and how many the program says do; and how many more than it has each says
   *  that it has. */
  readonly before?: number;
  readonly stated?: number;
  readonly beyond?: number;
}
/** A program of these glyphs, each by its name and its code; its own encoding names them by the codes from 1 on. */
function program(
  glyphs: readonly (readonly [name: string, said: string])[],
  { parts = PARTS, before = 4, stated = before, beyond = 0 }: Made = {},
): Buffer {
  const coded = (head: string, said: string, after: string): Buffer[] => {
    const own = secret(code(said), 4330, before);
    return [Buffer.from(`${head} ${own.length + beyond} RD `), own, Buffer.from(` ${after}\n`)];
  };
  const all = [[".notdef", "0 250 hsbw endchar"] as const, ...glyphs];
  const inner = Buffer.concat([
    Buffer.from(`dup /Private 8 dict dup begin /lenIV ${stated} def % (no /Subrs 1)\n/Subrs ${parts.length} array\n`),
    ...parts.flatMap((said, i) => coded(`dup ${i}`, said, "NP")),
    Buffer.from(`ND\n2 index /CharStrings ${all.length} dict dup begin\n`),
    ...all.flatMap(([name, said]) => coded(`/${name}`, said, "ND")),
    Buffer.from("end end readonly put"),
  ]);
  const named = glyphs.map(([name], i) => `dup ${i + 1} /${name} put\n`).join("");
  return Buffer.concat([
    Buffer.from(
      "%!PS-AdobeFont-1.0: Zed\n/PaintType 0 def /FontMatrix [0.0005 0 0 5e-4 0 0] readonly def\n" +
        `/Encoding 256 array 0 1 255 {1 index exch /.notdef put} for\n${named}readonly def\ncurrentfile eexec\n`,
    ),
    secret(inner, 55_665),
    Buffer.from(`\n${"0".repeat(64)}\ncleartomark`),
  ]);
}

const hex = (codes: readonly number[]): string => codes.map((c) => c.toString(16).padStart(2, "0")).join("");
/** A page that shows some codes of a font where the area is, and others below, which it says the letters of. */
const page = (file: Buffer, letters: readonly string[], covered: readonly number[], left: readonly number[]) =>
  pages([{ content: `BT /F1 10 Tf 133 700 Td <${hex(covered)}> Tj -33 -100 Td <${hex(left)}> Tj ET` }], {
    90:
      `<</Type /Font /Subtype /Type1 /BaseFont /ABCDEF+Zed /FirstChar 0 /LastChar 255 /Widths [${"600 ".repeat(256)}] ` +
      "/ToUnicode 91 0 R /FontDescriptor 101 0 R>>",
    91: {
      dict: "",
      data:
        `1 begincodespacerange <00> <ff> endcodespacerange ${letters.length} beginbfchar ` +
        `${letters.map((s, i) => `<${hex([i + 1])}> <${Buffer.from(s, "utf16le").swap16().toString("hex")}>`).join(" ")} endbfchar`,
    },
    101: "<</Type /FontDescriptor /FontName /ABCDEF+Zed /Flags 4 /FontFile 102 0 R>>",
    102: { dict: "", data: file },
  } satisfies Record<number, Body>);

/** The outlines of a copy's compact program after the one for what is missing, each as its numbers and operators. */
async function outlinesIn(b: Uint8Array): Promise<string[]> {
  const doc = (await openPdf(b))!;
  const file = doc.revision()!;
  for (const n of file.reached({ t: "dict", map: file.trailer })!.numbers) {
    const v = file.object(n);
    if (v === null || typeof v !== "object" || v.t !== "stream" || !JSON.stringify(v.dict).includes("Type1C")) continue;
    const d = Buffer.from((await doc.streamDecoded(v))!);
    // Each list states where its items begin in four bytes.
    const list = (at: number): { items: Buffer[]; end: number } => {
      const many = d.readUInt16BE(at);
      const from = (i: number): number => at + 2 + 4 * (many + 1) + d.readUInt32BE(at + 3 + 4 * i);
      return { items: Array.from({ length: many }, (_, i) => d.subarray(from(i), from(i + 1))), end: from(many) };
    };
    const top = list(list(4).end).items[0]!;
    // Where the outlines stand is the last number of five bytes before their operator.
    const at = top.findIndex((b, i) => b === 17 && top[i - 5] === 29);
    return list(top.readInt32BE(at - 4))
      .items.slice(1)
      .map((one) => {
        const said: (number | string)[] = [];
        for (let i = 0; i < one.length; ) {
          const b = one[i]!;
          if (b === 28) said.push(one.readInt16BE(i + 1));
          else if (b === 255) said.push(one.readInt32BE(i + 1) / 65_536);
          else said.push({ 5: "line", 8: "curve", 14: "end", 21: "move" }[b] ?? `?${b}`);
          i += b === 28 ? 3 : b === 255 ? 5 : 1;
        }
        return said.join(" ");
      });
  }
  return [];
}

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("the letters left of an older font keep their outlines, and the copy is the same whatever was covered", async () => {
  // Two joined letters made with a shallow curve, a hyphen named by its number, and an accented letter of two others. The
  // part that tells of other stems stands after those of the letters covered.
  const staysAfter = (word: string) =>
    [
      [
        "T_h",
        `10 700 hsbw 0 20 hstem ${5 + word.length} 4 callsubr 100 vmoveto 1 callsubr 50 0 rmoveto 2 callsubr -40 0 rmoveto 2 callsubr ` +
          "20 1 rmoveto 2 callsubr 20 2 rmoveto 2 callsubr 20 0 rmoveto 2 callsubr 20 -2 rmoveto 2 callsubr " +
          "10 -1 rmoveto 2 callsubr 50 110 100 0 callsubr 30 hlineto closepath endchar",
      ],
      ["uni2010", "0 401 2 div hsbw 5 6 rmoveto 1 3 div 7 rlineto closepath endchar"],
      ["gOdd", "20 600 hsbw 15 130 200 65 194 seac"],
      ["A", "20 600 hsbw 0 0 rmoveto 300 400 rlineto closepath endchar"],
      ["acute", "15 300 hsbw 8 vmoveto 1 2 3 4 hvcurveto closepath endchar"],
    ] as const;
  const letters = ["Th", "\u2010", "\u1eaf", "A", "\u00b4"];
  const copy = async (word: string): Promise<Uint8Array> => {
    const went = [...word].map((c, i) => [c, `0 ${c.charCodeAt(0)} hsbw ${5 + i} callsubr endchar`] as const);
    const own = [...word].map((c) => `0 0 rmoveto ${c.charCodeAt(0)} hlineto closepath return`);
    const file = program([...went, ...staysAfter(word)], { parts: [...PARTS, ...own, "0 9 hstem return"] });
    const first = word.length + 1;
    const codes = [...word].map((_, i) => i + 1);
    const place = page(file, [...word, ...letters], codes, [first, first + 1, first + 2]);
    return copied(await redactFile(place, [WORD])).bytes;
  };
  const [one, other] = await Promise.all(["Zo", "dig"].map(copy));
  assert.equal(holds(one!), holds(other!));
  assert.deepEqual(one, other);
  const read = await readPdf(one!);
  assert.ok(read.ok);
  assert.match(read.text.pages[0]!.text, /Th/);
  assert.deepEqual((await outlinesIn(one!)).sort(), [
    "200.5 5 6 move 0.3333282470703125 7 line end",
    "600 20 0 move 300 400 line -170 -192 move 1 0 2 3 0 4 curve end",
    "700 10 100 move 10 0 20 1 20 2 curve 20 0 20 -2 10 -1 curve 30 0 line end",
  ]);
});

test("an older program that isn't understood, or has no end, refuses the copy where its letters have no plain name", async () => {
  const said = "0 600 hsbw 0 0 rmoveto 5 hlineto closepath endchar";
  const ways: Record<string, Buffer> = {
    understood: program([["T_h", said]], { before: 0 }),
    "a part that calls itself": program([["T_h", `0 600 hsbw 0 callsubr endchar`]], { parts: ["0 callsubr return"] }),
    "parts that call others again and again": program([["T_h", "0 600 hsbw 9 callsubr endchar"]], {
      parts: Array.from({ length: 10 }, (_, i) => (i === 0 ? "return" : `${`${i - 1} callsubr `.repeat(20)}return`)),
    }),
    "a length past its end": program([["T_h", said]], { beyond: 99_999_999 }),
    "more before a glyph than it has": program([["T_h", said]], { stated: 999_999_999 }),
    "a number that none can state": program([["T_h", "0 600 hsbw 99999 0 rmoveto 5 hlineto closepath endchar"]]),
    "an accented letter of itself": program([["A", "0 600 hsbw 0 0 0 65 65 seac"]]),
  };
  const found: Record<string, string> = {};
  for (const [how, file] of Object.entries(ways)) {
    const copy = await redactFile(page(file, ["Th", "J"], [2], [1]), [WORD]);
    found[how] = refused(copy);
    if (copy.ok) assert.match(holds(copy.bytes), /\/FontFile3 /, how);
  }
  // No font of a reader's surely shows the two joined letters, so that none is given instead.
  const others = Object.keys(ways).slice(1);
  assert.deepEqual(found, {
    understood: "copied",
    ...Object.fromEntries(others.map((how) => [how, "removal_unproven/font_tells/null"])),
  });
});
