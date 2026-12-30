// The line that covered words of a PDF's page stood on: nothing of it tells how wide they were. Each layout is made twice,
// about a short address and a long one, as a program would lay out each, and both copies must be the same.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "@civicsmith/found-formats-pdf";
import { findPlaces, type Redacted, redactFile } from "../contract.ts";
import { type Body, copied, fixture, HELVETICA, holds, line, type PageSpec, pages } from "./support.ts";

const [SHORT, LONG] = ["4 Elm St", "4 Magnolia St"] as const;
/** How wide words are in 10-point Helvetica. */
const LETTERS = HELVETICA.split(" ").map(Number);
const wideOf = (words: string): number => [...words].reduce((n, c) => n + LETTERS[c.charCodeAt(0) - 32]! / 100, 0);

interface Layout extends PageSpec {
  readonly more?: Record<number, Body>;
  readonly catalog?: string;
}
/** A page's content about an address so wide, or that with what belongs to it. */
type By = (address: string, wide: number) => string | Layout;

async function copyOf(by: By, address: string): Promise<Redacted> {
  const made = by(address, wideOf(address));
  const { more = {}, catalog = "", ...page } = typeof made === "string" ? { content: made } : made;
  return without(pages([page], more, catalog), address);
}
/** A copy of a file without an address, found as a program finds it. */
async function without(file: Uint8Array, address: string): Promise<Redacted> {
  // A program that sets each letter by itself writes no blanks, and a line may hold the address twice.
  const sought = new RegExp(address.replaceAll(" ", "\\s*"), "g");
  const all = await findPlaces(file, (words) =>
    [...words.matchAll(sought)].map((m) => ({ from: m.index, to: m.index + m[0].length })),
  );
  assert.ok(all.ok);
  return copied(
    await redactFile(
      file,
      all.found.flatMap(({ places }) => places),
    ),
  );
}
/** The words of a copy's page, as Civicsmith's reader reads them. */
async function wordsIn(copy: Redacted): Promise<string> {
  const read = await readPdf(copy.bytes);
  assert.ok(read.ok);
  return read.text.pages[0]!.text.replace(/\s+/g, " ").trim();
}
/** Each black mark of a copy: where it begins, and how wide it is. */
const blackOn = (copy: Redacted): readonly string[] =>
  [...holds(copy.bytes).matchAll(/q 0 g ([\d.]+) [\d.]+ ([\d.]+) [\d.]+ re f Q/g)].map(
    ([, x, width]) => `${Number(x).toFixed(1)} ${Number(width).toFixed(1)}`,
  );

/** Asserts that the copy is the same whichever address stood there and that nothing is told of; answers one. */
async function same(how: string, by: By, says: string): Promise<Redacted> {
  const [one, other] = [await copyOf(by, SHORT), await copyOf(by, LONG)];
  assert.equal(holds(one.bytes), holds(other.bytes), how);
  assert.deepEqual([one.followed, other.followed], [[], []], how);
  assert.equal(await wordsIn(one), says, how);
  return one;
}

const at = (x: number, y: number, words: string, size = 10): string =>
  `BT /F1 ${size} Tf 1 0 0 1 ${x.toFixed(3)} ${y} Tm (${words}) Tj ET\n`;
/** Two other lines of the page, from its margin. */
const OTHERS = line(100, 760, "The council met in May") + line(100, 748, "to hear the matter");
const SAID = "The council met in May to hear the matter";

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("a line that lost an address is closed up, and is the same whichever stood there", async () => {
  const town = await same(
    "a town behind",
    (a) => OTHERS + line(100, 700, `Ann Lee, ${a}, Oakland`),
    `${SAID} Ann Lee, , Oakland`,
  );
  assert.equal(blackOn(town).length, 1);
  assert.match(blackOn(town)[0]!, / 20\.0$/);
  const both =
    (between: string): By =>
    (a) =>
      OTHERS + line(100, 700, `From ${a}${between}${a} by day`);
  assert.equal(blackOn(await same("two, words between", both(" and "), `${SAID} From and by day`)).length, 2);
  assert.equal(blackOn(await same("two, nothing between", both(" "), `${SAID} From by day`)).length, 1);
  await same(
    "leader dots",
    (a, wide) => OTHERS + line(100, 700, `${a} ${".".repeat(Math.round((200 - wide) / wideOf(".")))} 5`),
    `${SAID} ... 5`,
  );
  await same(
    "a line filled up with stars",
    (a, wide) => OTHERS + line(100, 700, `${a} ${"*".repeat(Math.floor((200 - wide) / wideOf("*")))}`),
    `${SAID} ***`,
  );
  // What is reckoned by its width and taken back leaves a rest, 60.12499999999999 of 60.125, that differs with it.
  await same(
    "the next line, by a move back over it",
    (a, wide) => {
      const [to, back] = [(wide + 3).toFixed(3), (-wide - 3).toFixed(3)];
      return `${OTHERS}BT /F1 10 Tf 60.125 700 Td (${a}) Tj ${to} 0 Td (Oakland) Tj ${back} -12 Td (and by day) Tj ET\n`;
    },
    `${SAID} Oakland and by day`,
  );
});

