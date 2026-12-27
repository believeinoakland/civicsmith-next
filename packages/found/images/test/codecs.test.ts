// The decoders at their contract, against independent decoders' answers carried in the fixtures: libjpeg-turbo
// through Pillow for JPEG, libtiff for CCITT, jbig2dec for JBIG2, OpenJPEG for JPEG 2000, Pillow over PngSuite for
// PNG. No expected picture is this package's own output.

import assert from "node:assert/strict";
import { test } from "node:test";
import { boundOf } from "@civicsmith/found-runtime-limits";
import * as I from "../contract.ts";
import { chunk, pngOf, pngOfRows } from "./build.ts";
import { b64, fixtureBytes, fixtureJson, padded0, sha } from "./support.ts";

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
const DCT = fixtureJson<{ provenance: string; variants: DctVariant[] }>("codecs/dct-variants.json");
const EDGES = fixtureJson<{ variants: DctVariant[] }>("codecs/dct-edges.json");
const jpeg = (name: string): Uint8Array => b64(DCT.variants.find((v) => v.name === name)!.jpeg_b64);

function segmentAt(d: Uint8Array, m: number): number {
  for (let p = 2; p + 4 <= d.length; ) {
    if (d[p] !== 0xff) {
      p++;
      continue;
    }
    if (d[p + 1] === m) return p + 4;
    if (d[p + 1] === 0xda) break;
    p += 2 + ((d[p + 2]! << 8) | d[p + 3]!);
  }
  throw new Error("no such marker");
}
const patched = (name: string, m: number, off: number, value: number): Uint8Array => {
  const d = jpeg(name);
  d[segmentAt(d, m) + off] = value;
  return d;
};

test("every decodable JPEG fixture decodes to libjpeg-turbo's samples, to the bit, turned as asked", () => {
  const ok = DCT.variants.filter((v) => v.expect === "ok");
  assert.equal(ok.length, 12);
  assert.deepEqual(
    [...new Set(ok.map((v) => v.rotate))].sort((a, b) => a! - b!),
    [0, 90, 180, 270],
  );
  for (const v of ok) {
    const out = I.decodeJpeg(jpeg(v.name), { rotate: v.rotate ?? 0 });
    assert.ok(out.ok, v.name);
    assert.deepEqual([out.width, out.height, out.comps], [v.width, v.height, v.mode === "L" ? 1 : 3], v.name);
    assert.equal(sha(out.samples), v.pillow_sha256, v.name);
  }
});

test("each sampling libjpeg upsamples fancily, restart intervals included, decodes as libjpeg does", () => {
  const seen = new Set<string>();
  for (const v of DCT.variants.filter((x) => x.expect === "ok" && x.mode === "RGB")) {
    const out = I.decodeJpeg(jpeg(v.name), { rotate: v.rotate ?? 0 });
    assert.ok(out.ok);
    seen.add(String(out.facts.sampling));
    if (v.name.includes("restart")) assert.ok(Number(out.facts.restart) > 0, v.name);
  }
  for (const s of ["1x1,1x1,1x1", "2x1,1x1,1x1", "2x2,1x1,1x1", "1x2,1x1,1x1"]) assert.ok(seen.has(s), s);
});

test("the JPEG edge fixtures (one or two chroma samples wide, one row tall, ending inside an MCU row, a restart every block) decode to libjpeg-turbo's samples", () => {
  assert.ok(EDGES.variants.length >= 30);
  for (const v of EDGES.variants) {
    const out = I.decodeJpeg(b64(v.jpeg_b64));
    assert.ok(out.ok, v.name);
    assert.deepEqual([out.width, out.height], [v.width, v.height], v.name);
    assert.equal(sha(out.samples), v.pillow_sha256, v.name);
  }
});

test("a JPEG the decoder does not decode is refused by its code: progressive, arithmetic-coded, four components, cut short", () => {
  for (const v of DCT.variants.filter((x) => x.expect !== "ok")) {
    const out = I.decodeJpeg(jpeg(v.name), { rotate: v.rotate ?? 0 });
    assert.equal(out.ok, false, v.name);
    if (!out.ok) assert.equal(out.code, v.expect, v.name);
  }
});

