// What a dimension answers to a search, judged by the registry: its declaration, its page, its count, and what is
// recorded at a passage.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import {
  bindDimensionPackage,
  type CountAsk,
  countIn,
  createDimensions,
  type DimensionDeclaration,
  dimensions,
  dimensionsReader,
  FIND_IDS_MAX,
  FIND_PAGE_MAX,
  type FindAsk,
  type FindCount,
  type FindDeclaration,
  type FindField,
  type FindPage,
  findIn,
  type RecordedAtAnswer,
  type RecordedAtAsk,
  recordedAtIn,
  registerDimension,
} from "../contract.ts";
import { context, declaration, id, pkg, refusedWith, type, value } from "./support.ts";

const MONEY = pkg("money");
const DOCUMENT = id("INFO-2026-0001");
const ENTITY = id("ENT-2026-0001");
const CURSOR = "after-1" as FindAsk["after"];

const FIELDS: readonly FindField[] = [
  { name: "kind", holds: "closed", values: ["payment", "award"], sortable: false },
  { name: "amount", holds: "number", sortable: true },
];

const page14 = { kind: "pdf-page", page: 13, ref: "page 14" } as const;
const region = { kind: "pdf-page", page: 13, rect: [0, 0, 100, 100], ref: "page 14, a region" } as const;

/** A record as the sample owner answers it, resting on a page of the document. */
const item = (record: string, overrides: Record<string, unknown> = {}) => ({
  record: id(record),
  type: type("payment"),
  shown: [
    { part: "amount", value: 42 },
    { part: "payee", value: null },
  ],
  concerns: [ENTITY],
  cites: [{ document: DOCUMENT, extent: page14 }],
  grounds: { basis: { cites: [DOCUMENT] }, grade: { scale: "capture", letter: "B" } },
  valid: { valid: { from: "2026-01-01", to: null, precision: "day", zone: "UTC" } },
  undeterminedAt: false,
  undetermined: [],
  ...overrides,
});

const answered = (items: readonly unknown[], extra: object = {}) =>
  ({ items, next: null, scanned: "whole", ...extra }) as FindPage;

const ask = (extra: Partial<FindAsk> = {}): FindAsk => ({
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [],
  on: null,
  order: null,
  after: null,
  limit: 10,
  ...extra,
});

const recordedAsk = (extra: Partial<RecordedAtAsk> = {}): RecordedAtAsk => ({
  document: DOCUMENT,
  extents: [page14],
  limit: 10,
  ...extra,
});

/** A registry with one dimension answering a search as given, each read's calls kept. */
function world(
  answers: { readonly page?: unknown; readonly count?: unknown; readonly recorded?: unknown } = {},
  extra: Partial<FindDeclaration> = {},
) {
  const calls: [CallContext, unknown][] = [];
  const give =
    (answer: unknown) =>
    (ctx: CallContext, asked: unknown): never => {
      calls.push([ctx, asked]);
      return answer as never;
    };
  const ok = (given: unknown) => ({ ok: true, value: given });
  const registry = createDimensions();
  const find: FindDeclaration = {
    fields: FIELDS,
    find: give(ok(answers.page ?? answered([]))),
    count: give(ok(answers.count ?? { n: 0, undetermined: 0, bounded: false })),
    recordedAt: give(ok(answers.recorded ?? { items: [], bounded: false })),
    ...extra,
  };
  const recordTypes = [type("payment"), type("award")];
  value(
    registerDimension(value(bindDimensionPackage(registry, declaration("money"))), {
      recordTypes,
      relationshipKinds: [],
      neighbours: null,
      find,
    }),
  );
  value(
    registerDimension(value(bindDimensionPackage(registry, declaration("silent"))), {
      recordTypes: [type("vigil")],
      relationshipKinds: [],
      neighbours: null,
    }),
  );
  return { reader: dimensionsReader(registry), calls, registry };
}

