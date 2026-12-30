// Which act is spoken of: when two are known to be one, and when what is told of one would fit another.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type ActNamed, fitsToo, isSameAct, type ThingNamed } from "../contract.ts";

const no = (value: string, scheme = "ellery/contract/####-##") => [{ scheme, value }];
const contract = (value: string, name = "Harbour resurfacing"): ThingNamed => ({ name, numbers: no(value) });
const award: ActNamed = {
  ...{ kind: "award", days: { first: "2041-05-03", last: "2041-05-03" } },
  office: { name: "City Council", numbers: no("7", "ellery/body") },
  concerned: [contract("2041-17")],
  parties: [{ name: "Acme Paving", numbers: no("S-9", "ellery/vendor") }],
  within: { kind: "meeting", days: { first: "2041-05-03", last: "2041-05-03" }, rows: no("88", "legistar") },
  ...{ rows: [], settles: true },
};

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
test("two acts are one by a register's number, or by published numbers that leave nothing open, and by no name", () => {
  const theirs = (over: Partial<ActNamed>): ActNamed => ({ ...award, ...over });
  const elsewhere = { name: "Another spelling", numbers: no("2041-17") };
  for (const [over, is] of [
    [{}, true],
    [
      { concerned: [elsewhere], office: { name: null, numbers: award.office.numbers }, parties: [], within: null },
      true,
    ],
    // Two contracts in one vote, and one of them alone.
    [{ concerned: [contract("2041-17"), contract("2041-18")] }, false],
    [{ concerned: [contract("2041-18")] }, false],
    [{ concerned: [{ name: "Harbour resurfacing", numbers: [] }] }, false],
    [{ concerned: [] }, false],
    // The same number in another place's scheme.
    [{ concerned: [{ name: null, numbers: no("2041-17", "marlow/contract/####-##") }] }, false],
    [{ office: { name: "City Council", numbers: [] } }, false],
    [{ days: { first: "2041-05-03", last: "2041-05-04" } }, false],
    [{ days: null }, false],
    [{ parties: [{ name: "Acme Paving", numbers: no("S-10", "ellery/vendor") }] }, false],
    [{ within: { kind: "meeting", days: award.days, rows: no("89", "legistar") } }, false],
    [{ settles: false }, false],
  ] as const satisfies readonly (readonly [Partial<ActNamed>, boolean])[]) {
    assert.equal(isSameAct(award, theirs(over)), is, JSON.stringify(over));
    assert.equal(isSameAct(theirs(over), award), is, JSON.stringify(over));
  }
  // One contract is paid many times on a day.
  assert.equal(isSameAct({ ...award, kind: "payment" }, { ...award, kind: "payment" }), false);
  // Two ordinances adopted in one evening, each amending the same one.
  const amended = { kind: "adoption", concerned: [{ name: null, numbers: no("12187", "ellery/enactment/#####") }] };
  assert.equal(isSameAct(theirs(amended), theirs(amended)), false);
  // Two contracts awarded in one evening out of one fund.
  const fund = { concerned: [{ name: "General fund", numbers: no("100-10", "ellery/fund/###-##") }] };
  assert.equal(isSameAct(theirs(fund), theirs(fund)), false);
  const both = { concerned: [contract("2041-17"), ...fund.concerned] };
  assert.equal(isSameAct(theirs(both), theirs(both)), true);
  const row = { rows: no("41-203", "legistar") };
  assert.equal(isSameAct({ ...award, ...row, settles: false }, theirs({ ...row, kind: "vote", concerned: [] })), true);
  // One vote, and another office judged by it.
  const board = { name: "Harbour Board", numbers: no("8", "ellery/body") };
  assert.equal(isSameAct({ ...award, ...row }, theirs({ ...row, office: board })), false);
  assert.equal(isSameAct({ ...award, ...row }, theirs({ rows: no("41-204", "legistar") })), false);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("what is told of an act fits another that holds all of it, and none that lacks a part", () => {
  const bare: ActNamed = { ...award, concerned: [], parties: [], within: null };
  const other: ActNamed = { ...award, concerned: [contract("2041-18", "Pier repair")] };
  assert.equal(fitsToo(bare, other), true);
  assert.equal(fitsToo(award, other), false);
  // Two contracts of one name read alike until a number is told.
  const named = { ...bare, concerned: [{ name: "harbour  Resurfacing", numbers: [] }] };
  assert.equal(fitsToo(named, { ...other, concerned: [contract("2041-19")] }), true);
  assert.equal(fitsToo(named, { ...other, concerned: [] }), false);
  assert.equal(fitsToo({ ...bare, kind: null, days: null }, other), true);
  assert.equal(fitsToo(bare, { ...other, days: null }), false);
  // Of a larger event whose kind isn't told a reader can't say that it is another than this one.
  const inLarger = (kind: string | null) => ({ ...bare, within: { kind, days: award.days, rows: [] } });
  assert.deepEqual(
    [null, "meeting", "hearing"].map((kind) => fitsToo(inLarger(kind), other)),
    [true, true, false],
  );
  assert.equal(fitsToo(inLarger(null), { ...other, within: null }), false);
  assert.equal(fitsToo({ ...bare, rows: no("41-203", "legistar") }, other), false);
  // Told as "a person", which no company is.
  const toPerson = { ...bare, parties: [{ name: null, numbers: [] }] };
  assert.equal(fitsToo(toPerson, other), false);
  assert.equal(fitsToo(toPerson, { ...other, parties: [...other.parties, ...toPerson.parties] }), true);
});