test("every other JPEG refusal, each as the bytes require", () => {
  const cases: [string, Uint8Array, I.JpegOptions, I.JpegCode][] = [
    ["not a JPEG", Uint8Array.from([1, 2, 3, 4, 5]), {}, "not-a-jpeg"],
    ["12-bit precision", patched("grey-baseline", 0xc0, 0, 12), {}, "unsupported-precision"],
    [
      "lossless",
      (() => {
        const d = jpeg("grey-baseline");
        d[segmentAt(d, 0xc0) - 3] = 0xc3;
        return d;
      })(),
      {},
      "unsupported-process",
    ],
    [
      "hierarchical",
      (() => {
        const d = jpeg("grey-baseline");
        d[segmentAt(d, 0xdb) - 3] = 0xde;
        return d;
      })(),
      {},
      "unsupported-process",
    ],
    [
      "zero width",
      (() => {
        const d = patched("grey-baseline", 0xc0, 3, 0);
        d[segmentAt(d, 0xc0) + 4] = 0;
        return d;
      })(),
      {},
      "unsupported-frame",
    ],
    ["sampling 3x1", patched("rgb-444", 0xc0, 7, 0x31), {}, "unsupported-sampling"],
    ["a missing quantisation table", patched("grey-baseline", 0xc0, 8, 3), {}, "corrupt"],
    ["three components expected of a grey file", jpeg("grey-baseline"), { expectComps: 3 }, "component-mismatch"],
    ["no colour transform declared of a JFIF file", jpeg("rgb-444"), { colorTransform: 0 }, "color-transform-conflict"],
    ["the entropy data cut", jpeg("rgb-420-h2v2").subarray(0, 600), {}, "truncated"],
    ["no SOS", jpeg("grey-baseline").subarray(0, 120), {}, "truncated"],
    ["a restart interval cut short", jpeg("rgb-420-restart-cjpeg").subarray(0, 900), {}, "truncated"],
    [
      "a restart marker out of order",
      (() => {
        const d = jpeg("rgb-420-restart-cjpeg");
        let p = segmentAt(d, 0xda);
        while (!(d[p] === 0xff && d[p + 1] === 0xd0)) p++;
        d[p + 1] = 0xd5;
        return d;
      })(),
      {},
      "corrupt",
    ],
    ["a turn that is not a quarter turn", jpeg("grey-baseline"), { rotate: 45 }, "unsupported-rotation"],
  ];
  for (const [label, d, opts, code] of cases) {
    const out = I.decodeJpeg(d, opts);
    assert.equal(out.ok, false, label);
    if (!out.ok) assert.equal(out.code, code, label);
  }
  // A turn that is not a quarter turn is judged after the data: damaged data answers as damaged.
  const cut = I.decodeJpeg(jpeg("rgb-420-h2v2").subarray(0, 600), { rotate: 45 });
  assert.ok(!cut.ok && cut.code === "truncated");
});

test("the caller's declarations that agree with the file decode as without them", () => {
  const v = DCT.variants.find((x) => x.name === "rgb-444")!;
  const out = I.decodeJpeg(jpeg(v.name), { expectComps: 3, colorTransform: 1 });
  assert.ok(out.ok && sha(out.samples) === v.pillow_sha256);
  const g = DCT.variants.find((x) => x.name === "grey-baseline")!;
  const grey = I.decodeJpeg(jpeg(g.name), { expectComps: 1, colorTransform: 0 });
  assert.ok(grey.ok && sha(grey.samples) === g.pillow_sha256);
});

test("an Adobe file with no transform decodes untransformed, as libjpeg decodes it", () => {
  const v = DCT.variants.find((x) => x.name === "rgb-adobe-no-transform")!;
  const out = I.decodeJpeg(jpeg(v.name));
  assert.ok(out.ok && sha(out.samples) === v.pillow_sha256);
});

test("a Huffman table libjpeg refuses is refused corrupt when the scan uses it", () => {
  // A DHT whose counts overflow the code space: sixteen 1-bit codes.
  const d = jpeg("grey-baseline");
  const at = segmentAt(d, 0xc4);
  for (let i = 0; i < 16; i++) d[at + 1 + i] = i === 0 ? 3 : 0;
  const out = I.decodeJpeg(d);
  assert.ok(!out.ok && out.code === "corrupt");
});

// ---- the frame ceilings ----

