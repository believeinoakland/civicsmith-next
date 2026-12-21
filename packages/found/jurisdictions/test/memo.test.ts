import assert from "node:assert/strict";
import { test } from "node:test";
import * as contract from "../contract.ts";
import { combine, get, governingZone, list } from "./support.ts";

const IDS: any = list().map((p: any) => p.id);

/** A memo as a composition root would make one per request, counting what combine asks of it. */
function makeMemo() {
  const kept = new Map<string, any>();
  const calls = { get: 0, set: 0, hits: 0 };
  return {
    calls,
    kept,
    get(ids: readonly string[]) {
      calls.get++;
      const v = kept.get(JSON.stringify(ids));
      if (v !== undefined) calls.hits++;
      return v;
    },
    set(ids: readonly string[], c: any) {
      calls.set++;
      kept.set(JSON.stringify(ids), c);
    },
  };
}

test("With a memo, a list of held ids is combined once and served from the memo after, with the same answer", () => {
  const memo: any = makeMemo();
  const fresh: any = combine([IDS[0], IDS[1]]);
  const a: any = combine([IDS[0], IDS[1]], memo);
  const b: any = combine([IDS[0], IDS[1]], memo);
  assert.deepEqual(a, fresh);
  assert.deepEqual(b, fresh);
  assert.equal(memo.calls.set, 1);
  assert.equal(memo.calls.hits, 1);
});

test("Lists differing in order are different entries", () => {
  const memo: any = makeMemo();
  combine([IDS[0], IDS[1]], memo);
  const r: any = combine([IDS[1], IDS[0]], memo);
  assert.equal(memo.calls.set, 2);
  assert.equal(memo.calls.hits, 0);
  assert.deepEqual(r, combine([IDS[1], IDS[0]]));
});

test("What the memo keeps is frozen, and every answer from it is the caller's own copy", () => {
  const memo: any = makeMemo();
  const pristine: any = combine([IDS[0]]);
  const a: any = combine([IDS[0]], memo);
  const kept: any = [...memo.kept.values()][0];
  assert.ok(Object.isFrozen(kept));
  assert.ok(Object.isFrozen(kept.view));
  assert.notEqual(a, kept);
  a.view.name = "changed";
  a.view.profiles.push("x");
  const b: any = combine([IDS[0]], memo);
  assert.equal(memo.calls.hits, 1);
  assert.notEqual(b, kept);
  assert.notEqual(b.view, kept.view);
  assert.deepEqual(b, pristine);
  b.view.name = "changed again";
  assert.deepEqual(combine([IDS[0]], memo), pristine);
});

test("A list holding a profile object is never memoized: the memo is not consulted", () => {
  const memo: any = makeMemo();
  const r: any = combine([get(IDS[0])], memo);
  assert.equal(r.ok, true);
  assert.equal(memo.calls.get, 0);
  assert.equal(memo.calls.set, 0);
});

test("A refusal served from the memo is the same refusal", () => {
  const memo: any = makeMemo();
  const a: any = combine([IDS[0], "no-such-profile"], memo);
  const b: any = combine([IDS[0], "no-such-profile"], memo);
  assert.equal(a.ok, false);
  assert.deepEqual(b, a);
  assert.equal(memo.calls.hits, 1);
});

test("A list that is not one is refused before the memo is consulted", () => {
  const memo: any = makeMemo();
  assert.equal(combine(null, memo).errors[0].code, "not_a_list");
  assert.equal(memo.calls.get, 0);
});

test("Without a memo nothing is kept between calls: two calls answer alike from separate work", () => {
  const a: any = combine([IDS[0]]);
  const b: any = combine([IDS[0]]);
  assert.notEqual(a, b);
  assert.deepEqual(a, b);
});

test("governingZone combines through the memo when given one", () => {
  const memo: any = makeMemo();
  const z = governingZone([IDS[0]], null, memo);
  assert.equal(z, governingZone([IDS[0]], null));
  assert.equal(memo.calls.set, 1);
  governingZone([IDS[0]], null, memo);
  assert.equal(memo.calls.hits, 1);
});

test("What the memo throws reaches the caller", () => {
  const memo: any = {
    get() {
      throw new Error("memo broke");
    },
    set() {},
  };
  assert.throws(() => combine([IDS[0]], memo), /memo broke/);
});

test("The memo is optional: combine and governingZone state only their required parameters", () => {
  assert.equal(contract.combine.length, 1);
  assert.equal(contract.governingZone.length, 2);
});
