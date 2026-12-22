// The EXIF Orientation read alike by every item: the picture a member is shown, the cover laid on the areas they
// marked on it, and the copies written back. The images are built here, with the Orientation stored as each TIFF
// integer type Pillow reads, and in a PNG's eXIf chunk.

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
test("a PNG's eXIf orientation is applied by picturePixels as coverAreas applies it, before or after its IDAT", async () => {
  // Stored 40 x 20, the left five columns black: turned 90 degrees clockwise for display, they are the top rows.
  const fill = (x: number) => (x < 5 ? 0 : 200);
  for (const where of ["before", "after"] as const) {
    const png = pngOf(40, 20, 0, fill, { [where]: chunk("eXIf", orientationBlock(6, 3)) });
    const p = await I.picturePixels(png, 0, { maxEdge: 4096 });
    assert.ok(p.ok && p.orientation === 6 && p.width === 20 && p.height === 40, where);
    const s = await shown(png);
    assert.ok(s.at(0, 0) === 0 && s.at(19, 4) === 0 && s.at(0, 5) === 200 && s.at(19, 39) === 200, where);
    const c = await I.coverAreas(png, [[0, 30, 20, 40]]);
    assert.ok(c.ok && c.width === 20 && c.height === 40, where);
    const cs = await shown(c.bytes);
    assert.ok(cs.at(10, 20) === 200 && cs.at(10, 35) === 0 && cs.at(0, 0) === 0, where);
  }
});
