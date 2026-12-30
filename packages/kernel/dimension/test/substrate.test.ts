// The items the substrate needs: a kind's class, a relationship's ends' grades, a derived
// relationship's derivation and its re-derivation, the one grade order, and the closed list of search levels.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Actor } from "@civicsmith/kernel-store";
import {
  bindDimensionPackage,
  createDimensions,
  type Derivation,
  type DimensionDeclaration,
  type Dimensions,
  derivedRelationshipId,
  dimensions,
  dimensionsReader,
  type EndGrades,
  type Grade,
  gradeRank,
  isEstablished,
  type NeighboursRead,
  neighbours,
  parseSearchLevel,
  type RederiveRead,
  type Relationship,
  type RelationshipId,
  type RelationshipKind,
  type RelationshipKindName,
  rederive,
  registerDimension,
  SEARCH_LEVELS,
  weakerGrade,
} from "../contract.ts";
import {
  answering,
  ask,
  context,
  declaration,
  GRADED,
  HUNCH,
  INQUIRY,
  id,
  NODE,
  OTHER,
  page,
  pkg,
  refusedWith,
  relationship,
  type,
  value,
} from "./support.ts";

const SAMPLE = pkg("sample");
const kindName = (name: string) => name as RelationshipKindName;

const connection = (letter: "A" | "B" | "C" | "D" | null): Grade => ({ scale: "connection", letter });
const capture = (letter: "A" | "B" | "C" | null): Grade => ({ scale: "capture", letter });
const testimony: Grade = { scale: "testimony", letter: "D", author: "ann" as Actor };

// ---- the one grade order ----

// canon:nvqmnn — Each step of derivation can only weaken a grade
test("a grade's rank is its letter's place, whatever its scale, and undetermined ranks below every letter", () => {
  assert.deepEqual(
    [connection("A"), connection("B"), connection("C"), connection("D"), connection(null)].map(gradeRank),
    [4, 3, 2, 1, 0],
  );
  assert.deepEqual([capture("A"), capture("B"), capture("C"), capture(null)].map(gradeRank), [4, 3, 2, 0]);
  assert.equal(gradeRank(testimony), 1, "testimony is D, the lowest letter");
});

// canon:nvqmnn — Each step of derivation can only weaken a grade
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
test("the weaker of two grades is the lower ranked, itself; on a tie, the first; undetermined governs", () => {
  const a = connection("A");
  const c = connection("C");
  assert.equal(weakerGrade(a, c), c);
  assert.equal(weakerGrade(c, a), c);
  const otherC = connection("C");
  assert.equal(weakerGrade(c, otherC), c, "a tie answers the first");
  assert.equal(weakerGrade(otherC, c), otherC);
  assert.equal(weakerGrade(testimony, connection("D")), testimony);
  assert.equal(weakerGrade(connection("D"), testimony).scale, "connection");
  const undetermined = connection(null);
  assert.equal(weakerGrade(a, undetermined), undetermined);
  assert.equal(weakerGrade(undetermined, testimony), undetermined);
  assert.equal(weakerGrade(capture("B"), connection("C")).scale, "connection", "letters compare across scales");
});

// canon:8wq9qp — The recognizer states how it resolved a reference, and earns A, B or C accordingly
test("a grade is established at A or B, never at C, D, testimony or undetermined", () => {
  assert.deepEqual([connection("A"), connection("B"), capture("A"), capture("B")].map(isEstablished), [
    true,
    true,
    true,
    true,
  ]);
  assert.deepEqual([connection("C"), connection("D"), testimony, connection(null), capture(null)].map(isEstablished), [
    false,
    false,
    false,
    false,
    false,
  ]);
});

// canon:knbze0 — A hunch is never treated as an undetermined leg
test("a hunch's missing grade, or a value that is no grade, is a defect that throws, never ranked", () => {
  for (const bad of [null, undefined, "A", { letter: "A" }, { scale: "connection", letter: "E" }]) {
    assert.throws(() => gradeRank(bad as never), TypeError, String(JSON.stringify(bad)));
    assert.throws(() => weakerGrade(connection("A"), bad as never), TypeError);
    assert.throws(() => weakerGrade(bad as never, connection("A")), TypeError);
    assert.throws(() => isEstablished(bad as never), TypeError);
  }
});

