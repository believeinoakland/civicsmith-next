import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, list } from "./support.ts";

const IDS: any = list().map((p: any) => p.id);
const LISTS: any = [[IDS[0]], [IDS[1]], [IDS[0], IDS[1]], [IDS[1], IDS[0]], [IDS[0], IDS[0]]];

test("Combining held ids gives the same answer as combining copies of the same profiles", () => {
  for (const ids of LISTS) {
    const fromCopies = combine(ids.map((id: any) => get(id)));
    const a = combine(ids);
    const b = combine(ids);
    assert.deepEqual(a, fromCopies, ids.join("+"));
    assert.deepEqual(b, fromCopies, ids.join("+"));
  }
});

test("Every answer is the caller's own copy: changing one changes no later answer, and no two share an object", () => {
  const ids: any = [IDS[0]];
  const pristine: any = combine(get(IDS[0]) ? [get(IDS[0])] : ids);
  const a: any = combine(ids);
  const b: any = combine(ids);
  assert.notEqual(a, b);
  assert.notEqual(a.view, b.view);
  assert.notEqual(a.conflicts, b.conflicts);
  a.view.name = "changed";
  a.view.fiscal_year.length = 0;
  a.view.profiles.push("x");
  a.conflicts.push({ at: "x" });
  delete a.view.deadlines;
  const c: any = combine(ids);
  assert.deepEqual(c, pristine);
  assert.deepEqual(b, pristine);
});

test("A refusal never outlives its call: an unknown id still gives unknown_profile, and a held one still answers after it", () => {
  const bad: any = combine(["no-such-profile"]);
  assert.equal(bad.ok, false);
  assert.equal(bad.errors[0].code, "unknown_profile");
  bad.errors[0].code = "changed";
  assert.equal(combine(["no-such-profile"]).errors[0].code, "unknown_profile");
  assert.equal(combine([IDS[0], "no-such-profile"]).errors[0].at, 1);
  assert.equal(combine([IDS[0]]).ok, true);
  assert.equal(combine(null).errors[0].code, "not_a_list");
});