test("nothing of a line's spacing stays that was reckoned with an address, however a program wrote it", async () => {
  const says = `${SAID} Seen at , Oakland`;
  // How much is left over of a line 160 points wide, for each of its blanks or letters.
  const left = (wide: number): number => 160 - 80 - wide;
  const of = (a: string): string => `Seen at ${a}, Oakland`;
  const spaced =
    (op: string, by: (a: string, wide: number) => number): By =>
    (a, wide) =>
      `${OTHERS}BT /F1 10 Tf ${by(a, wide).toFixed(3)} ${op} 1 0 0 1 100 700 Tm (${of(a)}) Tj 0 Tc 0 Tw 100 Tz ET\n`;
  await same(
    "between words",
    spaced("Tw", (_, wide) => left(wide) / 20),
    says,
  );
  await same(
    "between letters",
    spaced("Tc", (a, wide) => left(wide) / 2 / of(a).length),
    says,
  );
  await same(
    "letters stretched",
    spaced("Tz", (_, wide) => 100 + left(wide) / 5),
    says,
  );
  await same(
    "slides",
    (a, wide) =>
      `${OTHERS}BT /F1 10 Tf 100 700 Td [(Seen) ${-280 - left(wide)} (at) ${-290 - left(wide)} (${a},) ${-300 - left(wide)} (Oakland)] TJ ET\n`,
    says,
  );
  await same(
    "stretched by its matrix",
    (a, wide) => `${OTHERS}BT /F1 1 Tf ${(10 + left(wide) / 100).toFixed(3)} 0 0 10 100 700 Tm (${of(a)}) Tj ET\n`,
    says,
  );
  // Each word in a state, a move, a clip, a text and a mark of its own.
  const words = (a: string, wide: number): readonly (readonly [string, number])[] => {
    let x = 100;
    return ["Seen", "at", ...a.split(" "), "Oakland"].map((word) => {
      const from = x;
      x += wideOf(word) + 3 + left(wide) / 40;
      return [word, from] as const;
    });
  };
  await same(
    "word by word",
    (a, wide) => ({
      content:
        OTHERS +
        words(a, wide)
          .map(([w, x]) => {
            const [place, w2] = [x.toFixed(3), wideOf(w).toFixed(2)];
            return `q ${place} 698 ${w2} 10 re W n 1 0 0 1 ${place} 700 cm /G gs BT /Span <</BBox [0 0 ${w2} 9]>> BDC /F1 10 Tf (${w}) Tj EMC ET Q\n`;
          })
          .join(""),
      resources: "/ExtGState <</G <</Type /ExtGState /ca 1>>>>",
    }),
    `${SAID} Seen at Oakland`,
  );
  await same(
    "in a drawn group fitted to it",
    (a, wide) => ({
      content: `${OTHERS}/Fm Do\n`,
      resources: "/XObject <</Fm 100 0 R>>",
      more: {
        100: {
          dict: `/Type /XObject /Subtype /Form /BBox [95 695 ${(183 + wide).toFixed(2)} 712] /Resources <</Font <</F9 90 0 R>>>>`,
          data: `BT /F9 10 Tf 100 700 Td (${of(a)}) Tj ET`,
        },
      },
    }),
    says,
  );
});

