// The EXIF Orientation read alike by every item: the picture a member is shown, the cover laid on the areas they
// marked on it, and the copies written back. The images are built here, with the Orientation stored as each TIFF
// integer type Pillow reads, and in a PNG's eXIf chunk, which is never applied.

import assert from "node:assert/strict";
import { test } from "node:test";
import * as I from "../contract.ts";
import { chunk, exifApp1, jpegOf, orientationBlock, pngOf } from "./build.ts";

// The displayed picture's samples, as `picturePixels` shows it.
async function shown(
  bytes: Uint8Array,
): Promise<{ width: number; height: number; at: (x: number, y: number) => number }> {
  const p = await I.picturePixels(bytes, 0, { maxEdge: 4096, grey: true });
  assert.ok(p.ok);
  const d = await I.decodePng(p.bytes);
  assert.ok(d.ok && d.comps === 1);
  return { width: d.width, height: d.height, at: (x, y) => d.samples[y * d.width + x]! };
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("an Orientation stored as SHORT, LONG or BYTE is applied alike by picturePixels, coverAreas and stripMetadata", async () => {
  for (const type of [3, 4, 1]) {
    const j = jpegOf(64, 32, 1, exifApp1(orientationBlock(6, type)));
    const p = await I.picturePixels(j, 0, { maxEdge: 4096 });
    assert.ok(p.ok && p.orientation === 6 && p.width === 32 && p.height === 64, `type ${type}`);
    const c = await I.coverAreas(j, [[0, 0, 8, 8]]);
    assert.ok(c.ok && c.width === 32 && c.height === 64, `type ${type}`);
    // The covered copy keeps the orientation, and the cover is where the member marked it on the picture shown.
    const cs = await shown(c.bytes);
    assert.deepEqual([cs.width, cs.height], [32, 64], `type ${type}`);
    assert.ok(cs.at(0, 0) < 16 && cs.at(31, 63) > 100, `type ${type}: covered at the marked corner only`);
    const s = I.stripMetadata(j);
    assert.ok(s.ok, `type ${type}`);
    const ss = await shown(s.bytes);
    assert.deepEqual([ss.width, ss.height], [32, 64], `type ${type}: the stripped copy displays as the original`);
  }
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a PNG is never turned by its own eXIf, by picturePixels or coverAreas, before or after its IDAT; a turn asked turns it", async () => {
  // The old requirement `pdf-pixels` R43 (Bob's ruling K4831 (10)): a PNG is never turned by its own data; a caller
  // that has read the picture and found it turned passes `turn`. Stored 40 x 20, the left five columns black.
  const fill = (x: number) => (x < 5 ? 0 : 200);
  for (const where of ["before", "after"] as const) {
    const png = pngOf(40, 20, 0, fill, { [where]: chunk("eXIf", orientationBlock(6, 3)) });
    const p = await I.picturePixels(png, 0, { maxEdge: 4096 });
    assert.ok(p.ok && p.orientation === 1 && p.width === 40 && p.height === 20, where);
    const s = await shown(png);
    assert.ok(s.at(0, 0) === 0 && s.at(4, 19) === 0 && s.at(5, 0) === 200 && s.at(39, 19) === 200, where);
    // The cover is laid where the member marked it on that same unturned picture, and the copy keeps the eXIf.
    const c = await I.coverAreas(png, [[30, 0, 40, 20]]);
    assert.ok(c.ok && c.width === 40 && c.height === 20, where);
    const cs = await shown(c.bytes);
    assert.ok(cs.at(35, 10) === 0 && cs.at(20, 10) === 200 && cs.at(0, 0) === 0, where);
    // The caller's turn turns a PNG: 90 degrees clockwise puts the black columns on top.
    const t = await I.picturePixels(png, 0, { maxEdge: 4096, grey: true, turn: 90 });
    assert.ok(t.ok && t.turnedDeg === 90 && t.width === 20 && t.height === 40, where);
    const td = await I.decodePng(t.bytes);
    assert.ok(td.ok && td.samples[0] === 0 && td.samples[4 * 20 + 19] === 0 && td.samples[5 * 20] === 200, where);
  }
});

// canon:fdjans — A published rendering that is an image is verified by its pixels
test("the rows of a picture, however it is turned, are the pixels it is shown with, and are refused with the same code", async () => {
  const pictures = [pngOf(40, 20, 0, (x) => x * 5, { before: chunk("eXIf", orientationBlock(6, 3)) })];
  for (const o of [1, 2, 3, 4, 5, 6, 7, 8])
    for (const comps of [1, 3] as const) {
      // One corner is covered, so that no two ways to turn it show the same picture.
      const cornered = await I.coverAreas(jpegOf(40, 24, comps, exifApp1(orientationBlock(o, 3))), [[0, 0, 8, 16]]);
      assert.ok(cornered.ok);
      pictures.push(cornered.bytes);
    }
  for (const [n, bytes] of pictures.entries()) {
    const p = await I.picturePixels(bytes, 0, { maxEdge: 4096 });
    assert.ok(p.ok);
    const d = await I.decodePng(p.bytes);
    assert.ok(d.ok);
    const wanted = Array.from({ length: d.width * d.height * 3 }, (_, at) =>
      d.comps === 3 ? d.samples[at] : d.samples[Math.floor(at / 3)],
    );
    const rows: number[] = [];
    const read = await I.uprightRows(bytes, (some, size) => {
      assert.deepEqual(size, { width: d.width, height: d.height });
      rows.push(...some);
    });
    assert.deepEqual(read, { ok: true, width: d.width, height: d.height });
    assert.deepEqual(rows, wanted, `picture ${n}`);
    assert.ok(new Set(rows).size > 1);
  }
  for (const bytes of [new Uint8Array(4), jpegOf(40, 24, 1).slice(0, 60), pngOf(8, 8, 0, () => 1).slice(0, 60)]) {
    const [one, other] = [await I.uprightRows(bytes, () => {}), await I.picturePixels(bytes, 0, { maxEdge: 9 })];
    assert.ok(!one.ok && !other.ok && one.code === other.code);
  }
});
