// Whom a rule binds by whoever made it, what was decided of what, and from when until when a rule is in force, on the
// rule's own page, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { Norm, Relation } from "@civicsmith/substrate-norms";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { standard } from "../src/standard.ts";
import type { Memory } from "../src/standard-page.ts";
import { asksOf, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
type Bound = Norm["period"]["start"];
const UNSTATED: Bound = { stated: false, removed: [] };
const on = (value: string) => ({ stated: true, date: { value } });
const CITES = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
const RULE = {
  ...{ id: "STD-1", kind: "court", citation: "Order of 16 November", issuer: { entity: "ENT-2" }, detail: null },
  ...{ held: { state: "text", text: [CITES] }, instrument: { key: "MC" }, passages: [], placeUndetermined: [] },
  copy: { declared: "official", saysOfItself: [], currentThrough: null },
  period: { start: UNSTATED, end: UNSTATED },
  ...{ removed: [], supersedes: null, corrects: null, supersededBy: null, reason: "held", notPublic: null },
};
const WHOM = {
  ...{ adoptions: [], impositions: [], benchmarks: [], commitments: [], reliances: [], outside: [] },
  ...{ adoptionsRemoved: [], impositionsRemoved: [], commitmentsRemoved: [], reliancesRemoved: [], outsideRemoved: [] },
};
const names = { entity: () => null, document: () => ({ name: "Order", address: null }), event: () => null };
const links = (...items: readonly object[]) =>
  yes({ given: { items, next: null }, more: { "STD-1": yes(RULE), "STD-2": yes({ ...RULE, id: "STD-2" }) } });
/** The page of a rule of which no link is recorded but those given. */
const page = (norm: object, readings: object = {}, memory: Partial<Memory> = {}, id = "STD-1") => {
  const given = { portions: [], forces: [], overrides: [], whom: WHOM, knownThrough: [] };
  const read = yes({ given: { ...given, norm: { ...RULE, id, ...norm } }, names });
  return shown(standard, id, { read, temporal: links(), referential: links(), court: links(), ...readings }, memory);
};
const SAYS = ["decided-binds", "decided-case", "issued-standard", "issued-binds", "whom-none", "whom-none-else"];
const saysOf = (norm: object): readonly string[] => {
  const { says } = page(norm);
  return SAYS.filter((one) => says(`screen.standard.${one}`) === 1);
};

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
test("what was decided is never said to bind whoever decided it, nor nobody, and a standard doesn't bind by being issued", () => {
  const madeIn = { form: "order", madeIn: { proceeding: "ENT-5" } };
  for (const kind of ["court", "agency"])
    for (const issuer of [{ entity: "ENT-2" }, { name: "Marlow County Court" }]) {
      assert.deepEqual(saysOf({ kind, issuer }), ["decided-binds"]);
      assert.deepEqual(saysOf({ kind, issuer, detail: madeIn }), ["decided-binds", "decided-case"]);
    }
  assert.deepEqual(saysOf({ kind: "standard" }), ["issued-standard", "whom-none"]);
  assert.deepEqual(saysOf({ kind: "ordinance" }), ["issued-binds", "whom-none-else"]);
  assert.deepEqual(saysOf({ kind: "ordinance", issuer: { name: "the council" } }), ["whom-none"]);
});

// canon:zkmsah — The member links a decision to the provision it interprets; each citation shows "verified" or "not verified"
test("what a decision says of a rule stands on the page of either, with its withdrawal, and none is said only where all was read", () => {
  const applies = {
    ...{ id: "NRF-1", kind: "court_applies", set: "court_link", effective: null, detail: null, proposal: null },
    ...{ from: { norm: "STD-1", path: null }, to: { norm: "STD-2", path: "5(a)" }, cites: CITES },
    grade: { scale: "connection", letter: "C" },
    ...{ by: "ann", at: "2026-12-30T10:00:00.000Z", reason: "It says so.", placeUndetermined: [], withdrawn: null },
  } as unknown as Relation;
  const NONE = "screen.standard.relations-none";
  for (const id of ["STD-1", "STD-2"]) {
    const { says, of } = page({}, { court: links(applies) }, {}, id);
    assert.deepEqual([says("screen.standard.link-applies"), says("screen.standard.this-rule"), says(NONE)], [1, 1, 0]);
    assert.deepEqual(
      of(OPS.withdrawNormFact).map(({ args }) => args({ reason: "why" })),
      [{ fact: "NRF-1", reason: "why" }],
    );
  }
  assert.equal(page({}).says(NONE), 1);
  assert.equal(page({}, { court: { is: "unreached" } }).says(NONE), 0);
  assert.ok(asksOf(standard, "STD-1").court?.includes('"set":"court_link"'));
});

// canon:pex8b5 — Standard
test("a rule is in force from a day until a day, and a bound that isn't stated is said to be so", () => {
  const [april, november] = [on("2026-04-01"), on("2026-11-09")];
  const WORDS = ["from", "until", "no-start", "no-end"];
  for (const [start, end, counts] of [
    [april, november, [2, 2, 0, 0]],
    [april, UNSTATED, [2, 0, 0, 2]],
    [UNSTATED, november, [0, 2, 2, 0]],
    [UNSTATED, UNSTATED, [0, 0, 2, 2]],
  ] as const) {
    // Once at the head of the page, and once in the answer for a day.
    const covered = { given: { answer: "in_force", reason: { covered: { start, end } }, version: null }, more: {} };
    const { says } = page({ period: { start, end } }, { inForce: yes(covered) }, { day: "2026-10-08" });
    assert.deepEqual(
      WORDS.map((one) => says(`screen.subject.${one}`)),
      counts,
    );
  }
});
