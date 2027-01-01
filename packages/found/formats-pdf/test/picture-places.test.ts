// Where the one picture of a page stands, for whoever brings what was read on it into the page's space.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdfRange } from "../contract.ts";
import { doc } from "./support/pdf.ts";

const PICTURE = "/XObject << /I 20 0 R /F 21 0 R >>";
const objs = {
  20: {
    dict: "/Type /XObject /Subtype /Image /Width 2 /Height 3 /ColorSpace /DeviceGray /BitsPerComponent 8",
    data: "abcdef",
  },
  21: {
    dict: `/Type /XObject /Subtype /Form /BBox [0 0 1 0.5] /Matrix [600 0 0 800 0 0] /Resources << ${PICTURE} >>`,
    data: "/I Do",
  },
};
const WHOLE = "600 0 0 800 0 0 cm /I Do";

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:8ghvb1 — Undetermined is a first-class answer
test("a page's one picture is told with its matrix and what of it is seen, and not where either can't be told", async () => {
  const pages = [
    { content: `q 0 0 600 800 re W n ${WHOLE} Q` },
    // Turned by a quarter, and cut by a clip and by the page's crop box.
    {
      content: "q 0 0 500 900 re W n 0 800 -600 0 600 0 cm /I Do Q",
      box: "/MediaBox [0 0 600 800] /CropBox [10 0 600 800]",
    },
    { content: "/F Do" },
    { content: `q 0 0 m 9 0 l 0 9 l h W n Q ${WHOLE}` },
    // Painted twice, leaning, and clipped to a triangle.
    { content: `q ${WHOLE} Q ${WHOLE}` },
    { content: "600 10 -10 800 0 0 cm /I Do" },
    { content: `0 0 m 600 0 l 0 800 l h W n ${WHOLE}` },
  ];
  const read = await readPdfRange(
    doc(
      pages.map((page) => ({ ...page, resources: PICTURE })),
      { objs },
    ),
    { from: 0 },
  );
  assert.ok(read.ok);
  const upright = [600, 0, 0, 800, 0, 0];
  assert.deepEqual(read.picturesPlaced, [
    { page: 0, matrix: upright, seen: [0, 0, 600, 800] },
    { page: 1, matrix: [0, 800, -600, 0, 600, 0], seen: [10, 0, 500, 800] },
    { page: 2, matrix: upright, seen: [0, 0, 600, 400] },
    { page: 3, matrix: upright, seen: [0, 0, 600, 800] },
  ]);
});