// ---- search levels ----

// canon:xv7by1 — Level, in a search
// canon:r6qz6p — A statement of absence names the search level it was found at
test("the search levels are the four, in the canon's order, and nothing else is read as one", () => {
  assert.deepEqual(SEARCH_LEVELS, ["meaning", "content", "documents", "internet"]);
  assert.ok(Object.isFrozen(SEARCH_LEVELS));
  for (const level of SEARCH_LEVELS) assert.deepEqual(parseSearchLevel(level), { ok: true, value: level });
  for (const other of ["document", "Meaning", "web", "", null, 1, "constructor"])
    refusedWith(parseSearchLevel(other), { code: "search_level_unknown" }, String(other));
});

// ---- a kind's class ----

const empty: NeighboursRead = answering(page([]));
const noRederive: RederiveRead = () => ({ ok: true, value: null });

function holdOf(registry: Dimensions, name: string) {
  return value(bindDimensionPackage(registry, declaration(name)));
}

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
test("each kind is listed with its class; absent, a graded kind is evidenced and an ungraded one a hunch's", () => {
  const registry = createDimensions();
  value(
    registerDimension(holdOf(registry, "entities"), {
      recordTypes: [],
      relationshipKinds: [
        { name: "board_member_of", graded: false, hubBound: 100, class: "declared" },
        { name: "suspected", graded: false, hubBound: 100, class: "hunch" },
        { name: "suspected_too", graded: false, hubBound: 100 },
        { name: "cited", graded: true, hubBound: 100, class: "evidenced" },
        { name: "cited_too", graded: true, hubBound: 100 },
        { name: "shares_officer", graded: true, hubBound: 100, class: "derived" },
      ],
      removed: () => [],
      neighbours: empty,
      rederive: noRederive,
    }),
  );
  const [entry] = dimensions(dimensionsReader(registry));
  assert.deepEqual(
    entry?.relationshipKinds.map((kind) => [kind.name, kind.class]),
    [
      ["board_member_of", "declared"],
      ["suspected", "hunch"],
      ["suspected_too", "hunch"],
      ["cited", "evidenced"],
      ["cited_too", "evidenced"],
      ["shares_officer", "derived"],
    ],
  );
});

test("a class that disagrees with the kind's grading, or is none of the four, is refused naming the kind; a derived kind without a re-derivation, or one without a derived kind, is a mismatch", () => {
  const registry = createDimensions();
  const reader = dimensionsReader(registry);
  const hold = holdOf(registry, "entities");
  const kind = (name: string, graded: boolean, kindClass: unknown): RelationshipKind =>
    ({ name, graded, hubBound: 100, class: kindClass }) as RelationshipKind;
  const cases: [DimensionDeclaration, object][] = [
    ...(
      [
        [true, "declared"],
        [true, "hunch"],
        [false, "evidenced"],
        [false, "derived"],
        [true, "inferred"],
        [false, ""],
        [true, null],
        [true, "toString"],
      ] as const
    ).map(([graded, kindClass]): [DimensionDeclaration, object] => [
      {
        recordTypes: [],
        relationshipKinds: [kind("fine", true, "evidenced"), kind("odd", graded, kindClass)],
        removed: () => [],
        neighbours: empty,
      },
      { code: "kind_class_malformed", kind: "odd" },
    ]),
    [
      { recordTypes: [], relationshipKinds: [kind("made", true, "derived")], removed: () => [], neighbours: empty },
      { code: "read_mismatch" },
    ],
    [
      {
        recordTypes: [],
        relationshipKinds: [kind("made", true, "derived")],
        removed: () => [],
        neighbours: empty,
        rederive: null,
      },
      { code: "read_mismatch" },
    ],
    [
      {
        recordTypes: [],
        relationshipKinds: [kind("cited", true, "evidenced")],
        removed: () => [],
        neighbours: empty,
        rederive: noRederive,
      },
      { code: "read_mismatch" },
    ],
  ];
  for (const [declared, expected] of cases) {
    refusedWith(registerDimension(hold, declared), expected as never, JSON.stringify(declared.relationshipKinds));
    assert.deepEqual(dimensions(reader), [], "a refusal registers nothing");
  }
  value(
    registerDimension(hold, {
      recordTypes: [],
      relationshipKinds: [kind("made", true, "derived")],
      removed: () => [],
      neighbours: empty,
      rederive: noRederive,
    }),
  );
});

