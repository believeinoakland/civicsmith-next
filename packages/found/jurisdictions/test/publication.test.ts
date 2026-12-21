import assert from "node:assert/strict";
import { test } from "node:test";
import { combine, get, validate } from "./support.ts";

const TEST: any = "test-port-ellery";
const marked: any = (id: string, published: unknown, extra: any = {}) => {
  const p = get(TEST);
  p.id = id;
  p.name = `${id} (test)`;
  p.covers = [id];
  p.spaces.project = { ...p.spaces.project, publication: { published, basis: "TEST", ...extra } };
  return p;
};
const codesAt: any = (r: any, path: string) => r.errors.filter((e: any) => e.path === path).map((e: any) => e.code);

// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
test("Spaces: a space may say whether its identifiers are published at source, as a boolean with a basis", () => {
  assert.equal(validate(marked("test-a", false)).ok, true);
  assert.equal(validate(marked("test-a", true)).ok, true);
  assert.deepEqual(codesAt(validate(marked("test-a", "no")), "spaces.project.publication.published"), [
    "value_invalid",
  ]);
  assert.deepEqual(codesAt(validate(marked("test-a", false, { why: "x" })), "spaces.project.publication.why"), [
    "unknown_section",
  ]);
  const unbased = marked("test-a", false);
  delete unbased.spaces.project.publication.basis;
  assert.deepEqual(codesAt(validate(unbased), "spaces.project.publication.basis"), ["basis_missing"]);
  const notObj = marked("test-a", false);
  notObj.spaces.project.publication = false;
  assert.deepEqual(codesAt(validate(notObj), "spaces.project.publication"), ["value_invalid"]);
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
test("Combine: profiles that agree on a space's publication keep it with every basis; profiles that disagree withhold it", () => {
  const agree = combine([marked("test-a", false), marked("test-b", false)]);
  assert.deepEqual(agree.view.spaces.project.publication, {
    published: false,
    profile: "test-a",
    bases: [
      { profile: "test-a", basis: "TEST" },
      { profile: "test-b", basis: "TEST" },
    ],
    basis: "TEST",
  });
  const split = combine([marked("test-a", false), marked("test-b", true)]);
  assert.equal(split.view.spaces.project.publication, undefined);
  assert.deepEqual(
    split.conflicts.map((c: any) => [c.code, c.at, c.values.map((v: any) => v.value)]),
    [["spaces", "spaces.project.publication", [{ published: false }, { published: true }]]],
  );
  const unmarked = combine([marked("test-a", false), TEST]);
  assert.equal(
    unmarked.view.spaces.project.publication.published,
    false,
    "a profile that says nothing does not disagree",
  );
});
