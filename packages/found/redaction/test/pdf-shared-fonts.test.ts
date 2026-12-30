// What a covered copy of a PDF still says of the letters that went, by what its fonts share or were named by: two
// originals that differ in the covered word alone give the same bytes.

import assert from "node:assert/strict";
import { test } from "node:test";
import { redactFile } from "../contract.ts";
import { area, type Body, copied, holds, line, pages, refused } from "./support.ts";

/** Where the word stands that is covered. */
const WORD = area(0, 132.5, 91, 202, 103);
const LEFT = "ebra puck";

/** What a program that lists only the letters its file used writes of them. */
const used = (word: string): readonly number[] =>
  [...new Set(word + LEFT)].map((one) => one.charCodeAt(0)).sort((a, b) => a - b);
const encoding = (word: string): string =>
  `<</Type /Encoding /Differences [${used(word)
    .map((c) => `${c} /${c === 32 ? "space" : String.fromCharCode(c)}`)
    .join(" ")}]>>`;
const widths = (word: string): string => {
  const codes = used(word);
  const [from, to] = [codes[0]!, codes.at(-1)!];
  const each = Array.from({ length: to - from + 1 }, (_, i) => (codes.includes(from + i) ? 600 : 0));
  return `/FirstChar ${from} /LastChar ${to} /Widths [${each.join(" ")}]`;
};
/** Six letters reckoned from those that the font has. */
const tag = (word: string): string => word[0]!.repeat(6);
const simple = (word: string, more = `/Encoding ${encoding(word)}`): string =>
  `<</Type /Font /Subtype /Type1 /BaseFont /${tag(word)}+Zed ${more} ${widths(word)}>>`;

const left = line(100, 600, LEFT);
const form = "/AcroForm <</DR <</Font <</TF 90 0 R>>>> /DA (/TF 10 Tf 0 g)>>";
const note = (more: string): string =>
  `<</Type /Annot /Subtype /FreeText /Rect [133 698 160 708] /DA (/TF 10 Tf) ${more}>>`;
const noted = (more: Record<number, Body>): Uint8Array =>
  pages([{ content: left, extra: "/Annots [100 0 R]" }], more, form);

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("nothing that fonts share, or are named by, tells of the letters that went", async () => {
  const ways: Record<string, (word: string) => Uint8Array> = {
    "a list of names that another font has too": (word) =>
      pages(
        [
          {
            content: `${line(133, 700, word)}${left}BT /F2 10 Tf 100 500 Td (bra) Tj ET\n`,
            resources: "/Font <</F1 90 0 R /F2 110 0 R>>",
          },
        ],
        {
          90: simple(word, "/Encoding 120 0 R"),
          110: `<</Type /Font /Subtype /Type1 /BaseFont /BRABRA+Bold /Encoding 120 0 R ${widths("bra")} /FontDescriptor 111 0 R>>`,
          111: "<</Type /FontDescriptor /FontName /BRABRA+Bold /Flags 34 /FontFile 112 0 R>>",
          112: { dict: "", data: "%!PS-AdobeFont" },
          120: encoding(word),
        },
      ),
    "a covered note's drawing": (word) =>
      noted({
        90: simple(word),
        100: note(`/Contents (${word}) /AP <</N 101 0 R>>`),
        101: {
          dict: "/Subtype /Form /BBox [0 0 30 10] /Resources <</Font <</TF 90 0 R>>>>",
          data: `BT /TF 10 Tf (${word}) Tj ET`,
        },
      }),
    "a covered note that a program draws": (word) => noted({ 90: simple(word), 100: note(`/Contents (${word})`) }),
    "a map of the file's own to the glyphs": (word) =>
      pages([{ content: line(133, 700, word) + left }], {
        90: `<</Type /Font /Subtype /Type0 /BaseFont /${tag(word)}+Zed /Encoding 120 0 R /DescendantFonts [121 0 R] /ToUnicode 91 0 R>>`,
        120: {
          dict: "/Type /CMap /CMapName /Own",
          data:
            `1 begincodespacerange <00> <ff> endcodespacerange ${used(word).length} begincidchar ` +
            `${used(word)
              .map((c) => `<${c.toString(16)}> ${c}`)
              .join(" ")} endcidchar`,
        },
        121: `<</Type /Font /Subtype /CIDFontType0 /BaseFont /${tag(word)}+Zed /CIDSystemInfo <</Registry (Adobe) /Ordering (Identity) /Supplement 0>> /DW 600>>`,
      }),
  };
  for (const [how, file] of Object.entries(ways)) {
    const [one, other] = [copied(await redactFile(file("Zoe"), [WORD])), copied(await redactFile(file("Joe"), [WORD]))];
    assert.equal(holds(one.bytes), holds(other.bytes), how);
    // The letters that stay keep their names, which are Windows' own.
    if (how.startsWith("a list")) assert.match(holds(one.bytes), /\/BRABRA\+Bold \/Encoding \/WinAnsiEncoding /);
  }
});

test("a caption in a font of signs that was cut refuses the copy, and is given no letters in their place", async () => {
  const button =
    "<</Type /Annot /Subtype /Widget /FT /Btn /Ff 65536 /T (f) /Rect [300 300 400 320] /MK <</CA (Zebra)>>>>";
  const file = pages(
    [{ content: line(133, 700, "Zoe") + left, extra: "/Annots [100 0 R]" }],
    { 90: simple("Zoe").replace("Zed", "Wingdings-Regular"), 100: button },
    form,
  );
  assert.equal(refused(await redactFile(file, [WORD])), "removal_unproven/font_tells/0");
});
