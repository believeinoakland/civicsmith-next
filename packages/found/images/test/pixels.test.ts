// Page and picture pixels at the contract, against the independent decoders' digests the codec fixtures carry: a
// page's image is described as the PDF reader would describe it, and its pixels' digest is compared with the
// reference decoder's.

import assert from "node:assert/strict";
import { test } from "node:test";
import { boundOf } from "@civicsmith/found-runtime-limits";
import * as I from "../contract.ts";
import { b64, device, fixtureJson, painted, sha } from "./support.ts";

type DctVariant = {
  name: string;
  rotate?: number;
  expect?: string;
  jpeg_b64: string;
  mode: string;
  width: number;
  height: number;
  pillow_sha256: string;
};
const DCT = fixtureJson<{ variants: DctVariant[] }>("codecs/dct-variants.json").variants;
const jpegOf = (name: string) => DCT.find((v) => v.name === name)!;
type CcittVariant = {
  name: string;
  K: number;
  columns: number;
  rows: number;
  byteAlign: boolean;
  data_b64: string;
  rows_expected: number;
  libtiff_sha256: string;
};
const CCITT = fixtureJson<{ variants: CcittVariant[] }>("codecs/ccitt-variants.json").variants;
type Jbig2Variant = {
  name: string;
  expect: string;
  stream_b64: string;
  globals_b64: string | null;
  width: number;
  height: number;
  pdf_samples_sha256: string;
};
const JB = fixtureJson<{ variants: Jbig2Variant[] }>("codecs/jbig2-variants.json").variants;
type JpxVariant = {
  name: string;
  expect: string;
  data_b64: string;
  width: number;
  height: number;
  comps: number;
  opj_sha256: string;
};
const JPX = fixtureJson<{ variants: JpxVariant[] }>("codecs/jpx-variants.json").variants;

const page = (images: I.PaintedImage[] | null, over: Partial<I.PageFacts> = {}): I.PageFacts => ({
  page: 0,
  rotate: 0,
  mediaBox: { w: 612, h: 792 },
  textShown: false,
  vectorMarks: false,
  inlineImage: false,
  images,
  ...over,
});

const dctImage = (v: DctVariant, over: Partial<I.PaintedImage> = {}) =>
  painted(b64(v.jpeg_b64), {
    width: v.rotate === 90 || v.rotate === 270 ? v.height : v.width,
    height: v.rotate === 90 || v.rotate === 270 ? v.width : v.height,
    filters: ["DCTDecode"],
    colorSpace: device(v.mode === "L" ? "DeviceGray" : "DeviceRGB"),
    ...over,
  });

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a scanned JPEG page is the publisher's own bytes by default, upright only on an unturned page", async () => {
  const v = jpegOf("rgb-444");
  const r = await I.pagePixels(page([dctImage(v)]));
  assert.ok(r.ok);
  assert.deepEqual(
    [r.route, r.mediaType, r.upright, r.pixelsSha256],
    ["passthrough-dct", "image/jpeg", true, undefined],
  );
  assert.deepEqual(r.bytes, b64(v.jpeg_b64));
  const turned = await I.pagePixels(page([dctImage(v)], { rotate: 90 }));
  assert.ok(turned.ok && turned.route === "passthrough-dct" && turned.upright === false && turned.rotateDeg === 90);
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a JPEG page decoded is turned by its /Rotate to Pillow's turned picture", async () => {
  for (const v of DCT.filter((x) => x.expect === "ok")) {
    const src = DCT.find((x) => x.jpeg_b64 === v.jpeg_b64 && (x.rotate ?? 0) === 0);
    const im = dctImage(
      { ...v, rotate: 0, width: src?.width ?? v.width, height: src?.height ?? v.height },
      {
        width: v.rotate === 90 || v.rotate === 270 ? v.height : v.width,
        height: v.rotate === 90 || v.rotate === 270 ? v.width : v.height,
      },
    );
    const r = await I.pagePixels(page([im], { rotate: v.rotate ?? 0 }), { decodeDct: true });
    assert.ok(r.ok, v.name);
    assert.deepEqual([r.route, r.upright, r.width, r.height], ["decoded-dct", true, v.width, v.height], v.name);
    assert.equal(r.pixelsSha256, v.pillow_sha256, v.name);
  }
});

