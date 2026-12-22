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
  INQUIRY,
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
  const asked = ask({
    after: "cursor-1" as never,
    inquiry: INQUIRY,
    kinds: kinds("holds_seat", "attended", "suspected_tie"),
  });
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

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("an owner's refusal with one of the registry's own codes, or with no code, breaks the read's promise", async () => {
  const ctx = await context();
  for (const code of ["owner_unknown", "ask_malformed", "answer_nonconforming", "", "Store Unreadable", 7, undefined]) {
    const { reader } = registryWith(() => ({ ok: false, code }) as never);
    refusedWith(neighbours(reader, ctx, SAMPLE, ask()), { code: "answer_nonconforming" }, String(code));
  }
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
// canon:4vcan1 — Testimony
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:8399w9 — Capture grade
// canon:tx0bf8 — No dimension invents or composes a scale of its own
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
    ["an item whose other end is missing", page([relationship("r-1", "holds_seat", { to: undefined })])],
    ["an item whose other end is not an id", page([relationship("r-1", "holds_seat", { to: 42 })])],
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
    [
      "a hunch's item with a grade",
      page([relationship("r-1", "suspected_tie", { grounds: GRADED })]),
      { inquiry: INQUIRY },
    ],
    ...["A", "B", "C", null].map((letter): [string, NeighboursPage] => [
      `a relationship graded on the capture scale, ${letter}`,
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [id("CAP-2026-0001")] }, grade: { scale: "capture", letter } },
        }),
      ]),
    ]),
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
    ...["", "  ", 7].map((author): [string, NeighboursPage] => [
      `a testimony grade whose author is not an actor, ${JSON.stringify(author)}`,
      page([
        relationship("r-1", "holds_seat", {
          grounds: { basis: { cites: [] }, grade: { scale: "testimony", letter: "D", author } },
        }),
      ]),
    ]),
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

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("an answer given asynchronously breaks the read's promise, and a rejection of it is not left unhandled", async () => {
  const ctx = await context();
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", onUnhandled);
  try {
    for (const answer of [
      () => Promise.resolve({ ok: true, value: page([]) }),
      () => Promise.reject(new Error("late")),
    ]) {
      const { reader } = registryWith(answer as unknown as NeighboursRead);
      refusedWith(neighbours(reader, ctx, SAMPLE, ask()), { code: "answer_nonconforming" });
    }
    await new Promise((resolve) => setImmediate(resolve));
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
  assert.deepEqual(unhandled, []);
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
test("each relationship scale's letters and undetermined pass where its kind is graded, and a hunch passes ungraded", async () => {
  const ann = value(parseActor("ann"));
  const grades = [
    ...["A", "B", "C", "D", null].map((letter) => ({ scale: "connection", letter })),
    { scale: "testimony", letter: "D", author: ann },
  ];
  const items = grades.map((grade, n) =>
    relationship(`r-${n}`, "holds_seat", { grounds: { basis: { cites: n % 2 ? [] : [id("CAP-2026-0001")] }, grade } }),
  );
  const answer = page([...items, relationship("r-hunch", "suspected_tie")]);
  assert.deepEqual(await judged(answer, { inquiry: INQUIRY }), { ok: true, value: answer });
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
test("a hunch is answered only in the inquiry asked and names it; outside one a hunch kind asked by name is refused", async () => {
  const hunch = page([relationship("r-1", "suspected_tie")]);
  for (const asked of [null, kinds("suspected_tie")])
    assert.deepEqual(await judged(hunch, { inquiry: INQUIRY, kinds: asked }), { ok: true, value: hunch });
  const broken: [string, NeighboursPage, Partial<NeighboursAsk>][] = [
    ["a hunch outside an inquiry", hunch, {}],
    ["a hunch where the inquiry is null", hunch, { inquiry: null }],
    ["a hunch of another inquiry", hunch, { inquiry: id("INQ-2026-0002") }],
    [
      "a hunch naming no inquiry",
      page([relationship("r-1", "suspected_tie", { inquiry: undefined })]),
      { inquiry: INQUIRY },
    ],
    [
      "an evidenced hop naming the inquiry",
      page([relationship("r-1", "holds_seat", { inquiry: INQUIRY })]),
      { inquiry: INQUIRY },
    ],
  ];
  for (const [label, answer, asked] of broken)
    refusedWith(await judged(answer, asked), { code: "answer_nonconforming" }, label);
  let called = 0;
  const { reader } = registryWith(() => {
    called++;
    return { ok: true, value: page([]) };
  });
  const ctx = await context();
  for (const asked of [
    { kinds: kinds("suspected_tie") },
    { kinds: kinds("holds_seat", "suspected_tie"), inquiry: null },
    { inquiry: id(" ") },
    { inquiry: 7 as never },
  ])
    refusedWith(neighbours(reader, ctx, SAMPLE, ask(asked)), { code: "ask_malformed" }, JSON.stringify(asked));
  assert.equal(called, 0);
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

// A validity stating no zone is read by its owner with the team's jurisdiction, so the owner's mark stands wherever
// some zone bears it out, and only what no zone bears out is refused.
test("a validity stating no zone is left to the owner's mark where some zone bears it out", async () => {
  const zoneless = (from: string | null, to: string | null) => ({ valid: { from, to, precision: "day" } });
  const judgedAt = async (valid: object, undeterminedAt: boolean, moment: string) =>
    (await judged(page([relationship("r-1", "holds_seat", { valid, undeterminedAt })]), { at: at(moment) })).ok;
  // Through 2026, asked in June: it holds in every zone, so it stands unmarked and is refused marked undetermined.
  assert.equal(await judgedAt(zoneless("2026-01-01", "2026-12-31"), false, "2026-06-01T12:00:00Z"), true);
  assert.equal(await judgedAt(zoneless("2026-01-01", "2026-12-31"), true, "2026-06-01T12:00:00Z"), false);
  // On its first day's edge it holds in some zones and not in others: either mark stands.
  for (const undeterminedAt of [true, false])
    assert.equal(await judgedAt(zoneless("2026-06-01", "2026-12-31"), undeterminedAt, "2026-06-01T02:00:00Z"), true);
  // Out in every zone, marked or not: ended in March asked in June, ended a year before, or ending before it begins.
  for (const valid of [
    zoneless("2026-01-01", "2026-03-31"),
    zoneless("2024-01-01", "2025-05-31"),
    zoneless("2026-07-01", "2026-05-01"),
  ])
    for (const undeterminedAt of [true, false])
      assert.equal(await judgedAt(valid, undeterminedAt, "2026-06-01T12:00:00Z"), false, JSON.stringify(valid));
  // One day, asked at an hour when it is out in the zones furthest west and east but holds in those between: it stands.
  for (const undeterminedAt of [true, false])
    assert.equal(await judgedAt(zoneless("2026-06-01", "2026-06-01"), undeterminedAt, "2026-06-01T11:00:00Z"), true);
  // No end stated: undetermined in every zone, so it must be marked.
  assert.equal(await judgedAt(zoneless("2026-01-01", null), false, "2026-06-01T12:00:00Z"), false);
  assert.equal(await judgedAt(zoneless("2026-01-01", null), true, "2026-06-01T12:00:00Z"), true);
  // A bound civil-time refuses is refused, though no zone is stated.
  assert.equal(await judgedAt(zoneless("2026-02-30", "2026-12-31"), false, "2026-06-01T12:00:00Z"), false);
});

// A relationship that holds at all times, as a resolution or a declared relation does, says so: its validity states
// no bound and is read as every moment (harvest map §6 item 286).
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("a timeless item holds unmarked at any moment asked, or with none asked; an open validity alone stays undetermined", async () => {
  const OPEN = { valid: { from: null, to: null } };
  const timeless = (extra: Record<string, unknown> = {}) =>
    relationship("r-1", "holds_seat", { valid: OPEN, timeless: true, ...extra });
  for (const moment of [AT_FAR_PAST, "2026-06-01T12:00:00.250Z", AT_FAR_FUTURE, null]) {
    const answer = page([timeless(), relationship("r-hunch", "suspected_tie", { valid: OPEN, timeless: true })]);
    const asked = { at: moment === null ? null : at(moment), inquiry: INQUIRY };
    assert.deepEqual(await judged(answer, asked), { ok: true, value: answer });
  }
  // Without the mark, a validity that states no bound is never "always": it is undetermined and must be marked so.
  const open = page([relationship("r-1", "holds_seat", { valid: OPEN, undeterminedAt: true })]);
  assert.deepEqual(await judged(open), { ok: true, value: open });
  refusedWith(await judged(page([relationship("r-1", "holds_seat", { valid: OPEN })])), {
    code: "answer_nonconforming",
  });
  // A timeless item that states a bound, is marked undetermined, or carries a mark other than `true` breaks the
  // promise.
  const broken: [string, Record<string, unknown>][] = [
    ["a start", { valid: { valid: { from: "2026-01-01", to: null, precision: "day", zone: "UTC" } } }],
    ["an end", { valid: { valid: { from: null, to: "2026-12-31", precision: "day", zone: "UTC" } } }],
    ["no validity", { valid: undefined }],
    ["marked undetermined", { undeterminedAt: true }],
    ["a mark of false", { timeless: false }],
    ["a mark that is a text", { timeless: "always" }],
  ];
  for (const [label, extra] of broken)
    refusedWith(await judged(page([timeless(extra)])), { code: "answer_nonconforming" }, label);
  refusedWith(await judged(page([timeless({ undeterminedAt: true })]), { at: null }), { code: "answer_nonconforming" });
});

const AT_FAR_PAST = "1800-01-01T00:00:00Z";
const AT_FAR_FUTURE = "2999-12-31T23:59:59Z";
