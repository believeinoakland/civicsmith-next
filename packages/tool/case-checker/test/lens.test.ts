// A case weighed again under another lens.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppliedStatement } from "@civicsmith/slice-basis";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { type Lens, type LensMade, readLens, reweigh, type StatementRef } from "../contract.ts";
import {
  APPROVED,
  caseOf,
  checkOf,
  DREDGED,
  dredging,
  facts,
  finding,
  LEASE,
  LEASE_ID,
  LOCKED,
  leg,
  legOn,
  MINUTES,
  MINUTES_ID,
  results,
  SIGNED,
  withLens,
} from "./support.ts";

const lowered = (statement: string, to: "C" | "D" = "D"): AppliedStatement => ({
  statement,
  effect: { did: "lowered", axis: "connection", to },
});
const under = (letter: "A" | "B", ...applied: readonly AppliedStatement[]) =>
  facts({
    own: { capture: [{ kind: "document_capture", letter: "B" }], connection: [{ kind: "edge", letter }] },
    applied,
  });
const REMOVED: Lens = { is: "removed" };
const own = (over: Partial<Extract<Lens, { is: "own" }>> = {}): Lens => ({
  is: "own",
  keeps: [],
  statements: [],
  applications: [],
  ...over,
});
const theirs = (...ids: readonly string[]): readonly StatementRef[] =>
  ids.map((statement) => ({ of: "case", statement }));
function weighed(doc: CaseDocument, lens: Lens) {
  const read = reweigh(doc, lens);
  assert.ok(read.ok);
  return Object.fromEntries(read.value.findings.map((one) => [one.finding, one]));
}
/** The connection's letter, published and under the lens. */
const moved = (one: ReturnType<typeof weighed>[string] | undefined) => [
  one?.published.connection.letter,
  one?.under.connection.letter,
];
const madeOf = (one: ReturnType<typeof weighed>[string] | undefined): readonly LensMade[] => one?.made ?? [];

/** The lease rests on the dredging too, whose one leg a statement lowered. */
const rested = caseOf(
  {
    ...withLens("s1", "s2"),
    chain: [
      finding({ legs: [leg(MINUTES, MINUTES_ID, APPROVED), legOn(DREDGED)] }),
      dredging({ legs: [leg(LEASE, LEASE_ID, SIGNED, { facts: under("A", lowered("s1")) })], appliedToClaim: ["s2"] }),
    ],
  },
  { supporting: ["dredging"] },
);

// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:jkcfra — How regrade and rerun work
test("with bias removed, a lowered leg counts as its evidence does, and so does what rests on it", () => {
  const { lease, dredging: beneath } = weighed(rested, REMOVED);
  assert.deepEqual(
    [moved(lease), moved(beneath)],
    [
      ["D", "B"],
      ["D", "A"],
    ],
  );
  assert.deepEqual(lease?.bar, { published: { stands: "short", on: ["connection"] }, under: { stands: "meets" } });
  assert.deepEqual(beneath?.bar.under, { stands: "meets" });
  assert.deepEqual([lease?.role, beneath?.role], ["relied_on", "supporting"]);
  assert.deepEqual(madeOf(lease), [{ axis: "connection", alone: theirs("s1"), together: [], untold: false }]);
  assert.deepEqual(lease?.differences, [
    {
      by: { of: "case", statement: "s1" },
      change: "reversed",
      effect: lowered("s1").effect,
      path: [
        { finding: "lease", leg: 1 },
        { finding: "dredging", leg: 0 },
      ],
      otherWays: false,
    },
  ]);
  assert.deepEqual(lease?.notWeighed, { legs: [], claims: [{ finding: "dredging", statement: "s2" }] });
});

// canon:9bwc6m — Every regrade report states its honest limit
test("as published nothing moves, and every answer states the limit", () => {
  const read = reweigh(rested, { is: "as_published" });
  assert.ok(read.ok);
  assert.deepEqual([read.value.lens, read.value.limit], ["as_published", "reweighs_only_the_analysis_that_exists"]);
  for (const one of read.value.findings) {
    assert.deepEqual(one.published, one.under);
    assert.deepEqual([one.made, one.differences], [[], []]);
  }
  const removed = reweigh(rested, REMOVED);
  assert.ok(removed.ok);
  assert.equal(removed.value.limit, read.value.limit);
});