test("a turn asked follows the page's own /Rotate, and a JPEG turned must be decoded", async () => {
  const v = jpegOf("rgb-420-h2v2");
  const r90 = jpegOf("rgb-420-rotate90");
  const r180 = jpegOf("rgb-420-rotate180");
  const turned = await I.pagePixels(page([dctImage(v)]), { turn: 90 });
  assert.ok(turned.ok && turned.route === "decoded-dct" && turned.turnedDeg === 90 && turned.rotateDeg === 0);
  assert.equal(turned.pixelsSha256, r90.pillow_sha256);
  const both = await I.pagePixels(page([dctImage(v)], { rotate: 90 }), { turn: 90 });
  assert.ok(both.ok && both.pixelsSha256 === r180.pillow_sha256 && both.rotateDeg === 90 && both.turnedDeg === 90);
  const none = await I.pagePixels(page([dctImage(v)]), { turn: 45 });
  assert.ok(none.ok && none.route === "passthrough-dct" && none.turnedDeg === 0);
});

test("a pass-through JPEG whose header disagrees with its dictionary gives no pixels", async () => {
  const v = jpegOf("rgb-444");
  const wrongSize = await I.pagePixels(page([dctImage(v, { width: v.width + 1 })]));
  assert.ok(!wrongSize.ok && wrongSize.code === "pixels-undetermined" && wrongSize.detail === "dct-unexamined");
  const wrongComps = await I.pagePixels(page([dctImage(v, { colorSpace: device("DeviceGray") })]));
  assert.ok(!wrongComps.ok && wrongComps.code === "pixels-undetermined");
  const behind = await I.pagePixels(page([dctImage(v, { filters: ["FlateDecode", "DCTDecode"] })]));
  assert.ok(!behind.ok && behind.code === "unsupported-filter");
  const progressive = DCT.find((x) => x.expect === "unsupported-process")!;
  const decoded = await I.pagePixels(page([dctImage(progressive)]), { decodeDct: true });
  assert.ok(!decoded.ok && decoded.code === "unsupported-jpeg-process" && decoded.page === 0);
  const arr = await I.pagePixels(page([dctImage(v, { decode: [1, 0, 1, 0, 1, 0] })]), { decodeDct: true });
  assert.ok(!arr.ok && arr.code === "unsupported-samples");
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a CCITT page decodes to libtiff's picture, turned by its /Rotate, behind Flate too", async () => {
  const v = CCITT.find((x) => x.name === "scan-page-group4")!;
  const im = (over: Partial<I.PaintedImage> = {}) =>
    painted(b64(v.data_b64), {
      width: v.columns,
      height: v.rows,
      filters: ["CCITTFaxDecode"],
      bitsPerComponent: 1,
      colorSpace: device("DeviceGray"),
      parms: { k: v.K, columns: v.columns, rows: v.rows },
      ...over,
    });
  const r = await I.pagePixels(page([im()]));
  assert.ok(r.ok && r.route === "decoded-ccitt-g4" && r.mediaType === "image/png");
  assert.equal(r.pixelsSha256, v.libtiff_sha256);
  const turned = await I.pagePixels(page([im()], { rotate: 270 }));
  assert.ok(turned.ok && turned.width === v.rows && turned.height === v.columns && turned.upright);
  const flate = await I.pagePixels(page([im({ filters: ["FlateDecode", "CCITTFaxDecode"] })]));
  assert.ok(flate.ok && flate.pixelsSha256 === v.libtiff_sha256);
  const other = await I.pagePixels(page([im({ filters: ["ASCIIHexDecode", "CCITTFaxDecode"] })]));
  assert.ok(!other.ok && other.code === "unsupported-filter");
  const mixed = await I.pagePixels(page([im({ parms: { k: 1, columns: v.columns } })]));
  assert.ok(!mixed.ok && mixed.code === "unsupported-filter");
  const short = await I.pagePixels(
    page([im({ height: v.rows + 10, parms: { k: -1, columns: v.columns, rows: v.rows + 10 } })]),
  );
  assert.ok(!short.ok && short.code === "truncated-image-data");
  const columns = await I.pagePixels(page([im({ parms: { k: -1, columns: v.columns - 8, rows: v.rows } })]));
  assert.ok(!columns.ok && columns.code === "pixels-undetermined" && columns.detail === "ccitt-columns");
});

