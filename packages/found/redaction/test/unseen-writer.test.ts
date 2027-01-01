// That the cleaned copy of a workbook no longer says who kept other figures for its cells, and that a box over a part of
// some words on a slide is told, as one over all of them is.

import assert from "node:assert/strict";
import { test } from "node:test";
import { officeFlavours } from "@civicsmith/found-formats";
import { openPdf } from "@civicsmith/found-formats-pdf";
import { cleanDocument } from "@civicsmith/found-images";
import { findUnseen } from "../contract.ts";
import { changed, fixture, holds } from "./support.ts";

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a cleaned workbook names nobody who kept other figures for its cells, and keeps the figures and what was said of them", async () => {
  // This sheet leads to no other part, so that its scenarios alone make it one to be gone through.
  const file = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet2.xml": (was) =>
      was.replace(
        "</sheetData>",
        '</sheetData><scenarios><scenario name="Worst" user="Ann Bo" comment="Created by Ann Bo on 1/2/2026" count="1"><inputCells r="A2" val="12"/></scenario>' +
          '<scenario name="Best" user="Ann Bo" comment="If the grant ends" count="1"><inputCells r="A2" val="34"/></scenario></scenarios>',
      ),
  });
  const copy = await cleanDocument(file, { openPdf, flavours: officeFlavours });
  assert.ok(copy.ok && !copy.clean, JSON.stringify(copy).slice(0, 300));
  assert.doesNotMatch(holds(copy.bytes), /Ann Bo/);
  const read = await findUnseen(copy.bytes, () => []);
  assert.ok(read.ok);
  assert.equal(read.format, "xlsx");
  const side = read.holds.find(({ what }) => what === "side_words");
  assert.equal(side?.says, "Worst\n12\nBest\nIf the grant ends\n34");
  const again = await cleanDocument(copy.bytes, { openPdf, flavours: officeFlavours });
  assert.ok(again.ok && again.clean);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a box over a part of some words on a slide is told, and one that only touches them isn't", async () => {
  const shape = (id: number, x: number, more: string, says: string): string =>
    `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="6300000"/><a:ext cx="1000000" cy="300000"/></a:xfrm>${more}</p:spPr>` +
    `<p:txBody><a:bodyPr/><a:p><a:r><a:t>${says}</a:t></a:r></a:p></p:txBody></p:sp>`;
  const black = '<a:solidFill><a:srgbClr val="000000"/></a:solidFill>';
  const boxed =
    (x: number) =>
    (was: string): string =>
      was.replace(
        "</p:spTree>",
        `${shape(50, 1_000_000, "", "Paid to Vera Colt")}${shape(51, x, black, "")}</p:spTree>`,
      );
  const read = await findUnseen(
    changed(fixture("deck.pptx"), {
      "ppt/slides/slide1.xml": boxed(1_500_000),
      "ppt/slides/slide2.xml": boxed(2_000_000),
    }),
    () => [],
  );
  assert.ok(read.ok);
  assert.deepEqual(
    read.untold.flatMap(({ why, at }) => (why === "beneath" ? [at?.ref] : [])),
    ["slide 1"],
  );
});
