// A font that a copy cut is written anew by one table (`src/pdf/font-table.ts`). Each file here is made twice, as a
// program would make it that carries only the letters used and reckons all it can from them: once about each of two
// words of different letters. Once these are covered both copies are the same, byte for byte.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "@civicsmith/found-formats-pdf";
import { redactFile } from "../contract.ts";
import { area, type Body, copied, holds, line, pages, squares } from "./support.ts";

const WORD = area(0, 132.5, 91, 202, 103);
/** Of the latter's letters one is the last, as "Z" is the first, and the two have not as many. */
const WORDS = ["Zo", "dig"] as const;
const LEFT = "ebra puck";

const usedOf = (word: string): readonly string[] => [...new Set(word + LEFT)].sort();
const hex = (n: number, bytes: number): string => n.toString(16).padStart(2 * bytes, "0");
const at = (c: string): number => c.charCodeAt(0);

/** The word, and the words left, by the place of each letter among those used, from 1 on. */
const content = (word: string, bytes: number): string => {
  const says = (words: string): string => [...words].map((c) => hex(usedOf(word).indexOf(c) + 1, bytes)).join("");
  return `BT /F1 10 Tf 133 700 Td <${says(word)}> Tj -33 -100 Td <${says(LEFT)}> Tj ET`;
};
/** The map to letters, its range fitted to the codes used. */
const toUnicode = (word: string, bytes: number): Body => {
  const used = usedOf(word);
  const lines = used.map((c, i) => `<${hex(i + 1, bytes)}> <${hex(at(c), 2)}>`);
  return {
    dict: "",
    data:
      `1 begincodespacerange <${hex(1, bytes)}> <${hex(used.length, bytes)}> endcodespacerange ` +
      `${used.length} beginbfchar ${lines.join(" ")} endbfchar`,
  };
};
/** A font's name, with letters before it reckoned from its own (as "CMTI" they are no name of a font that leans), or with
 *  none where many are used. */
const called = (word: string): string => (word === "Zo" ? "CMTIZZ+Zed" : "Zed");
/** What a program tells of a font by the largest and smallest of the letters used. */
const descriptor = (word: string, program: string): string => {
  const most = Math.max(...[...usedOf(word)].map(at));
  return (
    `<</Type /FontDescriptor /FontName /${called(word)} /FontFamily (${word}) /FontWeight ${100 * word.length} ` +
    `/FontStretch /${word} /Lang /${word} /Style <</Panose <${hex(word.length, 12)}>>> /Flags ${word === "Zo" ? 4 : 0x10047} ` +
    `/FontBBox [0 0 ${most} ${most}] /Ascent ${most} /Descent -${word.length} /CapHeight ${most} /XHeight ${most} ` +
    `/StemV ${word.length} /AvgWidth ${most} /MissingWidth ${most} /ItalicAngle -${word.length} /CharSet (${word}) ${program}>>`
  );
};
const name = (word: string): string => `/BaseFont /${called(word)} /Name /${word}`;
const widthsOf = (word: string): string =>
  `/FirstChar 1 /LastChar ${usedOf(word).length} /Widths [${usedOf(word)
    .map(() => 600)
    .join(" ")}]`;

const composite = (word: string, more: string, program: string, file: Body): Record<number, Body> => ({
  90: `<</Type /Font /Subtype /Type0 ${name(word)} /Encoding /Identity-H /DescendantFonts [111 0 R] /ToUnicode 91 0 R>>`,
  91: toUnicode(word, 2),
  111:
    `<</Type /Font ${more} ${name(word)} /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement ${word.length}>> ` +
    `/DW ${word === "Zo" ? 600 : 500} /W [1 [${usedOf(word)
      .map(() => 600)
      .join(" ")}]] /FontDescriptor 112 0 R>>`,
  112: descriptor(word, `${program} 113 0 R`),
  113: file,
});

// ---- a compact program as a program that cuts one writes it ----

const u16 = (...all: number[]): number[] => all.flatMap((n) => [(n >> 8) & 255, n & 255]);
const number = (n: number): number[] => [29, ...u16(n >> 16, n & 0xffff)];
const index = (items: readonly (readonly number[])[]): number[] => {
  if (items.length === 0) return [0, 0];
  let next = 1;
  const starts = [1, ...items.map((one) => (next += one.length))];
  return [...u16(items.length), 2, ...starts.flatMap((n) => u16(n)), ...items.flat()];
};
/** A square as wide as the letter's number. Its last side is a part apart, one for each letter used; its width is stated
 *  as so much more than the usual, which is by how many letters there are. Glyphs are named, or have codes. */