test("a JBIG2 page decodes to jbig2dec's picture as a PDF's samples, with its globals", async () => {
  let n = 0;
  for (const v of JB.filter((x) => x.expect === "ok").slice(0, 40)) {
    const im = painted(b64(v.stream_b64), {
      width: v.width,
      height: v.height,
      filters: ["JBIG2Decode"],
      bitsPerComponent: 1,
      colorSpace: device("DeviceGray"),
      globals: v.globals_b64 ? b64(v.globals_b64) : null,
    });
    const r = await I.pagePixels(page([im]));
    assert.ok(r.ok && r.route === "decoded-jbig2", v.name);
    assert.equal(r.pixelsSha256, v.pdf_samples_sha256, v.name);
    n++;
  }
  assert.equal(n, 40);
  const bad = JB.find((x) => x.expect === "unsupported")!;
  const r = await I.pagePixels(
    page([painted(b64(bad.stream_b64), { width: 10, height: 10, filters: ["JBIG2Decode"], bitsPerComponent: 1 })]),
  );
  assert.ok(!r.ok && r.code === "unsupported-filter" && typeof r.feature === "string");
  const eight = await I.pagePixels(
    page([painted(b64(bad.stream_b64), { width: 10, height: 10, filters: ["JBIG2Decode"], bitsPerComponent: 8 })]),
  );
  assert.ok(!eight.ok && eight.code === "unsupported-samples");
});

test("a JPEG 2000 page decodes to OpenJPEG's samples; a /Decode array or a colour space of other meaning is refused", async () => {
  for (const v of JPX.filter((x) => x.expect === "ok").slice(0, 30)) {
    const im = painted(b64(v.data_b64), { width: v.width, height: v.height, filters: ["JPXDecode"] });
    const r = await I.pagePixels(page([im]));
    assert.ok(r.ok && r.route === "decoded-jpx", v.name);
    assert.equal(r.pixelsSha256, v.opj_sha256, v.name);
  }
  const v = JPX.find((x) => x.expect === "ok" && x.comps === 1)!;
  const base = { width: v.width, height: v.height, filters: ["JPXDecode"] };
  const dec = await I.pagePixels(page([painted(b64(v.data_b64), { ...base, decode: [1, 0] })]));
  assert.ok(!dec.ok && dec.code === "unsupported-samples");
  const cmyk = await I.pagePixels(page([painted(b64(v.data_b64), { ...base, colorSpace: device("DeviceCMYK") })]));
  assert.ok(!cmyk.ok && cmyk.code === "unsupported-samples");
  const rgb = await I.pagePixels(page([painted(b64(v.data_b64), { ...base, colorSpace: device("DeviceRGB") })]));
  assert.ok(!rgb.ok && rgb.code === "unsupported-samples");
  const size = await I.pagePixels(page([painted(b64(v.data_b64), { ...base, width: v.width + 1 })]));
  assert.ok(!size.ok && size.code === "decode-failed");
});

