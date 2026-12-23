// The pictures of documents read by stretches, in each format that states them.
import assert from "node:assert/strict";
import { test } from "node:test";
import type * as C from "../contract.ts";
import { odf } from "./support/odf.ts";
import { docx, NAMED, remark, run, times, within } from "./support/pieces.ts";
import { manyWithin } from "./support/small-heap.ts";
import { ods, REL, rels, sheet, xlsx } from "./support/zip.ts";

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// One test for each format: each takes minutes.
{
  const stated = (unread: readonly C.Unread[]): number =>
    unread.reduce((n, { code, count }) => n + (code === "picture-unread" ? (count ?? 1) : 0), 0);

  const COUNT = 40_000;
  const signed = 'w:author="A"';
  const blip = '<w:r><w:drawing><a:blip xmlns:a="a" r:embed="p"/></w:drawing></w:r>';
  const docxBytes = () =>
    docx(
      times(
        COUNT,
        () =>
          `<w:p>${blip}<w:ins ${signed}>${run("in")}</w:ins><w:del ${signed}>${run("out")}</w:del><w:r><w:pict><w:txbxContent><w:p>${run("box")}</w:p></w:txbxContent></w:pict></w:r></w:p><w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>`,
      ),
    );

  const image = '<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>';
  const gone = (n: number): string =>
    `<text:changed-region text:id="d${n}"><text:deletion><office:change-info>${NAMED}</office:change-info><text:p>${image}gone${remark}</text:p></text:deletion></text:changed-region>`;
  const odtBytes = () =>
    odf(
      "odt",
      `<text:tracked-changes>${times(COUNT, gone)}${gone(-1)}</text:tracked-changes>${times(
        COUNT,
        (n) => `<text:p>a${image}<text:change text:change-id="d${n}"/>${remark}</text:p>`,
      )}`,
    );

  const odpBytes = () =>
    odf(
      "odp",
      times(
        COUNT,
        () =>
          `<draw:page>${image}${remark}<presentation:notes><draw:frame><draw:text-box><text:p>n</text:p></draw:text-box></draw:frame>${image}</presentation:notes></draw:page>`,
      ),
    );

  const MANY = 140_000;
  const odsBytes = () =>
    ods(
      `<table:table table:name="S">${times(
        MANY,
        (n) =>
          `<table:table-row><table:table-cell><text:p><text:a xlink:href="#S.B${n + 1}">1</text:a></text:p>${remark}${image}</table:table-cell></table:table-row>`,
      )}</table:table>`,
    );

  // More of them than may be held, beside as many words said of them.
  const xdr = 'xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"';
  const drawn = (n: number): string =>
    `<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:row>${n}</xdr:row></xdr:from><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${n}" name="" descr="said"/></xdr:nvPicPr><a:blip r:embed="p"/></xdr:pic></xdr:oneCellAnchor>`;
  const PICS = 300_000;
  const xlsxBytes = () =>
    xlsx({
      sheets: [
        {
          name: "S",
          xml: sheet('<row r="1"><c r="A1"><v>1</v></c></row>'),
          rels: rels([{ id: "d", type: `${REL}/drawing`, target: "../drawings/drawing1.xml" }]),
        },
      ],
      extra: [
        {
          name: "xl/drawings/drawing1.xml",
          data: `<xdr:wsDr ${xdr} xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${REL}">${times(PICS, drawn)}</xdr:wsDr>`,
        },
      ],
    });

  for (const [format, bytes, pictures] of [
    ["docx", docxBytes, COUNT],
    // One in each paragraph, one in each deletion, and one in the deletion no mark places.
    ["odt", odtBytes, 2 * COUNT + 1],
    ["odp", odpBytes, 2 * COUNT],
    ["ods", odsBytes, MANY],
    ["xlsx", xlsxBytes, PICS],
  ] as const) {
    const name = `the pictures of a document read by stretches are each stated, and each once: ${format}`;
    test(name, async () => {
      const { unread, kinds } = await within(bytes(), format);
      assert.equal(stated(unread), pictures, format);
      // A comment on deleted words is given once too, with their change.
      if (format === "odt") assert.equal(kinds.comment, 2 * COUNT + 1);
    });
  }

  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  test("a reading that takes more of the processor's time than it is given is ended, and says so", async () => {
    await assert.rejects(manyWithin(128, { bytes: docxBytes(), format: "docx" }, 1), /more than 1 seconds of the proc/);
  });
}