function compact(word: string, isByCodes: boolean): Buffer {
  const used = usedOf(word);
  const wide = 600 - used.length;
  const line = (n: number): number[] => [...number16(n), 6];
  const glyphs = used.map((c, i) => [
    ...number16(used.length),
    ...number16(0),
    22,
    // Sets apart a dot, as programs of the older kind did, and says nothing here.
    ...[12, 0],
    ...line(at(c)),
    ...number16(at(c)),
    7,
    ...number16(i - 107),
    10,
    // The last doesn't state its end.
    ...(i === used.length - 1 ? [] : [14]),
  ]);
  const parts = used.map((c) => [...line(-at(c)), 11]);
  const text = (s: string): number[] => [...s].map(at);
  const header = [1, 0, 4, 2];
  const names = index([text(called(word))]);
  const strings = index([...(isByCodes ? ["Adobe", "Identity"] : []), ...used.map((c) => `own${at(c)}`)].map(text));
  const charset = [0, ...used.flatMap((_, i) => u16(isByCodes ? i + 1 : 391 + i))];
  const outlines = index([[...number16(used.length), ...number16(0), 22, 14], ...glyphs]);
  const stem = [...number(used.length), 10];
  const inPrivate = (subrs: number): number[] => [
    ...stem,
    ...number(wide),
    20,
    ...number(wide),
    21,
    ...number(subrs),
    19,
  ];
  const hints = inPrivate(inPrivate(0).length);
  const select = isByCodes ? [0, ...[...used, 0].map(() => 0)] : [];
  const top = (places: readonly number[]): number[] =>
    index([
      [
        ...(isByCodes ? [...number(391), ...number(392), ...number(0), 12, 30] : []),
        ...[0, 0, used.length, used.length].flatMap(number),
        5,
        ...number(places[0]!),
        15,
        ...number(places[1]!),
        17,
        ...(isByCodes
          ? [...number(places[3]!), 12, 37, ...number(places[4]!), 12, 36]
          : [...number(hints.length), ...number(places[2]!), 18]),
      ],
    ]);
  const pieces = (places: readonly number[], fonts: number[]): number[][] => [
    [...header, ...names, ...top(places), ...strings, 0, 0],
    charset,
    outlines,
    [...hints, ...index(parts)],
    select,
    fonts,
  ];
  const placesIn = (all: readonly number[][]): number[] => {
    let end = 0;
    return all.map((one) => (end += one.length));
  };
  const places = placesIn(pieces([0, 0, 0, 0, 0], []));
  const fonts = isByCodes ? index([[...number(hints.length), ...number(places[2]!), 18]]) : [];
  return Buffer.from(pieces(places, fonts).flat());
}
/** A number in three bytes, as an outline has it. */
function number16(n: number): number[] {
  return [28, ...u16(n)];
}

// ---- the files ----

const trueType = (word: string, platform: number, encoding: number, places: readonly number[]): Body => {
  const data = squares(platform, encoding, places, usedOf(word).map(at));
  // Its version, bits, dates, style and least size, and how high its lines are and how they lean, as if by its letters.
  const says = { head: [4, 6, 16, 20, 30, 44, 46, 48], hhea: [4, 6, 8, 18, 20] };
  for (let i = 12; i < 12 + 16 * data.readUInt16BE(4); i += 16)
    for (const [table, within] of Object.entries(says))
      if (data.toString("latin1", i, i + 4) === table)
        for (const n of within) data.writeUInt16BE(word.length, data.readUInt32BE(i + 8) + n);
  return { dict: `/Length1 ${data.length}`, data };
};
const ranks = (word: string): readonly number[] => usedOf(word).map((_, i) => i + 1);
const glyph = (c: string): Body => ({
  dict: "",
  data: `600 0 0 0 ${at(c)} ${at(c)} d1 ${at(c)} 0 0 ${at(c)} 0 0 cm /Im${c === " " ? "" : c} Do`,
});
const picture: Body = {
  dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /ImageMask true /BitsPerComponent 1",
  data: "\0",
};

