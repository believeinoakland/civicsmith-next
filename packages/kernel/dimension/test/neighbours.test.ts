import assert from "node:assert/strict";
import { test } from "node:test";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { parseActor } from "@civicsmith/kernel-store";
import {
  bindDimensionPackage,
  createDimensions,
  dimensionsReader,
  NEIGHBOURS_PAGE_MAX,
  type NeighboursAsk,
  type NeighboursPage,
  type NeighboursRead,
  neighbours,
  type RelationshipKindName,
  registerDimension,
} from "../contract.ts";
import {
  answering,
  ask,
  at,
  context,
  declaration,
  GRADED,
  id,
  NODE,
  OTHER,
  page,
  pkg,
  refusedWith,
  registryWith,
  relationship,
  type,
  value,
} from "./support.ts";

const kinds = (...names: string[]) => names as RelationshipKindName[];
const SAMPLE = pkg("sample");

/** Runs the sample dimension's read answering one page, asked as given. */
async function judged(answer: NeighboursPage, asked: Partial<NeighboursAsk> = {}) {
  const { reader } = registryWith(answering(answer));
  return neighbours(reader, await context(), SAMPLE, ask(asked));
}

const UNDETERMINED_VALID = { valid: { from: "2026-01-01", to: null, precision: "day", zone: "UTC" } };
const OUT_VALID = { valid: { from: "2026-01-01", to: "2026-03-31", precision: "day", zone: "UTC" } };

test("the owner is given the call's context and the ask unchanged, and its conforming page is returned as it answered", async () => {
  const seen: [CallContext, NeighboursAsk][] = [];
  const answer = page([
    relationship("r-in", "holds_seat"),
    relationship("r-to", "attended", { from: OTHER, to: NODE }),
    relationship("r-undetermined", "holds_seat", { valid: UNDETERMINED_VALID, undeterminedAt: true }),
    relationship("r-hunch", "suspected_tie"),
  ]);
  const { reader } = registryWith((ctx, asked) => {
    seen.push([ctx, asked]);
    return { ok: true, value: answer };
  });
  const ctx = await context();
  const asked = ask({ after: "cursor-1" as never, kinds: kinds("holds_seat", "attended", "suspected_tie") });
  const got = neighbours(reader, ctx, SAMPLE, asked);
  assert.ok(got.ok);
  assert.equal(got.value, answer, "the owner's page itself, neither copied nor trimmed");
  assert.equal(seen.length, 1);
  assert.equal(seen[0]?.[0], ctx);
  assert.equal(seen[0]?.[1], asked);
});

test("no dimension of the package, or one that declares no read, is refused as an unknown owner and nothing is read", async () => {
  const registry = createDimensions();
  value(
    registerDimension(value(bindDimensionPackage(registry, declaration("money"))), {
      recordTypes: [type("payment")],
      relationshipKinds: [],
      neighbours: null,
    }),
  );
  value(bindDimensionPackage(registry, declaration("bound-only")));
  const reader = dimensionsReader(registry);
  const ctx = await context();
  for (const owner of ["money", "bound-only", "nobody"])
    refusedWith(neighbours(reader, ctx, pkg(owner), ask()), { code: "owner_unknown" }, owner);
});

test("a limit that is not a whole number from 1 to the page maximum, or a kind asked that is not the owner's, is refused before the owner is read", async () => {
  let called = 0;
  const { registry } = registryWith(() => {
    called++;
    return { ok: true, value: page([]) };
  });
  // Another dimension's kind is not the sample's to answer.
  const otherHold = value(bindDimensionPackage(registry, declaration("events")));
  value(
    registerDimension(otherHold, {
      recordTypes: [],
      relationshipKinds: [{ name: "within", graded: true, hubBound: 10 }],
      neighbours: answering(page([])),
    }),
  );
  const reader = dimensionsReader(registry);
  const ctx = await context();
  assert.equal(NEIGHBOURS_PAGE_MAX, 1000);
  for (const limit of [0, -1, 1.5, NEIGHBOURS_PAGE_MAX + 1, Number.NaN, Number.POSITIVE_INFINITY])
    refusedWith(neighbours(reader, ctx, SAMPLE, ask({ limit })), { code: "ask_malformed" }, String(limit));
  for (const asked of [kinds("within"), kinds("holds_seat", "nothing_registered")])
    refusedWith(neighbours(reader, ctx, SAMPLE, ask({ kinds: asked })), { code: "ask_malformed" }, asked.join());
  assert.equal(called, 0);
  for (const limit of [1, NEIGHBOURS_PAGE_MAX]) value(neighbours(reader, ctx, SAMPLE, ask({ limit })));
  value(neighbours(reader, ctx, SAMPLE, ask({ kinds: [] })));
  assert.equal(called, 3);
});