// ---- a relationship's grounds and derivation, as neighbours judges them ----

/** The sample dimension's kinds with a class each: a declared hop, a hunch, an evidenced kind and a derived one. */
const CLASSED: readonly RelationshipKind[] = [
  { name: "declared_tie", graded: false, hubBound: 1000, class: "declared" },
  { name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" },
  { name: "holds_seat", graded: true, hubBound: 1000, class: "evidenced" },
  { name: "shares_officer", graded: true, hubBound: 1000, class: "derived" },
];

const DERIVATION: Derivation = { method: "common_officer", asOf: "2026-06-01" };
const ADDRESS: Derivation = { method: "common_address", asOf: "2026-06-01" };
const DERIVED_ID = derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, DERIVATION);

function registered(read: NeighboursRead, rederiveRead: RederiveRead = noRederive) {
  const registry = createDimensions();
  value(
    registerDimension(holdOf(registry, "sample"), {
      recordTypes: [type("seat")],
      relationshipKinds: CLASSED,
      removed: () => [],
      neighbours: read,
      rederive: rederiveRead,
    }),
  );
  return dimensionsReader(registry);
}

async function judged(items: readonly unknown[]) {
  return neighbours(registered(answering(page(items))), await context(), SAMPLE, ask({ inquiry: INQUIRY }));
}

const ends = (from: Grade, to: Grade, weaker: Grade): EndGrades => ({ from, to, weaker });
const withEnds = (endGrades: unknown) => ({ grounds: { ...GRADED, ends: endGrades } });
const derived = (overrides: Record<string, unknown> = {}) =>
  relationship(DERIVED_ID, "shares_officer", { derivation: DERIVATION, ...overrides });

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a declared hop and a hunch carry no grade, a graded relationship may carry its ends' grades with the weaker beside them, and a derived one its derivation under the id made from it", async () => {
  const c = connection("C");
  const items = [
    relationship("r-declared", "declared_tie", { grounds: HUNCH }),
    relationship("r-hunch", "suspected_tie"),
    relationship("r-seat", "holds_seat"),
    relationship("r-ends", "holds_seat", withEnds(ends(connection("A"), c, c))),
    relationship("r-ends-to", "holds_seat", withEnds(ends(c, connection("B"), c))),
    relationship("r-tie", "holds_seat", withEnds(ends(connection("D"), testimony, testimony))),
    relationship("r-tie-first", "holds_seat", withEnds(ends(connection("D"), testimony, connection("D")))),
    relationship("r-undetermined", "holds_seat", withEnds(ends(connection(null), c, connection(null)))),
    derived(),
    derived({
      id: derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, { ...DERIVATION, asOf: "2026-01-31" }),
      derivation: { ...DERIVATION, asOf: "2026-01-31" },
    }),
    relationship(derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, ADDRESS), "shares_officer", {
      derivation: ADDRESS,
      ...withEnds(ends(connection("B"), connection("B"), connection("B"))),
    }),
  ];
  const got = await judged(items);
  assert.ok(got.ok, JSON.stringify(got));
  assert.equal(got.value.items.length, items.length);
});

test("the derived id is the digest of the five fields in the old record's form, and changes with each of them", () => {
  assert.match(DERIVED_ID, /^[0-9a-f]{64}$/);
  assert.equal(derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, { ...DERIVATION }), DERIVED_ID);
  const others = [
    derivedRelationshipId(kindName("other_kind"), NODE, OTHER, DERIVATION),
    derivedRelationshipId(kindName("shares_officer"), OTHER, NODE, DERIVATION),
    derivedRelationshipId(kindName("shares_officer"), NODE, id("ENT-2026-0003"), DERIVATION),
    derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, { ...DERIVATION, asOf: "2026-06-02" }),
    derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, { ...DERIVATION, method: "common_address" }),
  ];
  assert.equal(new Set([DERIVED_ID, ...others]).size, 6);
});

// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("an answer that breaks the new promises is refused whole", async () => {
  const b = connection("B");
  const c = connection("C");
  const broken: [string, unknown][] = [
    ["a declared hop graded", relationship("x", "declared_tie", { grounds: GRADED })],
    [
      "a declared hop with ends' grades",
      relationship("x", "declared_tie", { grounds: { ...HUNCH, ends: ends(c, c, c) } }),
    ],
    ["a hunch with ends' grades", relationship("x", "suspected_tie", { grounds: { ...HUNCH, ends: ends(c, c, c) } })],
    ["ends whose weaker is the stronger", relationship("x", "holds_seat", withEnds(ends(b, c, b)))],
    ["ends whose weaker is neither end", relationship("x", "holds_seat", withEnds(ends(b, c, connection("D"))))],
    [
      "ends whose weaker is another grade of the same rank",
      relationship("x", "holds_seat", withEnds(ends(connection("D"), connection("D"), testimony))),
    ],
    ["ends whose weaker is missing", relationship("x", "holds_seat", withEnds({ from: b, to: c }))],
    ["an end graded on capture", relationship("x", "holds_seat", withEnds(ends(capture("A"), c, c)))],
    [
      "an end with a letter its scale lacks",
      relationship("x", "holds_seat", withEnds(ends({ scale: "connection", letter: "E" } as never, c, c))),
    ],
    [
      "an end's testimony naming no actor",
      relationship("x", "holds_seat", withEnds(ends({ scale: "testimony", letter: "D", author: "" } as never, c, c))),
    ],
    ["ends that are not an object", relationship("x", "holds_seat", withEnds("C"))],
    ["ends given as null", relationship("x", "holds_seat", withEnds(null))],
    ["a derived kind without a derivation", relationship(DERIVED_ID, "shares_officer")],
    ["a derived kind under another id", derived({ id: "made-up" })],
    [
      "a derived kind whose id is of another as-of date",
      derived({ derivation: { ...DERIVATION, asOf: "2026-06-02" } }),
    ],
    ...(
      [
        ["blank", "   "],
        ["empty", ""],
        ["past 512 characters", "m".repeat(513)],
      ] as const
    ).map(([why, method]): [string, unknown] => [
      `a derived kind whose method is ${why}`,
      relationship(
        derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, { method, asOf: DERIVATION.asOf }),
        "shares_officer",
        { derivation: { method, asOf: DERIVATION.asOf } },
      ),
    ]),
    [
      "a derived kind whose method is no text",
      relationship(DERIVED_ID, "shares_officer", { derivation: { method: 7, asOf: DERIVATION.asOf } }),
    ],
    [
      "a derived kind whose as-of date is no calendar date",
      relationship(
        derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, {
          method: "common_officer",
          asOf: "2026-02-30",
        }),
        "shares_officer",
        { derivation: { method: "common_officer", asOf: "2026-02-30" } },
      ),
    ],
    [
      "a derived kind whose as-of is neither a calendar date nor an instant",
      relationship(
        derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, {
          method: "common_officer",
          asOf: "2026-06-01 noon",
        }),
        "shares_officer",
        { derivation: { method: "common_officer", asOf: "2026-06-01 noon" } },
      ),
    ],
    ["a derivation that is not an object", derived({ derivation: "common_officer" })],
    ["an evidenced kind with a derivation", relationship("x", "holds_seat", { derivation: DERIVATION })],
    [
      "a declared kind with a derivation",
      relationship("x", "declared_tie", { grounds: HUNCH, derivation: DERIVATION }),
    ],
  ];
  for (const [why, item] of broken) {
    refusedWith(await judged([relationship("fine", "holds_seat"), item]), { code: "answer_nonconforming" }, why);
  }
});