// canon:y1wem8 — An importing team applies its own lens to an imported case
test("a reader's own lens keeps what they hold too, reverses the rest and applies their own", () => {
  const reader = { of: "reader", statement: "mine" } as const;
  const lens = own({
    keeps: ["s1"],
    statements: [{ id: "mine", kind: "scrutiny", subject: "the clerk", text: "Read the clerk's notes closely." }],
    applications: [{ finding: "lease", leg: 0, by: reader, effect: { did: "lowered", axis: "capture", to: "C" } }],
  });
  const { lease, dredging: beneath } = weighed(rested, lens);
  assert.deepEqual(moved(beneath), ["D", "D"]);
  assert.deepEqual([lease?.published.capture.letter, lease?.under.capture.letter], ["B", "C"]);
  assert.deepEqual(madeOf(lease), [{ axis: "capture", alone: [reader], together: [], untold: false }]);
  assert.deepEqual(
    lease?.differences.map(({ change, by }) => [change, by.statement]),
    [["applied", "mine"]],
  );
});

const onGrounds = (...legs: readonly (readonly [ground: string | null, ...applied: readonly AppliedStatement[]])[]) =>
  caseOf({
    ...withLens("s1", "s2", "s3", "s4"),
    chain: [
      finding({
        legs: legs.map(
          ([ground, ...applied]): CaseLeg =>
            leg(MINUTES, MINUTES_ID, APPROVED, { ground, facts: under("A", ...applied) }),
        ),
      }),
    ],
    account: [],
  });

test("two statements that each hold a grade down are both named, though neither moves it by itself as published", () => {
  const doc = onGrounds([null, lowered("s1")], [null, lowered("s2")]);
  assert.deepEqual(madeOf(weighed(doc, REMOVED).lease), [
    { axis: "connection", alone: theirs("s1", "s2"), together: [], untold: false },
  ]);
});

test("one statement on every leg of two sets of reasons is named, changed on all of them at once", () => {
  const every = ["a", "a", "b", "b"].map((ground) => [ground, lowered("s1")] as const);
  assert.deepEqual(madeOf(weighed(onGrounds(...every), REMOVED).lease), [
    { axis: "connection", alone: theirs("s1"), together: [], untold: false },
  ]);
});

test("where no statement made it alone, a set is named that did jointly, from which none can be left out", () => {
  const doc = onGrounds(["a", lowered("s1")], ["a", lowered("s2")], ["b", lowered("s3")], ["b", lowered("s4")]);
  const { lease } = weighed(doc, REMOVED);
  assert.deepEqual(moved(lease), ["D", "A"]);
  // Either set would do: the last in order are dropped first.
  assert.deepEqual(madeOf(lease), [{ axis: "connection", alone: [], together: theirs("s1", "s2"), untold: false }]);
});

test("the statements that made it are found on every finding of a long case, each from what bears on it alone", () => {
  const ids = Array.from({ length: 1000 }, (_, n) => `s${n}`);
  const doc = caseOf({
    ...withLens(...ids),
    chain: ids.map((id, n) =>
      finding({
        key: n === 0 ? "lease" : `f-${n}`,
        inquiry: `INQ-2026-${String(n + 1).padStart(4, "0")}-a-question` as typeof LOCKED,
        legs: [leg(MINUTES, MINUTES_ID, APPROVED, { facts: under("A", lowered(id)) })],
      }),
    ),
    account: [],
  });
  const answer = weighed(doc, REMOVED);
  for (const [n, id] of ids.entries())
    assert.deepEqual(madeOf(answer[n === 0 ? "lease" : `f-${n}`]), [
      { axis: "connection", alone: theirs(id), together: [], untold: false },
    ]);
});

test("where too many statements bear on one finding to try them all, that is said, and the strengths stand", () => {
  const doc = onGrounds(
    ...Array.from({ length: 4000 }, (_, n) => [n % 2 === 0 ? "a" : "b", lowered(`s${n}`)] as const),
  );
  const { lease } = weighed(doc, REMOVED);
  assert.deepEqual(moved(lease), ["D", "A"]);
  assert.deepEqual(madeOf(lease), [{ axis: "connection", alone: [], together: [], untold: true }]);
  assert.equal(lease?.differences.length, 4000);
});

test("a leg reached by several ways is listed once, by the shortest, and said to have others", () => {
  const on = (inquiry: typeof LOCKED) => legOn(inquiry);
  const deep = dredging({ legs: [leg(LEASE, LEASE_ID, SIGNED, { facts: under("A", lowered("s1")) })] });
  const doc = caseOf({
    ...withLens("s1"),
    chain: [
      finding({ legs: [on(LOCKED), on(DREDGED)] }),
      finding({ key: "gate", inquiry: LOCKED, legs: [on(DREDGED)] }),
      deep,
    ],
    account: [],
  });
  const { lease, gate } = weighed(doc, REMOVED);
  assert.deepEqual(
    lease?.differences.map(({ path, otherWays }) => [path.map(({ leg: at }) => at), otherWays]),
    [[[1, 0], true]],
  );
  assert.deepEqual(gate?.differences[0]?.otherWays, false);
});

