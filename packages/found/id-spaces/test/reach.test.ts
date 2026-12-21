import assert from "node:assert/strict";
import { test } from "node:test";
import { reach } from "../contract.ts";
import { DISSENT, HARBOR, JUNK, jurisdiction, LAKESHORE, UNMEASURED } from "./support.ts";

const H = jurisdiction(HARBOR);
const L = jurisdiction(LAKESHORE);
const ORD = { kind: "ordinance", floor: 12274, system: "harbor.legis" };
const RES = { kind: "resolution", floor: 75950, system: "harbor.legis" };

// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
test("with a kind, a number is inside at or above its floor and outside the reach below it, with the floor judged", () => {
  for (const f of [ORD, RES]) {
    for (const n of [f.floor, f.floor + 1, f.floor * 10])
      assert.deepEqual(reach(H, n, f.kind), { reach: "inside", floors: [f] });
    for (const n of [f.floor - 1, 1, 0]) assert.deepEqual(reach(H, n, f.kind), { reach: "outside_reach", floors: [f] });
    assert.equal(reach(H, String(f.floor), f.kind).reach, "inside", "a string of digits is a number");
    assert.equal(reach(H, ` ${f.floor} `, f.kind).reach, "inside");
  }
  assert.equal(reach(L, 99, "bylaw").reach, "outside_reach");
  assert.equal(reach(L, 100, "bylaw").reach, "inside");
});

// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
// canon:wwwc20 — A "no" always says which kind it is
test("with no kind, a number is outside below every floor, inside at or above every floor, and otherwise the kinds disagree", () => {
  assert.deepEqual(reach(H, 12273, null), { reach: "outside_reach", floors: [ORD, RES] });
  assert.deepEqual(reach(H, 75950, null), { reach: "inside", floors: [ORD, RES] });
  for (const n of [12274, 13035, 75949])
    assert.deepEqual(reach(H, n, null), {
      reach: "undetermined",
      why: "kinds_disagree",
      floors: [ORD, RES],
      unknown: [],
    });
  const U = jurisdiction(HARBOR, UNMEASURED);
  const unknown = [{ kind: "proclamation", why: "floor_unmeasured" }];
  assert.deepEqual(reach(U, 1, null), { reach: "undetermined", why: "floor_unmeasured", floors: [ORD, RES], unknown });
  for (const n of [13035, 99999])
    assert.deepEqual(reach(U, n, null), { reach: "undetermined", why: "kinds_disagree", floors: [ORD, RES], unknown });
  assert.deepEqual(reach(jurisdiction(), 5, null), { reach: "undetermined", why: "no_kinds", floors: [], unknown: [] });
});

// canon:wwwc20 — A "no" always says which kind it is
test("with no floor for the kind, the reach is undetermined and says why: unnamed, unmeasured or withheld", () => {
  const U = jurisdiction(HARBOR, UNMEASURED);
  assert.deepEqual(reach(U, 5, "proclamation"), {
    reach: "undetermined",
    why: "floor_unmeasured",
    floors: [],
    unknown: [{ kind: "proclamation", why: "floor_unmeasured" }],
  });
  assert.deepEqual(reach(H, 5, "bylaw"), {
    reach: "undetermined",
    why: "kind_unnamed",
    floors: [],
    unknown: [{ kind: "bylaw", why: "kind_unnamed" }],
  });
  const D = jurisdiction(HARBOR, DISSENT);
  assert.deepEqual(
    D.conflicts.map((c) => c.at),
    ["spaces.enactment.kinds[ordinance].floor"],
  );
  for (const n of [1, 12100, 99999])
    assert.deepEqual(reach(D, n, "ordinance"), {
      reach: "undetermined",
      why: "floor_withheld",
      floors: [],
      unknown: [{ kind: "ordinance", why: "floor_withheld" }],
    });
  assert.equal(reach(D, 80000, "resolution").reach, "inside", "a floor not withheld still decides");
  assert.deepEqual(reach(D, 80000, null), {
    reach: "undetermined",
    why: "kinds_disagree",
    floors: [RES],
    unknown: [{ kind: "ordinance", why: "floor_withheld" }],
  });
  assert.deepEqual(
    (reach(D, 10, null) as any).why,
    "floor_withheld",
    "outside every known floor, the withheld one decides",
  );
});

// canon:wwwc20 — A "no" always says which kind it is
test("a value that is not a whole number has no reach, and no view makes reach throw", () => {
  for (const n of ["x", "", "12.5", "-3", "1e5", 12.5, Number.NaN, Number.POSITIVE_INFINITY, "LS-42"])
    assert.deepEqual(
      reach(H, n, "ordinance"),
      { reach: "undetermined", why: "not_a_number", floors: [], unknown: [] },
      String(n),
    );
  for (const j of JUNK) for (const kind of ["ordinance", null]) assert.equal(reach(j, 5, kind).reach, "undetermined");
});