const WAYS: Record<string, (word: string) => Record<number, Body>> = {
  "a simple TrueType font, by its codes": (word) => ({
    90: `<</Type /Font /Subtype /TrueType ${name(word)} ${widthsOf(word)} /ToUnicode 91 0 R /FontDescriptor 112 0 R>>`,
    91: toUnicode(word, 1),
    112: descriptor(word, "/FontFile2 113 0 R"),
    113: trueType(word, 1, 0, ranks(word)),
  }),
  "a simple TrueType font, by names that are numbers": (word) => ({
    90:
      `<</Type /Font /Subtype /TrueType ${name(word)} ${widthsOf(word)} /ToUnicode 91 0 R /FontDescriptor 112 0 R ` +
      `/Encoding <</Type /Encoding /Differences [1 ${ranks(word)
        .map((n) => `/g${n}`)
        .join(" ")}]>>>>`,
    91: toUnicode(word, 1),
    112: descriptor(word, "/FontFile2 113 0 R"),
    113: trueType(word, 3, 1, usedOf(word).map(at)),
  }),
  "a composite TrueType font": (word) =>
    composite(word, "/Subtype /CIDFontType2 /CIDToGIDMap /Identity", "/FontFile2", trueType(word, 3, 1, ranks(word))),
  "a composite compact font by codes": (word) =>
    composite(word, "/Subtype /CIDFontType0", "/FontFile3", {
      dict: "/Subtype /CIDFontType0C",
      data: compact(word, true),
    }),
  "a composite compact font by names": (word) =>
    composite(word, "/Subtype /CIDFontType0", "/FontFile3", {
      dict: "/Subtype /CIDFontType0C",
      data: compact(word, false),
    }),
  "a font drawn by contents of its own": (word) => {
    const used = usedOf(word);
    const most = Math.max(...used.map(at));
    return {
      90:
        `<</Type /Font /Subtype /Type3 /Name /${word} /FontMatrix [0.001 0 0 0.001 0 0] /FontBBox [0 0 ${most} ${most}] ` +
        `${widthsOf(word)} /ToUnicode 91 0 R /Encoding <</Differences [1 ${ranks(word)
          .map((n) => `/a${n}`)
          .join(" ")}]>> ` +
        `/CharProcs <<${used.map((c, i) => `/a${i + 1} ${200 + at(c)} 0 R`).join(" ")}>> ` +
        `/Resources <</XObject <<${used.map((c) => `/Im${c === " " ? "" : c} 120 0 R`).join(" ")}>>>>>>`,
      91: toUnicode(word, 1),
      120: picture,
      ...Object.fromEntries(used.map((c) => [200 + at(c), glyph(c)])),
    };
  },
};

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a font written anew is the same whatever was covered, and its letters still read", async () => {
  for (const [how, more] of Object.entries(WAYS)) {
    const [one, other] = await Promise.all(
      WORDS.map(async (word) => {
        const bytes = how.includes("composite") ? 2 : 1;
        return copied(await redactFile(pages([{ content: content(word, bytes) }], more(word)), [WORD]));
      }),
    );
    assert.equal(holds(one!.bytes), holds(other!.bytes), how);
    assert.deepEqual(one!.bytes, other!.bytes, how);
    const read = await readPdf(one!.bytes);
    assert.ok(read.ok, how);
    assert.equal(read.text.pages[0]!.text.trim(), LEFT, how);
  }
});

test("which encoding a font rests on, and that it named more letters beside it, says nothing", async () => {
  const [one, other, third] = await Promise.all(
    [
      ["Zo", "<</Type /Encoding /BaseEncoding /MacRomanEncoding /Differences [90 /Z 111 /o]>>"] as const,
      ["dig", "/WinAnsiEncoding"] as const,
      [
        "fix",
        `<</Differences [${usedOf("fix")
          .map((c) => `${at(c)} /${c === " " ? "space" : c}`)
          .join(" ")}]>>`,
      ] as const,
    ].map(async ([word, encoding]) => {
      const file = pages([{ content: line(133, 700, word) + line(100, 600, LEFT) }], {
        90:
          `<</Type /Font /Subtype /TrueType ${name(word)} /Encoding ${encoding} /FirstChar 0 /LastChar 255 ` +
          `/Widths [${"600 ".repeat(256)}] /ToUnicode 91 0 R /FontDescriptor 112 0 R>>`,
        112: descriptor(word, "/FontFile2 113 0 R"),
        113: trueType(word, 3, 1, usedOf(word).map(at)),
      });
      return copied(await redactFile(file, [WORD]));
    }),
  );
  assert.equal(holds(one!.bytes), holds(other!.bytes));
  assert.deepEqual(one!.bytes, other!.bytes);
  assert.equal(holds(one!.bytes), holds(third!.bytes));
});