test("raw samples, 1-bit and 8-bit grey and RGB, become a PNG of the same samples; what they cannot show is refused", async () => {
  const grey = Uint8Array.from({ length: 6 * 4 }, (_, i) => (i * 37) & 255);
  const g = await I.pagePixels(page([painted(grey, { width: 6, height: 4, colorSpace: device("DeviceGray") })]));
  assert.ok(g.ok && g.route === "raw-samples-grey8" && g.pixelsSha256 === sha(grey));
  const rgb = Uint8Array.from({ length: 5 * 3 * 3 }, (_, i) => (i * 11) & 255);
  const c = await I.pagePixels(
    page([painted(rgb, { width: 5, height: 3, colorSpace: device("DeviceRGB"), filters: ["FlateDecode"] })]),
  );
  assert.ok(c.ok && c.route === "raw-samples-rgb8" && c.pixelsSha256 === sha(rgb));
  const bits = Uint8Array.from([0b10100000, 0b01010000]);
  const b = await I.pagePixels(
    page([painted(bits, { width: 4, height: 2, bitsPerComponent: 1, colorSpace: device("DeviceGray") })]),
  );
  assert.ok(b.ok && b.route === "raw-samples-1bit" && b.pixelsSha256 === sha(bits));
  const mask = await I.pagePixels(page([painted(bits, { width: 4, height: 2, imageMask: true })]));
  assert.ok(mask.ok && mask.pixelsSha256 === sha(bits), "a mask's 0 is where it paints, black, as grey-1's 0 is");
  const cases: [Partial<I.PaintedImage>, I.PixelsCode, string?][] = [
    [{ parms: { predictor: 2 } }, "pixels-undetermined", "tiff-predictor"],
    [{ hasSMask: true }, "pixels-undetermined", "smask"],
    [{ hasMask: true }, "pixels-undetermined", "mask"],
    [{ decode: [1, 0] }, "pixels-undetermined", "decode-array"],
    [{ colorSpace: device("DeviceCMYK") }, "unsupported-samples"],
    [{ bitsPerComponent: 4 }, "unsupported-samples"],
    [{ filters: ["LZWDecode"] }, "unsupported-filter"],
    [{ height: 10 }, "truncated-image-data"],
    [{ width: 0 }, "image-unreadable"],
  ];
  for (const [over, code, detail] of cases) {
    const r = await I.pagePixels(
      page([painted(grey, { width: 6, height: 4, colorSpace: device("DeviceGray"), ...over })]),
    );
    assert.ok(!r.ok && r.code === code, `${code} ${detail ?? ""}`);
    if (detail && !r.ok) assert.equal(r.detail, detail);
  }
});

// canon:vv43kp — A page has a text layer when something on it shows text
test("a page showing text, painting vector marks, no image, several, or an inline image is refused by name; text pages render when asked", async () => {
  const grey = new Uint8Array(24);
  const im = painted(grey, { width: 6, height: 4, colorSpace: device("DeviceGray") });
  const text = await I.pagePixels(page([im], { textShown: true }));
  assert.ok(!text.ok && text.code === "page-has-text-layer" && text.page === 0);
  const allowed = await I.pagePixels(page([im], { textShown: true }), { allowTextPage: true });
  assert.ok(allowed.ok && allowed.marks.textShown);
  const undetermined = await I.pagePixels(page([im], { textShown: null }));
  assert.ok(undetermined.ok, "an undetermined answer is not counted as text");
  const none = await I.pagePixels(page([]));
  assert.ok(!none.ok && none.code === "no-image-on-page");
  const vector = await I.pagePixels(page([], { vectorMarks: true }));
  assert.ok(!vector.ok && vector.code === "not-image-only");
  // Beside its one image, vector marks or an inline image make the image a partial frame of the page.
  const imageAndVector = await I.pagePixels(page([im], { vectorMarks: true }));
  assert.ok(!imageAndVector.ok && imageAndVector.code === "not-image-only" && imageAndVector.page === 0);
  const imageAndInline = await I.pagePixels(page([im], { inlineImage: true }));
  assert.ok(!imageAndInline.ok && imageAndInline.code === "not-image-only");
  const two = await I.pagePixels(page([im, im]));
  assert.ok(!two.ok && two.code === "multiple-images-on-page" && two.facts?.image_count === 2);
  const unwalked = await I.pagePixels(page(null, { imagesUnread: "form-unreadable" }));
  assert.ok(!unwalked.ok && unwalked.code === "page-unreadable" && unwalked.detail === "form-unreadable");
  const odd = await I.pagePixels(page([im], { rotate: null }));
  assert.ok(!odd.ok && odd.code === "page-unreadable");
  const inline = await I.pagePixels(page([painted(null, { width: 6, height: 4, inline: true })]));
  assert.ok(!inline.ok && inline.code === "image-unreadable");
});

