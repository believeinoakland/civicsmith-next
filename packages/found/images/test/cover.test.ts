// Covering and stripping at the contract. The expectations are the reference's (Pillow over libjpeg-turbo, zlib,
// libwebp and OpenJPEG, with the cover's rectangles and block counts computed there from the geometry), never this
// package's earlier output.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { constants, crc32, deflateSync } from "node:zlib";
import { boundOf } from "@civicsmith/found-runtime-limits";
import * as I from "../contract.ts";
import { pngOf } from "./build.ts";
import {
  CASES,
  type CoverCase,
  decodeJpegAnswer,
  decodePngAnswer,
  fixture,
  j2kOfMarkers,
  jp2OfBoxes,
  jpegOfMarkers,
  jpegSegments,
  judge,
  pngChunk,
  pngChunks,
  pngDeclaring,
  pngOfChunks,
  tiffIfd0,
} from "./cover-support.ts";
import { fixtureJson } from "./support.ts";

const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const COVER_MAX_BYTES = boundOf("image", "cover_bytes");
const STRIDE = boundOf("image", "row_stride");
const CHUNKS = boundOf("image", "chunks");

const answers = new Map<string, I.Covered | I.CoverRefusal>();
async function answer(c: CoverCase): Promise<I.Covered> {
  if (!answers.has(c.file)) answers.set(c.file, await I.coverAreas(fixture(c.file), c.areas));
  const a = answers.get(c.file)!;
  if (!a.ok) throw new Error(`${c.file}: ${a.code}`);
  return a;
}
const decode = (c: CoverCase, a: I.Covered) =>
  c.format === "jpeg" ? decodeJpegAnswer(a.bytes) : decodePngAnswer(a.bytes);