test("a JPEG declaring more pixels than the ceiling is refused from its frame, with the size and the ceiling's code", () => {
  const max = boundOf("image", "pixels");
  const working = boundOf("image", "working_set");
  const d = jpeg("grey-baseline");
  const at = segmentAt(d, 0xc0);
  for (const [w, h, key] of [
    [60000, 60000, "limit.image.pixels"],
    [12000, 10001, "limit.image.pixels"],
    [12000, 10000, "limit.image.working_set"],
    [7000, 8000, null],
  ] as const) {
    const b = Uint8Array.from(d);
    b[at + 1] = h >> 8;
    b[at + 2] = h & 255;
    b[at + 3] = w >> 8;
    b[at + 4] = w & 255;
    const out = I.decodeJpeg(b);
    assert.equal(out.ok, false);
    if (!out.ok) {
      if (key === "limit.image.pixels") {
        assert.deepEqual([out.code, out.key, out.size], ["image-too-large", key, w * h]);
        assert.ok(w * h > max);
      } else if (key === "limit.image.working_set") {
        // Under the pixels ceiling, a frame decoded whole is over the working set: refused before its buffer is sized.
        assert.deepEqual([out.code, out.key, out.size, out.bound], ["image-too-large", key, w * h, working]);
        assert.ok(w * h <= max);
      } else assert.equal(out.code, "truncated", "within the ceilings the frame is read, and its data ends");
    }
  }
});

// ---- CCITT ----

type CcittVariant = {
  name: string;
  coding: string;
  K: number;
  columns: number;
  rows: number;
  byteAlign: boolean;
  data_b64: string;
  rows_expected: number;
  libtiff_sha256: string;
};
const CCITT = fixtureJson<{ provenance: string; variants: CcittVariant[] }>("codecs/ccitt-variants.json");
const ccittOpts = (v: CcittVariant, over: Partial<I.CcittOptions> = {}): I.CcittOptions => ({
  k: v.K,
  columns: v.columns,
  rows: v.rows,
  byteAlign: v.byteAlign,
  ...over,
});

test("every CCITT fixture (Group 4, Group 3, byte-aligned) decodes to libtiff's picture, row for row", () => {
  const codings = new Set(CCITT.variants.map((v) => `${v.coding}:${v.K}:${v.byteAlign}`));
  assert.deepEqual([...codings].sort(), ["group3:0:false", "group4:-1:false", "tiff_ccitt:0:true"]);
  for (const v of CCITT.variants) {
    const out = I.decodeCcitt(b64(v.data_b64), ccittOpts(v));
    assert.ok(out.ok, v.name);
    assert.equal(out.rowsDecoded, v.rows_expected, v.name);
    assert.equal(sha(padded0(out.packed, v.columns, out.rowsDecoded)), v.libtiff_sha256, v.name);
  }
});

test("CCITT mixed mode is refused, and a stream whose rows never end is refused corrupt", () => {
  const v = CCITT.variants.find((x) => x.coding === "group3")!;
  for (const k of [1, 2, 4]) {
    const out = I.decodeCcitt(b64(v.data_b64), ccittOpts(v, { k }));
    assert.ok(!out.ok && out.code === "corrupt" && out.detail === "mixed-mode");
  }
  const bits = "0000010".repeat(400);
  const data = new Uint8Array(Math.ceil(bits.length / 8));
  for (let i = 0; i < bits.length; i++) if (bits[i] === "1") data[i >> 3]! |= 0x80 >> (i & 7);
  const out = I.decodeCcitt(data, { k: -1, columns: 64, rows: 4, byteAlign: false });
  assert.ok(!out.ok && out.code === "corrupt");
});

test("a CCITT stream ending early answers the rows decoded, each libtiff's, and invents none", () => {
  const v = CCITT.variants.find((x) => x.name === "scan-page-group4")!;
  const whole = I.decodeCcitt(b64(v.data_b64), ccittOpts(v));
  assert.ok(whole.ok);
  const rb = Math.ceil(v.columns / 8);
  for (const cut of [20000, 42398, 84000]) {
    const out = I.decodeCcitt(b64(v.data_b64).subarray(0, cut), ccittOpts(v));
    assert.ok(out.ok && out.rowsDecoded > 0 && out.rowsDecoded < v.rows);
    assert.deepEqual(out.packed, whole.packed.subarray(0, out.rowsDecoded * rb));
  }
  const none = I.decodeCcitt(new Uint8Array(0), { k: -1, columns: 100, rows: 10, byteAlign: false });
  assert.ok(none.ok && none.rowsDecoded === 0 && none.packed.length === 0);
});