/** Derivations as the old record wrote them: a duty's method sentence as of a day, and a contradiction's as of the
 *  instant proposed, with the ids the old `connection-grammar` `derivedId` made from them (computed by the old code,
 *  `bio-plane/src/connection-grammar/shape.mjs`, for these ends and kind). */
const OLD: readonly { readonly derivation: Derivation; readonly id: string }[] = [
  {
    derivation: {
      method: "duties/met-by/1: a member's match of the event to the occurrence, governing as of the date",
      asOf: "2025-03-04",
    },
    id: "7bc28032a7149022125be9c2dc36c2d8b277e2d424568e507893c081fbde1a9b",
  },
  {
    derivation: { method: "contradiction amount: candidate CND-2025-0003", asOf: "2025-03-04T10:11:12.345Z" },
    id: "ec41424d2963ea332cbeeca76b9857ee1079baae7a485726e416afb0beea2613",
  },
];

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a derivation the old record wrote, its method a sentence and its as-of a day or an instant, is accepted verbatim under the id the old code made", async () => {
  const ctx = await context();
  for (const old of OLD) {
    const made = derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, old.derivation);
    assert.equal(made, old.id, "the old code's id, reproduced exactly");
    const item = relationship(made, "shares_officer", { derivation: old.derivation });
    const got = await judged([item]);
    assert.ok(got.ok, JSON.stringify(got));
    assert.deepEqual(got.value.items, [item]);
    const asked = { kind: kindName("shares_officer"), from: NODE, to: OTHER, derivation: old.derivation };
    const again = rederive(
      registered(empty, () => ({ ok: true, value: { ...item, undeterminedAt: false } as Relationship })),
      ctx,
      SAMPLE,
      asked,
    );
    assert.ok(again.ok, JSON.stringify(again));
    assert.equal(again.value?.id, old.id);
  }
});

// ---- re-derivation ----

/** The relationship the sample's re-derivation answers for the ask, as derived again. */
function again(overrides: Record<string, unknown> = {}): Relationship {
  return { ...derived(), ...overrides } as Relationship;
}

const rederiveAsk = { kind: kindName("shares_officer"), from: NODE, to: OTHER, derivation: DERIVATION };

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a derived relationship's owner is given the ask unchanged and its re-derivation is returned as it answered, or null when the method derives none now", async () => {
  const seen: unknown[] = [];
  const answer = again({ undeterminedAt: false });
  const reader = registered(empty, (ctx, asked) => {
    seen.push(ctx, asked);
    return { ok: true, value: answer };
  });
  const ctx = await context();
  const got = rederive(reader, ctx, SAMPLE, rederiveAsk);
  assert.ok(got.ok);
  assert.equal(got.value, answer, "the owner's relationship itself");
  assert.deepEqual(seen, [ctx, rederiveAsk]);
  assert.equal(seen[1], rederiveAsk);
  assert.deepEqual(rederive(registered(empty, noRederive), ctx, SAMPLE, rederiveAsk), { ok: true, value: null });
  refusedWith(
    rederive(
      registered(empty, () => ({ ok: false, code: "method_retired" as never })),
      ctx,
      SAMPLE,
      rederiveAsk,
    ),
    { code: "method_retired" as never },
  );
});

test("re-deriving from an owner with no re-derivation, or a malformed ask, is refused before the owner is asked", async () => {
  const ctx = await context();
  const plain = createDimensions();
  value(
    registerDimension(holdOf(plain, "sample"), {
      recordTypes: [],
      relationshipKinds: [{ name: "holds_seat", graded: true, hubBound: 10 }],
      removed: () => [],
      neighbours: empty,
    }),
  );
  refusedWith(rederive(dimensionsReader(plain), ctx, SAMPLE, rederiveAsk), { code: "owner_unknown" });
  let asked = 0;
  const reader = registered(empty, () => {
    asked++;
    return { ok: true, value: null };
  });
  refusedWith(rederive(reader, ctx, pkg("nobody"), rederiveAsk), { code: "owner_unknown" });
  const malformed: [string, unknown][] = [
    ["a kind not derived", { ...rederiveAsk, kind: kindName("holds_seat") }],
    ["a kind not the owner's", { ...rederiveAsk, kind: kindName("unknown_kind") }],
    ["an end that is not a string", { ...rederiveAsk, to: 7 }],
    ["a derivation that is not an object", { ...rederiveAsk, derivation: null }],
    ["a method blank", { ...rederiveAsk, derivation: { ...DERIVATION, method: " " } }],
    ["a method past 512 characters", { ...rederiveAsk, derivation: { ...DERIVATION, method: "m".repeat(513) } }],
    ["an as-of that is no date or instant", { ...rederiveAsk, derivation: { ...DERIVATION, asOf: "today" } }],
    ["a method missing", { ...rederiveAsk, derivation: { asOf: DERIVATION.asOf } }],
    ["an as-of date that is no day", { ...rederiveAsk, derivation: { ...DERIVATION, asOf: "2026-13-01" } }],
  ];
  for (const [why, ask] of malformed)
    refusedWith(rederive(reader, ctx, SAMPLE, ask as never), { code: "ask_malformed" }, why);
  assert.equal(asked, 0);
});

