// What a content saves with `q` and gets back with `Q`: its font, its size and how text is set, beside the place on the
// page (ISO 32000-1 §8.4.2). Each case reads a page whose words come out otherwise where one of these is lost.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "../contract.ts";
import { type Body, doc, FONTS } from "./support/pdf.ts";

// `/G`: "A" and "B" show "x" and "y", each twice as wide as a letter of `/F1`; no other code is in its map.
const OBJS: Record<number, Body> = {
  20: "<< /Type /Font /Subtype /TrueType /BaseFont /Other /FirstChar 65 /Widths [1000 1000] /ToUnicode 21 0 R >>",
  21: { data: "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <41> <42> <0078> endbfrange" },
  22: "<< /Type /ExtGState /Font [20 0 R 10] >>",
  23: { dict: "/Type /XObject /Subtype /Form /BBox [0 0 600 800]", data: "Q Q" },
  24: { dict: "/Type /XObject /Subtype /Form /BBox [0 0 600 800]", data: "q 1 0 0 1 0 9 cm q /G 10 Tf" },
};
const RESOURCES =
  `${FONTS.replace("/F2 12 0 R", "/G 20 0 R")} ` +
  "/ExtGState << /S 22 0 R >> /XObject << /Less 23 0 R /More 24 0 R >>";

/** A page's words, and what of it wasn't read. */
async function said(content: string): Promise<readonly [string, readonly string[]]> {
  const read = await readPdf(doc([{ content, resources: RESOURCES }], { objs: OBJS }));
  assert.ok(read.ok);
  const page = read.text.pages[0];
  assert.ok(page);
  return [page.text, page.undetermined.map(({ reason }) => reason)];
}

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a restored state gives back the font, its size, the spacings and the leading that were set before it was saved", async () => {
  // Read on in `/G`, or by what was set beside it, the words after `Q` have no letters, or come out apart.
  const before = "/F1 10 Tf 12 TL";
  const after = "BT 0 680 Td (who) Tj 15 0 Td (had) Tj T* (a) Tj 1 0 0 1 20 668 Tm (b) Tj ET";
  for (const within of ["/G 10 Tf", "/F1 30 Tf", "9 Tc", "300 Tz", "20 TL"])
    assert.deepEqual(await said(`${before} q ${within} Q ${after}`), ["whohad\nab", []], within);
  assert.deepEqual(await said(`${before} 9 Tw q 0 Tw Q BT 0 680 Td (a b) Tj 24 0 Td (c) Tj ET`), ["a bc", []]);
  const both = await said(`${before} q BT /G 10 Tf 0 700 Td (AB) Tj ET Q ${after}`);
  assert.deepEqual(both, ["xy\nwhohad\nab", []]);
  // One saved before any font was set has none.
  const none = await said("q /F1 10 Tf BT 0 700 Td (a) Tj ET Q BT 0 680 Td (b) Tj ET");
  assert.deepEqual(none, ["a", ["no-current-font"]]);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a font that a graphics state names is the font until the state before it is restored", async () => {
  assert.deepEqual(await said("/F1 10 Tf q /S gs BT 0 700 Td (AB) Tj ET Q BT 0 680 Td (AB) Tj ET"), ["xy\nAB", []]);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a form gives back no state of the content that paints it, and leaves none of its own there", async () => {
  const page = (form: string): string =>
    `/F1 10 Tf q 1 0 0 1 0 50 cm ${form} Do BT 0 600 Td (a) Tj ET Q BT 5 650 Td (b) Tj ET`;
  assert.deepEqual(await said(page("/Less")), ["ab", []]);
  assert.deepEqual(await said(page("/More")), ["ab", []]);
});
