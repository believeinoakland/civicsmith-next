import assert from "node:assert/strict";
import { test } from "node:test";
import { decodePng, picturePixels, stripMetadata } from "@civicsmith/found-images";
import { redactFile } from "../contract.ts";
import { png } from "./pictures.ts";
import { area, copied, fixture, refused, textOf } from "./support.ts";

const colours = (x: number, y: number) => [40 + x, 60 + y, 200] as const;

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a PNG's area goes black, every other point stays, and its details go", async () => {
  const file = png(40, 30, colours, { comment: "taken by Jane Doe" });
  const r = copied(await redactFile(file, [area(0, 5.4, 6, 14.2, 12)]));
  const now = await decodePng(r.bytes);
  assert.ok(now.ok);
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 40; x++) {
      const from: number = (y * 40 + x) * now.comps;
      const inside = x >= 5 && x < 15 && y >= 6 && y < 12;
      assert.deepEqual([...now.samples.subarray(from, from + 3)], inside ? [0, 0, 0] : [...colours(x, y)], `${x},${y}`);
    }
  assert.doesNotMatch(textOf(r.bytes), /Jane/);
  assert.deepEqual([r.format, r.mediaType, r.leftOut, r.unsought], ["png", "image/png", ["file_details"], [0]]);
});

test("a photo's area is taken as the photo is shown, turned by its orientation", async () => {
  const file = fixture("phone-turned.jpg");
  const was = await picturePixels(file, 0, { maxEdge: 10_000 });
  assert.ok(was.ok && was.orientation === 6);
  const r = copied(await redactFile(file, [area(0, 0, 0, 32, 16)]));
  const read = await picturePixels(r.bytes, 0, { maxEdge: 10_000 });
  assert.ok(read.ok);
  assert.deepEqual([read.width, read.height], [was.width, was.height]);
  const now = await decodePng(read.bytes);
  assert.ok(now.ok);
  // A point in from the edge, where a JPEG's reader spreads the colour beside it.
  for (let y = 1; y < 15; y++) {
    const from = (y * now.width + 1) * now.comps;
    assert.ok(
      now.samples.subarray(from, from + 30 * now.comps).every((v) => v <= 8),
      `row ${y}`,
    );
  }
});

test("a whole picture goes black; its details alone go without a point changed", async () => {
  const file = png(20, 10, colours, { comment: "Jane Doe" });
  const all = await decodePng(copied(await redactFile(file, [{ at: "page", page: 0 }])).bytes);
  assert.ok(all.ok && all.samples.every((v) => v === 0));
  const r = copied(await redactFile(file, [{ at: "metadata", field: "Comment" }]));
  const [was, now] = [await decodePng(file), await decodePng(r.bytes)];
  assert.ok(was.ok && now.ok);
  assert.deepEqual(now.samples, was.samples);
  assert.doesNotMatch(textOf(r.bytes), /Jane/);
  const clean = stripMetadata(r.bytes);
  assert.ok(clean.ok && !clean.changed);
});

test("a place outside the picture, a coding not rewritten and a cut file are refused", async () => {
  const file = png(20, 10, colours);
  assert.equal(refused(await redactFile(file, [area(0, 30, 0, 40, 5)])), "place_unknown/place_absent/0");
  assert.equal(refused(await redactFile(file, [area(1, 0, 0, 5, 5)])), "place_unknown/place_absent/0");
  assert.equal(refused(await redactFile(file, [{ at: "metadata", field: "Comment" }])), "place_unknown/place_absent/0");
  const interlaced = png(20, 10, colours, { interlaced: true });
  assert.equal(refused(await redactFile(interlaced, [area(0, 0, 0, 5, 5)])), "kind_not_redacted/picture_coding/null");
  assert.equal(
    refused(await redactFile(fixture("progressive.jpg"), [area(0, 0, 0, 5, 5)])),
    "kind_not_redacted/picture_coding/null",
  );
  assert.equal(refused(await redactFile(file.slice(0, 60), [area(0, 0, 0, 5, 5)])), "file_unreadable/damaged/null");
});