// ---- the declaration ----

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
test("a dimension that declares no answer to a search is listed so and refused by name, never answered as holding nothing", async () => {
  const { reader, calls } = world({}, { recordedAt: null });
  assert.deepEqual(
    dimensions(reader).map((entry) => [entry.owner, entry.find]),
    [
      [MONEY, { fields: FIELDS, recordedAt: false }],
      [pkg("silent"), null],
    ],
  );
  const ctx = await context();
  for (const [owner, code] of [
    ["silent", "find_undeclared"],
    ["nobody", "owner_unknown"],
  ] as const) {
    refusedWith(findIn(reader, ctx, pkg(owner), ask()), { code }, owner);
    refusedWith(countIn(reader, ctx, pkg(owner), ask()), { code }, owner);
    refusedWith(recordedAtIn(reader, ctx, pkg(owner), recordedAsk()), { code }, owner);
  }
  refusedWith(recordedAtIn(reader, ctx, MONEY, recordedAsk()), { code: "find_undeclared" });
  assert.equal(calls.length, 0);
});

test("a declaration with a field the query language does not take, or with no record type, is refused and registers nothing", () => {
  const registry = createDimensions();
  const hold = value(bindDimensionPackage(registry, declaration("money")));
  const find = { find: () => 0, count: () => 0, recordedAt: null } as never as FindDeclaration;
  const declare = (fields: readonly FindField[], extra: Partial<DimensionDeclaration> = {}) =>
    registerDimension(hold, {
      recordTypes: [type("payment")],
      relationshipKinds: [],
      neighbours: null,
      find: { ...find, fields },
      ...extra,
    });
  const named = (name: string, more: object = {}): FindField => ({ name, holds: "id", sortable: false, ...more });
  const faulty: [string, readonly FindField[]][] = [
    ["Amount", [named("Amount")]],
    ["sort", [named("sort")]],
    ["amount", [named("amount"), named("amount")]],
    ["kind", [named("kind", { holds: "closed" })]],
    ["money.kind", [named("money.kind")]],
  ];
  for (const [field, fields] of faulty) refusedWith(declare(fields), { code: "find_field_malformed", field }, field);
  refusedWith(
    declare([], {
      recordTypes: [],
      relationshipKinds: [{ name: "paid", graded: true, hubBound: 1 }],
      removed: () => [],
      neighbours: () => 0 as never,
    }),
    { code: "read_mismatch" },
  );
  assert.deepEqual(dimensions(dimensionsReader(registry)), []);
  value(declare([named("amount")]));
});

// ---- the page ----

// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:8ghvb1 — Undetermined is a first-class answer
test("the owner is given the context and the ask unchanged, and its conforming page is returned as it answered", async () => {
  const testimony = { scale: "testimony", letter: "D", author: "ann" as Actor };
  const given = answered(
    [
      item("PAY-1"),
      item("PAY-2", { type: type("award"), undeterminedAt: true, undetermined: ["kind"], valid: null }),
      item("PAY-3", { grounds: { basis: { cites: [] }, grade: testimony } }),
      item("PAY-4", { grounds: { basis: { cites: [] }, grade: null } }),
      item("PAY-5", { grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: null } } }),
    ],
    { next: "after-2", scanned: "bounded" },
  );
  const { reader, calls } = world({ page: given });
  const ctx = await context();
  const asked = ask({
    types: [type("payment"), type("award")],
    terms: { op: "term", text: "water", prefix: false },
    entities: [id("ENT-9"), ENTITY],
    documents: [DOCUMENT],
    fields: [
      { field: "kind", is: "=", value: "payment" },
      { field: "amount", is: "between", from: 1, to: 50 },
    ],
    on: { from: "2026-03-01", to: "2026-03-31" },
    order: { field: "amount", descending: true },
    after: CURSOR,
    limit: FIND_PAGE_MAX,
  });
  const got = findIn(reader, ctx, MONEY, asked);
  assert.ok(got.ok, JSON.stringify(got));
  assert.equal(got.value, given);
  assert.equal(calls.length, 1);
  assert.ok(calls[0]?.[0] === ctx && calls[0][1] === asked);
});

