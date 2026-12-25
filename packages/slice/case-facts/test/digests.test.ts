// The digests a case states of things that are no file it carries.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import {
  type OriginalSecret,
  pixelsDigest,
  sealedFingerprint,
  sealedOriginal,
  startPixelsDigest,
} from "../contract.ts";
import { digest } from "./support.ts";

const SECRET = "5e".repeat(32) as OriginalSecret;
const ORIGINAL = digest("the original");

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("whoever is given an original's digest and its secret makes the sealed fingerprint again with ordinary tools", () => {
  const SEALED = sealedFingerprint(ORIGINAL, SECRET);
  const [name, secret, original] = sealedOriginal(ORIGINAL, SECRET).split("\n");
  assert.deepEqual([name, secret, original], ["civicsmith-original/1", SECRET, ORIGINAL]);
  const again = createHash("sha256").update(`civicsmith-original/1\n${SECRET}\n${ORIGINAL}\n`).digest("hex");
  assert.equal(again, SEALED);
  assert.notEqual(sealedFingerprint(ORIGINAL, "6e".repeat(32) as OriginalSecret), SEALED);
  assert.throws(() => sealedFingerprint(ORIGINAL, "a secret" as OriginalSecret), TypeError);
});

// canon:fdjans — A published rendering that is an image is verified by its pixels
test("a picture's digest is of its size and its samples, and samples of another size are a defect", () => {
  const samples = Uint8Array.from({ length: 2 * 3 * 3 }, (_, place) => place);
  const read = pixelsDigest(2, 3, samples);
  assert.equal(pixelsDigest(2, 3, samples.slice()), read);
  assert.notEqual(pixelsDigest(3, 2, samples), read);
  const other = samples.slice();
  other[17] = 0;
  assert.notEqual(pixelsDigest(2, 3, other), read);
  assert.equal(
    read,
    sha256(Uint8Array.from([...`civicsmith-pixels/1\n2x3\n`].map((one) => one.charCodeAt(0)).concat([...samples]))),
  );
  for (const [width, height] of [
    [2, 2],
    [0, 0],
    [-2, -3],
    [1.5, 4],
    [Number.NaN, 3],
  ] as const)
    assert.throws(() => pixelsDigest(width, height, samples), RangeError);
  const begun = startPixelsDigest(2, 3).update(samples.slice(0, 5));
  assert.throws(() => begun.digest(), RangeError);
  assert.equal(begun.update(samples.slice(5)).digest(), read);
  assert.throws(() => startPixelsDigest(2, 3).update(new Uint8Array(19)), RangeError);
});
