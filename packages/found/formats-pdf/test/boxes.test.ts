// Each page's media box, inherited and never a default, and the per-image unread marker.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "./support/contract.ts";

import { build, doc } from "./support/pdf.ts";

const IMG = {
  dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8",
  data: "\x80",
};
const box = (mediaBox: any, rotate: any = 0) => ({
  mediaBox,
  w: mediaBox[2] - mediaBox[0],
  h: mediaBox[3] - mediaBox[1],
  rotate,
});

test("pageBoxes gives each page's MediaBox, each distinct box once, indexed by page", async () => {
  const r = await readPdf(
    doc([
      { content: "" },
      { content: "", box: "/MediaBox [0 0 612 792]" },
      { content: "" },
      { content: "", box: "/MediaBox [-9 -9 621 801]" },
      { content: "", box: "/MediaBox [600 800 0 0]" },
      { content: "", box: "/MediaBox [0 0 600 800] /CropBox [10 10 300 400]" },
    ]),
  );
  assert.deepEqual(r.pageBoxes, {
    boxes: [box([0, 0, 600, 800]), box([0, 0, 612, 792]), box([-9, -9, 621, 801])],
    ofPage: [0, 1, 0, 2, 0, 0],
  });
  assert.deepEqual(Object.keys(r.pageBoxes.boxes[0]).sort(), ["h", "mediaBox", "rotate", "w"]);
});

