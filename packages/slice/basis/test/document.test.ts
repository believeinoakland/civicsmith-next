// A basis and its versions in a question's front matter: written, read back, and refused whole with every fault.
import assert from "node:assert/strict";
import { test } from "node:test";
import { CORE_FIELDS, type FrontMatterValue, readDocument, writeDocument } from "@civicsmith/kernel-grammar";
import {
  BASIS_FIELDS,
  type BasisFaultCode,
  type Leg,
  type QuestionBasis,
  readQuestionBasis,
  writeQuestionBasis,
} from "../contract.ts";
import {
  basis,
  content,
  faultsIn,
  faultsOf,
  ground,
  HASH,
  inquiry,
  instant,
  leg,
  OTHER,
  QUESTION,
  target,
  version,
} from "./support.ts";

type Rows = Record<string, Record<string, unknown>[]>;
const codes = (faults: readonly { readonly code: BasisFaultCode }[]): BasisFaultCode[] => faults.map((one) => one.code);
const live = (...legs: Leg[]): { live: QuestionBasis["live"] } => ({ live: { legs, grounds: [] } });
const machine = { by: "machine" } as const;

/** A sound basis's rows with one row's fields changed. */
function changed(field: string, over: Record<string, unknown>, row = 0): Rows {
  const rows = structuredClone(writeQuestionBasis(whole)) as unknown as Rows;
  Object.assign(rows[field]?.[row] as object, over);
  return rows;
}