test("an image declaring more than the pixel or edge ceiling is refused before its stream is read; at the ceiling it is read", async () => {
  let read = false;
  const im = (width: number, height: number): I.PaintedImage => ({
    ...painted(new Uint8Array(0), { width, height, colorSpace: device("DeviceGray") }),
    stream: {
      raw: () => {
        read = true;
        return new Uint8Array(0);
      },
      decoded: async () => {
        read = true;
        return new Uint8Array(0);
      },
      inflated: async () => null,
      jbig2Globals: async () => null,
    },
  });
  const big = await I.pagePixels(page([im(60000, 60000)]));
  assert.ok(!big.ok && big.code === "image-too-large" && big.key === "limit.image.pixels" && !read);
  const wide = await I.pagePixels(page([im(boundOf("image", "edge") + 1, 1)]));
  assert.ok(!wide.ok && wide.key === "limit.image.edge" && !read);
  // At the pixel ceiling, 8-bit samples are over the working set, judged before the stream is read.
  const working = boundOf("image", "working_set");
  const atPixels = await I.pagePixels(page([im(12000, 10000)]));
  assert.ok(!atPixels.ok && atPixels.key === "limit.image.working_set" && atPixels.size === 120_000_000 && !read);
  assert.ok(!atPixels.ok && atPixels.bound === working);
  // A turn makes a second copy of the samples, and is counted.
  const turned = await I.pagePixels(page([im(6000, 6000)], { rotate: 90 }));
  assert.ok(!turned.ok && turned.key === "limit.image.working_set" && turned.size === 72_000_000 && !read);
  const at = await I.pagePixels(page([im(7000, 8000)]));
  assert.ok(!at.ok && at.code === "truncated-image-data" && read);
});

test("the page's geometry states its media box and the image's resolution", async () => {
  const v = CCITT.find((x) => x.name === "scan-page-group4")!;
  const im = painted(b64(v.data_b64), {
    width: v.columns,
    height: v.rows,
    filters: ["CCITTFaxDecode"],
    bitsPerComponent: 1,
    parms: { k: v.K, columns: v.columns, rows: v.rows },
  });
  const r = await I.pagePixels(page([im], { mediaBox: { w: (v.columns / 300) * 72, h: (v.rows / 300) * 72 } }));
  assert.ok(r.ok);
  assert.deepEqual(r.geometry.dpi, { x: 300, y: 300 });
});

test("imagePixels decodes one painted image as the page would, turned as asked", async () => {
  const v = jpegOf("grey-baseline");
  const r90 = DCT.find((x) => x.jpeg_b64 === v.jpeg_b64 && x.rotate === 90);
  const pass = await I.imagePixels(dctImage(v));
  assert.ok(pass.ok && pass.route === "passthrough-dct" && pass.upright);
  if (r90) {
    const r = await I.imagePixels(dctImage(v), { rotate: 90 });
    assert.ok(r.ok && r.route === "decoded-dct" && r.pixelsSha256 === r90.pillow_sha256);
  }
});

// ---- pictures ----

type PictureExpect = {
  max_edge: number;
  grey: boolean;
  orientation: number;
  reduced_by: number;
  width: number;
  height: number;
  mode: string;
  pillow_sha256: string;
  source: { format: string; width: number; height: number };
};
type PictureFixtures = {
  pillow: string;
  variants: { name: string; b64: string; expect: PictureExpect[] }[];
  pages: { name: string; b64: string; tilt_deg: number; words: string; width: number; height: number }[];
};
const PV = fixtureJson<PictureFixtures>("codecs/picture-variants.json");
const pic = (name: string) => b64(PV.variants.find((v) => v.name === name)!.b64);

test("a picture file is Pillow's exif_transpose, convert and reduce of it, every orientation and reduction", async () => {
  assert.equal(PV.pillow, "12.3.0");
  let n = 0;
  for (const v of PV.variants.filter((x) => x.expect.length && !x.name.startsWith("photo"))) {
    for (const e of v.expect) {
      const r = await I.picturePixels(b64(v.b64), 0, { maxEdge: e.max_edge, grey: e.grey });
      assert.ok(r.ok, `${v.name} ${e.max_edge}`);
      assert.deepEqual(
        [r.route, r.orientation, r.reducedBy, r.width, r.height, r.pixelsSha256],
        ["decoded-picture", e.orientation, e.reduced_by, e.width, e.height, e.pillow_sha256],
        `${v.name} ${e.max_edge} ${e.grey}`,
      );
      assert.deepEqual(
        [r.source.format, r.source.width, r.source.height],
        [e.source.format, e.source.width, e.source.height],
      );
      n++;
    }
  }
  assert.ok(n > 50);
  for (const o of [1, 2, 3, 4, 5, 6, 7, 8]) assert.ok(PV.variants.some((v) => v.name === `orient-${o}`));
});