test("MediaBox and /Rotate are inherited; rotate is normalised to 0/90/180/270, 0 when absent, null otherwise", async () => {
  const r = await readPdf(
    doc(
      [
        { content: "", box: "" },
        { content: "", box: "/Rotate 90" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate -90" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate 450" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate 45" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate /Ninety" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate 0" },
        { content: "", box: "/MediaBox [0 0 100 200] /Rotate 99 0 R" },
      ],
      { pagesExtra: "/MediaBox [0 0 500 700] /Rotate 180" },
    ),
  );
  const at = (i: any) => (r.pageBoxes.ofPage[i] === null ? null : r.pageBoxes.boxes[r.pageBoxes.ofPage[i]]);
  assert.deepEqual(at(0), box([0, 0, 500, 700], 180));
  assert.deepEqual(at(1), box([0, 0, 500, 700], 90));
  assert.deepEqual(at(2), box([0, 0, 100, 200], 270));
  assert.deepEqual(at(3), box([0, 0, 100, 200], 90));
  assert.deepEqual(at(4), box([0, 0, 100, 200], null));
  assert.deepEqual(at(5), box([0, 0, 100, 200], null));
  assert.deepEqual(at(6), box([0, 0, 100, 200], 0));
  assert.deepEqual(at(7), box([0, 0, 100, 200], 0)); // a dangling reference is null, and a null /Rotate is absent
  const none = await readPdf(doc([{ content: "", box: "" }]));
  assert.deepEqual(none.pageBoxes, { boxes: [], ofPage: [null] });
});

test("an unreadable box is null for its page, never a default; the nearest definition decides; null only with no pages", async () => {
  const r = await readPdf(
    doc(
      [
        { content: "", box: "/MediaBox [0 0 600]" },
        { content: "", box: "/MediaBox [0 0 0 800]" },
        { content: "", box: "/MediaBox [0 0 600 800 1]" },
        { content: "", box: "/MediaBox [0 0 (600) 800]" },
        { content: "", box: "/MediaBox 99 0 R" },
        { content: "", box: "/MediaBox [0 0 600 0]" },
        { content: "", box: "/MediaBox [0 0 600 800]" },
      ],
      { pagesExtra: "/MediaBox [0 0 300 400]" },
    ),
  );
  assert.deepEqual(r.pageBoxes, { boxes: [box([0, 0, 600, 800])], ofPage: [null, null, null, null, null, null, 0] });
  const empty = await readPdf(build({ 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] >>" }));
  assert.equal(empty.pageBoxes, null);
  // an encrypted document's boxes are numbers, never encrypted: they are read
  const enc = await readPdf(
    doc([{ content: "" }], { objs: { 90: "<< /Filter /Standard /V 1 /R 2 /O (o) /U (u) /P -4 >>" } }),
  );
  assert.deepEqual(enc.pageBoxes, { boxes: [box([0, 0, 600, 800])], ofPage: [0] });
});

test("every painted image covering at least 0.001 of its visible page box says its content is unread", async () => {
  const res = "/Font << /F1 10 0 R >> /XObject << /I 20 0 R >>";
  const words = `BT /F1 10 Tf (${"word ".repeat(10)}) Tj ET`;
  const r = await readPdf(
    doc(
      [
        // 0: a full page, a bullet under the floor, one exactly at it (24x20 of 600x800), one half off the page
        {
          content: `q 600 0 0 800 0 0 cm /I Do Q q 5 0 0 5 1 1 cm /I Do Q q 24 0 0 20 0 0 cm /I Do Q q 100 0 0 100 -50 0 cm /I Do Q ${words}`,
          resources: res,
        },
        // 1: the visible box is the CropBox inside the MediaBox
        {
          content: `q 150 0 0 200 0 0 cm /I Do Q ${words}`,
          resources: res,
          box: "/MediaBox [0 0 600 800] /CropBox [0 0 300 400]",
        },
        // 2: no readable box: the image is still marked, its share null
        { content: `q 1 0 0 1 0 0 cm /I Do Q ${words}`, resources: res, box: "" },
        // 3: an image-only page: no_text_layer and the image's marker
        { content: "q 600 0 0 800 0 0 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" },
        // 4: a folio over an image: the image-content marker first, then the image-unread one
        { content: "q 600 0 0 400 0 0 cm /I Do Q BT /F1 10 Tf (1) Tj ET", resources: res },
        // 5: no image
        { content: words },
      ],
      { objs: { 20: IMG } },
    ),
  );
  const mk = (page: any, rect: any, areaShare: any) => ({
    page,
    reason: "image-unread",
    font: null,
    codes: "",
    count: 0,
    rect,
    areaShare,
  });
  const unread = (i: any) => r.text.pages[i].undetermined.filter((m: any) => m.reason === "image-unread");
  assert.deepEqual(unread(0), [
    mk(0, [0, 0, 600, 800], 1),
    mk(0, [0, 0, 24, 20], 0.001),
    mk(0, [-50, 0, 50, 100], 0.0104),
  ]);
  assert.deepEqual(unread(1), [mk(1, [0, 0, 150, 200], 0.25)]);
  assert.deepEqual(unread(2), [mk(2, [0, 0, 1, 1], null)]);
  assert.deepEqual(
    r.text.pages[3].undetermined.map((m: any) => m.reason),
    ["no-text-layer", "image-unread"],
  );
  assert.deepEqual(
    r.text.pages[4].undetermined.map((m: any) => m.reason),
    ["image-content-unread", "image-unread"],
  );
  assert.deepEqual(r.text.pages[5].undetermined, []);
  // each marker's rect IS its placement's rect, the same image {page, rect} reference
  for (const m of r.text.undetermined.filter((x: any) => x.reason === "image-unread")) {
    assert.ok(r.images.some((im: any) => im.page === m.page && JSON.stringify(im.rect) === JSON.stringify(m.rect)));
  }
  assert.deepEqual(
    r.text.undetermined,
    r.text.pages.flatMap((p: any) => p.undetermined),
  );
  assert.equal(r.text.counts.undetermined, r.text.undetermined.length);
  assert.equal(r.text.counts.chars, r.text.document.length);
});

test("an image-unread marker is added wherever a page was walked, and none in an encrypted document", async () => {
  const n = await readPdf(
    doc(
      [
        {
          content: "q 600 0 0 800 0 0 cm /I Do Q BT /F1 10 Tf (x) Tj ET",
          resources: "/Font << /F1 10 0 R >> /XObject << /I 20 0 R >>",
        },
        { content: "/Gone Do" },
      ],
      { objs: { 20: IMG } },
    ),
  );
  assert.equal(n.images, null);
  assert.deepEqual(
    n.text.undetermined.filter((m: any) => m.reason === "image-unread").map((m: any) => m.page),
    [0],
  );
  const enc = await readPdf(
    doc([{ content: "q 600 0 0 800 0 0 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" }], {
      objs: { 20: IMG, 90: "<< /Filter /Standard /V 1 /R 2 /O (o) /U (u) /P -4 >>" },
    }),
  );
  assert.deepEqual(
    enc.text.undetermined.map((m: any) => m.reason),
    ["encrypted"],
  );
});
