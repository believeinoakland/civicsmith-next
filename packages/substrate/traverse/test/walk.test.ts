import assert from "node:assert/strict";
import { test } from "node:test";
import type { RelationshipKind } from "@civicsmith/kernel-dimension";
import { type Path, type WalkAsk, walk } from "../contract.ts";
import { AT, at, days, derived, held, id, ids, kind, type Owner, refusedWith, value, world } from "./support.ts";

const A = "ENT-2026-0001";
const B = "ENT-2026-0002";
const C = "ENT-2026-0003";
const D = "ENT-2026-0004";
const E = "ENT-2026-0005";
const F = "ENT-2026-0006";

const graded = (name: string, hubBound = 1000): RelationshipKind => ({ name, graded: true, hubBound });

/** Two owners: lines (part_of, reports_to, funds) and money (contribution, payment). */
function owners(extraLines: Owner["holds"] = [], extraMoney: Owner["holds"] = []): Owner[] {
  return [
    {
      name: "lines",
      kinds: [graded("part_of"), graded("reports_to"), graded("funds")],
      holds: [
        held("h-ab", "part_of", A, B),
        held("h-bc", "reports_to", B, C, { letter: "C", ends: ["A", "D"] }),
        held("h-be", "funds", B, E),
        ...extraLines,
      ],
    },
    {
      name: "money",
      kinds: [graded("contribution"), graded("payment")],
      holds: [held("h-da", "contribution", D, A), held("h-ce", "payment", C, E), ...extraMoney],
    },
  ];
}

const ask = (extra: Partial<WalkAsk> = {}): WalkAsk => ({
  from: id(A),
  to: null,
  kinds: null,
  at: AT,
  depth: null,
  ...extra,
});