test("a phone photograph, 4032 x 3024 with orientation 6, is a portrait grey PNG, Pillow's pixels, carrying nothing of the file", async () => {
  const v = PV.variants.find((x) => x.name === "photo-4032x3024-o6")!;
  const e = v.expect[0]!;
  const r = await I.picturePixels(b64(v.b64), 0, { maxEdge: e.max_edge, grey: e.grey });
  assert.ok(r.ok);
  assert.deepEqual([r.width, r.height, r.orientation, r.pixelsSha256], [e.width, e.height, 6, e.pillow_sha256]);
  assert.deepEqual(r.source, { format: "jpeg", width: 4032, height: 3024, comps: 3 });
  const types: string[] = [];
  for (let o = 8; o < r.bytes.length; o += 12 + new DataView(r.bytes.buffer, r.bytes.byteOffset + o).getUint32(0))
    types.push(String.fromCharCode(...r.bytes.subarray(o + 4, o + 8)));
  assert.deepEqual(types, ["IHDR", "IDAT", "IEND"]);
});

test("a picture turned beyond its EXIF orientation is Pillow's picture turned so", async () => {
  // orient-3 is the stored picture turned 180; orient-1 turned 180 is the same pixels.
  const o3 = PV.variants.find((x) => x.name === "orient-3")!.expect.find((e) => e.max_edge === 64 && e.grey)!;
  const r = await I.picturePixels(pic("orient-1"), 0, { maxEdge: 64, grey: true, turn: 180 });
  assert.ok(r.ok && r.turnedDeg === 180);
  assert.equal(r.pixelsSha256, o3.pillow_sha256);
});

test("a picture refuses what it cannot read: not a picture, a page other than 0, a coding the decoder refuses, a frame past its ceiling", async () => {
  const not = await I.picturePixels(Uint8Array.from([1, 2, 3, 4]), 0, { maxEdge: 64 });
  assert.ok(!not.ok && not.code === "not-a-picture");
  const page1 = await I.picturePixels(pic("orient-1"), 1, { maxEdge: 64 });
  assert.ok(!page1.ok && page1.code === "no-such-page");
  const prog = await I.picturePixels(pic("refuse-progressive"), 0, { maxEdge: 64 });
  assert.ok(!prog.ok && prog.code === "unsupported-jpeg-process");
  const cmyk = await I.picturePixels(pic("refuse-cmyk"), 0, { maxEdge: 64 });
  assert.ok(!cmyk.ok && cmyk.code === "unsupported-samples");
  const cut = await I.picturePixels(pic("refuse-truncated"), 0, { maxEdge: 64 });
  assert.ok(!cut.ok && cut.code === "truncated-image-data");
  // A JPEG header declaring 16384 x 12289 colour: past the source ceiling, refused before any decode.
  const d = pic("orient-1");
  let p = 2;
  while (!(d[p] === 0xff && (d[p + 1] === 0xc0 || d[p + 1] === 0xc1))) p += 2 + ((d[p + 2]! << 8) | d[p + 3]!);
  const big = Uint8Array.from(d);
  const [w, h] = [16384, 12289];
  big[p + 5] = h >> 8;
  big[p + 6] = h & 255;
  big[p + 7] = w >> 8;
  big[p + 8] = w & 255;
  const r = await I.picturePixels(big, 0, { maxEdge: 64, grey: true });
  assert.ok(!r.ok && r.code === "image-too-large" && r.key === "limit.image.picture_source");
  const whole = await I.picturePixels(big.subarray(0, big.length), 0, { maxEdge: 100000 });
  assert.ok(!whole.ok && whole.code === "image-too-large");
});

test("preparation finds a photographed page's tilt and levels it, and hands a blank picture on unchanged", async () => {
  for (const pg of PV.pages.filter((x) => x.name.startsWith("page-tilt") || x.name.startsWith("page-combined"))) {
    const r = await I.picturePixels(b64(pg.b64), 0, { maxEdge: 4096, prepare: true });
    assert.ok(r.ok && r.prepared, pg.name);
    assert.ok(r.prepared.textFound, pg.name);
    assert.ok(
      Math.abs(Math.abs(r.prepared.tiltDeg) - Math.abs(pg.tilt_deg)) < 0.3,
      `${pg.name}: ${r.prepared.tiltDeg}`,
    );
  }
  const blank = PV.pages.find((x) => x.name === "page-blank")!;
  const r = await I.picturePixels(b64(blank.b64), 0, { maxEdge: 4096, prepare: true });
  assert.ok(r.ok && r.prepared && !r.prepared.textFound && r.prepared.scale === 1);
  const plain = await I.picturePixels(b64(blank.b64), 0, { maxEdge: 4096, grey: true });
  assert.ok(plain.ok && plain.pixelsSha256 === r.pixelsSha256, "a blank picture is handed on as it is");
});