test("CCITT rows not declared: every row the data holds", () => {
  for (const v of CCITT.variants.filter((x) => x.coding === "group4")) {
    const out = I.decodeCcitt(b64(v.data_b64), ccittOpts(v, { rows: 0 }));
    assert.ok(out.ok && out.rowsDecoded === v.rows_expected, v.name);
  }
});

test("a CCITT picture past the edge or pixel ceiling is refused from its parameters", () => {
  const big = I.decodeCcitt(new Uint8Array(8000), { k: -1, columns: 60000, rows: 60000, byteAlign: false });
  assert.ok(!big.ok && big.code === "image-too-large" && big.key === "limit.image.pixels");
  const wide = I.decodeCcitt(new Uint8Array(10), { k: -1, columns: 70000, rows: 1, byteAlign: false });
  assert.ok(!wide.ok && wide.code === "image-too-large" && wide.key === "limit.image.edge");
});

test("CCITT rows not declared are held to the edge ceiling as well as the pixel ceiling", () => {
  // All-ones Group 4 data codes a vertical-0 row each bit: 20,000 bytes would read 160,000 rows of 8 columns.
  const edge = boundOf("image", "edge");
  const out = I.decodeCcitt(new Uint8Array(20000).fill(0xff), { k: -1, columns: 8, rows: 0, byteAlign: false });
  assert.ok(!out.ok && out.code === "image-too-large" && out.key === "limit.image.edge");
  assert.ok(!out.ok && out.size === edge + 1 && out.bound === edge);
  const under = I.decodeCcitt(new Uint8Array(1000).fill(0xff), { k: -1, columns: 8, rows: 0, byteAlign: false });
  assert.ok(under.ok && under.rowsDecoded === 8000);
});

// ---- JBIG2 ----

type Jbig2Variant = {
  name: string;
  features: string[];
  expect: string;
  stream_b64: string;
  globals_b64: string | null;
  width: number;
  height: number;
  jbig2dec_sha256: string;
  construction_sha256?: string;
  pdf_samples_sha256: string;
};
const JB = fixtureJson<{ variants: Jbig2Variant[] }>("codecs/jbig2-variants.json");
const JB_FEATURE: Readonly<Record<string, I.Jbig2Feature>> = {
  "colour extension": "colour-extension",
  "12 adaptive-template pixels": "extended-template",
  "reused bitmap coding contexts": "reused-contexts",
  "Huffman-coded refinement": "huffman-refinement",
  "a necessary extension segment": "necessary-extension",
  "segment type": "segment-type",
  "several pages": "several-pages",
  "no page": "no-page",
};

// jbig2dec's digest covers its own row padding, so it is compared as it is only where rows have none; everywhere, the
// picture complemented as a PDF's samples are, padding cleared, is compared with the fixture's digest of the same.
function pdfSamples(packed: Uint8Array, w: number, h: number): Uint8Array {
  const rb = Math.ceil(w / 8);
  const mask = w % 8 ? (0xff << (8 - (w % 8))) & 0xff : 0xff;
  const out = packed.map((b) => ~b & 0xff);
  for (let y = 0; y < h; y++) out[y * rb + rb - 1]! &= mask;
  return out;
}
const jbDecode = (v: Jbig2Variant) => I.decodeJbig2(b64(v.stream_b64), v.globals_b64 ? b64(v.globals_b64) : null);

test("every decodable JBIG2 fixture decodes to jbig2dec's picture, pixel for pixel", () => {
  const ok = JB.variants.filter((v) => v.expect === "ok");
  assert.deepEqual([ok.length, JB.variants.length - ok.length], [94, 14]);
  for (const v of ok) {
    const out = jbDecode(v);
    assert.ok(out.ok, v.name);
    assert.deepEqual([out.width, out.height], [v.width, v.height], v.name);
    assert.equal(out.packed.length, Math.ceil(v.width / 8) * v.height, v.name);
    if (v.width % 8 === 0) assert.equal(sha(out.packed), v.construction_sha256 ?? v.jbig2dec_sha256, v.name);
    assert.equal(sha(pdfSamples(out.packed, v.width, v.height)), v.pdf_samples_sha256, v.name);
  }
});

