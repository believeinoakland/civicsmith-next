// A version's digest, which is what keeps it frozen, and the comparison of two.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type BasisVersion, compareVersions, compositionDigest, type Leg } from "../contract.ts";
import { content, ground, inquiry, instant, leg, target, version } from "./support.ts";

const lowered = { statement: "s1", effect: { did: "lowered", axis: "capture", to: "C" } } as const;
const base = version({
  claim: "the lease was never put to a vote",
  derivedFrom: "earlier",
  regrouped: { by: "ana", at: instant(), why: "one set too many" },
  grounds: [ground("records", { statement: "the minutes alone show it" }), ground("spare")],
  legs: [
    leg({ ground: "records", stated: { capture: "B" }, note: "page 4", applied: [lowered] }),
    leg({ target: inquiry() }),
  ],
});

// canon:tkrc1g — A version is frozen once written, and editing makes a new version
test("two versions that differ in any one field have different digests, and one version always has the same", () => {
  const later = instant("2026-09-02T10:00:00Z");
  const [first, second] = base.legs as [Leg, Leg];
  const [records, spare] = base.grounds;
  assert.ok(records !== undefined && spare !== undefined && base.regrouped !== null);
  const withLeg = (over: Partial<Leg>): BasisVersion => ({ ...base, legs: [{ ...first, ...over }, second] });
  const others: BasisVersion[] = [
    { ...base, name: "second" },
    { ...base, description: "another account" },
    { ...base, claim: null },
    { ...base, derivedFrom: null },
    { ...base, by: { by: "machine" } },
    { ...base, by: { by: "member", member: "bo" } },
    { ...base, at: later },
    { ...base, regrouped: null },
    { ...base, regrouped: { ...base.regrouped, by: "bo" } },
    { ...base, regrouped: { ...base.regrouped, at: later } },
    { ...base, regrouped: { ...base.regrouped, why: "other" } },
    { ...base, grounds: [records] },
    { ...base, grounds: [spare, records] },
    { ...base, grounds: [{ ...records, assertedBy: "bo" }, spare] },
    { ...base, grounds: [{ ...records, at: later }, spare] },
    { ...base, grounds: [{ ...records, statement: null }, spare] },
    { ...base, legs: [second, first] },
    { ...base, legs: [first] },
    withLeg({ target: content("c") }),
    withLeg({ role: "cuts_against" }),
    withLeg({ ground: "spare" }),
    withLeg({ stated: { connection: "B" } }),
    withLeg({ hunch: true }),
    withLeg({ note: null }),
    withLeg({ by: { by: "machine" } }),
    withLeg({ at: later }),
    withLeg({ applied: [] }),
    withLeg({ applied: [{ statement: "s1", effect: { did: "excluded" } }] }),
    withLeg({ applied: [{ statement: "s1", effect: { ...lowered.effect, to: "D" } }] }),
  ];
  const digests = [base, ...others].map(compositionDigest);
  assert.equal(new Set(digests).size, digests.length);
  assert.equal(compositionDigest(structuredClone(base)), digests[0]);
});

test("what happened to a version since, carried beside it, is no part of its composition", () => {
  const moved = { ...base, state: "accepted", hidden: true };
  assert.equal(compositionDigest(moved), compositionDigest(base));
});

// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
test("a comparison names the fields that differ, the legs only one has, and the shared legs that moved, by place in each", () => {
  const [a, b, c] = [leg({ target: content("a") }), leg({ target: content("b") }), leg({ target: inquiry() })];
  const first = version({ legs: [a, b, c], claim: "one" });
  const second = version({
    description: "read again",
    legs: [leg({ target: content("d") }), { ...c, stated: { connection: "B" } }, { ...a, note: "seen twice" }],
  });
  assert.deepEqual(compareVersions(first, second), {
    fields: ["claim", "description"],
    onlyFirst: [1],
    onlySecond: [0],
    moved: [{ first: 2, second: 1 }],
  });
  assert.deepEqual(compareVersions(first, first), { fields: [], onlyFirst: [], onlySecond: [], moved: [] });
});

test("a ground, a letter or a hunch mark moves a leg; a changed role makes it another leg", () => {
  const plain = version({ legs: [leg()] });
  for (const over of [{ ground: "records" }, { stated: { capture: "B" } }, { hunch: true }] as const)
    assert.deepEqual(compareVersions(plain, version({ legs: [leg(over)] })).moved, [{ first: 0, second: 0 }]);
  const cutting = compareVersions(plain, version({ legs: [leg({ role: "cuts_against" })] }));
  assert.deepEqual([cutting.onlyFirst, cutting.onlySecond, cutting.moved], [[0], [0], []]);
  // One edition of a case is not another.
  const cited = (edition: number): Leg =>
    leg({
      target: target({ kind: "published_case", case: "CASE-2026-0001", edition, finding: "INQ-2026-0003-berth-fees" }),
    });
  assert.deepEqual(compareVersions(version({ legs: [cited(1)] }), version({ legs: [cited(2)] })).onlyFirst, [0]);
});

test("the order grounds are declared in is no difference, and what one says is", () => {
  const [x, y] = [ground("x"), ground("y")];
  assert.deepEqual(compareVersions(version({ grounds: [x, y] }), version({ grounds: [y, x] })).fields, []);
  const said = version({ grounds: [x, { ...y, statement: "enough" }] });
  assert.deepEqual(compareVersions(version({ grounds: [x, y] }), said).fields, ["grounds"]);
});

test("one passage cited in two sets of reasons is matched leg for leg", () => {
  const twice = version({ legs: [leg({ ground: "x" }), leg({ ground: "y" })] });
  assert.deepEqual(compareVersions(twice, version({ legs: [leg({ ground: "y" })] })), {
    fields: [],
    onlyFirst: [0],
    onlySecond: [],
    moved: [],
  });
  assert.deepEqual(compareVersions(twice, version({ legs: [leg({ ground: "y" }), leg({ ground: "z" })] })).moved, [
    { first: 0, second: 1 },
  ]);
});
