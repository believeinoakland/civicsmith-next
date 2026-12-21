// The published-token list and the live-token test, in plain Node: pure, and read by every credential taken from the
// environment.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { liveToken, PUBLISHED_TOKENS } from "../contract.ts";

const fresh = () => `tok-${randomBytes(24).toString("hex")}`;

test("a value that is not a non-empty string is never live", () => {
  for (const v of [
    undefined,
    null,
    0,
    1,
    true,
    false,
    {},
    [],
    ["x"],
    12n,
    Symbol("t"),
    () => "x",
    new String("abc"),
    "",
  ])
    assert.equal(liveToken(v), false, typeof v);
});

test("a value is live exactly when its digest is not on the published list", () => {
  const v = fresh();
  assert.equal(liveToken(v), true);
  assert.equal(liveToken(" "), true, "any non-empty unpublished string, whatever its shape");
  // The list is a set at run time; the value's digest is listed for this test alone, as a newly published value's
  // would be.
  const listed = PUBLISHED_TOKENS as Set<Sha256Hex>;
  listed.add(sha256(v));
  try {
    assert.equal(liveToken(v), false);
  } finally {
    listed.delete(sha256(v));
  }
  assert.equal(liveToken(v), true);
});

test("the published list holds SHA-256 digests only, so it publishes no value again", () => {
  assert.ok(PUBLISHED_TOKENS.size > 0);
  for (const digest of PUBLISHED_TOKENS) assert.match(digest, /^[0-9a-f]{64}$/);
  for (const v of [fresh(), fresh()]) assert.equal(liveToken(v), !PUBLISHED_TOKENS.has(sha256(v)));
});