test("a re-derivation that answers another relationship than the one asked, or breaks the read's promise, is refused", async () => {
  const ctx = await context();
  const otherDerivation = { ...DERIVATION, asOf: "2026-06-02" };
  const broken: [string, unknown][] = [
    [
      "another as-of date, under its own id",
      again({
        id: derivedRelationshipId(kindName("shares_officer"), NODE, OTHER, otherDerivation),
        derivation: otherDerivation,
      }),
    ],
    [
      "the ends reversed, under their own id",
      again({ id: derivedRelationshipId(kindName("shares_officer"), OTHER, NODE, DERIVATION), from: OTHER, to: NODE }),
    ],
    ["another owner", again({ owner: pkg("elsewhere") })],
    ["another kind", again({ kind: kindName("holds_seat") })],
    ["an id not made from it", again({ id: "made-up" as RelationshipId })],
    ["no derivation", again({ derivation: undefined })],
    ["marked undetermined", again({ undeterminedAt: true })],
    ["ungraded", again({ grounds: HUNCH })],
    ["a validity that is no validity", again({ valid: "always" })],
    ["timeless with a stated bound", again({ timeless: true })],
    ["timeless and marked undetermined", again({ timeless: true, valid: OPEN, undeterminedAt: true })],
    ["no relationship at all", "nothing"],
  ];
  for (const [why, answer] of broken) {
    const reader = registered(empty, () => ({ ok: true, value: answer as Relationship }));
    refusedWith(rederive(reader, ctx, SAMPLE, rederiveAsk), { code: "answer_nonconforming" }, why);
  }
  const shapes: [string, unknown][] = [
    ["a promise", Promise.reject(new Error("later"))],
    ["no outcome", null],
    ["an outcome neither accepted nor refused", { ok: "yes" }],
    ["the registry's own code", { ok: false, code: "ask_malformed" }],
    ["a code that is not a code", { ok: false, code: "Not A Code" }],
  ];
  for (const [why, answer] of shapes) {
    const reader = registered(empty, () => answer as never);
    refusedWith(rederive(reader, ctx, SAMPLE, rederiveAsk), { code: "answer_nonconforming" }, why);
  }
});

const OPEN = { valid: { from: null, to: null } };

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("a timeless re-derivation, its validity stating no bound, stands unmarked", async () => {
  const answer = again({ valid: OPEN, timeless: true, undeterminedAt: false });
  const got = rederive(
    registered(empty, () => ({ ok: true, value: answer })),
    await context(),
    SAMPLE,
    rederiveAsk,
  );
  assert.deepEqual(got, { ok: true, value: answer });
});

test("a re-derivation closes registration, as a first neighbours read does", async () => {
  const registry = createDimensions();
  value(
    registerDimension(holdOf(registry, "sample"), {
      recordTypes: [],
      relationshipKinds: CLASSED,
      removed: () => [],
      neighbours: empty,
      rederive: noRederive,
    }),
  );
  rederive(dimensionsReader(registry), await context(), SAMPLE, rederiveAsk);
  assert.throws(() => bindDimensionPackage(registry, declaration("late")), TypeError);
});