test("what JBIG2 cannot decode is refused naming the feature and the segment, every feature driven", () => {
  const driven = new Set<string>();
  for (const v of JB.variants.filter((x) => x.expect !== "ok")) {
    const out = jbDecode(v);
    assert.equal(out.ok, false, v.name);
    if (out.ok) continue;
    assert.equal(out.code, v.expect, v.name);
    if (out.code === "unsupported") {
      assert.equal(out.feature, JB_FEATURE[v.name.slice("unsupported:".length)], v.name);
      driven.add(String(out.feature));
      if (out.feature !== "no-page") assert.equal(typeof out.facts?.segment_type, "number", v.name);
    }
  }
  assert.deepEqual([...driven].sort(), Object.values(JB_FEATURE).sort());
});

test("a JBIG2 stream cut short is refused truncated, never padded into a picture", () => {
  const page = JB.variants.find((v) => v.name === "ordinance-page-2")!;
  const s = b64(page.stream_b64);
  for (const cut of [s.length >> 1, s.length - 40, 45]) {
    const out = I.decodeJbig2(s.subarray(0, cut), page.globals_b64 ? b64(page.globals_b64) : null);
    assert.ok(!out.ok && out.code === "truncated", String(cut));
  }
});

test("a JBIG2 page declaring 16,000 x 16,000 in 30 bytes is refused from its page information", () => {
  const page = Uint8Array.from([
    0, 0, 0, 0, 0x30, 0, 1, 0, 0, 0, 19, 0, 0, 0x3e, 0x80, 0, 0, 0x3e, 0x80, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ]);
  const out = I.decodeJbig2(page);
  assert.ok(!out.ok && out.code === "image-too-large" && out.key === "limit.image.pixels");
});

// ---- JPEG 2000 ----

type JpxVariant = {
  name: string;
  expect: string;
  data_b64: string;
  width: number;
  height: number;
  comps: number;
  opj_sha256: string;
};
const JPX = fixtureJson<{ variants: JpxVariant[] }>("codecs/jpx-variants.json");
const JPX_PAGES = fixtureJson<{ pages: (JpxVariant & { args: string[] })[] }>("codecs/jpx-pages.json");

test("every decodable JPEG 2000 fixture decodes to OpenJPEG's samples, to the bit: both wavelets, colour transforms, progressions, tiles", () => {
  const ok = JPX.variants.filter((v) => v.expect === "ok");
  assert.ok(ok.length >= 110);
  const seen = new Set<string>();
  for (const v of ok) {
    const out = I.decodeJpx(b64(v.data_b64));
    assert.ok(out.ok, v.name);
    assert.deepEqual([out.width, out.height, out.comps], [v.width, v.height, v.comps], v.name);
    assert.equal(sha(out.samples), v.opj_sha256, v.name);
    seen.add(`${out.facts.transform}/${out.facts.progression}`);
  }
  for (const s of ["5/3/LRCP", "9/7/LRCP"]) assert.ok(seen.has(s), s);
});

test("what JPEG 2000 cannot decode is refused by its code, an unsupported one naming its feature", () => {
  const refused = JPX.variants.filter((v) => v.expect !== "ok");
  assert.ok(refused.length >= 10);
  const features = new Set<string>(["high-throughput", "palette", "sycc", "extended-capability", "packed-headers"]);
  for (const v of refused) {
    const out = I.decodeJpx(b64(v.data_b64));
    assert.equal(out.ok, false, v.name);
    if (out.ok) continue;
    assert.equal(out.code, v.expect, v.name);
    if (out.code === "unsupported") assert.ok(features.has(String(out.feature)), v.name);
  }
});

test("JPEG 2000 pages past the whole-plane working set decode line by line, to OpenJPEG's bit", () => {
  for (const p of JPX_PAGES.pages) {
    const out = I.decodeJpx(b64(p.data_b64));
    assert.ok(out.ok, p.name);
    assert.equal(sha(out.samples), p.opj_sha256, p.name);
  }
});

const be16 = (v: number): number[] => [v >> 8, v & 255];
const be32 = (v: number): number[] => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];