test("an ask the owner did not declare it can answer is refused before the owner is read", async () => {
  const { reader, calls } = world();
  const ctx = await context();
  const many = Array.from({ length: FIND_IDS_MAX + 1 }, (_, n) => id(`E-${n}`));
  const both: Partial<CountAsk>[] = [
    { types: [type("vigil")] },
    { types: [] },
    { entities: [] },
    { entities: many },
    { entities: [id(" ")] },
    { documents: [] },
    { documents: [7 as never] },
    { fields: [{ field: "payee", is: "present" }] },
    { fields: [{ field: "kind", is: "=", value: "gift" }] },
    { fields: [{ field: "kind", is: ">", value: "payment" }] },
    { on: { from: "2026-02-30", to: "2026-03-01" } },
    { terms: { op: "term", text: "---", prefix: false } },
    { terms: { op: "and", of: [] } },
    { terms: { op: "xx" } as never },
    { on: { from: "2026-03-02", to: "2026-03-01" } },
  ];
  for (const extra of both) {
    const label = JSON.stringify(extra).slice(0, 80);
    refusedWith(findIn(reader, ctx, MONEY, ask(extra)), { code: "ask_malformed" }, label);
    refusedWith(countIn(reader, ctx, MONEY, ask(extra)), { code: "ask_malformed" }, label);
  }
  for (const extra of [
    { limit: 0 },
    { limit: 1.5 },
    { limit: FIND_PAGE_MAX + 1 },
    { order: { field: "kind", descending: false } },
    { order: { field: "payee", descending: false } },
  ])
    refusedWith(findIn(reader, ctx, MONEY, ask(extra)), { code: "ask_malformed" }, JSON.stringify(extra));
  assert.equal(calls.length, 0);
  value(findIn(reader, ctx, MONEY, ask({ entities: null, on: { from: "2026-03-01", to: "2026-03-01" } })));
});

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("every way a page breaks the read's promise is refused whole, never trimmed", async () => {
  const one = (overrides: Record<string, unknown>) => answered([item("PAY-1"), item("PAY-2", overrides)]);
  const graded = (grade: unknown, more: object = {}) => one({ grounds: { basis: { cites: [] }, grade, ...more } });
  const cases: [string, unknown, Partial<FindAsk>?][] = [
    ["no page", { items: "none" }],
    ["a page that does not say whether all was looked at", { items: [], next: null }],
    ["a page over its limit", answered([item("PAY-1"), item("PAY-2")]), { limit: 1 }],
    ["a next position that is no cursor", answered([item("PAY-1")], { next: 3 })],
    ["the position it was asked after", answered([item("PAY-1")], { next: CURSOR }), { after: CURSOR }],
    ["an empty page with another after it, all looked at", answered([], { next: "after-2" })],
    ["a record given twice", answered([item("PAY-1"), item("PAY-1")])],
    ["a record without an id", one({ record: "" })],
    ["a type not the owner's", one({ type: type("vigil") })],
    ["a type not asked", one({ type: type("award") }), { types: [type("payment")] }],
    ["a part named by a sentence", one({ shown: [{ part: "Paid to", value: "x" }] })],
    ["a part whose value is no plain value", one({ shown: [{ part: "amount", value: { n: 1 } }] })],
    ["a part whose value is not a number", one({ shown: [{ part: "amount", value: Number.NaN }] })],
    ["a record concerning none of the entities asked", one({ concerns: [id("ENT-8")] }), { entities: [ENTITY] }],
    ["entities that are not ids", one({ concerns: [null] })],
    ["a record resting on none of the documents asked", one({ cites: [] }), { documents: [DOCUMENT] }],
    ["a cited passage that is no extent", one({ cites: [{ document: DOCUMENT, extent: { kind: "page" } }] })],
    ["no grounds", one({ grounds: undefined })],
    ["no grade stated", graded(undefined)],
    ["a capture grade of D", graded({ scale: "capture", letter: "D" })],
    ["a grade on no scale of the record's", graded({ scale: "subject_match", letter: "A" })],
    ["a testimony naming no author", graded({ scale: "testimony", letter: "D" })],
    [
      "ends' grades with no grade of its own",
      graded(null, {
        ends: Object.fromEntries(["from", "to", "weaker"].map((end) => [end, { scale: "connection", letter: "C" }])),
      }),
    ],
    ["a validity that is not one", one({ valid: "2026" })],
    ["a validity with no bounds", one({ valid: { valid: {} } })],
    ["a validity with a bound missing", one({ valid: { valid: { from: null } } })],
    ["bounds that are no times", one({ valid: { valid: { from: "banana", to: 7 } } })],
    ["a start that is no day", one({ valid: { valid: { from: "2026-02-30", to: null } } })],
    ["a zone that is none", one({ valid: { valid: { from: "2026-01-01", to: null, zone: "Nowhere" } } })],
    ["an end before its start", one({ valid: { valid: { from: "2026-01-02", to: "2026-01-01", zone: "UTC" } } })],
    ["an end before its start, its zone unstated", one({ valid: { valid: { from: "2026-01-02", to: "2026-01-01" } } })],
    [
      "an event's time before the start",
      one({
        valid: { valid: { from: "2026", to: { event: "repeal", at: "2025-06-01T00:00:00Z" }, precision: "edtf" } },
      }),
    ],
    [
      "a bound that is a value and an event",
      one({ valid: { valid: { from: { value: "2026", event: "x" }, to: null } } }),
    ],
    ["undetermined on days not asked", one({ undeterminedAt: true })],
    ["undetermined in a field not asked", one({ undetermined: ["amount"] })],
    [
      "undetermined twice in one field",
      one({ undetermined: ["kind", "kind"] }),
      { fields: [{ field: "kind", is: "present" }] },
    ],
  ];
  const ctx = await context();
  for (const [label, page, asked] of cases)
    refusedWith(findIn(world({ page }).reader, ctx, MONEY, ask(asked)), { code: "answer_nonconforming" }, label);
  const cut = answered([], { next: "after-2", scanned: "bounded" });
  assert.deepEqual(findIn(world({ page: cut }).reader, ctx, MONEY, ask()), { ok: true, value: cut });
});

// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
test("a validity of any precision, open, on an event or with no zone stated is one", async () => {
  const ctx = await context();
  const valids = [
    { from: null, to: null },
    { from: "2026-01-01", to: "2026-01-01" },
    { from: "2024", to: "2026-05", precision: "edtf", zone: "UTC" },
    { from: "2026-01-01T00:00:00Z", to: "2026-01-01T00:00:00Z", precision: "instant" },
    { from: { event: "adoption" }, to: { event: "repeal", at: "2026-06-01T00:00:00Z" } },
    { from: { value: "2026-01-02", zone: "UTC" }, to: "2026-01-01" },
  ];
  for (const valid of valids) {
    const page = answered([item("PAY-1", { valid: { valid } })]);
    assert.deepEqual(
      findIn(world({ page }).reader, ctx, MONEY, ask()),
      { ok: true, value: page },
      JSON.stringify(valid),
    );
  }
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("an owner's refusal passes as its code alone; one with a code of the registry's, or an answer given later, breaks the promise", async () => {
  const ctx = await context();
  const refusing = (code: string) => {
    const refusal = () => ({ ok: false, code, why: "x" }) as never;
    return world({}, { find: refusal, count: refusal, recordedAt: refusal }).reader;
  };
  const later = world({}, { find: () => Promise.reject(new Error("late")) as never }).reader;
  for (const [given, code] of [
    ["money_unreadable", "money_unreadable"],
    ["find_undeclared", "answer_nonconforming"],
  ] as const) {
    refusedWith(findIn(refusing(given), ctx, MONEY, ask()), { code: code as never });
    refusedWith(countIn(refusing(given), ctx, MONEY, ask()), { code: code as never });
    refusedWith(recordedAtIn(refusing(given), ctx, MONEY, recordedAsk()), { code: code as never });
  }
  refusedWith(findIn(later, ctx, MONEY, ask()), { code: "answer_nonconforming" });
});

test("a first search closes registration, as a first walk does", async () => {
  const { reader, registry } = world();
  value(countIn(reader, await context(), MONEY, ask()));
  assert.throws(() => bindDimensionPackage(registry, declaration("later")), TypeError);
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("the reads are those declared, whatever becomes of the declaration, and may be methods of a class", async () => {
  class Answers {
    fields = FIELDS;
    n = 2;
    find() {
      return { ok: true, value: answered([]) } as const;
    }
    count() {
      return { ok: true, value: { n: this.n, undetermined: 0, bounded: false } } as const;
    }
    recordedAt() {
      return { ok: true, value: { items: [], bounded: this.n > 2 } } as const;
    }
  }
  const find = new Answers();
  const registry = createDimensions();
  value(
    registerDimension(value(bindDimensionPackage(registry, declaration("money"))), {
      recordTypes: [type("payment")],
      relationshipKinds: [],
      neighbours: null,
      find,
    }),
  );
  const reader = dimensionsReader(registry);
  const ctx = await context();
  Object.assign(find, {
    find: () => ({ ok: false, code: "replaced" }),
    count: () => ({ ok: true, value: { n: 99, undetermined: 0, bounded: false } }),
    recordedAt: null,
  });
  assert.deepEqual(value(findIn(reader, ctx, MONEY, ask())), answered([]));
  assert.deepEqual(value(countIn(reader, ctx, MONEY, ask())), { n: 2, undetermined: 0, bounded: false });
  assert.deepEqual(value(recordedAtIn(reader, ctx, MONEY, recordedAsk())), { items: [], bounded: false });
});

// ---- the count ----

// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a count is whole numbers, those undetermined apart, and says whether it was cut", async () => {
  const ctx = await context();
  const counted: FindCount = { n: 3, undetermined: 1, bounded: true };
  assert.deepEqual(countIn(world({ count: counted }).reader, ctx, MONEY, ask()), { ok: true, value: counted });
  for (const wrong of [{ n: -1 }, { n: 1.5 }, { n: "3" }, { undetermined: undefined }, { bounded: undefined }])
    refusedWith(
      countIn(world({ count: { ...counted, ...wrong } }).reader, ctx, MONEY, ask()),
      { code: "answer_nonconforming" },
      JSON.stringify(wrong),
    );
});

// ---- what is recorded at a passage ----

// canon:2x4bv8 — Why the evidence is shared and the thinking is not
test("what is recorded at a passage is each record that cites it or a part of it, with who recorded it, or null where that is not told", async () => {
  const ctx = await context();
  const at = (record: string, extra: object = {}) => ({
    record: id(record),
    type: type("payment"),
    extent: page14,
    recordedBy: "ann",
    ...extra,
  });
  const given = {
    items: [at("PAY-1"), at("PAY-1", { extent: region }), at("PAY-2", { recordedBy: null })],
    bounded: true,
  };
  const { reader, calls } = world({ recorded: given });
  const asked = recordedAsk();
  const got = recordedAtIn(reader, ctx, MONEY, asked);
  assert.ok(got.ok, JSON.stringify(got));
  assert.equal(got.value as unknown, given as unknown as RecordedAtAnswer);
  assert.equal(calls[0]?.[1], asked);

  const broken: [string, unknown, Partial<RecordedAtAsk>?][] = [
    ["a wider passage", [at("PAY-1")], { extents: [region] }],
    ["another passage", [at("PAY-1", { extent: { ...page14, page: 2 } })]],
    ["what is no passage", [at("PAY-1", { extent: "page 14" })]],
    ["one record twice at a passage", [at("PAY-1"), at("PAY-1", { extent: { ...page14, ref: "p. 14" } })]],
    ["a type not the owner's", [at("PAY-1", { type: type("vigil") })]],
    ["no one who recorded it", [at("PAY-1", { recordedBy: "" })]],
    ["nothing of who recorded it", [at("PAY-1", { recordedBy: undefined })]],
    ["more than asked", [at("PAY-1"), at("PAY-2")], { limit: 1 }],
  ];
  for (const [label, items, extra] of broken)
    refusedWith(
      recordedAtIn(world({ recorded: { items, bounded: false } }).reader, ctx, MONEY, recordedAsk(extra)),
      { code: "answer_nonconforming" },
      label,
    );
  const before = calls.length;
  for (const extra of [
    { extents: [] },
    { extents: [{ kind: "page" } as never] },
    { extents: Array.from({ length: FIND_IDS_MAX + 1 }, () => page14) },
    { document: id("") },
    { limit: 0 },
  ])
    refusedWith(recordedAtIn(reader, ctx, MONEY, recordedAsk(extra)), { code: "ask_malformed" });
  assert.equal(calls.length, before);
});
