// What a leg may rest on, the falsifier's form and the answer on an office, each read from an act's argument or a
// document's field.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFalsifier, readLegTarget, readOfficeAnswer } from "../contract.ts";
import { HASH } from "./support.ts";

const SOUND: readonly Record<string, unknown>[] = [
  { kind: "content", document: "INFO-2026-0001-harbor-lease", address: HASH("a") },
  { kind: "inquiry", inquiry: "INQ-2026-0002-dredging-cost" },
  { kind: "published_case", case: "CASE-2026-a1b2c3d4e5f6a7b8", edition: 2, finding: "INQ-2026-0003-berth-fees" },
  { kind: "imported_finding", imported: "IMP-2026-a1b2c3d4e5f6a7b8", edition: 1, finding: "INQ-2025-0400-their-own" },
  { kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8", portion: "2.29.010" },
  { kind: "calculation", calculation: "CALC-2026-a1b2c3d4e5f6a7b8" },
  { kind: "occurrence", obligation: "DUT-2026-a1b2c3d4e5f6a7b8", occurrence: `OCC-${"0".repeat(32)}` },
  {
    kind: "derived_connection",
    id: HASH("b"),
    relationship: "acts_for",
    from: "ENT-2026-0001",
    to: "ENT-2026-0002",
    method: "ties/1",
    asOf: "2026-09-01",
  },
];

const refusal = (value: unknown): unknown => {
  const read = readLegTarget(value);
  return read.ok ? "read" : [read.code, read.field, read.never];
};

// canon:sxt8qr — What a leg may rest on, and nothing else
test("each of the eight kinds is read as it was given, and refused by the field that is missing or is not one of its own", () => {
  for (const sound of SOUND) {
    assert.deepEqual(readLegTarget(sound), { ok: true, value: sound }, String(sound.kind));
    for (const name of Object.keys(sound)) {
      if (name === "kind" || name === "portion") continue;
      for (const bad of [undefined, null, "", 7.5, {}])
        assert.deepEqual(refusal({ ...sound, [name]: bad }), ["leg_malformed", name, null], `${sound.kind}.${name}`);
    }
    assert.deepEqual(refusal({ ...sound, grade: "A" }), ["leg_malformed", "grade", null]);
  }
  assert.deepEqual(readLegTarget({ kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8" }), {
    ok: true,
    value: { kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8", portion: null },
  });
  assert.deepEqual(refusal({ kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8", portion: " " }), [
    "leg_malformed",
    "portion",
    null,
  ]);
});

// canon:sxt8qr — What a leg may rest on, and nothing else
test("any other kind is refused, and a value that is no target at all is refused without throwing", () => {
  for (const kind of ["project", "money_fact", "event", "toString", "__proto__", "Content"])
    assert.deepEqual(refusal({ kind }), ["leg_kind_unknown", "kind", null], kind);
  for (const value of [undefined, null, 1, "content", [], [SOUND[0]]])
    assert.deepEqual(refusal(value), ["leg_malformed", null, null]);
  for (const value of [{}, { kind: 1 }, { kind: null }])
    assert.deepEqual(refusal(value), ["leg_malformed", "kind", null]);
});

// canon:2f9qtn — An action is never a leg
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
// canon:7rr71v — A hypothesis is never a leg, and a chain through one is a lead
// canon:2swc10 — A theme is never the basis of a claim, and the attempt is refused by name
test("an action, a hypothesis, a lead, a theme and an opinion are each refused by name, by kind and by the id given wherever one is asked for", () => {
  for (const kind of ["action", "hypothesis", "lead", "theme", "opinion"])
    assert.deepEqual(refusal({ kind, id: "x" }), ["leg_never", "kind", kind]);
  for (const [id, never] of [
    ["ACTN-2026-0001-records-request", "action"],
    ["HYP-2026-0001", "hypothesis"],
    ["LEAD-2026-0001-x", "lead"],
    ["CTD-2026-0001-x", "lead"],
    ["THEME-2026-0001", "theme"],
  ])
    for (const [place, name] of [
      [0, "document"],
      [1, "inquiry"],
      [2, "case"],
      [2, "finding"],
      [3, "imported"],
      [4, "norm"],
      [5, "calculation"],
      [6, "obligation"],
      [7, "from"],
      [7, "to"],
    ] as const)
      assert.deepEqual(refusal({ ...SOUND[place], [name]: id }), ["leg_never", name, never]);
});

test("an id is judged by its own kind's prefix, and nothing another kind of leg names is taken for a document", () => {
  assert.deepEqual(refusal({ kind: "inquiry", inquiry: "INFO-2026-0001-harbor-lease" }), [
    "leg_malformed",
    "inquiry",
    null,
  ]);
  assert.deepEqual(refusal({ kind: "calculation", calculation: "DUT-2026-0001" }), [
    "leg_malformed",
    "calculation",
    null,
  ]);
  for (const id of [
    "INQ-2026-0002-dredging-cost",
    "CALC-2026-a1b2c3d4e5f6a7b8",
    "IMP-2026-a1b2c3d4e5f6a7b8",
    "ENT-2026-0001",
    "EVT-2026-a1b2c3d4e5f6a7b8",
    "MNY-2026-a1b2c3d4e5f6a7b8",
    "PROJ-2026-a1b2c3d4e5f6a7b8",
    "info-2026-0001-x",
    "INFO-26-1",
    "INFO",
  ])
    assert.deepEqual(refusal({ ...SOUND[0], document: id }), ["leg_malformed", "document", null], id);
});

// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("a leg on a published or an accepted finding names one whole edition, from the first on", () => {
  for (const sound of [SOUND[2], SOUND[3]])
    for (const edition of [0, -1, 1.5, "1", Number.NaN])
      assert.deepEqual(refusal({ ...sound, edition }), ["leg_malformed", "edition", null], String(edition));
});

// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
test("a falsifier is stated or said to be absent, and a blank, a half and both at once are refused", () => {
  const none = { none: true, acceptedBy: "ana", acceptedAt: "2026-09-01T10:00:00Z" };
  assert.deepEqual(readFalsifier({ stated: "a signed waiver" }), { ok: true, value: { stated: "a signed waiver" } });
  assert.deepEqual(readFalsifier(none), { ok: true, value: none });
  for (const value of [
    undefined,
    null,
    "a signed waiver",
    [],
    {},
    { stated: "  " },
    { stated: 3 },
    { none: false },
    { none: "true", acceptedBy: "ana", acceptedAt: none.acceptedAt },
    { ...none, stated: "a signed waiver" },
    { stated: "a signed waiver", none: false },
  ])
    assert.deepEqual(readFalsifier(value), { ok: false, code: "falsifier_unaccounted" }, JSON.stringify(value));
});

// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
test("a falsifier accounted for in a form no document holds is refused as malformed, and not as missing", () => {
  const none = { none: true, acceptedBy: "ana", acceptedAt: "2026-09-01T10:00:00Z" };
  for (const value of [
    { stated: "a signed waiver\nor a vote" },
    { stated: "a signed waiver\u2028or a vote" },
    { stated: "a signed waiver", acceptedBy: "ana" },
    { ...none, why: "none was found" },
  ])
    assert.deepEqual(readFalsifier(value), { ok: false, code: "falsifier_malformed" }, JSON.stringify(value));
  assert.ok(readFalsifier({ stated: "a signed waiver", none: null, acceptedBy: null }).ok);
});

// canon:wkn4yw — An override missing its member or its date is refused
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
test("an absence that names no member or no real date is refused as unattributed", () => {
  const none = { none: true, acceptedBy: "ana", acceptedAt: "2026-09-01T10:00:00Z" };
  for (const over of [
    { acceptedBy: undefined },
    { acceptedBy: " " },
    { acceptedBy: 4 },
    { acceptedAt: undefined },
    { acceptedAt: "yesterday" },
    { acceptedAt: "2026-02-30T10:00:00Z" },
  ])
    assert.deepEqual(readFalsifier({ ...none, ...over }), { ok: false, code: "falsifier_unattributed" });
});

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:nh6ewp — The published form of an obligation-against-act finding
test("whether it is against an office is a no or a whole yes, and what is missing is told from what is malformed", () => {
  const yes = {
    against: true,
    office: "ENT-2026-0001",
    duty: [],
    applied: false,
    did: ["a leg"],
    cause: null,
    effect: { says: "The rent is lost.", legs: [] },
    action: "Put the lease to a vote.",
  };
  assert.deepEqual(readOfficeAnswer({ against: false }), { ok: true, value: { against: false } });
  assert.deepEqual(readOfficeAnswer({ ...yes, action: ` ${yes.action} ` }), { ok: true, value: yes });
  for (const value of [undefined, null, [], {}, "no", { against: null }, { ...yes, against: "true" }])
    assert.deepEqual(readOfficeAnswer(value), { ok: false, code: "office_answer_missing", part: null, size: null });
  const faults: readonly (readonly [object, string | null, (number | null)?])[] = [
    [{ why: "it is" }, null],
    [{ office: "The Port Board" }, "office"],
    [{ duty: null }, "duty"],
    [{ applied: undefined }, "duty"],
    [{ duty: ["one", "one"] }, "duty"],
    [{ did: [] }, "did"],
    [{ cause: { says: " ", legs: [] } }, "cause"],
    [{ cause: "Nobody asked." }, "cause"],
    [{ effect: { says: "One\nand two", legs: [] } }, "effect"],
    [{ effect: { says: "The rent is lost.", legs: [3] } }, "effect"],
    [{ action: null }, "action"],
    [{ action: "a".repeat(2001) }, "action", 2001],
  ];
  for (const [over, part, size = null] of faults)
    assert.deepEqual(
      readOfficeAnswer({ ...yes, ...over }),
      { ok: false, code: "office_answer_malformed", part, size },
      JSON.stringify(over).slice(0, 80),
    );
  assert.deepEqual(readOfficeAnswer({ ...yes, against: false }).ok, false);
});