// A codestream's main header and one tile-part, declaring a single-tile grey picture in 8 bytes of data: `levels`
// decomposition levels, precincts of 2^pp (whole-tile when pp is null).
function codestream(o: {
  size?: number;
  w?: number;
  h?: number;
  levels?: number;
  pp?: number | null;
  cblk?: number;
  layers?: number;
  style?: number;
  orders?: number;
  body?: Uint8Array;
}) {
  const { size = 0, levels = 5, pp = null, cblk = 4, layers = 1, style = 0, orders = 0 } = o;
  const body = o.body ?? Uint8Array.of(0x80, 0, 0, 0, 0, 0, 0, 0);
  const w = o.w ?? size;
  const h = o.h ?? size;
  const siz = [
    0,
    0,
    ...be32(w),
    ...be32(h),
    ...be32(0),
    ...be32(0),
    ...be32(w),
    ...be32(h),
    ...be32(0),
    ...be32(0),
    ...be16(1),
    7,
    1,
    1,
  ];
  const cod = [pp === null ? 0 : 1, 0, ...be16(layers), 0, levels, cblk, cblk, style, 1];
  if (pp !== null) for (let r = 0; r <= levels; r++) cod.push((pp << 4) | pp);
  const qcd = [0x40];
  for (let i = 0; i < 1 + 3 * levels; i++) qcd.push(8 << 3);
  const marker = (m: number, body: number[]) => [...be16(m), ...be16(body.length + 2), ...body];
  // As many markers as they take, of 9,000 each.
  const poc = Array.from({ length: Math.ceil(orders / 9000) }, (_, i) =>
    marker(
      0xff5f,
      Array.from({ length: Math.min(9000, orders - 9000 * i) }, () => [0, 0, ...be16(layers), 33, 1, 0]).flat(),
    ),
  );
  const sot = [...be16(0xff90), ...be16(10), ...be16(0), ...be32(14 + body.length), 0, 1];
  return Uint8Array.from(
    [
      be16(0xff4f),
      marker(0xff51, siz),
      marker(0xff52, cod),
      marker(0xff5c, qcd),
      ...poc,
      sot,
      be16(0xff93),
      [...body],
      be16(0xffd9),
    ].flat(),
  );
}

test("a JPEG 2000 file whose packets never end, or name themselves again and again, or count without end is refused", () => {
  const detail = (d: Uint8Array): string | undefined => {
    const out = I.decodeJpx(d);
    return out.ok ? "decoded" : out.detail;
  };
  assert.equal(detail(codestream({ size: 64, levels: 0, body: Uint8Array.of(0xc0) })), "packet-header-runs-out");
  assert.equal(detail(codestream({ size: 100, levels: 0, layers: 60_000, orders: 9000 })), "packet-orders-repeat");
  assert.equal(detail(codestream({ size: 64, levels: 0, orders: 260_000 })), "header-entries");
  // Each packet gives its one block 164 passes, each a segment of its own of no bytes.
  const bits = `1111111111111111110${"000".repeat(164)}`;
  const packet = (s: string): number[] => (s.match(/.{1,8}/g) ?? []).map((x) => Number.parseInt(x.padEnd(8, "0"), 2));
  const first = packet(`1${bits}`);
  const next = packet(bits);
  const body = new Uint8Array(first.length + 7999 * next.length);
  body.set(first);
  for (let i = 0; i < 7999; i++) body.set(next, first.length + i * next.length);
  assert.equal(detail(codestream({ size: 64, levels: 0, layers: 8000, style: 4, body })), "code-block-segments");
});

test("a JBIG2 file of a few KB whose bitmaps come to more than a Worker holds, or are drawn without end, is refused", () => {
  const be32 = (v: number) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const seg = (n: number, type: number, data: number[], refs: number[] = []) => [
    ...be32(n),
    type,
    refs.length << 5,
    ...refs,
    1,
    ...be32(data.length),
    ...data,
  ];
  const page = (w: number, h: number) =>
    seg(0, 48, [...be32(w), ...be32(h), ...be32(0), ...be32(0), 0, h === 2 ** 32 - 1 ? 0x80 : 0, 0]);
  // A blank picture, coded as one bit a row.
  const blank = (n: number, type: number, w: number, h: number, y = 0) =>
    seg(n, type, [...be32(w), ...be32(h), ...be32(0), ...be32(y), 0, 1, ...Array(Math.ceil(h / 8) + 4).fill(255)]);
  const decode = (...parts: number[][]) => {
    const out = I.decodeJbig2(Uint8Array.from(parts.flat()));
    return out.ok ? "decoded" : out.detail;
  };
  // A letter page at 600 points an inch, drawn on twice.
  assert.equal(decode(page(5100, 6600), blank(1, 38, 5100, 6600), blank(2, 38, 5100, 6600)), "decoded");
  assert.equal(decode(page(100, 100), ...[1, 2, 3, 4, 5].map((n) => blank(n, 36, 4000, 5000))), "bitmaps-held");
  const often = Array.from({ length: 40 }, (_, i) => blank(i + 1, 38, 4000, 4000));
  assert.equal(decode(page(4000, 4000), ...often), "points-drawn");
  // One in 60 stripes, whose height only they tell, is a sound one.
  const stripes = Array.from({ length: 60 }, (_, i) => blank(i + 1, 38, 5100, 110, 110 * i));
  const tall = I.decodeJbig2(Uint8Array.from([page(5100, 2 ** 32 - 1), ...stripes].flat()));
  assert.deepEqual(tall.ok && [tall.width, tall.height], [5100, 6600]);
  // A grid of 2 ** 64 places for a single pattern.
  const pattern = seg(1, 16, [0, 1, 1, ...be32(0), ...Array(20).fill(255)]);
  const grid = [...be32(2 ** 32 - 1), ...be32(2 ** 32 - 1), ...be32(0), ...be32(0), 1, 0, 1, 0];
  const halftone = seg(2, 22, [...be32(8), ...be32(8), ...be32(0), ...be32(0), 0, 0, ...grid, 255, 255, 255], [1]);
  assert.equal(decode(page(8, 8), pattern, halftone), "points-drawn");
});