test("a letter that was a program's first, by the code nought, says so no longer", async () => {
  // Both hold the same letters, and each gives them numbers as they first come.
  const copies = ["be", "eb"].map(async (word) => {
    const used = [...new Set(word + LEFT)];
    const codes = (words: string): string => [...words].map((c) => hex(used.indexOf(c), 1)).join("");
    const file = pages(
      [{ content: `BT /F1 10 Tf 133 700 Td <${codes(word)}> Tj -33 -100 Td <${codes(LEFT)}> Tj ET` }],
      {
        90:
          "<</Type /Font /Subtype /Type3 /FontMatrix [0.001 0 0 0.001 0 0] /FontBBox [0 0 130 130] /Resources <<>> " +
          `/FirstChar 0 /LastChar ${used.length - 1} /Widths [${used.map(() => 600).join(" ")}] /ToUnicode 91 0 R ` +
          `/Encoding <</Differences [0 ${used.map((_, i) => `/${i}`).join(" ")}]>> ` +
          `/CharProcs <<${used.map((_, i) => `/${i} ${200 + i} 0 R`).join(" ")}>>>>`,
        91: {
          dict: "",
          data:
            "1 begincodespacerange <00> <ff> endcodespacerange " +
            `${used.length} beginbfchar ${used.map((c) => `<${codes(c)}> <${hex(at(c), 2)}>`).join(" ")} endbfchar`,
        },
        ...Object.fromEntries(
          used.map((c, i) => [
            200 + i,
            { dict: "", data: `600 0 0 0 ${at(c)} ${at(c)} d1 0 0 ${at(c)} ${at(c)} re f` },
          ]),
        ),
      },
    );
    return copied(await redactFile(file, [WORD]));
  });
  const [one, other] = await Promise.all(copies);
  assert.equal(holds(one!.bytes), holds(other!.bytes));
  assert.deepEqual(one!.bytes, other!.bytes);
});

test("a form's font that no page shows keeps no list of a font that was cut", async () => {
  const file = (word: string): Uint8Array => {
    const used = usedOf(word);
    const line = (x: number, y: number, words: string): string => `BT /F1 10 Tf ${x} ${y} Td (${words}) Tj ET\n`;
    const ranges = `/FirstChar ${at(used[0]!)} /LastChar ${at(used.at(-1)!)} /Widths 121 0 R`;
    const font = (base: string): string =>
      `<</Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding 120 0 R ${ranges}>>`;
    return pages(
      [{ content: line(133, 700, word) + line(100, 600, LEFT), extra: "/Annots [100 0 R]" }],
      {
        90: font("Helvetica"),
        100: "<</Type /Annot /Subtype /Widget /FT /Tx /T (f) /V (Zebra) /DA (/HB 10 Tf) /Rect [300 300 400 320]>>",
        110: font("Helvetica-Bold"),
        120: `<</Type /Encoding /Differences [${used.map((c) => `${at(c)} /${c === " " ? "space" : c}`).join(" ")}]>>`,
        121: `[${Array.from({ length: at(used.at(-1)!) - 31 }, (_, i) => (used.includes(String.fromCharCode(i + 32)) ? 600 : 0)).join(" ")}]`,
      },
      "/AcroForm <</DR <</Font <</HB 110 0 R>> /Encoding <</Own 120 0 R>>>> /Fields [100 0 R]>>",
    );
  };
  const [one, other] = await Promise.all(WORDS.map(async (word) => copied(await redactFile(file(word), [WORD]))));
  assert.equal(holds(one!.bytes), holds(other!.bytes));
  assert.match(holds(one!.bytes), /\/BaseFont \/Helvetica-Bold \/Encoding \/WinAnsiEncoding>>/);
  assert.deepEqual(one!.leftOut, ["fonts"]);
});