test("the owner's own refusal reaches the caller as its code alone", async () => {
  const read: NeighboursRead = () =>
    ({ ok: false, code: "store_unreadable" as ForeignCode, engineCode: "SQLITE_BUSY" }) as never;
  const { reader } = registryWith(read);
  assert.deepEqual(neighbours(reader, await context(), SAMPLE, ask()), { ok: false, code: "store_unreadable" });
});

test("a read that throws is a defect: the throw reaches the caller", async () => {
  const { reader } = registryWith(() => {
    throw new Error("the store is closed");
  });
  const ctx = await context();
  assert.throws(() => neighbours(reader, ctx, SAMPLE, ask()), /the store is closed/);
});

// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:6dyrxm — Testimony is the lowest grade and no other
// canon:n3kccs — A hub is named "too common to walk" by its measured size
test("every way an answer breaks the read's promise is refused whole, never trimmed", async () => {
  const testimonyBy = value(parseActor("ann"));
  const cases: [string, NeighboursPage, Partial<NeighboursAsk>?][] = [
    ["an item of a kind not registered", page([relationship("r-1", "knows")])],
    [
      "an item of a kind not asked",
      page([relationship("r-1", "holds_seat"), relationship("r-2", "attended")]),
      { kinds: kinds("holds_seat") },
    ],
    ["an item naming another owner", page([relationship("r-1", "holds_seat", { owner: pkg("events") })])],
    [
      "an item without the node at either end",
      page([relationship("r-1", "holds_seat", { from: id("ENT-2026-0009") })]),
    ],
    ["an item given twice", page([relationship("r-1", "holds_seat"), relationship("r-1", "attended")])],
    ["an item out at the moment asked", page([relationship("r-1", "holds_seat", { valid: OUT_VALID })])],
    [
      "an item undetermined at the moment and not marked so",
      page([relationship("r-1", "holds_seat", { valid: UNDETERMINED_VALID })]),
    ],
    [
      "an item in at the moment and marked undetermined",
      page([relationship("r-1", "holds_seat", { undeterminedAt: true })]),
    ],
    [
      "an item marked undetermined when no moment was asked",
      page([relationship("r-1", "holds_seat", { undeterminedAt: true })]),
      { at: null },
    ],
    [
      "an item whose validity civil-time refuses",
      page([
        relationship("r-1", "holds_seat", {
          valid: { valid: { from: { value: "2026-01-01", event: "EVT-1" }, to: null, precision: "day", zone: "UTC" } },
        }),
      ]),
    ],
    [
      "a graded kind's item with no grade",
      page([relationship("r-1", "holds_seat", { grounds: { basis: { cites: [] }, grade: null } })]),
    ],
    ["a hunch's item with a grade", page([relationship("r-1", "suspected_tie", { grounds: GRADED })])],
    [
      "a capture grade of D",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "capture", letter: "D" } },
        }),
      ]),
    ],
    [
      "a connection grade of E",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: "E" } },
        }),
      ]),
    ],
    [
      "a grade on no scale of the record's",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "subject_match", letter: "A" } },
        }),
      ]),
    ],
    [
      "a testimony grade other than D",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "testimony", letter: "C", author: testimonyBy } },
        }),
      ]),
    ],
    [
      "a testimony grade undetermined",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "testimony", letter: null, author: testimonyBy } },
        }),
      ]),
    ],
    [
      "a testimony grade naming no author",
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "testimony", letter: "D" } },
        }),
      ]),
    ],
    [
      "a basis that is not a list of cited bundles",
      page([
        relationship("r-1", "holds_seat", { grounds: { basis: { cites: "CAP-2026-0001" }, grade: GRADED.grade } }),
      ]),
    ],
    [
      "a page over its limit",
      page([relationship("r-1", "holds_seat"), relationship("r-2", "holds_seat")]),
      { limit: 1 },
    ],
    ["a hub with items", page([relationship("r-1", "attended")], { hub: { setSize: 4 } })],
    ["a hub with a next page", page([], { hub: { setSize: 4 }, next: "c" as never })],
    ["a hub at its kind's bound", page([], { hub: { setSize: 3 } }), { kinds: kinds("attended") }],
    ["a hub under every asked kind's bound", page([], { hub: { setSize: 4 } }), { kinds: kinds("holds_seat") }],
    ["a hub whose size is not a whole number", page([], { hub: { setSize: 4.5 } })],
    ["a next that is not a cursor", page([], { next: 3 as never })],
    ["no page at all", { items: "none" } as never],
  ];
  for (const [label, answer, asked] of cases) {
    assert.deepEqual(await judged(answer, asked), { ok: false, code: "answer_nonconforming" }, label);
  }
});

