// Whether the grounds of a basis share an origin, and which legs are independent evidence.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type EvidenceSource,
  type EvidenceSources,
  independenceOf,
  independentLegs,
  type Origin,
  type OriginKind,
} from "../contract.ts";

const from = (kind: OriginKind, ref: string, undetermined = false): Origin => ({ kind, ref, undetermined });
const under = (ground: string | null, found: readonly Origin[], complete = true) => ({
  ground,
  origins: { found, complete },
});

// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
test("every pair of grounds that shares an origin is named with every origin it shares, of whatever kind", () => {
  const kinds: OriginKind[] = [
    "document",
    "capture",
    "address",
    "event",
    "person",
    "issuer",
    "table",
    "calculation",
    "standard",
    "obligation",
  ];
  const all = kinds.map((kind) => from(kind, "one"));
  assert.deepEqual(independenceOf([under("x", all), under("y", all), under("z", [from("document", "other")])]), {
    state: "shared",
    shared: [{ first: "x", second: "y", through: all }],
  });
  assert.deepEqual(
    independenceOf([under("x", [from("event", "one")]), under("y", [from("person", "one")])]),
    { state: "independent", shared: [] },
    "one reference of two kinds is two origins",
  );
});

test("a ground's origins are those of all its legs, and a leg in no ground ties none together", () => {
  const split = [
    under("x", [from("capture", "a")]),
    under("x", [from("event", "e")]),
    under("y", [from("event", "e")]),
    under(null, [from("capture", "a"), from("capture", "b")], false),
  ];
  assert.deepEqual(independenceOf(split).shared, [{ first: "x", second: "y", through: [from("event", "e")] }]);
  assert.deepEqual(independenceOf([split[0], split[3], under("y", [from("capture", "b")])] as typeof split), {
    state: "independent",
    shared: [],
  });
});

test("fewer than two grounds asks nothing", () => {
  assert.deepEqual(independenceOf([]), { state: "not_asked", shared: [] });
  assert.deepEqual(independenceOf([under("x", []), under("x", []), under(null, [])]), {
    state: "not_asked",
    shared: [],
  });
});

test("an origin uncertain on either side, or a list cut short, is undetermined and never independence", () => {
  const unsure = from("issuer", "harbor", true);
  const sure = from("issuer", "harbor");
  assert.deepEqual(independenceOf([under("x", [sure]), under("y", [unsure])]), {
    state: "undetermined",
    shared: [{ first: "x", second: "y", through: [unsure] }],
  });
  assert.equal(independenceOf([under("x", [], false), under("y", [])]).state, "undetermined");
  // Certain through any one leg of each ground is certain.
  assert.equal(independenceOf([under("x", [unsure]), under("x", [sure]), under("y", [sure])]).state, "shared");
  assert.equal(independenceOf([under("x", [sure]), under("x", [unsure]), under("y", [sure])]).state, "shared");
});

const source = (kind: EvidenceSource["kind"], ref: string, undetermined = false): EvidenceSource => ({
  kind,
  ref,
  undetermined,
});
const evidence = (...found: EvidenceSource[]): EvidenceSources => ({ found, complete: true });

// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
test("legs are independent evidence of each other unless they share one source, and the answer is the same both ways", () => {
  const tip = evidence(source("document", "observation"), source("speaker", "member-1"));
  const minutes = evidence(source("document", "minutes"), source("address", "city.example/minutes"));
  const copy = evidence(source("document", "copy"), source("address", "city.example/minutes"));
  const again = evidence(source("document", "letter"), source("speaker", "member-1"));
  assert.deepEqual(independentLegs([tip, minutes, copy, again]), [
    [1, 2],
    [0, 3],
    [0, 3],
    [1, 2],
  ]);
  assert.deepEqual(independentLegs([tip]), [[]]);
  assert.deepEqual(independentLegs([]), []);
});

// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
test("a list cut short and a source only suspected are never independence", () => {
  const known = evidence(source("document", "a"));
  const cut: EvidenceSources = { found: [source("document", "b")], complete: false };
  const suspected = evidence(source("document", "c"), source("speaker", "clerk", true));
  const clerk = evidence(source("document", "d"), source("speaker", "clerk"));
  assert.deepEqual(independentLegs([known, cut]), [[], []]);
  assert.deepEqual(independentLegs([suspected, clerk, known]), [[2], [2], [0, 1]]);
});