test("a line set to the right or to the middle stays so, by the lines beside it", async () => {
  const right = (y: number, words: string): string => at(400 - wideOf(words), y, words);
  const set = await same(
    "to the right",
    (a) => right(760, "Oakland") + right(748, "City Hall") + right(700, `Ann Lee, ${a}`),
    "Oakland City Hall Ann Lee,",
  );
  assert.deepEqual(blackOn(set), ["380.0 20.0"]);
  const middle = (y: number, words: string): string => at(300 - wideOf(words) / 2, y, words);
  await same(
    "to the middle, after a blank of its own",
    (a) =>
      middle(760, "Oakland") + middle(748, "City Hall") + at(296 - wideOf(a), 700, " ") + middle(700, `Ann Lee, ${a}`),
    "Oakland City Hall Ann Lee,",
  );
});

test("a line read upward or upside down is closed up as any", async () => {
  const set = (matrix: string, words: string): string => `BT /F1 10 Tf ${matrix} Tm (${words}) Tj ET\n`;
  const [one, other] = ["The council met in May", "to hear the matter"];
  await same(
    "upward",
    (a) =>
      set("0 1 -1 0 260 100", one) + set("0 1 -1 0 272 100", other) + set("0 1 -1 0 300 100", `Seen at ${a}, Oakland`),
    `${SAID} Seen at , Oakland`,
  );
  await same(
    "upside down",
    (a) =>
      set("-1 0 0 -1 500 660", one) +
      set("-1 0 0 -1 500 672", other) +
      set("-1 0 0 -1 500 700", `Seen at ${a}, Oakland`),
    `${SAID} Seen at , Oakland`,
  );
});

test("a page's structure and its places to go to don't say how wide an address was", async () => {
  await same(
    "the structure, and a place behind",
    (a, wide) => ({
      content: `${OTHERS}/P <</MCID 0>> BDC\n${line(100, 700, a)}EMC\n`,
      more: {
        100: "<</Type /StructTreeRoot /K 101 0 R>>",
        101: `<</Type /StructElem /S /TD /P 100 0 R /Pg 10 0 R /K 0 /A <</O /Layout /Width ${wide} /BBox [1 1 ${wide} 9]>>>>`,
      },
      catalog: `/StructTreeRoot 100 0 R /Dests <</note [10 0 R /XYZ ${100 + wide} 710 null]>>`,
    }),
    SAID,
  );
});

test("what a column holds is never moved: where one or a box ends the line the place is told of", async () => {
  const told = async (by: By, stays: readonly string[]): Promise<void> => {
    for (const address of [SHORT, LONG]) {
      const copy = await copyOf(by, address);
      assert.deepEqual(copy.followed, [0]);
      const made = by(address, wideOf(address)) as string;
      for (const one of stays) {
        const place = new RegExp(`([\\d.]+) \\d+ Tm \\(${one}\\)`).exec(made)![1]!;
        assert.ok(holds(copy.bytes).includes(`${Number(place)} `), one);
        assert.match(await wordsIn(copy), new RegExp(one));
      }
    }
  };
  for (const off of [2.5, 5, 20]) {
    const row = (y: number, name: string, sum: string, next: number): string => at(100, y, name) + at(next, y, sum);
    await told(
      (a, wide) =>
        row(724, "Home", "Rent", 100 + wide + off) +
        row(712, "9 Oak", "700", 100 + wide + off) +
        row(700, a, "500", 100 + wide + off),
      ["500", "700"],
    );
  }
  await told((a) => `${105 + wideOf(`Lee, ${a}`)} 600 0.5 150 re f\n${at(100, 700, `Lee, ${a}`)}`, []);
  await told((a, wide) => `95 670 ${wide + 40} 50 re S\n${at(100, 700, `Lee, ${a}`)}${at(100, 685, "Oak")}`, []);
  // Sums stay by those of the one other row, however wide its cells.
  const sums = (y: number, words: readonly string[], from: number, off: number): string =>
    words.map((sum, i) => at(from + [0, 16.68, 41.7][i]! + i * off, y, sum)).join("");
  const twoRows =
    (off: number): By =>
    (a, wide) => {
      const from = 100 + Math.max(wide, wideOf("9 Magnolia Rd")) + off;
      return (
        at(100, 712, "9 Magnolia Rd") +
        sums(712, ["700", "1,200", "50"], from, off) +
        at(100, 700, a) +
        sums(700, ["500", "900", "20"], from, off)
      );
    };
  for (const off of [2.5, 6]) await told(twoRows(off), ["500", "900", "20"]);
  // A letterhead's block at the right keeps its beginning, and may be as wide as its longest line.
  await told(
    (a, wide) =>
      at(100, 730, "City") +
      [720, 710].map((y) => at(500 - 45 - wide, y, "City Hall")).join("") +
      at(500 - 45 - wide, 700, `${a}, Oakland`),
    ["City Hall"],
  );
  // Another column of a newspaper.
  await told(
    (a) =>
      [712, 700, 688]
        .map((y) => at(100, y, y === 700 ? `at ${a}, now` : "it was said") + at(300, y, "Another"))
        .join(""),
    ["Another"],
  );
});