const orientationOf = (c: CoverCase): number => {
  const d = fixture(c.file);
  if (c.format === "png") {
    const ex = pngChunks(d).chunks.find((k) => k.type === "eXIf");
    return ex ? (tiffIfd0(ex.body).tags[0x0112]?.value ?? 1) : 1;
  }
  const app1 = jpegSegments(d).segs.find(
    (s) => s.marker === 0xe1 && String.fromCharCode(...s.body.subarray(0, 4)) === "Exif",
  );
  return app1 ? tiffIfd0(app1.body.subarray(6)).tags[0x0112]!.value : 1;
};

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("every fixture: outside the cover the answer decodes as the reference decodes the original, inside it is the cover colour; the size is as displayed", async () => {
  assert.ok(CASES.cases.length >= 18);
  const seen = { jpeg: new Set<number>(), png: new Set<number>() };
  for (const c of CASES.cases) {
    const a = await answer(c);
    assert.deepEqual([a.format, a.width, a.height, a.covered], [c.format, c.width, c.height, c.covered], c.file);
    const j = judge(decode(c, a), c);
    assert.deepEqual([j.width, j.height], [c.width, c.height], c.file);
    assert.equal(j.outside_sha256, c.outside_sha256, c.file);
    assert.equal(j.wrong, 0, c.file);
    if (c.areas.length) assert.ok(j.inside > 0, c.file);
    seen[c.format].add(orientationOf(c));
  }
  for (const f of ["jpeg", "png"] as const)
    for (let o = 1; o <= 8; o++)
      if (f === "jpeg" || [1, 2, 4, 6, 7].includes(o)) assert.ok(seen[f].has(o), `${f} ${o}`);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("the cover is snapped outward, never inward: every pixel of every area is covered, a JPEG's in whole MCUs", async () => {
  for (const c of CASES.cases) {
    for (const [x0, y0, x1, y1] of c.areas) {
      const cx0 = Math.max(0, x0);
      const cy0 = Math.max(0, y0);
      const cx1 = Math.min(c.width, x1);
      const cy1 = Math.min(c.height, y1);
      for (let y = cy0; y < cy1; y++)
        for (let x = cx0; x < cx1; x++)
          assert.ok(
            c.cover_rects.some(([a, b, p, q]) => x >= a && x < p && y >= b && y < q),
            `${c.file} (${x},${y})`,
          );
    }
    const img = decode(c, await answer(c));
    for (const [x0, y0, x1, y1] of c.areas) {
      const x = Math.max(0, Math.min(c.width - 1, (x0 + x1) >> 1));
      const y = Math.max(0, Math.min(c.height - 1, (y0 + y1) >> 1));
      const o = (y * img.width + x) * img.comps;
      assert.deepEqual([...img.samples.subarray(o, o + img.comps)], c.cover, c.file);
    }
  }
});

test("no areas answers a copy with nothing covered, the whole decode the reference's", async () => {
  const c = CASES.cases.find((x) => x.areas.length === 0)!;
  const a = await answer(c);
  assert.equal(a.covered, 0);
  assert.equal(judge(decode(c, a), c).outside_sha256, c.outside_sha256);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a covered JPEG holds only SOI, a bare JFIF or Adobe segment, the orientation alone, the tables, one frame, one scan and EOI", async () => {
  for (const c of CASES.cases.filter((x) => x.format === "jpeg")) {
    const a = await answer(c);
    const { segs, after } = jpegSegments(a.bytes);
    assert.equal(after.length, 0, c.file);
    const kinds = segs.map((s) => s.marker);
    for (const m of kinds)
      assert.ok([0xe0, 0xee, 0xe1, 0xdb, 0xc4, 0xc0, 0xc1, 0xdd, 0xda].includes(m), `${c.file} ${m}`);
    assert.equal(kinds.filter((m) => m === 0xc0 || m === 0xc1).length, 1);
    assert.equal(kinds.filter((m) => m === 0xda).length, 1);
    assert.ok(kinds.filter((m) => m === 0xe1).length <= 1 && kinds.filter((m) => m === 0xe0).length <= 1);
    for (const s of segs) {
      if (s.marker === 0xe0) assert.deepEqual([...s.body], [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
      if (s.marker === 0xee) assert.equal(s.body.length, 12);
      if (s.marker === 0xe1) {
        assert.equal(String.fromCharCode(...s.body.subarray(0, 6)), "Exif\0\0");
        const ifd = tiffIfd0(s.body.subarray(6));
        assert.deepEqual(Object.keys(ifd.tags).map(Number), [0x0112]);
        assert.equal(ifd.next, 0, "no thumbnail");
        assert.equal(s.body.length, 6 + 26);
        assert.equal(ifd.tags[0x0112]!.value, orientationOf(c));
      }
    }
    if (orientationOf(c) === 1) assert.ok(!kinds.includes(0xe1));
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("the phone JPEG's camera, GPS, thumbnail, XMP, ICC profile, comment, second image and trailing bytes are all gone", async () => {
  const c = CASES.cases.find((x) => x.file === "phone-420-o6.jpg")!;
  const orig = fixture(c.file);
  const a = (await answer(c)).bytes;
  const { segs, after } = jpegSegments(orig);
  assert.ok(after.length > 1000);
  const has = (needle: string | Uint8Array) => Buffer.from(a).includes(Buffer.from(needle));
  for (const s of [
    "TestCam",
    "Phone One",
    "PhoneOS",
    "2026:10:08",
    "http://ns.adobe.com",
    "PersonInImage",
    "ICC_PROFILE",
    "MPF\0",
    "taken by member",
    "SEFH",
    "face-region",
  ])
    assert.ok(!has(s), s);
  const thumbAt = Buffer.from(orig).indexOf(Buffer.from([0xff, 0xd8, 0xff]), 4);
  const runs = [
    orig.subarray(thumbAt + 200, thumbAt + 264),
    after.subarray(300, 364),
    segs.find((s) => s.marker === 0xe2)!.body.subarray(100, 164),
  ];
  for (const r of runs) assert.ok(!has(r));
  assert.ok(jpegSegments(a).segs.every((s) => s.marker !== 0xe2 && s.marker !== 0xfe));
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a covered PNG holds IHDR, the orientation alone, the palette and transparency it needs, IDAT and IEND; the screenshot's text, XMP, EXIF, ICC, frames and trailer are gone", async () => {
  for (const c of CASES.cases.filter((x) => x.format === "png")) {
    const { chunks, after } = pngChunks((await answer(c)).bytes);
    assert.equal(after.length, 0, c.file);
    const types = chunks.map((k) => k.type);
    assert.equal(types[0], "IHDR");
    assert.equal(types.at(-1), "IEND");
    for (const t of types) assert.ok(["IHDR", "eXIf", "PLTE", "tRNS", "IDAT", "IEND"].includes(t), `${c.file} ${t}`);
    const ex = chunks.find((k) => k.type === "eXIf");
    if (ex) {
      const ifd = tiffIfd0(ex.body);
      assert.deepEqual(Object.keys(ifd.tags).map(Number), [0x0112]);
      assert.equal(ifd.next, 0);
      assert.equal(ifd.tags[0x0112]!.value, orientationOf(c));
    } else assert.equal(orientationOf(c), 1);
  }
  const c = CASES.cases.find((x) => x.file === "screenshot-rgba-o6.png")!;
  const orig = pngChunks(fixture(c.file));
  assert.ok(
    ["tEXt", "zTXt", "iTXt", "iCCP", "acTL", "fdAT"].every((t) => orig.chunks.some((k) => k.type === t)) &&
      orig.after.length > 100,
  );
  const a = Buffer.from((await answer(c)).bytes);
  for (const s of ["member 7", "TestCam", "PersonInImage", "XML:com.adobe.xmp", "acTL", "fcTL", "fdAT", "trailing"])
    assert.ok(!a.includes(Buffer.from(s)), s);
});

test("every cover refusal by its code, and nothing answered but the refusal", async () => {
  const reached = new Set<string>();
  const check = (r: I.Covered | I.CoverRefusal, code: string, why: string) => {
    assert.equal(r.ok, false, why);
    if (r.ok) return;
    assert.equal(r.code, code, `${why}: ${r.detail}`);
    assert.ok(!("bytes" in r));
    reached.add(r.code);
  };
  for (const f of CASES.refusals) check(await I.coverAreas(fixture(f.file), f.areas), f.code, f.file);
  const jpg = fixture("444-o3.jpg");
  for (const areas of [
    undefined,
    "x",
    [[0, 0, 10]],
    [[0, 0, 10, 10, 1]],
    [[0, 0, 0, 10]],
    [[5, 0, 4, 10]],
    [[0, 9, 10, 9]],
    [[0, 0, 1.5, 10]],
    [[0, 0, "10", 10]],
    [null],
    [
      [0, 0, 10, 10],
      [1, 2, 3],
    ],
  ])
    check(await I.coverAreas(jpg, areas), "area-malformed", JSON.stringify(areas));
  for (const areas of [[[150, 0, 200, 10]], [[0, 101, 10, 200]], [[-20, 0, 0, 10]], [[0, -9, 10, 0]]])
    check(await I.coverAreas(jpg, areas), "area-outside", JSON.stringify(areas));
  const big = new Uint8Array(COVER_MAX_BYTES + 1);
  big.set(jpg);
  check(await I.coverAreas(big, "not even areas"), "photo-too-large", "over the limit, decided on the length alone");
  assert.equal((await I.coverAreas(big.subarray(0, COVER_MAX_BYTES), [])).ok, true, "at the limit it is read");
  const notBytes = ["not bytes", null] as unknown as Uint8Array[];
  for (const b of [
    new Uint8Array(0),
    Uint8Array.from([0xff, 0xd8]),
    ...notBytes,
    Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]),
  ])
    check(await I.coverAreas(b, []), "not-a-coverable-format", String(b));
  const phone = fixture("phone-420-o6.jpg");
  const sos = jpegSegments(phone).segs.find((s) => s.marker === 0xda)!;
  const scanAt = sos.body.byteOffset - phone.byteOffset + sos.body.length;
  const bad = Uint8Array.from(phone);
  bad[scanAt + 40] = 0xff;
  bad[scanAt + 41] = 0xfe;
  check(await I.coverAreas(bad, []), "truncated-image-data", "a marker inside the scan's data");
  const rst = Uint8Array.from(phone);
  const r0 = Buffer.from(phone).indexOf(Buffer.from([0xff, 0xd0]), scanAt);
  rst[r0 + 1] = 0xd3;
  check(await I.coverAreas(rst, []), "image-data-corrupt", "RST3 where RST0 belongs");
  const png = fixture("grey.png");
  const idat = pngChunks(png).chunks.find((k) => k.type === "IDAT")!;
  const at = idat.body.byteOffset - png.byteOffset;
  const junk = Uint8Array.from(png);
  junk.fill(0x5a, at, at + idat.body.length);
  new DataView(junk.buffer).setUint32(at + idat.body.length, crc32(junk.subarray(at - 4, at + idat.body.length)));
  check(await I.coverAreas(junk, []), "image-data-corrupt", "IDAT not zlib");
  const sized = (w: number, h: number, kind: "png" | "jpeg") => {
    if (kind === "png") {
      const b = Uint8Array.from(png);
      const dv = new DataView(b.buffer);
      dv.setUint32(16, w);
      dv.setUint32(20, h);
      dv.setUint32(29, crc32(b.subarray(12, 29)));
      return b;
    }
    const sof = jpegSegments(jpg).segs.find((x) => x.marker === 0xc0)!;
    const o = sof.body.byteOffset - jpg.byteOffset;
    const b = Uint8Array.from(jpg);
    b[o + 1] = h >> 8;
    b[o + 2] = h & 255;
    b[o + 3] = w >> 8;
    b[o + 4] = w & 255;
    return b;
  };
  assert.equal(boundOf("image", "pixels"), 120_000_000);
  for (const kind of ["jpeg", "png"] as const) {
    check(await I.coverAreas(sized(12000, 10001, kind), []), "photo-too-large", `${kind} over the pixel limit`);
    check(
      await I.coverAreas(sized(12000, 10000, kind), []),
      "truncated-image-data",
      `${kind} at the pixel limit is read`,
    );
  }
  check(await I.coverAreas(pngDeclaring(30_000_000, 1), []), "image-too-large", "a row over the stride ceiling");
  const declared: I.CoverCode[] = [
    "not-a-coverable-format",
    "unsupported-jpeg-process",
    "png-interlaced",
    "area-malformed",
    "area-outside",
    "photo-too-large",
    "truncated-image-data",
    "image-data-corrupt",
    "image-too-large",
  ];
  assert.deepEqual([...reached].sort(), [...declared].sort(), "every code reached, and no other");
});

test("covering is pure: the same bytes and areas answer the same bytes, alone, at once or interleaved; the input is unchanged", async () => {
  for (const c of CASES.cases) {
    const input = fixture(c.file);
    const before = sha(input);
    const [x, y] = await Promise.all([I.coverAreas(input, c.areas), I.coverAreas(input, c.areas)]);
    const z = await I.coverAreas(fixture(c.file), c.areas);
    assert.ok(x.ok && y.ok && z.ok);
    assert.equal(sha(x.bytes), sha(y.bytes), c.file);
    assert.equal(sha(x.bytes), sha(z.bytes), c.file);
    assert.equal(sha(input), before, c.file);
  }
});

// ---- the ceilings ----

test("a 70-byte PNG declaring a 30,000,000-pixel row is refused image-too-large by cover and strip, stating the row and the ceiling", async () => {
  const png = pngDeclaring(30_000_000, 1);
  assert.ok(png.length < 100);
  const c = await I.coverAreas(png, [[0, 0, 5, 1]]);
  assert.ok(!c.ok && c.code === "image-too-large" && c.size === 30_000_000 * 4 && c.bound === STRIDE);
  const s = I.stripMetadata(png);
  assert.ok(!s.ok && s.code === "image-too-large" && s.size === 30_000_000 * 4 && s.bound === STRIDE);
});

test("a PNG row at the stride ceiling is read; one byte over is refused, for each colour type", async () => {
  for (const [ct, bpp] of [
    [0, 1],
    [2, 3],
    [3, 1],
    [4, 2],
    [6, 4],
  ] as const) {
    const at = pngDeclaring(Math.floor(STRIDE / bpp), 1, ct);
    const over = pngDeclaring(Math.floor(STRIDE / bpp) + 1, 1, ct);
    const c = await I.coverAreas(at, []);
    assert.ok(c.ok || c.code !== "image-too-large", `cover ${ct}`);
    const s = I.stripMetadata(at);
    assert.ok(s.ok || s.code !== "image-too-large", `strip ${ct}`);
    const co = await I.coverAreas(over, []);
    assert.ok(!co.ok && co.code === "image-too-large");
    const so = I.stripMetadata(over);
    assert.ok(!so.ok && so.code === "image-too-large");
  }
  const sixteen = I.stripMetadata(pngDeclaring(STRIDE, 1, 0, 16));
  assert.ok(!sixteen.ok && sixteen.code === "image-too-large");
});

test("a PNG of a million empty chunks and a JPEG of two million markers are refused by count; the ceiling's own count is read", async () => {
  const hostile = pngOfChunks(1_000_000);
  const c = await I.coverAreas(hostile, []);
  assert.ok(!c.ok && c.code === "image-too-large" && c.bound === CHUNKS);
  const s = I.stripMetadata(hostile);
  assert.ok(!s.ok && s.code === "image-too-large" && s.bound === CHUNKS);
  const at = I.stripMetadata(pngOfChunks(CHUNKS));
  assert.ok(at.ok && !at.changed);
  const atCover = await I.coverAreas(pngOfChunks(CHUNKS), []);
  assert.ok(atCover.ok || atCover.code !== "image-too-large");
  const over = I.stripMetadata(pngOfChunks(CHUNKS + 1));
  assert.ok(!over.ok && over.code === "image-too-large");
  const markers = jpegOfMarkers(2_000_000);
  const mc = await I.coverAreas(markers, []);
  assert.ok(!mc.ok && mc.code === "image-too-large");
  const ms = I.stripMetadata(markers);
  assert.ok(!ms.ok && ms.code === "image-too-large" && ms.bound === CHUNKS);
  const within = I.stripMetadata(jpegOfMarkers(CHUNKS - 1));
  assert.ok(within.ok || within.code !== "image-too-large");
  const one = I.stripMetadata(jpegOfMarkers(CHUNKS));
  assert.ok(!one.ok && one.code === "image-too-large");
  assert.ok(I.stripMetadata(fixture("444-o3.jpg")).ok);
});

test("a JP2 of more boxes than the ceiling, and a J2K codestream of more markers, are refused by strip", () => {
  const boxes = I.stripMetadata(jp2OfBoxes(CHUNKS + 1));
  assert.ok(!boxes.ok && boxes.code === "image-too-large");
  const markers = I.stripMetadata(j2kOfMarkers(CHUNKS + 1));
  assert.ok(!markers.ok && markers.code === "image-too-large");
  const inBoxes = I.stripMetadata(jp2OfBoxes(CHUNKS - 1));
  assert.ok(inBoxes.ok || inBoxes.code !== "image-too-large");
  const inMarkers = I.stripMetadata(j2kOfMarkers(CHUNKS - 10));
  assert.ok(inMarkers.ok || inMarkers.code !== "image-too-large");
});

test("a GIF of more blocks than the ceiling, and a WebP of more chunks, are refused by strip; the ceiling's own count is read", () => {
  // GIF89a, a 1 x 1 screen with no colour table, `n` empty comment extensions, one image of one pixel, the trailer.
  const gif = (n: number) => {
    const head = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0, 0, 0, 0];
    const image = [0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x4c, 0x01, 0, 0x3b];
    const out = new Uint8Array(head.length + 3 * n + image.length);
    out.set(head);
    for (let i = 0; i < n; i++) out.set([0x21, 0xfe, 0], head.length + 3 * i);
    out.set(image, head.length + 3 * n);
    return out;
  };
  // A WebP of one VP8L chunk and `n` empty unknown chunks.
  const webp = (n: number) => {
    const out = new Uint8Array(12 + 8 * (n + 1));
    const dv = new DataView(out.buffer);
    out.set([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    dv.setUint32(4, out.length - 8, true);
    out.set([0x56, 0x50, 0x38, 0x4c], 12);
    for (let i = 0; i < n; i++) out.set([0x58, 0x58, 0x58, 0x58], 20 + 8 * i);
    return out;
  };
  // A GIF's blocks are its extensions, its image and its trailer; a WebP's chunks are its image and the others.
  const gifAt = I.stripMetadata(gif(CHUNKS - 2));
  assert.ok(gifAt.ok && gifAt.format === "gif");
  const gifOver = I.stripMetadata(gif(CHUNKS - 1));
  assert.ok(!gifOver.ok && gifOver.code === "image-too-large" && gifOver.bound === CHUNKS);
  const webpAt = I.stripMetadata(webp(CHUNKS - 1));
  assert.ok(webpAt.ok && webpAt.format === "webp");
  const webpOver = I.stripMetadata(webp(CHUNKS));
  assert.ok(!webpOver.ok && webpOver.code === "image-too-large" && webpOver.bound === CHUNKS);
});

test("more areas than the image.areas row are refused before the photo is read; as many overlapping cover their union", async () => {
  const png = pngOf(64, 64, 0, () => 200);
  const AREAS = boundOf("image", "areas");
  assert.equal(AREAS, 1024);
  const many = Array.from({ length: AREAS + 1 }, (_, i) => [i % 60, 0, (i % 60) + 4, 64]);
  const over = await I.coverAreas(png, many);
  assert.ok(!over.ok && over.code === "too-many-areas" && over.size === AREAS + 1 && over.bound === AREAS);
  assert.ok(!over.ok && over.key === "limit.image.areas");
  const unread = await I.coverAreas(new Uint8Array(8), many);
  assert.ok(!unread.ok && unread.code === "too-many-areas", "judged before the bytes");
  // Bands of rows: areas start and end on many rows, and each row is covered by exactly the union of its areas.
  const areas = Array.from({ length: AREAS }, (_, i) => [i % 32, i % 61, (i % 32) + 1, (i % 61) + 3]);
  const c = await I.coverAreas(png, areas);
  assert.ok(c.ok);
  const d = await I.decodePng(c.bytes);
  assert.ok(d.ok);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const inside = areas.some(([x0, y0, x1, y1]) => x0! <= x && x < x1! && y0! <= y && y < y1!);
      assert.equal(d.samples[y * 64 + x], inside ? 0 : 200, `${x},${y}`);
    }
});

test("a strip refusal names the check that failed and carries what it measured", () => {
  const png = pngOf(4, 4, 0, () => 1);
  // The IDAT's declared length runs past the file's end.
  const cut = png.subarray(0, png.length - 20);
  const r = I.stripMetadata(cut);
  assert.ok(!r.ok && r.code === "truncated-image-data");
  assert.ok(!r.ok && r.detail === "chunk-past-end" && r.facts?.chunk === "IDAT" && typeof r.facts?.length === "number");
  const gif = Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0, 0, 0, 0, 0x99]);
  const g = I.stripMetadata(gif);
  assert.ok(!g.ok && g.detail === "unknown-block" && g.facts?.block === 0x99 && g.facts?.at === 13);
});

test("a refusal is final: the same bytes answer the same refusal", async () => {
  const png = pngDeclaring(30_000_000, 1);
  assert.deepEqual(await I.coverAreas(png, []), await I.coverAreas(png, []));
});

// ---- stripping ----

type StripCase = { file: string; format: I.Stripped["format"]; unchanged?: boolean; coded: [number, number][] };
const STRIP = fixtureJson<{ cases: StripCase[]; refusals: { file: string; code: string }[] }>("cover/strip-cases.json");
const ascii = (d: Uint8Array, p: number, n: number) => String.fromCharCode(...d.subarray(p, p + n));
const u16 = (d: Uint8Array, p: number) => (d[p]! << 8) | d[p + 1]!;
const u32 = (d: Uint8Array, p: number) => d[p]! * 0x1000000 + ((d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!);
const le32 = (d: Uint8Array, p: number) => (d[p]! | (d[p + 1]! << 8) | (d[p + 2]! << 16)) + d[p + 3]! * 0x1000000;
const stripped = new Map<string, I.Stripped | I.StripRefusal>();
const strip = (file: string): I.Stripped => {
  if (!stripped.has(file)) stripped.set(file, I.stripMetadata(fixture(file)));
  const a = stripped.get(file)!;
  if (!a.ok) throw new Error(`${file}: ${a.code}`);
  return a;
};

function jpegWalk(d: Uint8Array) {
  assert.ok(d[0] === 0xff && d[1] === 0xd8);
  const segs: { m: number; body?: Uint8Array }[] = [];
  let p = 2;
  for (;;) {
    assert.equal(d[p], 0xff, `a marker at ${p}`);
    const m = d[p + 1]!;
    if (m === 0xd9) return { segs, after: d.subarray(p + 2) };
    if (m >= 0xd0 && m <= 0xd7) {
      segs.push({ m });
      p += 2;
      continue;
    }
    const end = p + 2 + u16(d, p + 2);
    segs.push({ m, body: d.subarray(p + 4, end) });
    p = end;
    if (m === 0xda) while (!(d[p] === 0xff && d[p + 1] !== 0 && !(d[p + 1]! >= 0xd0 && d[p + 1]! <= 0xd7))) p++;
  }
}
function pngWalk(d: Uint8Array) {
  return pngChunks(d);
}
function gifWalk(d: Uint8Array) {
  const gct = d[10]! & 0x80 ? 3 << ((d[10]! & 7) + 1) : 0;
  const blocks: string[] = [];
  let p = 13 + gct;
  const sub = (q: number) => {
    while (d[q]) q += 1 + d[q]!;
    return q + 1;
  };
  while (d[p] !== 0x3b) {
    if (d[p] === 0x21) {
      const e = sub(p + 2);
      blocks.push(`ext${d[p + 1]!.toString(16)}`);
      p = e;
      continue;
    }
    assert.equal(d[p], 0x2c);
    const lct = d[p + 9]! & 0x80 ? 3 << ((d[p + 9]! & 7) + 1) : 0;
    p = sub(p + 10 + lct + 1);
    blocks.push("image");
  }
  return { blocks, after: d.subarray(p + 1) };
}
function webpWalk(d: Uint8Array) {
  assert.equal(ascii(d, 0, 4), "RIFF");
  const end = 8 + le32(d, 4);
  const chunks: { type: string; body: Uint8Array }[] = [];
  for (let p = 12; p < end; ) {
    const n = le32(d, p + 4);
    chunks.push({ type: ascii(d, p, 4), body: d.subarray(p + 8, p + 8 + n) });
    p += 8 + n + (n & 1);
  }
  return { chunks, after: d.subarray(end) };
}
function boxWalk(d: Uint8Array, p = 0, end = d.length) {
  const out: { type: string; body: Uint8Array }[] = [];
  while (p < end) {
    let len = u32(d, p);
    let head = 8;
    if (len === 1) {
      len = u32(d, p + 8) * 2 ** 32 + u32(d, p + 12);
      head = 16;
    } else if (len === 0) len = end - p;
    out.push({ type: ascii(d, p + 4, 4), body: d.subarray(p + head, p + len) });
    p += len;
  }
  return out;
}
function codestreamWalk(cs: Uint8Array) {
  const markers: number[] = [];
  const parts: { psot: number; length: number }[] = [];
  const tlm: number[] = [];
  let p = 2;
  while (cs[p + 1] !== 0x90) {
    const m = cs[p + 1]!;
    const end = p + 2 + u16(cs, p + 2);
    markers.push(m);
    if (m === 0x55) {
      const st = (cs[p + 5]! >> 4) & 3;
      const sp = (cs[p + 5]! >> 6) & 1;
      for (let e = p + 6; e < end; e += st + (sp ? 4 : 2)) tlm.push(sp ? u32(cs, e + st) : u16(cs, e + st));
    }
    p = end;
  }
  while (cs[p + 1] === 0x90) {
    const psot = u32(cs, p + 6);
    const start = p;
    p += 12;
    while (!(cs[p] === 0xff && cs[p + 1] === 0x93)) {
      markers.push(cs[p + 1]!);
      p += 2 + u16(cs, p + 2);
    }
    const next = psot ? start + psot : cs.length - 2;
    parts.push({ psot, length: next - start });
    p = next;
  }
  assert.ok(cs[p] === 0xff && cs[p + 1] === 0xd9);
  return { markers, parts, tlm, after: cs.subarray(p + 2) };
}

function judgeStructure(c: { format: string; file: string }, a: Uint8Array): void {
  const orientationOnly = (t: Uint8Array) => {
    const ifd = tiffIfd0(t);
    assert.deepEqual(Object.keys(ifd.tags).map(Number), [0x0112]);
    assert.equal(ifd.next, 0, "no thumbnail");
  };
  if (c.format === "jpeg") {
    const { segs, after } = jpegWalk(a);
    assert.equal(after.length, 0, c.file);
    for (const s of segs) {
      assert.ok(!(s.m >= 0xe0 && s.m <= 0xef) || [0xe0, 0xe1, 0xee].includes(s.m), `${c.file}: APP${s.m - 0xe0}`);
      assert.notEqual(s.m, 0xfe);
      if (s.m === 0xe0) assert.deepEqual([...s.body!], [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
      if (s.m === 0xee) assert.equal(s.body!.length, 12);
      if (s.m === 0xe1) {
        assert.equal(ascii(s.body!, 0, 6), "Exif\0\0");
        orientationOnly(s.body!.subarray(6));
      }
    }
    const apps = segs.filter((s) => s.m >= 0xe0 && s.m <= 0xef);
    assert.equal(apps.length, new Set(apps.map((s) => s.m)).size);
    return;
  }
  if (c.format === "png") {
    const { chunks, after } = pngWalk(a);
    assert.equal(after.length, 0, c.file);
    for (const k of chunks) {
      assert.ok(["IHDR", "PLTE", "tRNS", "IDAT", "IEND", "eXIf"].includes(k.type), `${c.file}: ${k.type}`);
      if (k.type === "eXIf") orientationOnly(k.body);
    }
    return;
  }
  if (c.format === "gif") {
    const { blocks, after } = gifWalk(a);
    assert.equal(after.length, 0);
    assert.deepEqual(
      blocks.filter((b) => b !== "extf9"),
      ["image"],
    );
    return;
  }
  if (c.format === "webp") {
    const { chunks, after } = webpWalk(a);
    assert.equal(after.length, 0);
    for (const k of chunks) {
      assert.ok(["VP8X", "ALPH", "VP8 ", "VP8L", "EXIF"].includes(k.type), `${c.file}: ${k.type}`);
      if (k.type === "VP8X") assert.equal(k.body[0]! & (0x20 | 0x04), 0, "no ICC or XMP flag");
      if (k.type === "EXIF") orientationOnly(k.body);
    }
    const x = chunks.find((k) => k.type === "VP8X");
    if (x)
      assert.equal(
        !!(x.body[0]! & 0x08),
        chunks.some((k) => k.type === "EXIF"),
      );
    return;
  }
  let cs = a;
  if (c.format === "jp2") {
    const top = boxWalk(a);
    assert.deepEqual(
      top.map((b) => b.type),
      ["jP  ", "ftyp", "jp2h", "jp2c"],
      c.file,
    );
    const kids = boxWalk(top[2]!.body);
    for (const k of kids)
      assert.ok(["ihdr", "colr", "bpcc", "pclr", "cmap", "cdef"].includes(k.type), `${c.file}: ${k.type}`);
    const colr = kids.filter((k) => k.type === "colr");
    assert.equal(colr.length, 1);
    assert.equal(colr[0]!.body[0], 1, "an enumerated colour space, no ICC profile");
    cs = top[3]!.body;
  }
  const w = codestreamWalk(cs);
  assert.equal(w.after.length, 0);
  assert.ok(!w.markers.includes(0x64), `${c.file}: a COM marker`);
  for (const t of w.parts) if (t.psot) assert.equal(t.psot, t.length, `${c.file}: Psot`);
  if (w.tlm.length)
    assert.deepEqual(
      w.tlm,
      w.parts.map((t) => t.length),
    );
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("each format's stripped image holds only what decides the decode and the orientation, and carries the coded data byte for byte", () => {
  for (const c of STRIP.cases) {
    const d = fixture(c.file);
    const a = strip(c.file);
    assert.equal(a.format, c.format, c.file);
    judgeStructure(c, a.bytes);
    const b = Buffer.from(a.bytes);
    let from = 0;
    for (const [s, e] of c.coded) {
      const at = b.indexOf(Buffer.from(d.subarray(s, e)), from);
      assert.ok(at >= 0, `${c.file}: the coded data [${s}, ${e})`);
      from = at + (e - s);
    }
    assert.ok(c.coded.length > 0);
  }
  const adobe = jpegWalk(strip("strip-cmyk-adobe.jpg").bytes).segs.find((s) => s.m === 0xee)!;
  const adobeIn = jpegWalk(fixture("strip-cmyk-adobe.jpg")).segs.find((s) => s.m === 0xee)!;
  assert.equal(adobe.body![11], adobeIn.body![11], "the Adobe transform flag");
  assert.ok(jpegWalk(strip("strip-grey-jfif-thumb.jpg").bytes).segs.some((s) => s.m === 0xe0));
  const pal = pngWalk(strip("strip-palette-o8.png").bytes).chunks;
  const palIn = pngWalk(fixture("strip-palette-o8.png")).chunks;
  for (const t of ["PLTE", "tRNS"])
    assert.deepEqual([...pal.find((k) => k.type === t)!.body], [...palIn.find((k) => k.type === t)!.body], t);
  assert.ok(webpWalk(strip("strip-lossy-alpha-o6.webp").bytes).chunks.some((k) => k.type === "ALPH"));
  const colr = boxWalk(boxWalk(strip("strip-tiled-icc.jp2").bytes)[2]!.body).find((k) => k.type === "colr")!;
  assert.equal(u32(colr.body, 3), 16, "sRGB");
  for (const [file, sof] of [
    ["refuse-arithmetic.jpg", 0xc9],
    ["refuse-lossless.jpg", 0xc3],
    ["refuse-12bit.jpg", 0xc1],
    ["refuse-progressive.jpg", 0xc2],
  ] as const) {
    const a = I.stripMetadata(fixture(file));
    assert.ok(a.ok, file);
    assert.ok(
      jpegWalk(a.bytes).segs.some((s) => s.m === sof),
      file,
    );
    judgeStructure({ format: "jpeg", file }, a.bytes);
  }
});

test("`changed` is false exactly when nothing was removed, and then the bytes equal the input; stripping an answer again changes nothing", () => {
  for (const c of STRIP.cases) {
    const d = fixture(c.file);
    const a = strip(c.file);
    assert.equal(a.changed, !c.unchanged, c.file);
    if (c.unchanged) assert.deepEqual(a.bytes, d);
    else assert.notDeepEqual(a.bytes, d);
    const again = I.stripMetadata(a.bytes);
    assert.ok(again.ok && !again.changed, c.file);
    assert.equal(sha(again.bytes), sha(a.bytes));
    assert.notEqual(again.bytes, a.bytes, "a copy, not the caller's array");
  }
  const o2 = fixture("o2.png");
  const a = I.stripMetadata(o2);
  assert.ok(a.ok && !a.changed && sha(a.bytes) === sha(o2));
});

test("every strip refusal by its code, never a throw: damaged bytes of every fixture answer a copy or a declared refusal", () => {
  const reached = new Set<string>();
  const check = (r: I.Stripped | I.StripRefusal, code: string, why: string) => {
    assert.equal(r.ok, false, why);
    if (r.ok) return;
    assert.equal(r.code, code, `${why}: ${r.detail}`);
    reached.add(r.code);
  };
  for (const f of STRIP.refusals) check(I.stripMetadata(fixture(f.file)), f.code, f.file);
  check(I.stripMetadata(fixture("screenshot-rgba-o6.png")), "animated-image", "an APNG of two frames");
  // Values that are not bytes reach the contract from untyped callers.
  const notBytes = ["not bytes", null, undefined, [0xff, 0xd8, 0xff]] as unknown as Uint8Array[];
  for (const b of [new Uint8Array(0), ...notBytes, fixture("refuse-heic.heic"), Uint8Array.from([0x42, 0x4d])])
    check(I.stripMetadata(b), "not-a-strippable-format", String(b));
  const big = new Uint8Array(COVER_MAX_BYTES + 1);
  const j = fixture("strip-baseline-o6.jpg");
  big.set(j);
  check(I.stripMetadata(big), "photo-too-large", "over the limit");
  const at = I.stripMetadata(big.subarray(0, COVER_MAX_BYTES));
  assert.ok(at.ok && sha(at.bytes) === sha(strip("strip-baseline-o6.jpg").bytes));
  const ext = Buffer.concat([j.subarray(0, 2), Buffer.from([0xff, 0xf0, 0, 4, 1, 2]), j.subarray(2)]);
  check(I.stripMetadata(new Uint8Array(ext)), "not-a-strippable-format", "JPG0");
  const res = Buffer.concat([j.subarray(0, 2), Buffer.from([0xff, 0x02, 0, 4, 1, 2]), j.subarray(2)]);
  check(I.stripMetadata(new Uint8Array(res)), "image-data-corrupt", "a reserved marker");
  const png = fixture("strip-clean.png");
  const crit = Buffer.concat([
    png.subarray(0, 33),
    Buffer.from([0, 0, 0, 0, 0x43, 0x67, 0x42, 0x49, 0, 0, 0, 0]),
    png.subarray(33),
  ]);
  check(I.stripMetadata(new Uint8Array(crit)), "not-a-strippable-format", "an unknown critical chunk");
  check(I.stripMetadata(pngDeclaring(30_000_000, 1)), "image-too-large", "a row over the stride ceiling");
  const declared: I.StripCode[] = [
    "not-a-strippable-format",
    "photo-too-large",
    "truncated-image-data",
    "image-data-corrupt",
    "animated-image",
    "image-too-large",
  ];
  assert.deepEqual([...reached].sort(), [...declared].sort());
  const files = [
    ...STRIP.cases.map((c) => c.file),
    "refuse-arithmetic.jpg",
    "phone-420-o6.jpg",
    "screenshot-rgba-o6.png",
  ];
  let n = 0;
  for (const f of files) {
    const d = fixture(f);
    for (let k = 1; k < 40; k++) {
      const cut = d.subarray(0, Math.floor((d.length * k) / 40));
      const flip = Uint8Array.from(d);
      flip[Math.floor((d.length * k) / 41)]! ^= 0x5a;
      flip[(k * 7919) % d.length]! ^= 0xff;
      for (const x of [cut, flip]) {
        const r = I.stripMetadata(x);
        n++;
        if (r.ok) assert.ok(r.bytes instanceof Uint8Array);
        else assert.ok((declared as string[]).includes(r.code), `${f}: ${r.code}`);
      }
    }
  }
  assert.ok(n > 1000);
});

test("stripping is pure: the same bytes answer the same bytes, the input unchanged", () => {
  for (const c of STRIP.cases) {
    const d = fixture(c.file);
    const before = sha(d);
    const a = I.stripMetadata(d);
    const b = I.stripMetadata(Uint8Array.from(d));
    assert.ok(a.ok && b.ok && sha(a.bytes) === sha(b.bytes), c.file);
    assert.equal(sha(d), before);
  }
});

test("a PNG's data ends where its rows do, however it is deflated; one that says more than its rows is not stripped", () => {
  const [w, h] = [300, 200];
  const rows = Uint8Array.from({ length: h * (w + 1) }, (_, i) => (i % (w + 1) === 0 ? 0 : (i * i) >> ((i >> 9) % 7)));
  const of = (data: Uint8Array) =>
    Uint8Array.from([
      ...pngDeclaring(w, h, 0).subarray(0, 33),
      ...pngChunk("IDAT", [...data.subarray(0, 700)]),
      ...pngChunk("IDAT", [...data.subarray(700)]),
      ...pngChunk("IEND"),
    ]);
  const strip = (d: Uint8Array) => I.stripMetadata(d);
  for (const [level, strategy] of [
    [0, 0],
    [1, 0],
    [9, 0],
    [9, constants.Z_FIXED],
    [9, constants.Z_HUFFMAN_ONLY],
  ] as const) {
    const data = deflateSync(rows, { level, strategy });
    const sound = strip(of(data));
    assert.ok(sound.ok && !sound.changed, `${level} ${strategy}`);
    const cut = strip(of(Buffer.concat([data, Buffer.from("AFTERSECRET")])));
    assert.ok(cut.ok && cut.changed);
    assert.deepEqual(Buffer.from(cut.bytes), Buffer.from(sound.bytes));
    const more = strip(of(deflateSync(Buffer.concat([rows, Buffer.from("AFTERSECRET")]), { level, strategy })));
    assert.equal(!more.ok && more.code, "image-data-corrupt");
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a PNG's copy doesn't tell by which filter a covered row was written, which an encoder chooses by what it shows", async () => {
  const [width, height] = [12, 6];
  /** The same grey rows, each by the filter given; what is covered is white in one and dark in the other. */
  const written = (filters: readonly number[], hidden: number): Uint8Array => {
    const raw: number[] = [];
    const row = (y: number): number[] =>
      Array.from({ length: width }, (_, x) => (y >= 2 && y < 4 && x < 8 ? hidden : 200 - x));
    for (let y = 0; y < height; y++) {
      const [own, above] = [row(y), y > 0 ? row(y - 1) : Array.from({ length: width }, () => 0)];
      const by = filters[y]!;
      raw.push(by, ...own.map((v, x) => (v - (by === 1 ? (own[x - 1] ?? 0) : by === 2 ? above[x]! : 0)) & 255));
    }
    const head = [0, 0, 0, width, 0, 0, 0, height, 8, 0, 0, 0, 0];
    const chunks = [pngChunk("IHDR", head), pngChunk("IDAT", [...deflateSync(Uint8Array.from(raw))]), pngChunk("IEND")];
    return Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunks.flat()]);
  };
  const copies: Uint8Array[] = [];
  for (const file of [written([1, 1, 0, 2, 2, 1], 255), written([1, 1, 2, 1, 0, 1], 40)]) {
    const r = await I.coverAreas(file, [[0, 2, 8, 4]]);
    assert.ok(r.ok);
    copies.push(r.bytes);
  }
  assert.deepEqual(copies[0], copies[1]);
});