test("the same picture and options answer the same picture", async () => {
  const a = await I.picturePixels(pic("reduce"), 0, { maxEdge: 10, grey: true });
  const b = await I.picturePixels(pic("reduce"), 0, { maxEdge: 10, grey: true });
  assert.ok(a.ok && b.ok && a.pixelsSha256 === b.pixelsSha256 && sha(a.bytes) === sha(b.bytes));
});

// ---- crop ----

test("a crop is the one image painted at exactly the cited rectangle, derived and digested; anything else is refused by name", async () => {
  const v = jpegOf("rgb-444");
  const at = (rect: readonly [number, number, number, number], over: Partial<I.PaintedImage> = {}) =>
    dctImage(v, { rect, ctm: [100, 0, 0, 50, 10, 20], ...over });
  const images = [at([10, 20, 110, 70]), at([200, 200, 300, 300], { ctm: [100, 0, 0, -100, 200, 300] })];
  const r = await I.cropImage(images, { kind: "image", ref: "x", page: 3, rect: [110, 70, 10, 20] });
  assert.ok(r.ok && r.derived && r.route === "passthrough-dct" && r.upright === true);
  assert.deepEqual(r.of, { page: 3, rect: [10, 20, 110, 70] });
  assert.equal(r.fileSha256, sha(b64(v.jpeg_b64)));
  const flipped = await I.cropImage(images, { kind: "image", ref: "x", page: 3, rect: [200, 200, 300, 300] });
  assert.ok(flipped.ok && flipped.upright === null, "a negative y-scale is not known to be upright");
  const near = await I.cropImage(images, { kind: "image", ref: "x", page: 3, rect: [10.0005, 20, 110, 70] });
  assert.ok(near.ok, "within a thousandth of a point");
  const cases: [readonly I.PaintedImage[] | null, I.CropCode, import("@civicsmith/found-passages").ImageExtent][] = [
    [images, "not-a-painted-image", { kind: "image", ref: "x", part: "word/media/image1.png" }],
    [images, "rect-required", { kind: "image", ref: "x", page: 3 }],
    [null, "page-unwalkable", { kind: "image", ref: "x", page: 3, rect: [10, 20, 110, 70] }],
    [images, "no-image-at-rect", { kind: "image", ref: "x", page: 3, rect: [0, 0, 1, 1] }],
    [[images[0]!, images[0]!], "ambiguous-rect", { kind: "image", ref: "x", page: 3, rect: [10, 20, 110, 70] }],
    [
      [at([10, 20, 110, 70], { inline: true })],
      "inline-image",
      { kind: "image", ref: "x", page: 3, rect: [10, 20, 110, 70] },
    ],
    [
      [at([10, 20, 110, 70], { filters: ["LZWDecode"] })],
      "decode-refused",
      { kind: "image", ref: "x", page: 3, rect: [10, 20, 110, 70] },
    ],
  ];
  for (const [ims, code, extent] of cases) {
    const c = await I.cropImage(ims, extent);
    assert.ok(!c.ok && c.code === code && c.derived, code);
  }
  const undetermined = await I.cropImage([at([10, 20, 110, 70], { width: v.width + 1 })], {
    kind: "image",
    ref: "x",
    page: 3,
    rect: [10, 20, 110, 70],
  });
  assert.ok(!undetermined.ok && undetermined.decoder?.code === "pixels-undetermined");
});

test("a maxEdge that is not a positive integer is the caller's defect and throws, before the bytes are read", async () => {
  for (const maxEdge of [0, -1, 1.5, Number.NaN]) {
    await assert.rejects(I.picturePixels(new Uint8Array(0), 0, { maxEdge }), TypeError, String(maxEdge));
  }
});