test("what stands off a line and may be fitted to it is told of, and stays where it was", async () => {
  const middle = (x: number, y: number, words: string): string => at(x - wideOf(words) / 2, y, words);
  const block = (x: number, words: string): string => at(x, 730, "Ann") + at(x, 718, words) + at(x, 706, "May 3");
  const field = (x: number, y: number): string =>
    `<</Type /Annot /Subtype /Widget /FT /Tx /T (f${y}) /Rect [${x.toFixed(2)} ${y} ${(x + 60).toFixed(2)} ${y + 12}]>>`;
  const head = "What each of those who live by the lake was paid in the year by the city";
  const layouts: Readonly<Record<string, By>> = {
    "fields to fill in, none on its own row": (a, wide) => ({
      content: OTHERS + at(100, 712, "9 Oak") + at(100, 700, a),
      extra: `/Annots [${field(110 + wide, 710)}]`,
    }),
    "a rule in the middle of the sheet, far wider than it": (a, wide) =>
      `${(255 - wide / 2).toFixed(2)} 690 ${(wide + 90).toFixed(2)} 0.5 re f\n` +
      at(60, 640, head) +
      middle(300, 712, "Ann Lee") +
      middle(300, 700, a),
    "a table whose groups have heads that run across": (a, wide) =>
      [724, 676].map((y) => at(100, y, "Oak") + at(140 + wide, y, "700")).join("") +
      [712, 688].map((y) => at(100, y, head)).join("") +
      at(100, 700, a),
    "a block at the right": (a, wide) => OTHERS + block(528 - wide, a),
    "a block in the middle of the sheet": (a) => block(300 - wideOf(`${a}, Oakland`) / 2, `${a}, Oakland`),
    "the head of a column over its middle": (a, wide) => OTHERS + middle(100 + wide / 2, 712, "Home") + at(100, 700, a),
    "a column blank beside it": (a, wide) =>
      OTHERS + at(100, 712, "9 Oak") + at(120 + wide, 712, "700") + at(100, 700, a),
    "rules over and beneath a block": (a, wide) =>
      `${OTHERS}100 735 ${wide} 0.5 re f 100 680 ${wide} 0.5 re f\n${at(100, 712, "Oak")}${at(100, 700, a)}`,
    "a number raised far beside it": (a, wide) => OTHERS + at(100, 700, a) + at(100 + wide, 707, "2", 6),
    "a line drawn beneath": (a, wide) => `${OTHERS}100 698 ${wide} 0.5 re f\n${at(100, 700, a)}`,
    "a column blank beside it, as close as a word": (a, wide) =>
      OTHERS +
      [724, 712].map((y, i) => at(100, y, ["9 Oak", "3 Bay St"][i]!) + at(103 + wide, y, "700")).join("") +
      at(100, 700, a),
    "a column blank beside it, far off": (a, wide) =>
      OTHERS + at(100, 712, "9 Oak") + at(180 + wide, 712, "700") + at(100, 700, a),
    "a column set to the right, blank beside it": (a, wide) =>
      OTHERS + at(100 + wide - wideOf("9 Oak"), 712, "9 Oak") + at(102.78 + wide, 712, "700") + at(100, 700, a),
    "rules that reach far past it": (a, wide) => `${OTHERS}100 735 ${wide + 60} 0.5 re f\n${at(100, 700, a)}`,
    "words shrunk to fit": (a, wide) => OTHERS + at(100, 700, a, 300 / wide),
    "each word a part of the file's structure": (a) => {
      let x = 100;
      const words = `Seen at ${a}, Oakland`.split(" ").map((word, i) => {
        x += wideOf(word) + 2.78;
        return `/Span <</MCID ${i}>> BDC ${at(x - wideOf(word) - 2.78, 700, word)}EMC\n`;
      });
      return OTHERS + words.join("");
    },
    "a line that leans a little": (a) => `${OTHERS}BT /F1 10 Tf 1 0.008 -0.008 1 100 700 Tm (At ${a}, Oakland) Tj ET\n`,
  };
  for (const [how, by] of Object.entries(layouts))
    for (const address of [SHORT, LONG]) assert.deepEqual((await copyOf(by, address)).followed, [0], how);
  // A table of two rows: the sum stays under its head, however close it comes to the address.
  const table: By = (a, wide) =>
    middle(100 + wide / 2, 712, "Home") +
    middle(125 + wide, 712, "Rent") +
    at(100, 700, a) +
    at(103 + wide, 700, "1,500,000");
  const copy = await copyOf(table, LONG);
  assert.deepEqual(copy.followed, [0]);
  assert.ok(holds(copy.bytes).includes(`${Number((103 + wideOf(LONG)).toFixed(3))} 700 Tm`));
});

