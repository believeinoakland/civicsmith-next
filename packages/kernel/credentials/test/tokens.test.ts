// The published-token list and the live-token test, in plain Node: pure, and read by every credential taken from the
// environment.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { liveToken, PUBLISHED_TOKENS } from "../contract.ts";
import { liveAgainst } from "../src/tokens.ts";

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
  // The rule, judged against a list that holds the value's digest, as a newly published value's would be held.
  const listed: ReadonlySet<Sha256Hex> = new Set([sha256(v)]);
  assert.equal(liveAgainst(listed, v), false);
  assert.equal(liveAgainst(listed, fresh()), true);
  assert.equal(liveAgainst(listed, ""), false);
  for (const digest of PUBLISHED_TOKENS)
    assert.equal(liveAgainst(PUBLISHED_TOKENS, digest), true, "a digest is no value");
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("the published list cannot be changed at run time, so no request unlists a published value", () => {
  const before = [...PUBLISHED_TOKENS];
  const listed = before[0] as Sha256Hex;
  const asSet = PUBLISHED_TOKENS as Set<Sha256Hex>;
  assert.throws(() => asSet.delete(listed), TypeError);
  assert.throws(() => asSet.add(sha256(fresh())), TypeError);
  assert.throws(() => asSet.clear(), TypeError);
  assert.throws(() => Set.prototype.delete.call(PUBLISHED_TOKENS, listed), TypeError);
  assert.throws(() => Object.defineProperty(PUBLISHED_TOKENS, "has", { value: () => false }), TypeError);
  assert.ok(Object.isFrozen(PUBLISHED_TOKENS));
  assert.deepEqual([...PUBLISHED_TOKENS], before);
  assert.equal(PUBLISHED_TOKENS.has(listed), true);
});

test("the published list holds SHA-256 digests only, so it publishes no value again", () => {
  assert.ok(PUBLISHED_TOKENS.size > 0);
  for (const digest of PUBLISHED_TOKENS) assert.match(digest, /^[0-9a-f]{64}$/);
  for (const v of [fresh(), fresh()]) assert.equal(liveToken(v), !PUBLISHED_TOKENS.has(sha256(v)));
});
