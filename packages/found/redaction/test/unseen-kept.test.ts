// What a file keeps unseen that its text's reader doesn't tell: drawings that no page paints, the words in hidden columns,
// what a list offers, a shape beside its slide; and pictures and words of which it is said that it can't be told.

import assert from "node:assert/strict";
import { test } from "node:test";
import { findUnseen, type Unseen } from "../contract.ts";
import { changed, fixture, line, pages } from "./support.ts";

const looks = (text: string): readonly string[] => [...text.matchAll(/Maria Gonzalez/g)].map(([one]) => one);

async function unseen(bytes: Uint8Array) {
  const read = await findUnseen(bytes, looks);
  assert.ok(read.ok, JSON.stringify(read));
  return {
    one: (what: Unseen<string>["what"]) => read.holds.find((held) => held.what === what),
    untold: read.untold.map(({ why }) => why),
  };
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a drawing and a picture that no page of a PDF paints are listed, a mask is none of them, and a field's choices are", async () => {
  const picture = (more = "") => ({
    dict: `/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 /ColorSpace /DeviceGray ${more}`,
    data: "a",
  });
  const file = pages(
    [
      {
        content: `${line(50, 700, "Shown")}q 100 0 0 100 50 50 cm /I Do Q`,
        resources: "/XObject <</I 100 0 R /Old 102 0 R /Cut 103 0 R>>",
        extra: "/Annots [104 0 R]",
      },
    ],
    {
      100: picture("/SMask 101 0 R"),
      101: picture(),
      102: picture(),
      103: {
        dict: "/Type /XObject /Subtype /Form /BBox [0 0 600 800] /Resources <</Font <</F1 90 0 R>>>>",
        data: line(50, 600, "Maria Gonzalez"),
      },
      104: "<</Type /Annot /Subtype /Widget /FT /Ch /T (f) /Rect [300 300 400 320] /Opt [(Ann) (Bo)]>>",
    },
  );
  const { one, untold } = await unseen(file);
  assert.deepEqual([one("hidden_words")?.says, one("hidden_words")?.found], ["Maria Gonzalez", ["Maria Gonzalez"]]);
  assert.equal(one("hidden_picture")?.many, 1);
  assert.equal(one("choices")?.says, "Ann\nBo");
  // Its own mask may hide some of the picture that is painted.
  assert.deepEqual(untold, ["pictures"]);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("hidden columns are listed with what their cells say, looked through like the rest, and so is a list beside a cell", async () => {
  const { one } = await unseen(
    changed(fixture("payments.xlsx"), {
      "xl/worksheets/sheet1.xml": (was) =>
        was
          .replace("<sheetData>", '<cols><col min="1" max="1" width="9" hidden="1"/></cols><sheetData>')
          .replace(
            "</sheetData>",
            '</sheetData><dataValidations count="1"><dataValidation type="list" sqref="D1"><formula1>"Ann,Bo"</formula1></dataValidation></dataValidations>',
          ),
    }),
  );
  const columns = one("hidden_columns");
  assert.deepEqual(
    [columns?.called, columns?.first, columns?.says, columns?.found],
    ["Payments", 1, "Payee\nMaria Gonzalez\nPeter Marsh\nTotal", ["Maria Gonzalez"]],
  );
  assert.equal(one("choices")?.says, "Ann,Bo");
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a shape beside its slide is listed with the slide, and of a cut picture and white words it is said that it can't be told", async () => {
  const shape =
    '<p:sp><p:nvSpPr><p:cNvPr id="9" name="For the mayor"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="9200000" y="0"/><a:ext cx="900000" cy="900000"/></a:xfrm></p:spPr>' +
    "<p:txBody><a:bodyPr/><a:p><a:r><a:t>Ask her first</a:t></a:r></a:p></p:txBody></p:sp>";
  const deck = await unseen(
    changed(fixture("deck.pptx"), {
      "ppt/slides/slide1.xml": (was) => was.replace("</p:spTree>", `${shape}</p:spTree>`),
    }),
  );
  assert.deepEqual(
    [deck.one("hidden_shape")?.at, deck.one("hidden_shape")?.says],
    [{ kind: "slide-shape", ref: "slide 1", slide: 1 }, "Ask her first"],
  );
  assert.equal(deck.one("names")?.says, "For the mayor");
  const report = await unseen(
    changed(fixture("report.docx"), {
      "word/document.xml": (was) => was.replace("<w:b/>", '<w:b/><w:color w:val="FFFFFF"/>'),
    }),
  );
  assert.ok(report.untold.includes("faint"));
});