test("a sentence by a table and a part of a list are shown to stand free, and aren't told of", async () => {
  const layouts: Readonly<Record<string, By>> = {
    "a sentence, with a table over it and a signature beneath": (a) =>
      at(100, 748, "Oak") +
      at(145, 748, "500") +
      at(100, 736, "Bay") +
      at(145, 736, "700") +
      at(100, 712, "The council met in May to hear the matter of the owner,") +
      at(100, 700, `who lives at ${a}.`) +
      at(100, 688, "The council met again in June, when nobody else spoke.") +
      at(300, 640, "John Smith"),
    "a part of a list": (a) =>
      ["Oak said no", `Ann Lee, ${a}, spoke`, "Bay said so too, and went home when the noon recess was called"]
        .map((words, i) => at(100, 724 - 12 * i, "-") + at(112, 724 - 12 * i, words))
        .join(""),
  };
  for (const [how, by] of Object.entries(layouts))
    for (const address of [SHORT, LONG]) assert.deepEqual((await copyOf(by, address)).followed, [], how);
});

test("what follows a line set anew is read word by word as before, and a page's own clip is no box", async () => {
  // Each letter by a place of its own, in a font told once, as a browser prints.
  const by: By = (a) => {
    const letters = (y: number, words: string): string => {
      let x = 100;
      return [...words].map((c) => `1 0 0 1 ${((x += wideOf(c)) - wideOf(c)).toFixed(3)} ${y} Tm (${c}) Tj\n`).join("");
    };
    return `50 50 500 700 re W n BT /F1 10 Tf ${letters(700, `Seen at ${a}, Oakland`)}${letters(688, "and by day")}ET\n`;
  };
  await same("a browser's", by, "Seen at , Oakland and by day");
});

test("a line that can't be set anew goes under the black whole", async () => {
  const scan: By = (a) => ({
    content: `q 600 0 0 800 0 0 cm /Im Do Q\nBT 3 Tr ET ${OTHERS}${line(100, 700, `Seen at ${a}, Oakland`)}`,
    resources: "/XObject <</Im 100 0 R>>",
    more: {
      100: {
        dict: "/Type /XObject /Subtype /Image /Width 60 /Height 80 /BitsPerComponent 8 /ColorSpace /DeviceGray",
        data: new Uint8Array(4800).fill(200),
      },
    },
  });
  assert.deepEqual(blackOn(await same("on a picture", scan, SAID)), ["0.0 600.0"]);
  const struck: By = (a) => `${OTHERS}${line(100, 700, `Seen at ${a}`)}99 702.5 24 0.5 re f\n`;
  assert.deepEqual(blackOn(await same("words struck out", struck, SAID)), ["0.0 600.0"]);
  const rest = "the hearing on the matter that the council had put off ".repeat(3);
  assert.ok(wideOf(rest) > 580);
  const full: By = (a) => `${OTHERS}${line(8, 700, `${a} ${rest}`)}`;
  await same("words that don't fit", full, SAID);
});

