// Where the one picture of a page stands, for whoever brings what was read on it into the page's space.
import assert from "node:assert/strict";
import { test } from "node:test";
import { pageSource, readPdfRange } from "../contract.ts";
import { doc, indexed } from "./support/pdf.ts";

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
const PLAIN = "/ExtGState << /P << /ca 1 /SMask /None >> /M << /SMask << /S /Alpha >> >> /T << /ca 0.5 >> >>";
const WHOLE = "600 0 0 800 0 0 cm /I Do";
const UPRIGHT = [600, 0, 0, 800, 0, 0];

const placedIn = async (file: Uint8Array) => {
  const read = await readPdfRange(file, { from: 0 });
  assert.ok(read.ok);
  return read.picturesPlaced;
};
const placed = (pages: readonly object[]) =>
  placedIn(
    doc(
      pages.map((page) => ({ ...page, resources: `${PICTURE} ${PLAIN}` })),
      { objs },
    ),
  );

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
  assert.deepEqual(await placed(pages), [
    { page: 0, matrix: UPRIGHT, seen: [0, 0, 600, 800] },
    { page: 1, matrix: [0, 800, -600, 0, 600, 0], seen: [10, 0, 500, 800] },
    { page: 2, matrix: UPRIGHT, seen: [0, 0, 600, 400] },
    { page: 3, matrix: UPRIGHT, seen: [0, 0, 600, 800] },
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("nothing is told of a picture that may be hidden or covered", async () => {
  const over = (annotation: string) => ({ content: WHOLE, extra: `/Annots [<< /Type /Annot ${annotation} >>]` });
  const stamp = "/Subtype /Stamp /AP << /N 21 0 R >>";
  const pages = [
    // Seen: a plain graphics state, marked contents that name no layer or are over, a link, and a stamp beside it.
    { content: `/P gs /Span << >> BDC ${WHOLE} EMC` },
    { content: `/OC /L BDC EMC ${WHOLE}` },
    over("/Subtype /Link /Rect [0 0 600 800] /AP << /N 21 0 R >>"),
    { ...over(`${stamp} /Rect [0 500 600 800]`), content: "600 0 0 400 0 0 cm /I Do" },
    // Not known: a soft mask, seen through, a state nobody finds, a layer, painted over, and a stamp or a typed note on it.
    { content: `/M gs ${WHOLE}` },
    { content: `/T gs ${WHOLE}` },
    { content: `/Lost gs ${WHOLE}` },
    { content: `/OC /L BDC /Span << >> BDC EMC ${WHOLE} EMC` },
    { content: `q ${WHOLE} Q 9 9 99 99 re f` },
    over(`${stamp} /Rect [10 10 90 90]`),
    over("/Subtype /FreeText /Rect [10 10 90 90]"),
  ];
  assert.deepEqual(
    (await placed(pages))?.map(({ page }) => page),
    [0, 1, 2, 3],
  );
  // Cut out of its file, a page with more on it than links doesn't tell what that was.
  const page = `/Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${PICTURE} >> /Contents 5 0 R`;
  const bytes = indexed({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [3 0 R 4 0 R 6 0 R] /Count 3 >>",
    3: `<< ${page} >>`,
    4: `<< ${page} /Annots [<< /Type /Annot /Subtype /Link /Rect [0 0 9 9] >>] >>`,
    5: { data: WHOLE },
    6: `<< ${page} /Annots [<< /Type /Annot /Subtype /Stamp /Rect [0 0 9 9] >>] >>`,
    ...objs,
  });
  const source = { size: bytes.length, readRange: async (at: number, length: number) => bytes.slice(at, at + length) };
  for (const [at, told] of [1, 1, undefined].entries()) {
    const cut = await pageSource(source, at, { withoutPictures: true });
    assert.ok(cut.ok);
    assert.equal((await placedIn(cut.bytes))?.length, told);
  }
});