test("JPEG 2000 codestreams of a few hundred bytes declaring millions of precincts are refused from the header", () => {
  const objects = boundOf("image", "retained_objects");
  for (const [size, pp] of [
    [500, 1],
    [1000, 1],
    [2000, 1],
    [1500, 0],
  ] as const) {
    const d = codestream({ size, pp });
    assert.ok(d.length < 200);
    const out = I.decodeJpx(d);
    assert.ok(!out.ok && out.code === "image-too-large", `${size}/${pp}`);
    if (!out.ok) {
      assert.equal(out.key, "limit.image.retained_objects");
      assert.ok(out.size! > objects);
    }
  }
});

test("the retained-objects ceiling counts precincts and code-blocks; whole-tile precincts and the pixel and edge ceilings", () => {
  const objects = boundOf("image", "retained_objects");
  const edge = boundOf("image", "edge");
  const lone = (size: number) => I.decodeJpx(codestream({ size, levels: 0, pp: 1, cblk: 0 }));
  const over = lone(708);
  assert.ok(!over.ok && over.code === "image-too-large" && over.key === "limit.image.retained_objects");
  if (!over.ok) assert.equal(over.size, 1 + 2 * 354 * 354);
  assert.ok(1 + 2 * 353 * 353 <= objects);
  const within = lone(200);
  assert.ok(within.ok || within.code !== "image-too-large");
  const plain = I.decodeJpx(codestream({ size: 500 }));
  assert.ok(plain.ok || plain.code !== "image-too-large");
  const layered = I.decodeJpx(codestream({ size: 100, layers: 65535 }));
  assert.ok(!layered.ok && layered.key === "limit.image.retained_objects");
  const twelve = I.decodeJpx(codestream({ size: 100, layers: 12 }));
  assert.ok(twelve.ok || twelve.code !== "image-too-large");
  const huge = I.decodeJpx(codestream({ size: 11000 }));
  assert.ok(!huge.ok && (huge.key === "limit.image.pixels" || huge.key === "limit.image.working_set"));
  const wide = I.decodeJpx(codestream({ w: edge + 1, h: 1 }));
  assert.ok(!wide.ok && wide.key === "limit.image.edge" && wide.size === edge + 1);
  const atEdge = I.decodeJpx(codestream({ w: edge, h: 1 }));
  assert.ok(atEdge.ok || atEdge.code !== "image-too-large");
});

// ---- PNG ----

type PngSuiteRow = {
  name: string;
  expect: string;
  width: number;
  height: number;
  comps: number;
  pillow_sha256: string;
  colour_type: number;
  bit_depth: number;
  feature?: string;
};
const PNG = fixtureJson<{ suite: PngSuiteRow[]; variants: (PngSuiteRow & { data_b64: string })[] }>(
  "codecs/png-variants.json",
);