test("an accent stays over its letter, and pale words are read where their ground went", async () => {
  await same(
    "an accent",
    (a) => OTHERS + line(100, 700, `${a}, Cafe`) + at(100 + wideOf(`${a}, Caf`) + 1.1, 700, "`"),
    `${SAID} , Cafe \``,
  );
  const pale = await same(
    "on a ground of its own",
    (a, wide) => `${OTHERS}0 0 1 rg 98 697 ${wide + 45} 12 re f 1 g ${line(100, 700, `${a}, Oakland`)}0 g\n`,
    `${SAID} , Oakland`,
  );
  assert.deepEqual(pale.leftOut, ["drawings"]);
  assert.doesNotMatch(holds(pale.bytes), /1 g\n\/Set/);
});

test("a font that a program made for a file's letters says nothing of those that went", async () => {
  // "S P A C E D 4 Elm St, Oakland" and the same of another address, written by LibreOffice, which states in a font how large
  // the largest of its letters is.
  const [one, other] = [
    await without(fixture("line-short.pdf"), SHORT),
    await without(fixture("line-long.pdf"), "1482 Magnolia St"),
  ];
  assert.equal(await wordsIn(one), "S P A C E D , Oakland");
  assert.deepEqual(one.bytes, other.bytes);
  // One whose letters all stand elsewhere on the page too leaves no font whole that another would have cut.
  await same(
    "letters that stay",
    (a) => OTHERS + line(100, 700, a) + line(100, 688, "Em St 4 tolls"),
    `${SAID} Em St 4 tolls`,
  );
});

test("letters that stay keep their shapes in a font that says little of them", async () => {
  const fonts = "/Font <</F1 90 0 R /F2 100 0 R>>";
  // Letters of a font that doesn't say which they are, beside the address: none is taken for a sign that fills up a line.
  const unknown = await same(
    "unknown letters behind",
    (a, wide) => ({
      content: `${OTHERS}${line(100, 700, `${a}, `)}BT /F2 10 Tf ${100 + wide + wideOf(", ")} 700 Td (ABCDEFGH) Tj ET\n`,
      resources: fonts,
      more: {
        100:
          "<</Type /Font /Subtype /Type1 /BaseFont /Odd /FirstChar 32 /LastChar 126 " +
          `/Widths [${HELVETICA}] /FontDescriptor 101 0 R /Encoding <</Differences [65 /g1 /g2 /g3 /g4 /g5 /g6 /g7 /g8]>>>>`,
        101: "<</Type /FontDescriptor /FontName /Odd /Flags 4 /FontBBox [0 -200 1000 800]>>",
      },
    }),
    `${SAID} ,`,
  );
  // Each has another code now, and its glyph still.
  const [, numbers] = /\/Differences \[([^\]]*)\]/.exec(holds(unknown.bytes)) ?? [];
  assert.equal(numbers, "1 /g6 2 /g1 3 /g2 4 /g5 5 /g3 6 /g4 7 /g8 8 /g7");
  assert.ok(holds(unknown.bytes).includes("\u0002\u0003\u0005\u0006\u0004\u0001\u0008\u0007 Tj"));
  // A font drawn by contents of its own, whose glyphs its encoding's base alone names.
  const names = "space four E l m S t s M a g n o i".split(" ");
  const drawn = await same(
    "glyphs named by a base",
    (a) => ({
      content: `${OTHERS}BT /F2 10 Tf 100 700 Td (${a}) Tj 0 -20 Td (Em St 4 tolls Magni) Tj ET\n`,
      resources: fonts,
      more: {
        100:
          "<</Type /Font /Subtype /Type3 /FontBBox [0 0 600 700] /FontMatrix [0.001 0 0 0.001 0 0] /FirstChar 32 " +
          `/LastChar 126 /Widths [${"600 ".repeat(95)}] /Encoding /WinAnsiEncoding /ToUnicode 91 0 R ` +
          `/CharProcs <<${names.map((name) => `/${name} 101 0 R`).join(" ")}>>>>`,
        101: { dict: "", data: "600 0 0 0 500 700 d1 0 0 500 700 re f" },
      },
    }),
    `${SAID} Em St 4 tolls Magni`,
  );
  assert.match(holds(drawn.bytes), /\/CharProcs <<\/space /);
});