test("an answer given asynchronously breaks the read's promise", async () => {
  const read = (() => Promise.resolve({ ok: true, value: page([]) })) as unknown as NeighboursRead;
  const { reader } = registryWith(read);
  refusedWith(neighbours(reader, await context(), SAMPLE, ask()), { code: "answer_nonconforming" });
});

// canon:n3kccs — A hub is named "too common to walk" by its measured size
test("a hub is judged by the bound of each kind asked: over the least of them it stands, with no items", async () => {
  const hub = page([], { hub: { setSize: 4 } });
  // `attended`'s bound is 3: four is over it, asked alone or among every kind of the owner.
  for (const asked of [kinds("attended"), kinds("holds_seat", "attended"), null])
    assert.deepEqual(await judged(hub, { kinds: asked }), { ok: true, value: hub }, String(asked));
  // Under `holds_seat`'s 1,000 a set of four is no hub of that kind.
  refusedWith(await judged(hub, { kinds: kinds("holds_seat") }), { code: "answer_nonconforming" });
  const seats = page([], { hub: { setSize: 1001 } });
  assert.deepEqual(await judged(seats, { kinds: kinds("holds_seat") }), { ok: true, value: seats });
});

// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
test("each scale's letters and undetermined pass where its kind is graded, and a hunch passes ungraded", async () => {
  const ann = value(parseActor("ann"));
  const grades = [
    ...["A", "B", "C", null].map((letter) => ({ scale: "capture", letter })),
    ...["A", "B", "C", "D", null].map((letter) => ({ scale: "connection", letter })),
    { scale: "testimony", letter: "D", author: ann },
  ];
  const items = grades.map((grade, n) =>
    relationship(`r-${n}`, "holds_seat", { grounds: { basis: { cites: n % 2 ? [] : [id("CAP-2026-0001")] }, grade } }),
  );
  const answer = page([...items, relationship("r-hunch", "suspected_tie")]);
  assert.deepEqual(await judged(answer), { ok: true, value: answer });
});

test("with no moment asked an item stands unmarked, whatever its validity", async () => {
  const answer = page([
    relationship("r-1", "holds_seat", { valid: OUT_VALID }),
    relationship("r-2", "holds_seat", { valid: UNDETERMINED_VALID }),
  ]);
  assert.deepEqual(await judged(answer, { at: null }), { ok: true, value: answer });
});

test("a moment written to the millisecond is judged as exactly as one written to the second", async () => {
  const fromNoon = { valid: { from: "2026-06-01T12:00:00", to: null, precision: "second", zone: "UTC" } };
  const noonOnly = {
    valid: { from: "2026-06-01T12:00:00", to: "2026-06-01T12:00:00", precision: "second", zone: "UTC" },
  };
  const half = at("2026-06-01T12:00:00.500Z");
  refusedWith(await judged(page([relationship("r-1", "holds_seat", { valid: fromNoon })]), { at: half }), {
    code: "answer_nonconforming",
  });
  assert.ok(
    (await judged(page([relationship("r-1", "holds_seat", { valid: fromNoon, undeterminedAt: true })]), { at: half }))
      .ok,
  );
  assert.ok((await judged(page([relationship("r-1", "holds_seat", { valid: noonOnly })]), { at: half })).ok);
  refusedWith(
    await judged(page([relationship("r-1", "holds_seat", { valid: noonOnly })]), {
      at: at("2026-06-01T12:00:01.000Z"),
    }),
    { code: "answer_nonconforming" },
  );
});

test("a validity stating no zone is left to the owner's mark, since the owner reads it with the team's jurisdiction", async () => {
  const zoneless = { valid: { from: "2026-01-01", to: "2026-12-31", precision: "day" } };
  for (const undeterminedAt of [true, false])
    assert.ok((await judged(page([relationship("r-1", "holds_seat", { valid: zoneless, undeterminedAt })]))).ok);
});