test("every PngSuite image the decoder decodes is Pillow's samples, to the bit; every colour type at every depth", async () => {
  const types = new Set<string>();
  let decoded = 0;
  for (const r of PNG.suite.filter((x) => x.expect === "ok")) {
    const out = await I.decodePng(fixtureBytes(`codecs/pngsuite/${r.name}`));
    assert.ok(out.ok, r.name);
    assert.deepEqual([out.width, out.height, out.comps], [r.width, r.height, r.comps], r.name);
    assert.equal(sha(out.samples), r.pillow_sha256, r.name);
    types.add(`${r.colour_type}/${r.bit_depth}`);
    decoded++;
  }
  assert.ok(decoded > 100);
  for (const t of [
    "0/1",
    "0/2",
    "0/4",
    "0/8",
    "0/16",
    "2/8",
    "2/16",
    "3/1",
    "3/2",
    "3/4",
    "3/8",
    "4/8",
    "4/16",
    "6/8",
    "6/16",
  ])
    assert.ok(types.has(t), t);
});

test("transparency over white, tRNS keys, a palette's alphas and several IDAT chunks decode to Pillow's samples", async () => {
  for (const v of PNG.variants.filter((x) => x.expect === "ok")) {
    const out = await I.decodePng(b64(v.data_b64));
    assert.ok(out.ok, v.name);
    assert.equal(sha(out.samples), v.pillow_sha256, v.name);
  }
});

test("an interlaced PNG is refused unsupported from its header; each of the suite's damaged files by the code it states", async () => {
  const damaged = PNG.suite.filter((x) => x.expect !== "ok" && x.name.endsWith(".png"));
  assert.deepEqual([...new Set(damaged.map((r) => r.expect))].sort(), ["corrupt", "not-a-png", "unsupported"]);
  for (const r of damaged) {
    const out = await I.decodePng(fixtureBytes(`codecs/pngsuite/${r.name}`));
    assert.equal(out.ok, false, r.name);
    if (out.ok) continue;
    assert.equal(out.code, r.expect, r.name);
    if (r.expect === "unsupported") assert.equal(out.feature, r.feature, r.name);
  }
});

test("a PNG with a critical chunk the standard does not define is refused unsupported, naming the feature", async () => {
  const png = pngOf(2, 2, 0, () => 7, { before: chunk("ABCD", [1, 2, 3]) });
  const out = await I.decodePng(png);
  assert.ok(!out.ok && out.code === "unsupported" && out.feature === "unknown-critical-chunk");
  // An ancillary chunk (its first letter lower case) is passed over.
  const ancillary = await I.decodePng(pngOf(2, 2, 0, () => 7, { before: chunk("abCD", [1, 2, 3]) }));
  assert.ok(ancillary.ok && ancillary.samples.every((v) => v === 7));
});

test("image data past the frame is refused, not ignored; data that ends at the frame decodes", async () => {
  const rows = Uint8Array.from([0, 7, 7, 0, 7, 7]);
  const whole = await I.decodePng(pngOfRows(2, 2, 0, rows));
  assert.ok(whole.ok && whole.samples.every((v) => v === 7));
  const past = await I.decodePng(pngOfRows(2, 2, 0, Uint8Array.from([...rows, 0, 9, 9])));
  assert.ok(!past.ok && past.code === "corrupt" && past.detail === "image-data-past-frame");
});

test("a truncated PNG is refused wherever it is cut, never padded into a picture", async () => {
  const d = fixtureBytes("codecs/pngsuite/basn2c08.png");
  for (const n of [4, 20, 40, d.length - 20, d.length - 5]) {
    const out = await I.decodePng(d.subarray(0, n));
    assert.equal(out.ok, false, String(n));
  }
});

test("a PNG past the pixel, edge, chunk or working-set ceiling is refused from its header", async () => {
  const base = fixtureBytes("codecs/pngsuite/basn0g08.png");
  const sized = (w: number, h: number): Uint8Array => {
    const b = Uint8Array.from(base);
    const dv = new DataView(b.buffer);
    dv.setUint32(16, w);
    dv.setUint32(20, h);
    let c = -1;
    for (let i = 12; i < 29; i++) {
      c ^= b[i]!;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    dv.setUint32(29, (c ^ -1) >>> 0);
    return b;
  };
  const edge = await I.decodePng(sized(70000, 1));
  assert.ok(!edge.ok && edge.key === "limit.image.edge");
  const pixels = await I.decodePng(sized(12000, 10001));
  assert.ok(!pixels.ok && pixels.key === "limit.image.pixels");
  const working = await I.decodePng(sized(10000, 10000));
  assert.ok(!working.ok && working.key === "limit.image.working_set");
});

test("bytes that are not a PNG are refused not-a-png", async () => {
  for (const d of [new Uint8Array(0), Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9])]) {
    const out = await I.decodePng(d);
    assert.ok(!out.ok && out.code === "not-a-png");
  }
});