const whole: QuestionBasis = {
  live: {
    legs: [
      leg({ ground: "the records", stated: { capture: "B", connection: "C" }, note: "page 4 # and 5" }),
      leg({ target: content("b"), stated: { testimony: "D" } }),
      leg({ target: content("c"), hunch: true, note: "123" }),
      leg({ target: content("d"), role: "cuts_against", note: "[not, a list]" }),
    ],
    grounds: [ground("the records", { statement: "null" })],
  },
  versions: [
    version({
      name: "first",
      claim: "the lease was never put to a vote",
      legs: [
        leg({ target: inquiry(), ground: "a", stated: { connection: "B" } }),
        leg({
          target: target({
            kind: "published_case",
            case: "CASE-2026-0001",
            edition: 2,
            finding: "INQ-2026-0003-berth-fees",
          }),
          ground: "a",
        }),
        leg({
          target: target({ kind: "imported_finding", imported: "IMP-2026-0001", edition: 1, finding: "their: 'own'" }),
        }),
        leg({ target: target({ kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8", portion: "2.29.010 (a)" }) }),
        leg({
          target: target({ kind: "standard", norm: "STD-2026-a1b2c3d4e5f6a7b8", portion: null }),
          role: "cuts_against",
        }),
      ],
      grounds: [ground("a")],
    }),
    version({
      name: "second",
      derivedFrom: "first",
      regrouped: { by: "ana", at: instant("2026-09-02T10:00:00.123Z"), why: 'said "both" are needed' },
      legs: [
        leg({ target: inquiry() }),
        leg({
          target: target({ kind: "calculation", calculation: "CALC-2026-0001" }),
          applied: [
            { statement: "set, one", effect: { did: "lowered", axis: "capture", to: "C" } },
            { statement: "s2", effect: { did: "excluded" } },
            { statement: "s3", effect: { did: "inference_refused" } },
          ],
        }),
        leg({
          target: target({ kind: "occurrence", obligation: "DUT-2026-0001", occurrence: `OCC-${"0".repeat(32)}` }),
        }),
      ],
    }),
    version({
      name: "suggested 1.0",
      derivedFrom: "first",
      by: machine,
      legs: [
        leg({ target: inquiry(), by: machine }),
        leg({
          target: target({
            kind: "derived_connection",
            id: HASH("e"),
            relationship: "acts_for",
            from: "ENT-2026-0001",
            to: "ENT-2026-0002",
            method: "ties/1",
            asOf: "2026-09-01",
          }),
          by: machine,
        }),
      ],
    }),
    version({ name: "empty" }),
  ],
};

test("a basis of every kind of leg is read back from its document's own text as it was written", () => {
  const fields = writeQuestionBasis(whole);
  assert.deepEqual(Object.keys(fields), [...BASIS_FIELDS]);
  const core = Object.fromEntries(CORE_FIELDS.map((name) => [name, null]));
  const text = writeDocument({ ...core, ...fields } as Parameters<typeof writeDocument>[0], "");
  const read = readDocument(text).fields;
  assert.ok(read !== null);
  assert.deepEqual(readQuestionBasis(QUESTION, read, "being_written"), { ok: true, value: whole });
});

test("a question with none of the fields, or with each empty, has an empty basis", () => {
  assert.deepEqual(readQuestionBasis(QUESTION, {}, "held"), { ok: true, value: basis() });
  assert.deepEqual(readQuestionBasis(QUESTION, writeQuestionBasis(basis()), "held"), { ok: true, value: basis() });
});

test("a text holding a line break is never written", () => {
  for (const break_ of ["\n", "\r", "\u2028", "\u2029"])
    for (const over of [
      live(leg({ note: `one${break_}two` })),
      { versions: [version({ description: `one${break_}two` })] },
      { live: { legs: [], grounds: [ground("x", { statement: `one${break_}two` })] } },
    ])
      assert.throws(() => writeQuestionBasis(basis(over)), RangeError);
});

test("a leg's row is refused by the field that is missing, not of its form, or no leg's", () => {
  for (const [over, field] of [
    [{ kind: null }, "kind"],
    [{ address: "short" }, "address"],
    [{ role: "maybe" }, "role"],
    [{ role: undefined }, "role"],
    [{ ground: 3 }, "ground"],
    [{ hunch: "yes" }, "hunch"],
    [{ note: 3 }, "note"],
    [{ note: " " }, "note"],
    [{ stated_capture: "E" }, "stated_capture"],
    [{ by: "ana" }, "by"],
    [{ by: undefined }, "by"],
    [{ member: undefined }, "member"],
    [{ at: "2026-09-01" }, "at"],
    [{ grade_axis: "capture" }, "grade_axis"],
  ] as const) {
    const faults = faultsOf(changed("basis", over, 1));
    assert.deepEqual(
      faults,
      [{ code: "leg_malformed", at: { version: null, leg: 1, ground: null }, field, never: null }],
      field,
    );
  }
  assert.deepEqual(codes(faultsOf({ basis: ["text", null, ["list"]] })), Array(3).fill("leg_malformed"));
});

// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
test("a statement applied to a leg is whole, names what it did, and none is missing from the count", () => {
  const applied = (over: Record<string, unknown>) =>
    faultsOf(changed("basis_version_legs", over, 6)).map((one) => [one.code, one.field]);
  assert.deepEqual(applied({}), []);
  for (const [over, field] of [
    [{ applied_1_statement: undefined }, "applied_1_statement"],
    [{ applied_2_statement: null, applied_2_did: null }, "applied_2_statement"],
    [{ applied_1_did: "raised" }, "applied_1_did"],
    [{ applied_1_axis: undefined }, "applied_1_axis"],
    [{ applied_1_to: "E" }, "applied_1_to"],
    [{ applied_2_axis: "capture" }, "applied_2_axis"],
    [{ applied_3_to: "C" }, "applied_3_to"],
    [{ applied_5_did: "excluded" }, "applied_4_statement"],
    [{ applied_01_did: "excluded" }, "applied_01_did"],
  ] as const)
    assert.deepEqual(applied(over), [["leg_malformed", field]], field);
});

// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
test("a leg on what is none of the eight kinds, or on what is never a leg, is refused in the live basis and in a version", () => {
  assert.deepEqual(codes(faultsOf({ basis: [{ ...row(leg()), kind: "event" }] })).slice(0, 1), ["leg_kind_unknown"]);
  const lead = { ...row(leg()), document: "LEAD-2026-0001-x" };
  assert.deepEqual(faultsOf({ basis: [lead] }), [
    { code: "leg_never", at: { version: null, leg: 0, ground: null }, field: "document", never: "lead" },
  ]);
  const rows = {
    ...writeQuestionBasis(basis({ versions: [version()] })),
    basis_version_legs: [{ version: "first", ...lead }],
  };
  assert.deepEqual(faultsOf(rows), [
    { code: "leg_never", at: { version: "first", leg: 0, ground: null }, field: "document", never: "lead" },
  ]);
});

const row = (one: Leg): Record<string, FrontMatterValue> =>
  (writeQuestionBasis(basis(live(one))).basis as unknown as Record<string, FrontMatterValue>[])[0] as Record<
    string,
    FrontMatterValue
  >;

// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
test("a leg on the question that holds it is refused, by its question or by its own published finding", () => {
  const itself = target({ kind: "published_case", case: "CASE-2026-0001", edition: 1, finding: QUESTION });
  assert.deepEqual(codes(faultsIn(live(leg({ target: inquiry(QUESTION) }), leg({ target: itself })))), [
    "leg_on_itself",
    "leg_on_itself",
  ]);
});

// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
test("a capture or testimony letter on a leg on a finding is refused when written, and read where the record holds it", () => {
  const legs = live(
    leg({ target: inquiry(), stated: { capture: "D", connection: "B", testimony: "A" } }),
    leg({
      target: target({ kind: "imported_finding", imported: "IMP-2026-0001", edition: 1, finding: "x" }),
      stated: { capture: "A" },
    }),
  );
  assert.deepEqual(
    faultsIn(legs).map((one) => [one.code, one.at.leg, one.field]),
    [
      ["letter_without_referent", 0, "stated_capture"],
      ["letter_without_referent", 0, "stated_testimony"],
      ["letter_without_referent", 1, "stated_capture"],
    ],
  );
  assert.deepEqual(readQuestionBasis(QUESTION, writeQuestionBasis(basis(legs)), "held"), {
    ok: true,
    value: basis(legs),
  });
});

// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:6dyrxm — Testimony is the lowest grade and no other
// canon:8399w9 — Capture grade
test("a hunch states no letter, testimony is D and no other, and capture has no D, however the basis is read", () => {
  for (const reading of ["being_written", "held"] as const) {
    assert.deepEqual(codes(faultsIn(live(leg({ hunch: true, stated: { connection: "B" } })), reading)), [
      "hunch_graded",
    ]);
    assert.deepEqual(codes(faultsIn(live(leg({ stated: { testimony: "C" } })), reading)), ["letter_not_on_axis"]);
    assert.deepEqual(codes(faultsIn(live(leg({ stated: { capture: "D" } })), reading)), ["letter_not_on_axis"]);
  }
  assert.deepEqual(faultsIn(live(leg({ stated: { capture: "C", connection: "D", testimony: "D" } }))), []);
});

// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
test("a leg that cuts against is in no ground, and does not fill one", () => {
  const cut = leg({ target: content("b"), role: "cuts_against" });
  const grounds = [ground("a")];
  assert.deepEqual(faultsIn({ live: { legs: [leg({ ground: "a" }), cut], grounds } }), []);
  assert.deepEqual(codes(faultsIn({ live: { legs: [leg({ ground: "a" }), { ...cut, ground: "a" }], grounds } })), [
    "cutting_leg_in_ground",
  ]);
  assert.deepEqual(codes(faultsIn({ live: { legs: [leg(), { ...cut, ground: "a" }], grounds } })), [
    "cutting_leg_in_ground",
    "ground_empty",
  ]);
});

// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
test("the grounds need not hold every leg, and a basis of no ground is sound", () => {
  assert.deepEqual(faultsIn({ live: { legs: [leg({ ground: "a" }), leg()], grounds: [ground("a")] } }), []);
  assert.deepEqual(faultsIn(live(leg(), leg({ target: content("b") }))), []);
});

// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
test("a ground is declared once, by a named member on a date, under a plain label, and holds a leg", () => {
  const held = leg({ ground: "a" });
  assert.deepEqual(faultsIn(live(held)), [
    { code: "ground_undeclared", at: { version: null, leg: 0, ground: "a" }, field: "ground", never: null },
  ]);
  const of = (...grounds: unknown[]) =>
    faultsOf({ ...writeQuestionBasis(basis(live(held))), grounds }).map((one) => [one.code, one.at.ground, one.field]);
  const sound = { label: "a", asserted_by: "ana", at: instant() };
  assert.deepEqual(of(sound), []);
  assert.deepEqual(of(sound, sound), [["ground_label_refused", "a", "label"]]);
  assert.deepEqual(of(sound, { ...sound, label: "spare" }), [["ground_empty", "spare", null]]);
  assert.deepEqual(of({ ...sound, asserted_by: " " }), [["ground_unasserted", "a", "asserted_by"]]);
  assert.deepEqual(of({ ...sound, at: "then" }), [["ground_unasserted", "a", "at"]]);
  assert.deepEqual(of({ ...sound, statement: 3 }), [["row_malformed", "a", "statement"]]);
  assert.deepEqual(of({ ...sound, grade: "A" }), [["row_malformed", "a", "grade"]]);
  assert.deepEqual(of(sound, "a"), [["row_malformed", "", null]]);
  assert.deepEqual(of(sound, { ...sound, label: undefined }), [["ground_label_refused", "", "label"]]);
});

test("a ground's label and a version's name hold letters of any alphabet, digits and their few marks, up to their length", () => {
  const label = (text: string) => codes(faultsIn({ live: { legs: [leg({ ground: text })], grounds: [ground(text)] } }));
  for (const good of ["a", "x".repeat(48), "Año 2 - los_registros", "नियम"]) assert.deepEqual(label(good), [], good);
  for (const bad of ["x".repeat(49), "b!", "a.b", " a", "a ", " "])
    assert.deepEqual(label(bad), ["ground_label_refused"], bad);
  const name = (text: string) => codes(faultsIn({ versions: [version({ name: text })] }));
  for (const good of ["a", "x".repeat(64), "A plain name_1.0-x"]) assert.deepEqual(name(good), [], good);
  for (const bad of ["x".repeat(65), "with/slash", 'a"quote', " padded "])
    assert.deepEqual(name(bad), ["version_name_refused"], bad);
  // One word spelled two ways that look alike is one name.
  const twice = [version({ name: "caf\u00e9" }), version({ name: "cafe\u0301" })];
  assert.deepEqual(codes(faultsIn({ versions: twice })), ["version_name_refused"]);
});

// canon:p99pbn — Basis version
test("a version is named once in its question, says what account it is, and says who wrote it and when", () => {
  const first = (over: Record<string, unknown>) =>
    faultsOf(changed("basis_versions", over, 3)).map((one) => [one.code, one.at.version, one.field]);
  assert.deepEqual(first({ name: "first" }), [["version_name_refused", "first", "name"]]);
  assert.deepEqual(first({ name: 3 }), [["version_name_refused", "", "name"]]);
  assert.deepEqual(first({ description: "  " }), [["version_undescribed", "empty", "description"]]);
  assert.deepEqual(first({ description: undefined }), [["version_undescribed", "empty", "description"]]);
  assert.deepEqual(first({ claim: 4 }), [["row_malformed", "empty", "claim"]]);
  assert.deepEqual(first({ by: undefined }), [["row_malformed", "empty", "by"]]);
  assert.deepEqual(first({ member: "" }), [["row_malformed", "empty", "member"]]);
  assert.deepEqual(first({ at: "then" }), [["row_malformed", "empty", "at"]]);
  assert.deepEqual(first({ relationship: "and" }), [["row_malformed", "empty", "relationship"]]);
  assert.deepEqual(codes(faultsOf({ basis_versions: ["text", ["list"]] })), ["row_malformed", "row_malformed"]);
});

test("a field that holds no list is refused by its name", () => {
  for (const name of BASIS_FIELDS)
    assert.deepEqual(faultsOf({ [name]: "text" }), [
      { code: "row_malformed", at: { version: null, leg: null, ground: null }, field: name, never: null },
    ]);
});

// canon:tkrc1g — A version is frozen once written, and editing makes a new version
test("a version is derived from one the question holds, and never from itself through others", () => {
  const from = (name: string, derivedFrom: string | null) => version({ name, derivedFrom });
  const refused = (...versions: ReturnType<typeof from>[]) =>
    faultsIn({ versions }).map((one) => [one.code, one.at.version]);
  assert.deepEqual(refused(from("b", "a"), from("a", null)), []);
  assert.deepEqual(refused(from("a", "nowhere")), [["version_origin_refused", "a"]]);
  assert.deepEqual(refused(from("a", "a")), [["version_origin_refused", "a"]]);
  // The one that hangs from the circle is sound itself.
  assert.deepEqual(refused(from("a", "b"), from("b", "a"), from("c", "a")), [
    ["version_origin_refused", "a"],
    ["version_origin_refused", "b"],
  ]);
});

// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
test("a member's version that groups its origin's legs differently says who did so, when and why", () => {
  const [a, b] = [leg({ target: content("a") }), leg({ target: content("b") })];
  const inOne = [
    { ...a, ground: "x" },
    { ...b, ground: "x" },
  ];
  const grounds = [ground("x")];
  const derived = (over: Parameters<typeof version>[0], origin: Parameters<typeof version>[0] = {}) =>
    codes(
      faultsIn({
        versions: [
          version({ name: "origin", legs: inOne, grounds, ...origin }),
          version({ name: "new", derivedFrom: "origin", ...over }),
        ],
      }),
    );
  const split = {
    legs: [
      { ...a, ground: "x" },
      { ...b, ground: "y" },
    ],
    grounds: [ground("x"), ground("y")],
  };
  assert.deepEqual(derived(split), ["regroup_unattributed"]);
  assert.deepEqual(derived({ legs: [a, b] }), ["regroup_unattributed"], "taken out of their ground");
  assert.deepEqual(derived({ legs: inOne, grounds }, { legs: [a, b], grounds: [] }), ["regroup_unattributed"]);
  assert.deepEqual(derived({ legs: inOne, grounds }, split), ["regroup_unattributed"], "two grounds made one");
  assert.deepEqual(derived({ ...split, regrouped: { by: "bo", at: instant(), why: "either is enough" } }), []);
  // Changing the evidence, or only a ground's label, regroups nothing.
  const added = leg({ target: content("c"), ground: "x" });
  assert.deepEqual(derived({ legs: [...inOne, added], grounds }), []);
  assert.deepEqual(derived({ legs: [{ ...a, ground: "x" }], grounds }), []);
  assert.deepEqual(derived({ legs: inOne.map((one) => ({ ...one, ground: "z" })), grounds: [ground("z")] }), []);
  // One passage in two grounds: they are told apart by what else they hold, in whatever order the legs stand.
  const both = {
    legs: [
      { ...a, ground: "x" },
      { ...a, ground: "y" },
      { ...b, ground: "y" },
    ],
    grounds: [ground("x"), ground("y")],
  };
  const c = leg({ target: content("c") });
  const placed = (...legs: (readonly [Leg, string])[]) => ({
    legs: legs.map(([one, label]) => ({ ...one, ground: label })),
    grounds: [...new Set(legs.map(([, label]) => label))].map((label) => ground(label)),
  });
  assert.deepEqual(derived(placed([a, "q"], [b, "q"], [a, "p"]), both), [], "renamed, in another order");
  assert.deepEqual(derived(placed([a, "q"], [b, "q"], [c, "q"], [a, "p"]), both), [], "and a leg added");
  assert.deepEqual(derived(placed([b, "q"], [a, "p"]), both), [], "and one left out");
  assert.deepEqual(derived(placed([b, "q"], [a, "p"], [a, "p"]), both), ["regroup_unattributed"], "parted");
  const chained = placed([a, "x"], [b, "x"], [b, "y"], [c, "y"], [c, "z"]);
  assert.deepEqual(derived(placed([c, "1"], [c, "2"], [b, "2"], [b, "3"], [a, "3"]), chained), []);
  assert.deepEqual(derived(placed([c, "1"], [c, "2"], [a, "2"], [b, "3"], [b, "4"]), chained), [
    "regroup_unattributed",
  ]);
  // Half an attribution is none.
  for (const [over, field] of [
    [{ regrouped_by: undefined }, "regrouped_by"],
    [{ regrouped_at: "then" }, "regrouped_at"],
    [{ regrouped_why: " " }, "regrouped_why"],
  ] as const)
    assert.ok(
      faultsOf(changed("basis_versions", over, 1)).some(
        (one) => one.code === "regroup_unattributed" && one.field === field,
      ),
    );
});

// canon:g2e3qw — A machine authors no division, no grouping and no leg role
// canon:vdg7nx — A suggested version is among the kinds of proposal the machine may make
test("the assistant's version holds its origin's legs in no ground, and groups nothing", () => {
  const legs = [leg({ ground: "x" }), leg({ target: content("b"), ground: "x" })];
  const origin = version({ name: "origin", legs, grounds: [ground("x")] });
  const suggested = version({
    name: "suggested",
    derivedFrom: "origin",
    by: machine,
    legs: legs.map((one) => ({ ...one, ground: null, by: machine })),
  });
  assert.deepEqual(faultsIn({ versions: [origin, suggested] }), []);
  for (const over of [
    { legs },
    { grounds: [ground("x")] },
    { regrouped: { by: "ana", at: instant(), why: "either is enough" } },
  ])
    assert.deepEqual(
      [...new Set(codes(faultsIn({ versions: [origin, { ...suggested, ...over }] })))],
      ["ground_by_machine"],
    );
});

// canon:g2e3qw — A machine authors no division, no grouping and no leg role
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
test("a leg the assistant wrote stands only in its own version, and never states a letter", () => {
  const written = leg({ by: machine });
  assert.deepEqual(codes(faultsIn(live(written))), ["leg_by_machine"]);
  assert.deepEqual(codes(faultsIn({ versions: [version({ legs: [written] })] })), ["leg_by_machine"]);
  const graded = version({ by: machine, legs: [{ ...written, stated: { connection: "B" } }] });
  assert.deepEqual(codes(faultsIn({ versions: [graded] })), ["letter_by_machine"]);
});

test("a leg or a ground of a version the document does not hold is refused, by the version it names and its place there", () => {
  const rows = writeQuestionBasis(basis({ versions: [version({ name: "ghost", legs: [leg(), leg()] })] }));
  assert.deepEqual(
    faultsOf({
      ...rows,
      basis_versions: [],
      basis_version_grounds: [{ version: "ghost", label: "x", asserted_by: "ana", at: instant() }, "text"],
    }).map((one) => [one.code, one.at]),
    [
      ["row_orphaned", { version: "ghost", leg: 0, ground: null }],
      ["row_orphaned", { version: "ghost", leg: 1, ground: null }],
      ["row_orphaned", { version: "ghost", leg: null, ground: "x" }],
      ["row_orphaned", { version: "", leg: null, ground: "" }],
    ],
  );
});

test("a version under a name already used is judged by its own row too, and the legs under the name are the first one's", () => {
  const first = version({ name: "a", legs: [leg()] });
  const second = (derivedFrom: string) => version({ name: "a", derivedFrom });
  const named = (...versions: ReturnType<typeof version>[]) =>
    faultsIn({ versions }).map((one) => [one.code, one.at.version]);
  assert.deepEqual(named(first, second("gone")), [
    ["version_name_refused", "a"],
    ["version_origin_refused", "a"],
  ]);
  // It is derived from the first to carry the name, and not from itself.
  assert.deepEqual(named(first, second("a")), [["version_name_refused", "a"]]);
});

test("a basis is refused whole, with every fault it has and not only the first", () => {
  const faults = faultsIn({
    live: {
      legs: [leg({ hunch: true, stated: { testimony: "A" }, ground: "a" }), leg({ target: inquiry(OTHER) })],
      grounds: [],
    },
    versions: [version({ description: "" }), version({ name: "b", derivedFrom: "gone" })],
  });
  assert.deepEqual(codes(faults).sort(), [
    "ground_undeclared",
    "hunch_graded",
    "letter_not_on_axis",
    "version_origin_refused",
    "version_undescribed",
  ]);
});