async function walked(found: readonly Owner[], extra: Partial<WalkAsk> = {}, projects: readonly string[] = []) {
  const w = world(found);
  return { w, answer: walk(w.traverse, await w.context("interface", projects), ask(extra)) };
}

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("the walk is breadth first over every owner of the kinds asked, one node per read, the context and moment passed unchanged, every node reached by its shortest paths", async () => {
  const w = world(owners());
  const ctx = await w.context();
  const answer = value(walk(w.traverse, ctx, ask()));
  assert.deepEqual(
    answer.paths.map(ids),
    ["h-ab", "h-da", "h-ab>h-be", "h-ab>h-bc"],
    "C and E are both two hops away, so the payment between them lies on no shortest path",
  );
  assert.equal(answer.visited, 5);
  assert.equal(answer.depth, 8, "the default depth");
  assert.equal(answer.at, AT);
  for (const [, log] of w.asked) {
    assert.ok(log.length > 0);
    for (const asked of log) assert.equal(asked.at, AT);
  }
  assert.deepEqual(
    w.asked.get("money")?.map((asked) => asked.node),
    [A, B, D, C, E],
    "each node read once by each owner, level by level",
  );
  const only = world(owners());
  value(walk(only.traverse, await only.context(), ask({ kinds: [kind("part_of")] })));
  assert.equal(only.asked.get("money")?.length, 0, "an owner of no kind asked is not read");
  assert.ok(only.asked.get("lines")?.every((asked) => asked.kinds?.join() === "part_of"));
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("with an end, only the paths that end there are answered, one for each relationship into it at its shortest level, and the walk stops at the level that reaches it", async () => {
  const one = (await walked(owners(), { to: id(E) })).answer;
  assert.deepEqual(value(one).paths.map(ids), ["h-ab>h-be"]);
  assert.equal(value(one).reached, true);
  assert.equal(value(one).level, null);
  assert.deepEqual(value(one).atDepth, [], "a walk that found its end before the depth names no node at the depth");
  const both = (await walked(owners([held("h-af", "part_of", A, F)], [held("h-fe", "payment", F, E)]), { to: id(E) }))
    .answer;
  assert.deepEqual(value(both).paths.map(ids), ["h-ab>h-be", "h-af>h-fe"]);
  const longer = (await walked(owners(), { to: id(E), depth: 3 })).answer;
  assert.equal(value(longer).paths.length, 1, "a longer path through a node already reached is not answered");
  const shallow = (await walked(owners(), { depth: 1 })).answer;
  assert.deepEqual(value(shallow).paths.map(ids), ["h-ab", "h-da"]);
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("each relationship into a node at its shortest level is the last hop of one path, extending the best path into the node it leaves; an equal path through another middle node is not carried beyond it", async () => {
  const diamond = [
    {
      name: "lines",
      kinds: [graded("part_of")],
      holds: [
        held("ab", "part_of", A, B, { letter: "A" }),
        held("bd", "part_of", B, D, { letter: "A" }),
        held("ac", "part_of", A, C, { letter: "B" }),
        held("cd", "part_of", C, D, { letter: "A" }),
        held("de", "part_of", D, E, { letter: "A" }),
      ],
    },
  ];
  const toD = value((await walked(diamond, { to: id(D) })).answer);
  assert.deepEqual(toD.paths.map(ids), ["ab>bd", "ac>cd"], "both relationships into D are listed");
  const toE = value((await walked(diamond, { to: id(E) })).answer);
  assert.deepEqual(toE.paths.map(ids), ["ab>bd>de"], "past D, only D's best path is carried");
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("a cycle and a relationship back to an earlier level are not walked again; each node keeps its shortest paths", async () => {
  const cycle = [
    {
      name: "lines",
      kinds: [graded("part_of")],
      holds: [
        held("ab", "part_of", A, B),
        held("bc", "part_of", B, C),
        held("ca", "part_of", C, A),
        held("cb", "part_of", C, B),
        held("cd", "part_of", C, D),
      ],
    },
  ];
  const answer = value((await walked(cycle)).answer);
  assert.deepEqual(
    answer.paths.map(ids),
    ["ab", "ca", "ca>cd"],
    "B and C are both one hop away, so the ties between them lie on no shortest path",
  );
  assert.equal(answer.visited, 4);
  assert.deepEqual(answer.atDepth, []);
});

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("an owner registered after traverse started is walked: traverse keeps no copy of the registry", async () => {
  const w = world([]);
  w.register({ name: "lines", kinds: [graded("part_of")], holds: [held("ab", "part_of", A, B)] });
  const answer = value(walk(w.traverse, await w.context(), ask({ to: id(B) })));
  assert.deepEqual([answer.paths.map(ids), answer.reached], [["ab"], true]);
});

// canon:r6qz6p — A statement of absence names the search level it was found at
test("an end no path reaches is answered unreached at the record's meaning; a walk without an end answers neither", async () => {
  const none = value((await walked(owners(), { to: id("ENT-2026-0099") })).answer);
  assert.equal(none.reached, false);
  assert.equal(none.level, "meaning");
  assert.deepEqual(none.paths, []);
  const open = value((await walked(owners())).answer);
  assert.equal(open.reached, null);
  assert.equal(open.level, null);
  const itself = value((await walked(owners(), { to: id(A) })).answer);
  assert.deepEqual(
    [itself.reached, itself.paths.length, itself.visited],
    [true, 0, 1],
    "a node reaches itself in no hop",
  );
});

// canon:r6qz6p — A statement of absence names the search level it was found at
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:n3kccs — A hub is named "too common to walk" by its measured size
test("an end not found by a look that a bound truncated, a hub left unexpanded or that walked no kind is undetermined, never unreached", async () => {
  const lost = id("ENT-2026-0099");
  const fanned = Array.from({ length: 1001 }, (_, index) => held(`v${index}`, "voted", A, `EVT-${index}`));
  const fanout = value(
    (await walked([{ name: "time", kinds: [graded("voted", 4000)], holds: fanned }], { to: lost })).answer,
  );
  assert.equal(fanout.truncated?.bound, "fanout");
  assert.deepEqual([fanout.reached, fanout.level], [null, "meaning"], "a fan-out cut");
  const hubbed = value(
    (
      await walked(
        [
          {
            name: "orgs",
            kinds: [graded("employs", 3)],
            holds: fanned.slice(0, 4).map((h) => ({ ...h, kind: "employs" })),
          },
        ],
        { to: lost },
      )
    ).answer,
  );
  assert.equal(hubbed.hubs.length, 1);
  assert.deepEqual([hubbed.reached, hubbed.level], [null, "meaning"], "a hub");
  const many: Owner["holds"][number][] = [];
  for (let first = 0; first < 1000; first++)
    for (let second = 0; second < 6; second++)
      many.push(held(`b${first}-${second}`, "part_of", `N-${first}`, `M-${first}-${second}`));
  for (let first = 0; first < 1000; first++) many.push(held(`a${first}`, "part_of", A, `N-${first}`));
  const stopped = value(
    (await walked([{ name: "lines", kinds: [graded("part_of")], holds: many }], { to: lost })).answer,
  );
  assert.equal(stopped.truncated?.bound, "nodes");
  assert.deepEqual([stopped.reached, stopped.level], [null, "meaning"], "the node bound");
  const kinds: RelationshipKind[] = [
    graded("part_of"),
    { name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" },
  ];
  const w = world([{ name: "ties", kinds, holds: [held("ab", "part_of", A, B)] }]);
  for (const asked of [[], [kind("suspected_tie")]]) {
    const none = value(walk(w.traverse, await w.context(), ask({ to: id(B), kinds: asked })));
    assert.deepEqual([none.reached, none.level, none.visited], [null, "meaning", 1], `kinds ${asked.join()}`);
  }
  const left = [kind("part_of"), kind("suspected_tie")];
  const short = value(walk(w.traverse, await w.context(), ask({ to: lost, kinds: left })));
  assert.deepEqual([short.reached, short.level], [null, "meaning"], "a hunch kind asked by name, outside an inquiry");
  const complete = value(walk(w.traverse, await w.context(), ask({ to: lost })));
  assert.deepEqual([complete.reached, complete.level], [false, "meaning"], "a complete look states the absence");
});

// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
test("each hop says which way it walked its relationship: from its first party to its second, or against it", async () => {
  const answer = value(
    (await walked(owners([], [held("h-cites", "contribution", F, A, { cites: ["CAP-1"] })]))).answer,
  );
  const along = answer.paths.find((path) => ids(path) === "h-ab>h-bc") as Path;
  assert.deepEqual(
    along.hops.map((hop) => hop.forward),
    [true, true],
  );
  const against = answer.paths.find((path) => ids(path) === "h-cites") as Path;
  assert.deepEqual([against.hops[0]?.leaves, against.hops[0]?.forward], [A, false]);
  const back = value((await walked(owners(), { from: id(C), to: id(A) })).answer);
  assert.deepEqual(
    back.paths[0]?.hops.map((hop) => [hop.leaves, hop.reaches, hop.forward]),
    [
      [C, B, false],
      [B, A, false],
    ],
  );
});

// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
test("each hop is its owner's relationship in the walk's direction, cited and graded, and a path's grade is its weakest hop's", async () => {
  const answer = value(
    (await walked(owners([], [held("h-cites", "contribution", F, A, { cites: ["CAP-1"] })]))).answer,
  );
  const toC = answer.paths.find((path) => ids(path) === "h-ab>h-bc") as Path;
  assert.deepEqual(toC.hops[1], {
    id: "h-bc",
    owner: "@civicsmith/lines",
    kind: "reports_to",
    leaves: B,
    reaches: C,
    forward: true,
    cites: [],
    presented: {
      presented: "graded",
      grade: { scale: "connection", letter: "C" },
      ends: { from: { scale: "connection", letter: "A" }, to: { scale: "connection", letter: "D" } },
    },
    undetermined: false,
    derivation: null,
  });
  assert.deepEqual(toC.grade, { scale: "connection", letter: "C" }, "the weakest hop's, never an average");
  assert.equal(toC.lead, false);
  const reversed = answer.paths.find((path) => ids(path) === "h-cites") as Path;
  assert.deepEqual([reversed.hops[0]?.leaves, reversed.hops[0]?.reaches], [A, F], "walked against its direction");
  assert.deepEqual(reversed.hops[0]?.cites, ["CAP-1"]);
  const back = value((await walked(owners(), { from: id(C), to: id(A) })).answer);
  assert.deepEqual(
    back.paths[0]?.hops[0]?.presented,
    {
      presented: "graded",
      grade: { scale: "connection", letter: "C" },
      ends: { from: { scale: "connection", letter: "D" }, to: { scale: "connection", letter: "A" } },
    },
    "the ends' grades follow the walk's direction",
  );
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("paths are ordered by fewest hops, then the strongest weakest hop, then the earliest moment the path holds from, then the hops' ids", async () => {
  const strength = value(
    (
      await walked([
        {
          name: "lines",
          kinds: [graded("part_of")],
          holds: [
            held("a", "part_of", A, B, { letter: "C" }),
            held("b", "part_of", B, C, { letter: "A" }),
            held("c", "part_of", A, D, { letter: "A" }),
            held("d", "part_of", D, E, { letter: "B" }),
          ],
        },
      ])
    ).answer,
  );
  assert.deepEqual(strength.paths.map(ids), ["c", "a", "c>d", "a>b"], "a two-hop path through B before one through C");
  assert.equal(strength.paths[1]?.grade?.letter, "C");

  const undetermined = value(
    (
      await walked([
        {
          name: "ties",
          kinds: [graded("part_of"), { name: "member_of", graded: false, hubBound: 1000, class: "declared" }],
          holds: [held("a", "part_of", A, B, { letter: null }), held("z", "member_of", A, C)],
        },
      ])
    ).answer,
  );
  assert.deepEqual(undetermined.paths.map(ids), ["z", "a"], "a declared hop, at D, before an undetermined grade");

  // One path holds from 2025 (its later hop's start), the other from 2023: the earlier-holding one goes first, though
  // its id sorts later and its own first hop starts later than the other's.
  const dated = value(
    (
      await walked([
        {
          name: "lines",
          kinds: [graded("part_of")],
          holds: [
            held("a1", "part_of", A, B, { valid: days("2020-01-01", "2027-01-01") }),
            held("a2", "part_of", B, C, { valid: days("2025-01-01", "2027-01-01") }),
            held("z1", "part_of", A, D, { valid: days("2023-01-01", "2027-01-01") }),
            held("z2", "part_of", D, E, { valid: days("2023-01-01", "2027-01-01") }),
          ],
        },
      ])
    ).answer,
  );
  assert.deepEqual(dated.paths.map(ids), ["a1", "z1", "z1>z2", "a1>a2"]);

  const unsettled = value(
    (
      await walked([
        {
          name: "lines",
          kinds: [graded("part_of")],
          holds: [
            held("a", "part_of", A, B, { valid: days(null, "2027-01-01") }),
            held("z", "part_of", A, C, { valid: days("2024-01-01", "2027-01-01") }),
          ],
        },
      ])
    ).answer,
  );
  assert.deepEqual(unsettled.paths.map(ids), ["z", "a"], "a path whose start is not stated goes after one whose is");
  for (const path of [...strength.paths, ...dated.paths])
    assert.deepEqual(Object.keys(path).sort(), ["grade", "hops", "lead", "undetermined"], "no score is answered");
});

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("only what holds at the moment is walked; a hop whose validity leaves the moment undetermined is walked, marked, and makes its path undetermined", async () => {
  const found = owners([
    held("out", "part_of", A, C, { valid: days("2010-01-01", "2011-01-01") }),
    held("open", "part_of", A, D, { valid: days("2025-01-01", null) }),
    held("after-open", "part_of", D, F),
  ]);
  const answer = value((await walked(found, { kinds: [kind("part_of")] })).answer);
  assert.deepEqual(answer.paths.map(ids), ["open", "h-ab", "open>after-open"], "the open line holds from 2025");
  const by = new Map(answer.paths.map((path) => [ids(path), path]));
  assert.equal(by.get("h-ab")?.undetermined, false);
  assert.equal(by.get("open")?.hops[0]?.undetermined, true);
  assert.equal(by.get("open")?.undetermined, true);
  assert.equal(by.get("open>after-open")?.undetermined, true);
  const before = value((await walked(found, { kinds: [kind("part_of")], at: at("1999-01-01T00:00:00Z") })).answer);
  assert.deepEqual(before.paths, [], "the moment is the walk's");
});

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("a timeless hop holds on any date, unmarked, and sets no start: a path of timeless hops holds always and goes first", async () => {
  const lines = (holds: readonly ReturnType<typeof held>[]) => [{ name: "lines", kinds: [graded("part_of")], holds }];
  const found = lines([
    held("a", "part_of", A, B, { timeless: true }),
    held("b", "part_of", B, C, { valid: days("2025-01-01", "2027-01-01") }),
    held("y", "part_of", A, D, { valid: days("2024-01-01", "2027-01-01") }),
    held("z", "part_of", A, E, { valid: days(null, "2027-01-01") }),
  ]);
  for (const moment of ["1850-01-01T00:00:00Z", "2026-06-01T12:00:00Z", "2999-01-01T00:00:00Z"]) {
    const answer = value((await walked(found, { kinds: [kind("part_of")], at: at(moment), depth: 1 })).answer);
    assert.ok(
      answer.paths.some((path) => ids(path) === "a"),
      moment,
    );
    const timeless = answer.paths.find((path) => ids(path) === "a");
    assert.equal(timeless?.undetermined, false, moment);
    assert.equal(timeless?.hops[0]?.undetermined, false, moment);
  }
  // Holding always, the timeless path goes before one holding from 2024 and one whose start is not stated, though its
  // id would sort first anyway; the two-hop path through it holds from 2025, its other hop's start.
  const answer = value((await walked(found, { kinds: [kind("part_of")] })).answer);
  assert.deepEqual(answer.paths.map(ids), ["a", "y", "z", "a>b"]);
  const ordered = value(
    (
      await walked(
        lines([
          held("a", "part_of", A, B, { valid: days("2024-01-01", "2027-01-01") }),
          held("b", "part_of", B, C, { valid: days("2025-01-01", "2027-01-01") }),
          held("x", "part_of", A, D, { timeless: true }),
          held("y", "part_of", D, E, { valid: days("2023-01-01", "2027-01-01") }),
          held("z", "part_of", A, F, { timeless: true }),
        ]),
        { kinds: [kind("part_of")] },
      )
    ).answer,
  );
  // One-hop: "x" and "z" hold always, before "a" from 2024. Two-hop: "x>y" holds from 2023 (the timeless hop sets no
  // start), before "a>b" from 2025, though its ids sort later.
  assert.deepEqual(ordered.paths.map(ids), ["x", "z", "a", "x>y", "a>b"]);
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
test("a declared hop is presented at D and makes its path a lead graded D; outside an inquiry a hunch kind is not walked, even when asked", async () => {
  const kinds: RelationshipKind[] = [
    graded("part_of"),
    { name: "member_of", graded: false, hubBound: 1000, class: "declared" },
    { name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" },
  ];
  const holds = [
    held("ev", "part_of", A, B, { letter: "A" }),
    held("dec", "member_of", B, C),
    held("hunch", "suspected_tie", A, D, { inquiry: "Q-1" }),
  ];
  const w = world([{ name: "ties", kinds, holds }]);
  const answer = value(walk(w.traverse, await w.context(), ask()));
  assert.deepEqual(answer.paths.map(ids), ["ev", "ev>dec"]);
  const lead = answer.paths[1] as Path;
  assert.deepEqual(lead.hops[1]?.presented, { presented: "declared", letter: "D" });
  assert.deepEqual(lead.grade, { scale: "connection", letter: "D" });
  assert.equal(lead.lead, true);
  assert.equal(answer.paths[0]?.lead, false);
  assert.equal(answer.visited, 3, "the hunch's end is neither walked nor counted");
  assert.ok(w.asked.get("ties")?.every((asked) => !asked.kinds?.includes(kind("suspected_tie"))));
  const asked = value(walk(w.traverse, await w.context(), ask({ kinds: [kind("suspected_tie")] })));
  assert.deepEqual([asked.paths.length, asked.visited], [0, 1]);
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
test("in an inquiry its hunches are walked, presented ungraded, and make their paths leads; another inquiry's, and one the caller may not see, are as if there were none", async () => {
  const kinds: RelationshipKind[] = [
    graded("part_of"),
    { name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" },
  ];
  const holds = [
    held("ev", "part_of", A, B, { letter: "A" }),
    held("mine", "suspected_tie", B, C, { inquiry: "Q-1", project: "PRJ-1" }),
    held("beyond", "part_of", C, D, { letter: "A" }),
    held("other", "suspected_tie", A, E, { inquiry: "Q-2" }),
  ];
  const w = world([{ name: "ties", kinds, holds }]);
  const member = await w.context("interface", ["PRJ-1"]);
  const answer = value(walk(w.traverse, member, ask({ inquiry: id("Q-1") })));
  assert.deepEqual(answer.paths.map(ids), ["ev", "ev>mine", "ev>mine>beyond"]);
  assert.deepEqual(answer.paths[1]?.hops[1]?.presented, { presented: "hunch" });
  assert.deepEqual(
    answer.paths.map((path) => [path.lead, path.grade?.letter ?? null]),
    [
      [false, "A"],
      [true, null],
      [true, null],
    ],
    "a path that goes on past a hunch stays an ungraded lead",
  );
  assert.ok(w.asked.get("ties")?.every((asked) => asked.inquiry === "Q-1"));
  const only = value(
    walk(w.traverse, member, ask({ from: id(B), kinds: [kind("suspected_tie")], inquiry: id("Q-1") })),
  );
  assert.deepEqual(only.paths.map(ids), ["mine"]);

  // Whoever may not see the inquiry is answered as for one that holds no hunch.
  const outsider = await w.context();
  const unseen = value(walk(w.traverse, outsider, ask({ to: id(D), inquiry: id("Q-1") })));
  assert.deepEqual(unseen, value(walk(w.traverse, outsider, ask({ to: id(D), inquiry: id("Q-none") }))));
  assert.deepEqual([unseen.paths, unseen.reached, unseen.visited], [[], false, 2]);
  assert.equal(value(walk(w.traverse, member, ask({ inquiry: null }))).visited, 2, "no inquiry, no hunch");
});

// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
test("a walk in what is not an inquiry's id, or over an owner that answers a hunch of no inquiry, is refused", async () => {
  const kinds: RelationshipKind[] = [{ name: "suspected_tie", graded: false, hubBound: 1000, class: "hunch" }];
  const w = world([{ name: "ties", kinds, holds: [held("loose", "suspected_tie", A, B)] }]);
  const ctx = await w.context();
  for (const inquiry of ["", " ", 7])
    refusedWith(walk(w.traverse, ctx, ask({ inquiry: inquiry as never })), { code: "arguments_malformed" });
  refusedWith(walk(w.traverse, ctx, ask({ inquiry: id("Q-1") })), { code: "answer_nonconforming" });
});

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
test("a derived hop carries its derivation", async () => {
  const derivation = { method: "named together in one document", asOf: "2026-05-01" };
  const answer = value(
    (
      await walked([
        {
          name: "ties",
          kinds: [{ name: "named_with", graded: true, hubBound: 1000, class: "derived" }],
          holds: [derived("named_with", A, B, derivation)],
        },
      ])
    ).answer,
  );
  assert.deepEqual(answer.paths[0]?.hops[0]?.derivation, derivation);
});

// canon:b5a5re — The read writes nothing, asserts nothing, ranks nothing, and logs no one's exploring
test("a hop the call's sight withholds is not walked, and nothing in the answer counts or reveals it", async () => {
  const hidden = owners([held("h-hidden", "part_of", A, F, { project: "PRJ-1" }), held("h-fz", "part_of", F, "ENT-9")]);
  const without = value((await walked(hidden)).answer);
  const plain = value((await walked(owners())).answer);
  assert.deepEqual(without, plain, "as if it were never held");
  const seeing = value((await walked(hidden, {}, ["PRJ-1"])).answer);
  assert.ok(seeing.paths.some((path) => ids(path) === "h-hidden>h-fz"));
  assert.equal(seeing.visited, plain.visited + 2);
});

// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
test("a walk stopped at its depth names the nodes there, unexpanded, in the order of their paths; one that ran out of nodes first names none", async () => {
  const chain = [held("c1", "part_of", A, B), held("c2", "part_of", B, C), held("c3", "part_of", C, D)];
  const lines = (holds: Owner["holds"]) => [{ name: "lines", kinds: [graded("part_of")], holds }];
  const two = value((await walked(lines(chain), { depth: 2 })).answer);
  assert.deepEqual(two.atDepth, [C]);
  assert.deepEqual(two.paths.map(ids), ["c1", "c1>c2"]);
  assert.equal(two.truncated, null);
  const three = value((await walked(lines(chain), { depth: 3 })).answer);
  assert.deepEqual(three.atDepth, [D]);
  const past = value((await walked(lines(chain), { depth: 4 })).answer);
  assert.deepEqual(past.atDepth, []);
  const fork = value(
    (await walked(lines([held("x", "part_of", A, C, { letter: "C" }), held("y", "part_of", A, B)]), { depth: 1 }))
      .answer,
  );
  assert.deepEqual(fork.atDepth, [B, C], "ordered by their paths: the stronger first");
  const ten = Array.from({ length: 10 }, (_, index) =>
    held(`n${index}`, "part_of", `ENT-2026-01${index}`, `ENT-2026-01${index + 1}`),
  );
  const byDefault = value((await walked(lines(ten), { from: id("ENT-2026-010") })).answer);
  assert.deepEqual(byDefault.atDepth, ["ENT-2026-018"], "the default depth is 8");
});

// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
test("each owner is read page by page to the end of the node's set; a kind's set past 1,000 is not walked at all and is named as a fan-out cut", async () => {
  const votes = Array.from({ length: 1001 }, (_, index) =>
    held(`v${String(index).padStart(4, "0")}`, "voted", A, `EVT-${index}`),
  );
  const paged = Array.from({ length: 30 }, (_, index) =>
    held(`p${String(index).padStart(2, "0")}`, "part_of", A, `ENT-${index}`),
  );
  const w = world([
    {
      name: "time",
      kinds: [graded("voted", 4000), graded("part_of")],
      holds: [...votes, ...paged],
      pageSize: 7,
    },
  ]);
  const answer = value(walk(w.traverse, await w.context(), ask({ depth: 1 })));
  assert.equal(answer.paths.length, 30, "the other kind's thirty, read over five pages, are walked whole");
  assert.deepEqual(answer.truncated, { bound: "fanout", cut: [{ node: A, kind: "voted" }] });
  assert.equal(answer.visited, 31);
  const within = world([{ name: "time", kinds: [graded("voted", 4000)], holds: votes.slice(0, 1000), pageSize: 300 }]);
  const whole = value(walk(within.traverse, await within.context(), ask({ depth: 1 })));
  assert.deepEqual([whole.paths.length, whole.truncated], [1000, null], "1,000 of one kind are walked whole");
});

// canon:n3kccs — A hub is named "too common to walk" by its measured size
test("a hub is named with its owner, kind and set size and not expanded for that kind; asked together with other kinds, each is asked alone and the others are walked", async () => {
  const employs = Array.from({ length: 4 }, (_, index) => held(`e${index}`, "employs", B, `ENT-3${index}`));
  const w = world([
    {
      name: "orgs",
      kinds: [graded("employs", 3), graded("part_of")],
      holds: [held("h-ab", "part_of", A, B), held("h-bc", "part_of", B, C), ...employs],
    },
  ]);
  const answer = value(walk(w.traverse, await w.context(), ask()));
  assert.deepEqual(answer.hubs, [{ node: B, owner: "@civicsmith/orgs", kind: "employs", setSize: 4 }]);
  assert.deepEqual(answer.paths.map(ids), ["h-ab", "h-ab>h-bc"], "the hub's other kind is walked");
  assert.equal(answer.truncated, null);
  const alone = value(walk(w.traverse, await w.context(), ask({ from: id(B), kinds: [kind("employs")] })));
  assert.deepEqual(alone.hubs, [{ node: B, owner: "@civicsmith/orgs", kind: "employs", setSize: 4 }]);
  assert.deepEqual([alone.paths.length, alone.visited], [0, 1]);
});

// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
test("a walk that reaches 5,000 nodes stops, answering truncated by the node bound with the whole paths it found", async () => {
  const holds: Owner["holds"][number][] = [];
  for (let first = 0; first < 1000; first++) {
    holds.push(held(`a${first}`, "part_of", A, `N-${first}`));
    for (let second = 0; second < 5; second++)
      holds.push(held(`b${first}-${second}`, "part_of", `N-${first}`, `M-${first}-${second}`));
  }
  const answer = value((await walked([{ name: "lines", kinds: [graded("part_of")], holds }])).answer);
  assert.deepEqual(answer.truncated, { bound: "nodes", cut: [] });
  assert.equal(answer.visited, 5000);
  assert.equal(answer.paths.length, 4999);
  assert.ok(answer.paths.every((path) => path.hops.length <= 2 && path.hops[0]?.leaves === A));
  assert.deepEqual(answer.atDepth, []);
  const fanned = Array.from({ length: 1001 }, (_, index) => held(`v${index}`, "voted", A, `EVT-${index}`));
  const both = value(
    (
      await walked([
        { name: "lines", kinds: [graded("part_of")], holds },
        { name: "time", kinds: [graded("voted", 4000)], holds: fanned },
      ])
    ).answer,
  );
  assert.deepEqual(both.truncated, { bound: "nodes", cut: [{ node: A, kind: "voted" }] }, "the cuts met on the way");
});

// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
test("a walk whose arguments are malformed or whose moment is not stated is refused before any owner is read", async () => {
  const w = world(owners());
  const ctx = await w.context();
  const loose = (extra: Record<string, unknown>) => ({ ...ask(), ...extra }) as unknown as WalkAsk;
  for (const malformed of [
    loose({ from: "" }),
    loose({ from: 7 }),
    loose({ to: 3 }),
    loose({ kinds: "part_of" }),
    loose({ kinds: [7] }),
    loose({ at: null }),
    loose({ at: "2026-06-01" }),
    loose({ depth: 2.5 }),
    loose({ depth: "3" }),
  ])
    refusedWith(walk(w.traverse, ctx, malformed), { code: "arguments_malformed" }, JSON.stringify(malformed));
  for (const [, log] of w.asked) assert.equal(log.length, 0);
});

test("a kind no owner registered is refused naming it, before the depth is judged", async () => {
  const w = world(owners());
  const ctx = await w.context();
  refusedWith(walk(w.traverse, ctx, ask({ kinds: [kind("part_of"), kind("no_such_kind")], depth: 11 })), {
    code: "kind_unregistered",
    items: [id("no_such_kind")],
  });
});

// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
test("a depth outside 1 to 10 is refused; 10 is walked", async () => {
  const w = world(owners());
  const ctx = await w.context();
  for (const depth of [0, -1, 11]) refusedWith(walk(w.traverse, ctx, ask({ depth })), { code: "depth_over" });
  assert.equal(value(walk(w.traverse, ctx, ask({ depth: 10 }))).depth, 10);
});

test("an owner's refusal, or the registry's refusal of its answer, refuses the walk with that code", async () => {
  const refusing = world([
    ...owners(),
    { name: "duties", kinds: [graded("power")], holds: [], refuses: "duty_withheld" },
  ]);
  refusedWith(walk(refusing.traverse, await refusing.context(), ask()), { code: "duty_withheld" });
  const off = world([{ name: "duties", kinds: [graded("power")], holds: [], answer: () => ({ items: "x" }) }]);
  refusedWith(walk(off.traverse, await off.context(), ask()), { code: "answer_nonconforming" });
});

test("pages that repeat a position, repeat a relationship, or together pass the kinds' bounds are refused as the registry refuses a nonconforming page", async () => {
  const item = (relationshipId: string) => ({
    id: relationshipId,
    from: id(A),
    to: id(B),
    kind: kind("power"),
    owner: "@civicsmith/duties",
    valid: days("2026-01-01", "2026-12-31"),
    grounds: { basis: { cites: [] }, grade: { scale: "connection", letter: "B" } },
    undeterminedAt: false,
  });
  const cases: Record<string, (asked: { after: unknown }) => unknown> = {
    "a position repeated": () => ({ items: [], next: "again", hub: null }),
    "a relationship twice": (asked) => ({ items: [item("r1")], next: asked.after === null ? "1" : null, hub: null }),
    "past the bound": (asked) => ({
      items: [item(`r${String(asked.after)}`), item(`s${String(asked.after)}`)],
      next: asked.after === null ? "1" : asked.after === "1" ? "2" : null,
      hub: null,
    }),
    "a hub after items": (asked) =>
      asked.after === null
        ? { items: [item("r1")], next: "1", hub: null }
        : { items: [], next: null, hub: { setSize: 9 } },
  };
  for (const [label, answer] of Object.entries(cases)) {
    const w = world([{ name: "duties", kinds: [graded("power", 3)], holds: [], answer }]);
    refusedWith(walk(w.traverse, await w.context(), ask()), { code: "answer_nonconforming" }, label);
  }
});

// canon:tnxf4b — The removal of cited material is never silent
// canon:n3kccs — A hub is named "too common to walk" by its measured size
test("what owners tell went at the nodes walked on from is told once for each letter, and nothing of a hub", async () => {
  const note = (letter: string, on: string) => ({ went: "passage" as const, document: id(letter), on });
  const asked: (readonly [string, readonly string[] | null])[] = [];
  const hub = { name: "crowds", kinds: [graded("crowd", 1)], holds: [] };
  const w = world([
    {
      ...{ name: "links", kinds: [graded("link")] },
      holds: [held("r1", "link", A, B), held("r2", "link", B, C), held("r3", "link", C, D)],
      removed: (_ctx, { node, kinds }) => {
        asked.push([node, kinds]);
        const told: Readonly<Record<string, readonly ReturnType<typeof note>[]>> = {
          [A]: [note("L2", "2026-03-01")],
          [B]: [note("L1", "2026-01-01"), note("L2", "2026-04-01")],
        };
        return told[node] ?? (node === C ? [note("L3", "2026-05-01")] : []);
      },
    },
    {
      ...hub,
      holds: [held("h1", "crowd", A, B), held("h2", "crowd", A, C)],
      removed: () => [note("L9", "2026-01-01")],
    },
  ]);
  const { removed, hubs } = value(walk(w.traverse, await w.context(), ask({ depth: 2 })));
  assert.deepEqual(
    hubs.map(({ node }) => node),
    [A],
  );
  assert.deepEqual(
    removed.map(({ document, on }) => [document, on]),
    [
      ["L1", "2026-01-01"],
      ["L2", "2026-04-01"],
      ["L9", "2026-01-01"],
    ],
  );
  assert.deepEqual(
    asked,
    [A, B].map((node) => [node, [kind("link")]]),
    "of no node that isn't walked on from",
  );
});
