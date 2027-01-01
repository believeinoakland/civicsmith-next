// What a file holds and no page of it shows, as it is listed from the file itself.

import assert from "node:assert/strict";
import { test } from "node:test";
import { findUnseen, type Unseen } from "../contract.ts";
import { changed, fixture, line, pages, unzip, utf8 } from "./support.ts";

const looks = (text: string): readonly string[] => [...text.matchAll(/4 Mast Lane/g)].map(([one]) => one);

async function unseen(bytes: Uint8Array) {
  const read = await findUnseen(bytes, looks);
  assert.ok(read.ok, JSON.stringify(read));
  const one = (what: Unseen<string>["what"], called?: string) =>
    read.holds.find((held) => held.what === what && (called === undefined || held.called === called));
  return { holds: read.holds, one, untold: read.untold.map(({ why }) => why) };
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("of a PDF are listed its layers that are off, the letters and pictures that don't show, its notes and who its links write to", async () => {
  const picture = {
    dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray",
    data: "a",
  };
  const resources = "/XObject <</I 100 0 R>> /Properties <</L 101 0 R>>";
  const page = {
    content:
      line(50, 700, "Shown") +
      `1 g ${line(50, 600, "4 Mast Lane")} 0 g ` +
      `/OC /L BDC ${line(50, 500, "Off")} EMC q 10 0 0 10 700 700 cm /I Do Q`,
    resources,
    extra: "/Annots [102 0 R 103 0 R 104 0 R]",
  };
  const file = pages(
    [page, { content: line(50, 700, "Shown") }],
    {
      100: picture,
      101: "<</Type /OCG /Name (Drafts)>>",
      102: "<</Type /Annot /Subtype /Text /Rect [10 10 30 30] /Contents (Ask her)>>",
      103: "<</Type /Annot /Subtype /Link /Rect [10 40 30 60] /A <</S /URI /URI (mailto:vera@example.org)>>>>",
      104: "<</Type /Annot /Subtype /Link /Rect [10 70 30 90] /A <</S /URI /URI (https://example.org/minutes)>>>>",
    },
    "/OCProperties <</OCGs [101 0 R] /D <</OFF [101 0 R]>>>>",
  );
  const { holds, one, untold } = await unseen(file);
  assert.equal(one("layer")?.called, "Drafts");
  const words = one("hidden_words");
  assert.deepEqual([words?.says, words?.many, words?.found], ["4 Mast Lane Off", 12, ["4 Mast Lane"]]);
  assert.deepEqual(words?.at, { kind: "pdf-page", ref: "page 1", page: 0 });
  assert.equal(one("hidden_picture")?.many, 1);
  assert.equal(one("comment")?.says, "Ask her");
  assert.deepEqual(
    holds.flatMap(({ what, says }) => (what === "link" ? [says] : [])),
    ["mailto:vera@example.org"],
  );
  assert.deepEqual(untold, []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("where something is painted over a picture, or a web page has a style sheet, it is said that it can't be told", async () => {
  const picture = {
    dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray",
    data: "a",
  };
  const file = pages(
    [{ content: "q 400 0 0 400 50 50 cm /I Do Q 0 g 100 100 50 20 re f", resources: "/XObject <</I 100 0 R>>" }],
    { 100: picture },
  );
  assert.deepEqual((await unseen(file)).untold, ["pictures"]);
  const web = await unseen(
    utf8(
      '<html><head><style>p{}</style></head><body><p>Shown</p><p hidden>4 Mast Lane</p><img alt="A boat" src="x.png"></body></html>',
    ),
  );
  assert.deepEqual([web.one("hidden_words")?.found, web.one("picture_text")?.says], [["4 Mast Lane"], "A boat"]);
  assert.deepEqual(web.untold, ["style_sheet"]);
  assert.deepEqual((await unseen(utf8("Only words.\n"))).holds, []);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("of a workbook are listed its hidden sheets, and the rows kept of what a pivot table is reckoned from", async () => {
  const own = fixture("payments.xlsx");
  const book = Buffer.from(unzip(own)["xl/workbook.xml"] as Uint8Array).toString("utf8");
  const before = await unseen(own);
  const file = changed(own, {
    "xl/workbook.xml": book.replace('state="visible" r:id="rId4"', 'state="hidden" r:id="rId4"'),
    "xl/pivotCache/pivotCacheRecords1.xml":
      '<pivotCacheRecords xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="2"><r><s v="Vera Colt"/></r><r><s v="4 Mast Lane"/></r></pivotCacheRecords>',
  });
  const { one } = await unseen(file);
  assert.equal(before.one("stored_rows"), undefined);
  assert.equal(one("hidden_sheet")?.called, "Other");
  const kept = one("stored_rows");
  assert.deepEqual([kept?.many, kept?.says, kept?.found], [2, "Vera Colt\n4 Mast Lane", ["4 Mast Lane"]]);
});
