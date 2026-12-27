import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bindDimensionPackage,
  createDimensions,
  type DimensionHold,
  type Dimensions,
  dimensions,
  dimensionsReader,
  type NeighboursRead,
  neighbours,
  ownerOf,
  type RelationshipKindName,
  registerDimension,
} from "../contract.ts";
import { answering, ask, context, declaration, KINDS, page, pkg, refusedWith, type, value } from "./support.ts";

const empty: NeighboursRead = answering(page([]));

function holdOf(registry: Dimensions, name: string): DimensionHold {
  return value(bindDimensionPackage(registry, declaration(name)));
}

test("a package is bound once; a second binding of its name is refused", () => {
  const registry = createDimensions();
  holdOf(registry, "events");
  refusedWith(bindDimensionPackage(registry, declaration("events")), { code: "dimension_package_bound" });
  value(bindDimensionPackage(createDimensions(), declaration("events")));
});

// canon:m3hdz1 — `kernel/dimension`: what a dimension declares
test("registering returns the kinds' names in the order declared, and the reader lists every dimension in the order registered", () => {
  const registry = createDimensions();
  const reader = dimensionsReader(registry);
  assert.deepEqual(dimensions(reader), []);
  const names = value(
    registerDimension(holdOf(registry, "people"), {
      recordTypes: [type("person"), type("role")],
      relationshipKinds: [
        { name: "worked_with", graded: true, hubBound: 500 },
        { name: "hunch_tie", graded: false, hubBound: 1000 },
      ],
      removed: () => [],
      neighbours: empty,
    }),
  );
  assert.deepEqual(names, ["worked_with", "hunch_tie"]);
  value(
    registerDimension(holdOf(registry, "money"), {
      recordTypes: [type("payment")],
      relationshipKinds: [],
      neighbours: null,
    }),
  );
  assert.deepEqual(dimensions(reader), [
    {
      owner: pkg("people"),
      recordTypes: ["person", "role"],
      relationshipKinds: [
        { name: "worked_with", graded: true, hubBound: 500, class: "evidenced" },
        { name: "hunch_tie", graded: false, hubBound: 1000, class: "hunch" },
      ],
      find: null,
    },
    { owner: pkg("money"), recordTypes: ["payment"], relationshipKinds: [], find: null },
  ]);
  assert.equal(ownerOf(reader, "worked_with" as RelationshipKindName), pkg("people"));
  for (const kind of ["nobody", "__proto__", "constructor", "person"])
    assert.equal(ownerOf(reader, kind as RelationshipKindName), null, kind);
});

test("what the reader lists cannot be changed by its caller", () => {
  const registry = createDimensions();
  const declared = [{ name: "worked_with", graded: true, hubBound: 500 }];
  value(
    registerDimension(holdOf(registry, "people"), {
      recordTypes: [],
      relationshipKinds: declared,
      removed: () => [],
      neighbours: empty,
    }),
  );
  const reader = dimensionsReader(registry);
  const [entry] = dimensions(reader);
  assert.ok(entry !== undefined && Object.isFrozen(entry) && Object.isFrozen(entry.relationshipKinds));
  assert.throws(() => (dimensions(reader) as unknown[]).pop(), TypeError);
  (declared[0] as { hubBound: number }).hubBound = 1;
  assert.equal(dimensions(reader)[0]?.relationshipKinds[0]?.hubBound, 500, "the registry kept its own copy");
});

test("a package registers its dimension once", () => {
  const registry = createDimensions();
  const hold = holdOf(registry, "people");
  value(registerDimension(hold, { recordTypes: [type("person")], relationshipKinds: [], neighbours: null }));
  refusedWith(registerDimension(hold, { recordTypes: [type("role")], relationshipKinds: [], neighbours: null }), {
    code: "dimension_registered",
  });
});

// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
test("every refusal of a declaration names its kind of no and registers nothing", () => {
  const registry = createDimensions();
  value(
    registerDimension(holdOf(registry, "events"), {
      recordTypes: [type("meeting")],
      relationshipKinds: [{ name: "within", graded: true, hubBound: 1000 }],
      removed: () => [],
      neighbours: empty,
    }),
  );
  const reader = dimensionsReader(registry);
  const before = JSON.stringify(dimensions(reader));
  const hold = holdOf(registry, "lines");
  const kind = (name: string, hubBound = 1000) => ({ name, graded: true, hubBound });
  const cases = [
    [{ recordTypes: [], relationshipKinds: [], neighbours: null }, { code: "dimension_empty" }],
    [{ recordTypes: [type("line")], relationshipKinds: [kind("a")], neighbours: null }, { code: "read_mismatch" }],
    [
      { recordTypes: [type("line")], relationshipKinds: [], removed: () => [], neighbours: empty },
      { code: "read_mismatch" },
    ],
    // canon:tnxf4b — The removal of cited material is never silent
    [{ recordTypes: [], relationshipKinds: [kind("a")], neighbours: empty }, { code: "read_mismatch" }],
    [
      { recordTypes: [type("meeting")], relationshipKinds: [], neighbours: null },
      { code: "kind_taken", kind: "meeting", heldBy: pkg("events") },
    ],
    [
      { recordTypes: [type("line"), type("line")], relationshipKinds: [], neighbours: null },
      { code: "kind_taken", kind: "line" },
    ],
    [
      { recordTypes: [], relationshipKinds: [kind("fresh"), kind("within")], removed: () => [], neighbours: empty },
      { code: "kind_taken", kind: "within", heldBy: pkg("events") },
    ],
    [
      { recordTypes: [], relationshipKinds: [kind("fresh"), kind("fresh")], removed: () => [], neighbours: empty },
      { code: "kind_taken", kind: "fresh" },
    ],
    ...["Holds", "holds-seat", "_holds", "holds_", "holds__seat", "", "holds seat", "hölds"].map((name) => [
      { recordTypes: [], relationshipKinds: [kind("fresh"), kind(name)], removed: () => [], neighbours: empty },
      { code: "kind_name_malformed", kind: name },
    ]),
    ...[0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53].map((bound) => [
      {
        recordTypes: [],
        relationshipKinds: [kind("fresh"), kind("bounded", bound)],
        removed: () => [],
        neighbours: empty,
      },
      { code: "hub_bound_malformed", kind: "bounded" },
    ]),
  ] as const;
  for (const [declared, expected] of cases) {
    refusedWith(registerDimension(hold, declared as never), expected as never, JSON.stringify(declared));
    assert.equal(JSON.stringify(dimensions(reader)), before, `${expected.code} registers nothing`);
    assert.equal(ownerOf(reader, "fresh" as RelationshipKindName), null);
  }
  // After every refusal the same hold still registers, and the names it was refused for are free.
  value(
    registerDimension(hold, {
      recordTypes: [type("line")],
      relationshipKinds: [kind("fresh")],
      removed: () => [],
      neighbours: empty,
    }),
  );
  assert.equal(ownerOf(reader, "fresh" as RelationshipKindName), pkg("lines"));
});

test("a record type and a relationship kind may share a name, and one dimension may declare only record types or only kinds", () => {
  const registry = createDimensions();
  value(
    registerDimension(holdOf(registry, "a"), { recordTypes: [type("seat")], relationshipKinds: [], neighbours: null }),
  );
  value(
    registerDimension(holdOf(registry, "b"), {
      recordTypes: [],
      relationshipKinds: [{ name: "seat", graded: true, hubBound: 1 }],
      removed: () => [],
      neighbours: empty,
    }),
  );
  assert.equal(ownerOf(dimensionsReader(registry), "seat" as RelationshipKindName), pkg("b"));
});

test("each registry is its own: what one registers is free in another", () => {
  const a = createDimensions();
  const b = createDimensions();
  value(
    registerDimension(holdOf(a, "people"), {
      recordTypes: [type("person")],
      relationshipKinds: KINDS,
      removed: () => [],
      neighbours: empty,
    }),
  );
  assert.deepEqual(dimensions(dimensionsReader(b)), []);
  value(
    registerDimension(holdOf(b, "people"), {
      recordTypes: [type("person")],
      relationshipKinds: KINDS,
      removed: () => [],
      neighbours: empty,
    }),
  );
});

test("a registry, a hold or a reader not made here is a defect and throws", () => {
  const registry = createDimensions();
  const hold = holdOf(registry, "people");
  assert.throws(() => bindDimensionPackage({} as Dimensions, declaration("x")), TypeError);
  assert.throws(() => dimensionsReader({ ...registry } as Dimensions), TypeError);
  assert.throws(
    () =>
      registerDimension({ ...hold } as DimensionHold, {
        recordTypes: [type("x")],
        relationshipKinds: [],
        neighbours: null,
      }),
    TypeError,
  );
  assert.throws(() => dimensions(registry as never), TypeError, "the registry is not its own reader");
  assert.throws(() => ownerOf(hold as never, "x" as RelationshipKindName), TypeError);
});

test("a first neighbours read that is refused closes registration too", async () => {
  const registry = createDimensions();
  const late = holdOf(registry, "late");
  const reader = dimensionsReader(registry);
  refusedWith(neighbours(reader, await context(), pkg("nobody"), ask({ at: null, limit: 1 })), {
    code: "owner_unknown",
  });
  assert.throws(() => bindDimensionPackage(registry, declaration("later")), TypeError);
  assert.throws(
    () => registerDimension(late, { recordTypes: [type("x")], relationshipKinds: [], neighbours: null }),
    TypeError,
  );
});

test("binding or registering after the registry's first neighbours read is a defect and throws", async () => {
  const registry = createDimensions();
  const late = holdOf(registry, "late");
  value(
    registerDimension(holdOf(registry, "people"), {
      recordTypes: [],
      relationshipKinds: KINDS,
      removed: () => [],
      neighbours: empty,
    }),
  );
  const reader = dimensionsReader(registry);
  value(neighbours(reader, await context(), pkg("people"), ask({ at: null, limit: 1 })));
  assert.throws(() => bindDimensionPackage(registry, declaration("later")), TypeError);
  assert.throws(
    () => registerDimension(late, { recordTypes: [type("x")], relationshipKinds: [], neighbours: null }),
    TypeError,
  );
});