test("findings in a circle are weighed, and going round is no other way", () => {
  const doc = caseOf({
    ...withLens("s1"),
    chain: [
      finding({ legs: [legOn(DREDGED), leg(MINUTES, MINUTES_ID, APPROVED, { facts: under("A", lowered("s1")) })] }),
      dredging({ legs: [legOn(finding().inquiry)] }),
    ],
    account: [],
  });
  const { lease } = weighed(doc, REMOVED);
  assert.equal(lease?.under.connection.state, "undetermined");
  assert.deepEqual(
    lease?.differences.map(({ otherWays }) => otherWays),
    [false],
  );
});

test("a lens that names what the case does not have is refused whole, and each thing is listed once", () => {
  const by = { of: "case", statement: "s1" } as const;
  const effect = { did: "excluded" } as const;
  const refused = reweigh(
    rested,
    own({
      keeps: ["s1", "gone"],
      applications: [
        { finding: "lease", leg: 9, by, effect },
        { finding: "nowhere", leg: 0, by, effect },
        { finding: "nowhere", leg: 1, by, effect },
        { finding: "lease", leg: 0, by: { of: "reader", statement: "s1" }, effect },
        // Printed by the case, and neither kept nor the reader's own.
        { finding: "lease", leg: 0, by: { of: "case", statement: "s2" }, effect },
      ],
    }),
  );
  assert.ok(!refused.ok);
  assert.equal(refused.code, "lens_does_not_fit");
  assert.deepEqual(refused.misfits, [
    { no: "statement", statement: { of: "case", statement: "gone" } },
    { no: "leg", finding: "lease", leg: 9 },
    { no: "finding", finding: "nowhere" },
    { no: "statement", statement: { of: "reader", statement: "s1" } },
    { no: "statement", statement: { of: "case", statement: "s2" } },
  ]);
});

test("a lens is read from outside field by field, and the first that is none is named", () => {
  const lens = own({
    keeps: ["s1"],
    statements: [{ id: "mine", kind: "pattern", subject: "", text: "x" }],
    applications: [{ finding: "lease", leg: 0, by: { of: "reader", statement: "mine" }, effect: lowered("x").effect }],
  }) as Extract<Lens, { is: "own" }>;
  for (const good of [lens, REMOVED, { is: "as_published" }])
    assert.deepEqual(readLens(good), { ok: true, value: good });
  const [application] = lens.applications;
  const bad: readonly (readonly [unknown, string])[] = [
    [null, "is"],
    [undefined, "is"],
    [{ is: "toString" }, "is"],
    [{ is: "removed", keeps: [] }, "keeps"],
    [{ ...lens, keeps: "s1" }, "keeps"],
    [{ ...lens, keeps: ["s1", "s1"] }, "keeps[1]"],
    [{ ...lens, statements: [{ ...lens.statements[0], kind: "hunch" }] }, "statements[0].kind"],
    [{ ...lens, statements: [lens.statements[0], lens.statements[0]] }, "statements[1]"],
    [{ ...lens, applications: [{ ...application, leg: -1 }] }, "applications[0].leg"],
    [{ ...lens, applications: [{ ...application, effect: { did: "raised" } }] }, "applications[0].effect.did"],
    [
      { ...lens, applications: [{ ...application, effect: { did: "lowered", axis: "capture", to: "E" } }] },
      "applications[0].effect.to",
    ],
    [{ is: "own" }, "keeps"],
  ];
  for (const [value, at] of bad) assert.deepEqual(readLens(value), { ok: false, code: "lens_malformed", at });
});

test("a statement that refused an inference, or set a leg aside, is reversed and applied as one that lowers it is", () => {
  for (const did of ["inference_refused", "excluded"] as const) {
    const doc = onGrounds([null, { statement: "s1", effect: { did } }]);
    const { lease } = weighed(doc, REMOVED);
    assert.deepEqual([lease?.published.connection.state, lease?.under.connection.letter], ["unrated", "A"], did);
    assert.deepEqual(
      madeOf(lease).map(({ axis, alone }) => [axis, alone]),
      ["capture", "connection"].map((axis) => [axis, theirs("s1")]),
    );
    assert.deepEqual(lease?.differences[0]?.effect, { did });
    const by = { of: "reader", statement: "mine" } as const;
    const mine = own({
      statements: [{ id: "mine", kind: "scrutiny", subject: "the clerk", text: "Take nothing from this." }],
      applications: [{ finding: "lease", leg: 0, by, effect: { did } }],
    });
    assert.deepEqual(readLens(mine), { ok: true, value: mine });
    assert.equal(weighed(onGrounds([null]), mine).lease?.under.connection.state, "unrated", did);
  }
});

test("a lens changes nothing of what was checked, and its published strengths are the check's", async () => {
  const check = await checkOf(rested);
  const { lease } = weighed(rested, REMOVED);
  assert.deepEqual(check.findings[0]?.strength, lease?.published);
  assert.equal(results(check)["lease"], "did_not_recreate");
});
