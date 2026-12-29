// The grading method: what a finding is worth on each axis, from the facts of its chain and nothing else.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type AppliedStatement,
  AXES,
  againstBar,
  type Bar,
  DEPTH_BOUND,
  freezeStrength,
  GRADING_VERSION,
  GRADING_VERSIONS,
  gradeChain,
  gradeFinding,
  type LegFacts,
  type LegReading,
  supportOf,
} from "../contract.ts";
import { axesOf, facts, frozen, on, strengthOf } from "./support.ts";

const connection = (...legs: LegFacts[]) => strengthOf({ top: legs }).axes.connection;
const why = (reading: LegReading | undefined): string | undefined =>
  reading === undefined || reading.state === "counted" ? reading?.letter : reading.why;
const lowered = (axis: "capture" | "connection" | "testimony", to: "A" | "B" | "C" | "D"): AppliedStatement => ({
  statement: "s1",
  effect: { did: "lowered", axis, to },
});

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
test("a version never published and a finding not given are refused, and a published one names itself in its answer", () => {
  const chain = new Map([["top", [facts({ capture: ["B"] })]]]);
  assert.deepEqual([...GRADING_VERSIONS], ["civicsmith-grading/1"]);
  assert.ok(GRADING_VERSIONS.includes(GRADING_VERSION));
  for (const version of ["", "civicsmith-grading/2", "bio-grading/4", "toString", "__proto__"])
    assert.deepEqual(gradeFinding(version, chain, "top"), { ok: false, code: "grading_version_unknown" });
  assert.deepEqual(gradeFinding(GRADING_VERSION, chain, "other"), { ok: false, code: "finding_not_given" });
  assert.equal(strengthOf({ top: [] }).version, GRADING_VERSION);
});

// canon:fp5ec8 — Strength is one answer per axis, over two populations, reported side by side and never composed
// canon:2sj13a — A leg is an edge with a connection grade; a document leg also carries its document's capture grade
test("each axis is answered from its own letters, one leg may count on several, and no figure joins them", () => {
  const strength = strengthOf({
    top: [
      facts({ capture: ["B"], connection: ["C"] }),
      facts({ capture: ["A"] }),
      facts({ connection: ["A"] }),
      facts({ testimony: true }),
    ],
  });
  assert.deepEqual(axesOf(strength), { capture: "B", connection: "C", testimony: "D" });
  assert.deepEqual(Object.keys(strength.axes), [...AXES]);
  assert.deepEqual(Object.keys(strength).sort(), ["axes", "hunches", "ungraded", "version", "withoutReferent"]);
});

// canon:z92465 — A leg citing content may claim no more than the weaker of the capture grade and the derivation cap
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
test("a leg's own letter is the weakest of its bounds, whatever their order", () => {
  for (const bounds of [
    ["A", "C", "B"],
    ["C", "A"],
    ["B", "C"],
  ] as const)
    assert.equal(strengthOf({ top: [facts({ capture: bounds })] }).axes.capture.letter, "C");
});

// canon:e4bb4x — A leg with no earned grade is inert, and where other legs are graded does not suspend the conclusion
// canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
// canon:bxd3z6 — Every ungraded leg is named
test("a leg with no letter is inert and named, lowers nothing beside a graded one, and alone leaves the axis unrated", () => {
  const strength = strengthOf({ top: [facts({ capture: ["B"] }), facts(), facts({ capture: ["A", null] })] });
  const { capture, connection: none } = strength.axes;
  assert.deepEqual([capture.state, capture.letter], ["graded", "B"]);
  assert.deepEqual(capture.legs.map(why), ["B", "no_grade", "not_established"]);
  assert.deepEqual([none.state, none.letter], ["unrated", null]);
  assert.deepEqual(strength.ungraded, [1, 2]);
  const empty = strengthOf({ top: [] });
  assert.deepEqual(axesOf(empty), { capture: "unrated", connection: "unrated", testimony: "unrated" });
  assert.deepEqual([empty.axes.capture.needed, empty.axes.capture.grounds], [null, []]);
});

// canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
test("a claim is supported by one leg for it with an earned letter, however low, and by nothing else", () => {
  const support = (...legs: LegFacts[]) => supportOf(strengthOf({ top: legs }));
  const tip = (over: Parameters<typeof facts>[0] = {}) => facts({ testimony: true, credit: "team", ...over });
  const cutting = facts({ role: "cuts_against", capture: ["A"], connection: ["A"] });
  assert.deepEqual(support(cutting, facts({ connection: ["D"] }), facts()), { state: "counts", legs: [1] });
  assert.deepEqual(support(cutting), { state: "none_counts", legs: [] });
  assert.deepEqual(support(facts(), cutting, tip(), facts({ hunch: true, capture: ["A"] })), {
    state: "none_counts",
    legs: [0, 2, 3],
  });
  // What a document says beside it bears the tip out.
  assert.deepEqual(support(tip({ independentOf: [1] }), facts({ connection: ["C"] })).legs, [0, 1]);
  // One letter known is enough beside one that isn't, and where there is only the unknown nothing is claimed.
  const unknown = facts({ kind: "standard", connection: [null] });
  assert.deepEqual(support(facts(), unknown), { state: "undetermined", legs: [1] });
  assert.deepEqual(support(unknown, facts({ capture: ["C"] })), { state: "counts", legs: [1] });
});

// canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
test("a bound the record cannot tell leaves a calculation, a standard, an occurrence or a connection undetermined, and holds up the axis", () => {
  for (const kind of ["calculation", "standard", "occurrence", "derived_connection"] as const) {
    const { capture, connection: edge } = strengthOf({
      top: [facts({ capture: ["A"], connection: ["A"] }), facts({ kind, capture: ["B", null], connection: ["C"] })],
    }).axes;
    assert.deepEqual([capture.state, capture.letter], ["undetermined", null], kind);
    assert.deepEqual(capture.state === "undetermined" && capture.undeterminedAt, [1]);
    assert.equal(why(capture.legs[1]), "bound_unknown");
    assert.equal(edge.letter, "C", kind);
    assert.equal(strengthOf({ top: [facts({ kind, capture: ["B", "C"] })] }).axes.capture.letter, "C");
  }
});

// canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
test("a hunch counts nowhere whatever facts it has, inherits nothing, and is counted among those left out", () => {
  const strength = strengthOf({
    top: [
      facts({ hunch: true, capture: ["A"], connection: ["D"], testimony: true }),
      facts({ connection: ["B"] }),
      on("below", { hunch: true }),
      facts({ hunch: true, role: "cuts_against" }),
    ],
    below: [facts({ connection: ["D"], hunch: true }), facts({ connection: ["D"] })],
  });
  assert.deepEqual(axesOf(strength), { capture: "unrated", connection: "B", testimony: "unrated" });
  for (const axis of AXES) for (const place of [0, 2, 3]) assert.equal(why(strength.axes[axis].legs[place]), "hunch");
  assert.equal(strength.hunches, 3);
  assert.deepEqual(strength.ungraded, [0, 2, 3]);
  assert.equal(strengthOf({ top: [facts()] }).hunches, 0);
});

// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
test("a ground is its weakest leg and the grounds count as the strongest, each naming the leg that sets it", () => {
  const reading = connection(
    facts({ connection: ["A"], ground: "records" }),
    facts({ connection: ["C"], ground: "records" }),
    facts({ connection: ["B"], ground: "witness" }),
  );
  assert.deepEqual(
    { state: reading.state, letter: reading.letter, needed: reading.needed, grounds: reading.grounds },
    {
      state: "graded",
      letter: "B",
      needed: null,
      grounds: [
        { label: "records", reading: { state: "graded", letter: "C", setBy: 1 } },
        { label: "witness", reading: { state: "graded", letter: "B", setBy: 2 } },
      ],
    },
  );
  assert.equal(reading.state === "graded" && reading.setBy, 2);
  // The same legs, none of them said to be enough: the weakest.
  assert.equal(connection(facts({ connection: ["A"] }), facts({ connection: ["C"] })).letter, "C");
});

// canon:b9wq02 — A supporting leg in no ground is a necessary leg beside the grounds
test("a leg in no ground is needed beside the grounds, and the answer is the weaker of it and the strongest ground", () => {
  const grounds = [facts({ connection: ["B"], ground: "x" }), facts({ connection: ["D"], ground: "y" })];
  const weaker = connection(...grounds, facts({ connection: ["C"] }));
  assert.deepEqual([weaker.letter, weaker.state === "graded" && weaker.setBy], ["C", 2]);
  const stronger = connection(...grounds, facts({ connection: ["A"] }));
  assert.deepEqual([stronger.letter, stronger.state === "graded" && stronger.setBy], ["B", 0]);
  // A set that is unrated is left out, on either side.
  assert.equal(connection(...grounds, facts()).letter, "B");
  assert.equal(connection(facts({ ground: "x" }), facts({ connection: ["C"] })).letter, "C");
  assert.equal(connection(facts({ ground: "x" }), facts({ connection: ["C"], ground: "y" })).letter, "C");
});

test("on equal letters the first leg is the one that sets the answer", () => {
  const tied = connection(
    facts({ connection: ["B"], ground: "x" }),
    facts({ connection: ["B"] }),
    facts({ connection: ["B"] }),
    facts({ connection: ["B"], ground: "y" }),
  );
  assert.equal(tied.state === "graded" && tied.setBy, 0);
});

// canon:vpfkms — A leg that cuts against is in no part of the strength, and its grade is kept beside the answer
test("a leg that cuts against enters no part of the answer, and its own letter is said beside it", () => {
  const reading = connection(
    facts({ connection: ["A"], ground: "g1" }),
    facts({ connection: ["C"], role: "cuts_against" }),
  );
  assert.deepEqual([reading.letter, reading.needed, reading.grounds.length], ["A", null, 1]);
  assert.deepEqual(reading.legs[1], {
    leg: 1,
    role: "cuts_against",
    ground: null,
    state: "counted",
    letter: "C",
    sourceWithheld: false,
    loweredBy: [],
    beneath: [],
  });
  // One that names a ground all the same is still in none, and one that is unknown holds nothing up.
  assert.equal(
    connection(
      facts({ connection: ["A"], ground: "g" }),
      facts({ connection: ["D"], role: "cuts_against", ground: "g" }),
    ).letter,
    "A",
  );
  assert.equal(connection(facts({ connection: ["A"] }), on("gone", { role: "cuts_against" })).letter, "A");
  assert.equal(connection(facts({ connection: ["A"], role: "cuts_against" })).state, "unrated");
});

// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
test("a leg on a finding takes that finding's answer on each axis by itself, and names the path to the leg that sets it", () => {
  const strength = strengthOf({
    top: [on("middle"), facts({ capture: ["A"] })],
    middle: [facts({ connection: ["A"] }), on("bottom")],
    bottom: [facts({ capture: ["A"], connection: ["B"] }), facts({ capture: ["C"] })],
  });
  assert.deepEqual(axesOf(strength), { capture: "C", connection: "B", testimony: "unrated" });
  const leg = strength.axes.capture.legs[0];
  assert.deepEqual(leg?.state === "counted" && leg.beneath, [
    { finding: "middle", leg: 1 },
    { finding: "bottom", leg: 1 },
  ]);
  assert.equal(why(strength.axes.testimony.legs[0]), "beneath_unrated");
});

// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
test("the leg's own connection bounds what it inherits on connection alone, and never lifts it", () => {
  const read = (own: readonly ("A" | "B" | "C" | "D" | null)[], below: Parameters<typeof facts>[0]) =>
    strengthOf({
      top: [on("below", { connection: own })],
      below: [facts(below), facts({ testimony: true })],
    });
  const weaker = read(["C"], { capture: ["A"], connection: ["A"] });
  assert.deepEqual(axesOf(weaker), { capture: "A", connection: "C", testimony: "D" });
  const leg = weaker.axes.connection.legs[0];
  assert.deepEqual(leg?.state === "counted" && leg.beneath, [], "the letter is the leg's own");
  const stronger = read(["A"], { connection: ["B"] }).axes.connection;
  assert.equal(stronger.letter, "B");
  assert.deepEqual(stronger.legs[0]?.state === "counted" && stronger.legs[0].beneath, [{ finding: "below", leg: 0 }]);
  const unknown = read(["B", null], { capture: ["B"], connection: ["B"] });
  assert.deepEqual(axesOf(unknown), { capture: "B", connection: "undetermined", testimony: "D" });
  assert.equal(why(unknown.axes.connection.legs[0]), "bound_unknown");
  // A connection to a finding that has none is worth nothing, however well it is known.
  for (const own of [["A"], [null]] as const)
    assert.equal(why(read(own, { capture: ["B"] }).axes.connection.legs[0]), "beneath_unrated");
});

// canon:p43tzz — A capture or testimony grade on a leg that points at an inquiry is refused, or named and not counted
test("a capture or testimony letter held on a leg on a finding is named and not counted", () => {
  for (const kind of ["inquiry", "published_case", "imported_finding"] as const) {
    const strength = strengthOf({
      top: [facts({ connection: ["B"] }), on("below", { kind, capture: ["D"], testimony: true })],
      below: [facts({ capture: ["A"] })],
    });
    assert.deepEqual(axesOf(strength), { capture: "A", connection: "B", testimony: "unrated" });
    assert.deepEqual(strength.withoutReferent, [
      { leg: 1, axis: "capture" },
      { leg: 1, axis: "testimony" },
    ]);
  }
  assert.deepEqual(strengthOf({ top: [facts({ capture: ["B"], testimony: true })] }).withoutReferent, []);
});

// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
test("a leg on an edition takes the letters it froze, and what could not be read is undetermined on every axis", () => {
  const strength = frozen({
    capture: { state: "graded", letter: "B", sourceWithheld: false },
    connection: { state: "undetermined", letter: null },
  });
  for (const kind of ["published_case", "imported_finding"] as const) {
    const read = strengthOf({ top: [facts({ kind, inherits: { from: "edition", strength } })] });
    assert.deepEqual(axesOf(read), { capture: "B", connection: "undetermined", testimony: "unrated" });
    assert.deepEqual(
      AXES.map((axis) => why(read.axes[axis].legs[0])),
      ["B", "inherited", "beneath_unrated"],
    );
    for (const inherits of [{ from: "unread" }, null] as const) {
      const gone = strengthOf({ top: [facts({ kind, inherits })] });
      for (const axis of AXES) assert.equal(why(gone.axes[axis].legs[0]), "unread");
    }
  }
  const missing = strengthOf({ top: [on("middle")], middle: [on("not given")] });
  for (const axis of AXES) assert.equal(why(missing.axes[axis].legs[0]), "inherited");
});

const chainOf = (length: number): Record<string, LegFacts[]> =>
  Object.fromEntries(
    Array.from({ length }, (_, place) => [
      place === 0 ? "top" : `f${place}`,
      [place === length - 1 ? facts({ connection: ["B"] }) : on(`f${place + 1}`)],
    ]),
  );

// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
test("a reading follows findings to the depth bound and no further, and says so all the way up", () => {
  assert.equal(DEPTH_BOUND, 6);
  assert.equal(strengthOf(chainOf(DEPTH_BOUND)).axes.connection.letter, "B");
  const past = strengthOf(chainOf(DEPTH_BOUND + 1)).axes;
  for (const axis of AXES) assert.equal(why(past[axis].legs[0]), "depth_reached", axis);
  // The finding past the bound need not be given: whether it was makes no difference.
  const { [`f${DEPTH_BOUND}`]: _, ...cut } = chainOf(DEPTH_BOUND + 1);
  assert.deepEqual(strengthOf(cut).axes, past);
});

// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
test("findings that rest on each other are undetermined there, whichever is read, and end the reading", () => {
  const chain = {
    a: [on("b", { ground: "x" }), facts({ connection: ["C"], ground: "y" })],
    b: [on("a")],
    itself: [on("itself")],
    above: [on("b")],
  };
  const a = strengthOf(chain, "a").axes.connection;
  assert.deepEqual([a.letter, why(a.legs[0])], ["C", "depth_reached"]);
  for (const finding of ["b", "itself", "above"]) {
    const reading = strengthOf(chain, finding).axes.connection;
    assert.deepEqual([reading.state, why(reading.legs[0])], ["undetermined", "depth_reached"], finding);
  }
  // A hunch, and a leg set aside, carry nothing up and so close no circle.
  for (const over of [{ hunch: true }, { applied: [{ statement: "s", effect: { did: "excluded" } }] }] as const) {
    const open = { a: [on("b"), facts({ connection: ["C"] })], b: [on("a", over), facts({ connection: ["B"] })] };
    assert.equal(strengthOf(open, "a").axes.connection.letter, "C");
  }
});

// canon:0fa375 — Derivation through nested inquiries has a depth bound, and reaching it is undetermined
// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
test("a circle is found however long it is, from any finding of it and from one above it", () => {
  for (const length of [3, 5, 6, 7, 8, 30]) {
    const ring = Object.fromEntries(
      Array.from({ length }, (_, place) => [`r${place}`, [on(`r${(place + 1) % length}`, { ground: "x" })]]),
    );
    ring.r1 = [...(ring.r1 as LegFacts[]), facts({ connection: ["B"], ground: "y" })];
    const chain = { ...ring, above: [on("r0")] };
    for (const finding of ["r0", "above", "r2"]) {
      const reading = strengthOf(chain, finding).axes.connection;
      assert.deepEqual(
        [reading.state, why(reading.legs[0])],
        ["undetermined", "depth_reached"],
        `${finding}/${length}`,
      );
    }
    const own = strengthOf(chain, "r1").axes.connection;
    assert.deepEqual([own.letter, why(own.legs[0])], ["B", "depth_reached"]);
  }
});

test("a finding beneath many others is read as fast as beneath one, and a chain of any length is read", () => {
  // Each of these layers rests twice on every finding of the next: read path by path, it would not end.
  const wide: Record<string, LegFacts[]> = { top: [] };
  for (let depth = 1; depth < DEPTH_BOUND; depth++)
    for (let place = 0; place < 40; place++) {
      wide[`${depth}.${place}`] =
        depth === DEPTH_BOUND - 1
          ? [facts({ connection: ["C"] })]
          : Array.from({ length: 80 }, (_, next) => on(`${depth + 1}.${next % 40}`));
    }
  wide.top = Array.from({ length: 40 }, (_, place) => on(`1.${place}`));
  assert.equal(strengthOf(wide).axes.connection.letter, "C");
  // Every finding is two steps from the top, and the longest path through them is as long as the chain.
  const long: Record<string, LegFacts[]> = { top: Array.from({ length: 20_000 }, (_, place) => on(`n${place}`)) };
  for (let place = 0; place < 20_000; place++) long[`n${place}`] = [on(`n${place + 1}`)];
  assert.equal(why(strengthOf(long).axes.connection.legs[0]), "depth_reached");
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("a chain read whole gives each finding what it is given alone, circles and the depth bound among them", () => {
  const ring = { r0: [on("r1")], r1: [on("r2"), facts({ connection: ["B"] })], r2: [on("r0")], above: [on("r0")] };
  const chains: Record<string, LegFacts[]>[] = [
    chainOf(DEPTH_BOUND + 3),
    ring,
    { ...ring, r2: [on("r0", { hunch: true }), facts({ connection: ["C"] })] },
    { a: [on("b"), on("c")], b: [on("c")], c: [on("not given"), facts({ capture: ["A"] })], itself: [on("itself")] },
  ];
  for (const chain of chains)
    for (const entries of [Object.entries(chain), Object.entries(chain).reverse()]) {
      const given = new Map(entries);
      const read = gradeChain(GRADING_VERSION, given);
      assert.ok(read.ok);
      assert.deepEqual([...read.value.keys()], [...given.keys()]);
      for (const [finding, strength] of read.value) assert.deepEqual(strength, strengthOf(chain, finding), finding);
    }
  assert.deepEqual(gradeChain("civicsmith-grading/0", new Map()), { ok: false, code: "grading_version_unknown" });
  // Read finding by finding, a line this long would not end.
  const line = gradeChain(GRADING_VERSION, new Map(Object.entries(chainOf(20_000))));
  assert.ok(line.ok);
  assert.equal(line.value.get(`f${20_000 - DEPTH_BOUND}`)?.axes.connection.letter, "B");
});

// canon:1agfmv — Across legs all needed, strength is the weakest; across independent grounds, the strongest ground
test("an undetermined ground beside a graded one leaves the answer graded; an undetermined needed leg, or no graded ground, does not", () => {
  const c = facts({ connection: ["C"], ground: "x" });
  const open = connection(c, on("gone", { ground: "y" }));
  assert.equal(open.letter, "C");
  assert.deepEqual(open.grounds[1]?.reading, { state: "undetermined", letter: null, undeterminedAt: [1] });
  const needed = connection(c, on("gone"), on("gone", { ground: "y" }));
  assert.deepEqual(needed.state === "undetermined" && needed.undeterminedAt, [1], "only what holds it up is named");
  const none = connection(on("gone", { ground: "y" }), facts({ ground: "z" }), facts({ connection: ["A"] }));
  assert.deepEqual(none.state === "undetermined" && none.undeterminedAt, [0]);
  // A ground is undetermined by any leg of it, however weak the others.
  assert.equal(
    connection(facts({ connection: ["D"], ground: "y" }), on("gone", { ground: "y" })).state,
    "undetermined",
  );
});

// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
test("an account credited to the team or the project counts only where independent evidence bears it out; by cover or name, as any", () => {
  const paper = facts({ connection: ["B"], independentOf: [0] });
  for (const credit of ["team", "project"] as const) {
    const tip = facts({ testimony: true, credit });
    const alone = strengthOf({ top: [tip] });
    assert.deepEqual([axesOf(alone).testimony, why(alone.axes.testimony.legs[0])], ["unrated", "uncorroborated"]);
    assert.deepEqual(alone.ungraded, [0]);
    assert.equal(axesOf(strengthOf({ top: [tip, paper] })).testimony, "unrated", "it is not independent");
    const borne = strengthOf({ top: [{ ...tip, independentOf: [1] }, paper] });
    assert.deepEqual(axesOf(borne), { capture: "unrated", connection: "B", testimony: "D" });
    // The same holds of every letter of a document such a member attests.
    const attested = facts({ capture: ["B"], connection: ["A"], credit });
    assert.deepEqual(axesOf(strengthOf({ top: [attested] })), {
      capture: "unrated",
      connection: "unrated",
      testimony: "unrated",
    });
    assert.equal(axesOf(strengthOf({ top: [{ ...attested, independentOf: [1] }, paper] })).capture, "B");
  }
  for (const credit of ["cover", "name", null] as const)
    assert.equal(axesOf(strengthOf({ top: [facts({ testimony: true, credit })] })).testimony, "D");
});

// canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
test("only a supporting leg on content that counts by itself bears another out", () => {
  const tip = facts({ testimony: true, credit: "team", independentOf: [1] });
  const bears = (other: LegFacts) => axesOf(strengthOf({ top: [tip, other], below: [facts({ connection: ["A"] })] }));
  assert.equal(bears(facts({ capture: ["C"] })).testimony, "D");
  assert.equal(bears(facts({ testimony: true, credit: "cover" })).testimony, "D", "another member's named account");
  for (const [name, other] of Object.entries({
    "a leg with no letter": facts(),
    "a letter not established": facts({ capture: [null] }),
    "a hunch": facts({ capture: ["A"], hunch: true }),
    "a leg that cuts against": facts({ capture: ["A"], role: "cuts_against" }),
    "a leg on a finding": on("below"),
    "a calculation": facts({ kind: "calculation", capture: ["A"] }),
    "a leg set aside": facts({ capture: ["A"], applied: [{ statement: "s", effect: { did: "excluded" } }] }),
    "another tip, though each names the other": { ...tip, independentOf: [0] },
  }))
    assert.equal(bears(other).testimony, "unrated", name);
  // Itself, or a place that holds no leg, bears nothing out.
  const vouched = facts({ capture: ["B"], credit: "project", independentOf: [0, 7, -1] });
  assert.equal(axesOf(strengthOf({ top: [vouched] })).capture, "unrated");
});

test("evidence bears a tip out in the finding that holds both, and not from the finding above", () => {
  const tip = facts({ testimony: true, credit: "team", independentOf: [1] });
  const paper = facts({ connection: ["B"] });
  assert.equal(axesOf(strengthOf({ top: [on("below"), paper], below: [tip] })).testimony, "unrated");
  assert.equal(axesOf(strengthOf({ top: [on("below")], below: [tip, paper] })).testimony, "D");
});

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
test("a withheld source's document counts one letter below a named one's on every axis, and says so", () => {
  for (const [letter, below] of [
    ["A", "B"],
    ["B", "C"],
    ["C", "D"],
    ["D", "D"],
  ] as const) {
    const strength = strengthOf({
      top: [facts({ capture: ["A", letter], connection: [letter], sourceWithheld: "document" })],
    });
    assert.deepEqual(axesOf(strength), { capture: below, connection: below, testimony: "unrated" });
    const leg = strength.axes.capture.legs[0];
    assert.ok(leg?.state === "counted" && leg.sourceWithheld);
    assert.deepEqual(leg.loweredBy, letter === "D" ? [] : ["source_withheld"], "a D has no letter to lose");
  }
});

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
test("a document shown to be genuine and a spoken account keep their letters, and the mark sets them apart", () => {
  for (const sourceWithheld of ["shown_genuine", "account"] as const) {
    const named = facts({ capture: ["B"], connection: ["A"], testimony: sourceWithheld === "account" });
    const [asNamed, unnamed] = [named, { ...named, sourceWithheld }].map((leg) => strengthOf({ top: [leg] }));
    assert.ok(asNamed !== undefined && unnamed !== undefined);
    assert.deepEqual(axesOf(unnamed), axesOf(asNamed));
    assert.equal(axesOf(unnamed).testimony, sourceWithheld === "account" ? "D" : "unrated");
    // An axis on which the leg counts for nothing carries the mark too.
    for (const [strength, marked] of [
      [asNamed, false],
      [unnamed, true],
    ] as const)
      for (const { legs } of Object.values(strength.axes)) assert.equal(legs[0]?.sourceWithheld, marked);
    assert.deepEqual(
      axesOf(strengthOf({ top: [on("below")], below: [{ ...named, sourceWithheld }] })),
      axesOf(asNamed),
    );
  }
});

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
test("a withheld source counts by itself where who vouches is named, and otherwise only beside independent evidence", () => {
  for (const sourceWithheld of ["document", "shown_genuine", "account"] as const) {
    const isAccount = sourceWithheld === "account";
    // A leg on a document shown to be genuine has such a level only where it is taken from something else too, which a
    // member vouches for unnamed: the level then asks for support as any does.
    const leg = { capture: ["B"], testimony: isAccount, sourceWithheld, independentOf: [1] } as const;
    const counted = { document: "C", shown_genuine: "B", account: "unrated" }[sourceWithheld];
    const testimony = isAccount ? "D" : "unrated";
    for (const credit of ["name", "cover"] as const)
      assert.deepEqual(axesOf(strengthOf({ top: [facts({ ...leg, credit })] })), {
        capture: counted,
        connection: "unrated",
        testimony,
      });
    for (const credit of ["team", "project"] as const) {
      const vouched = facts({ ...leg, credit });
      const alone = strengthOf({ top: [vouched] });
      assert.deepEqual(axesOf(alone), { capture: "unrated", connection: "unrated", testimony: "unrated" });
      assert.equal(why(alone.axes[isAccount ? "testimony" : "capture"].legs[0]), "uncorroborated");
      const borne = axesOf(strengthOf({ top: [vouched, facts({ connection: ["A"] })] }));
      assert.deepEqual(borne, { capture: counted, connection: "A", testimony });
    }
    // One that counts by itself bears a tip out.
    const tip = facts({ testimony: true, credit: "team", independentOf: [1] });
    assert.equal(axesOf(strengthOf({ top: [tip, facts({ ...leg, credit: "cover" })] })).testimony, "D");
  }
});

// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
test("a statement lowers a letter to the one it names, never raises it, and touches the axis it names alone", () => {
  const read = (...applied: AppliedStatement[]) =>
    strengthOf({ top: [facts({ capture: ["B"], connection: ["B"], applied })] });
  const down = read(lowered("capture", "D"));
  assert.deepEqual(axesOf(down), { capture: "D", connection: "B", testimony: "unrated" });
  const leg = down.axes.capture.legs[0];
  assert.deepEqual(leg?.state === "counted" && leg.loweredBy, ["bias_statement"]);
  for (const to of ["A", "B"] as const) {
    const same = read(lowered("capture", to)).axes.capture;
    assert.equal(same.letter, "B");
    assert.deepEqual(same.legs[0]?.state === "counted" && same.legs[0].loweredBy, []);
  }
  assert.equal(read(lowered("capture", "D"), lowered("capture", "C")).axes.capture.letter, "D", "the weakest holds");
  const both = strengthOf({
    top: [facts({ capture: ["A"], sourceWithheld: "document", applied: [lowered("capture", "C")] })],
  }).axes.capture;
  assert.equal(both.letter, "C");
  assert.deepEqual(both.legs[0]?.state === "counted" && both.legs[0].loweredBy, ["source_withheld", "bias_statement"]);
  const inherited = strengthOf({
    top: [on("below", { applied: [lowered("capture", "C")] })],
    below: [facts({ capture: ["A"] })],
  }).axes.capture;
  assert.deepEqual([inherited.letter, inherited.legs[0]?.state === "counted" && inherited.legs[0].beneath], ["C", []]);
});

// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
test("a leg a statement sets aside, or whose inference it refuses, counts on no axis and holds nothing up", () => {
  for (const did of ["excluded", "inference_refused"] as const) {
    const applied = [{ statement: "s", effect: { did } }];
    const strength = strengthOf({
      top: [facts({ connection: ["B"] }), facts({ connection: ["D"], applied }), on("gone", { applied })],
    });
    assert.equal(strength.axes.connection.letter, "B");
    assert.deepEqual(strength.axes.connection.legs.map(why), ["B", "set_aside", "set_aside"]);
    assert.deepEqual(strength.ungraded, [1, 2]);
  }
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("the same facts give the same answer however often they are read, and are never changed", () => {
  const chain = new Map<string, LegFacts[]>([
    ["top", [on("below", { connection: ["B"] }), facts({ testimony: true, credit: "team", independentOf: [2] })]],
    ["below", [facts({ capture: ["B"], connection: ["A"], ground: "x" }), on("top", { hunch: true })]],
  ]);
  const before = structuredClone(chain);
  const first = gradeFinding(GRADING_VERSION, chain, "top");
  assert.deepEqual(gradeFinding(GRADING_VERSION, new Map([...before].reverse()), "top"), first);
  assert.deepEqual(chain, before);
});

test("a strength is frozen as one state and letter an axis, and a leg on that edition gives the same again", () => {
  const strength = strengthOf({ top: [facts({ capture: ["B"] }), on("gone", { role: "supports" })] });
  assert.deepEqual(freezeStrength(strength), {
    capture: { state: "undetermined", letter: null },
    connection: { state: "undetermined", letter: null },
    testimony: { state: "undetermined", letter: null },
  });
  const kept = freezeStrength(strengthOf({ top: [facts({ capture: ["B"], testimony: true })] }));
  const named = { state: "graded", sourceWithheld: false } as const;
  assert.deepEqual(kept, frozen({ testimony: { ...named, letter: "D" } }), "an account is no document");
  const again = strengthOf({ top: [facts({ kind: "published_case", inherits: { from: "edition", strength: kept } })] });
  assert.deepEqual(freezeStrength(again), kept);
});

// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
test("a strength meets a bar on each axis the bar sets, falls short where it is weaker or has no letter, and no bar is no bar", () => {
  const at = (letter: "A" | "B" | "C" | "D") => ({ state: "graded", letter, sourceWithheld: false }) as const;
  const bar: Bar = { capture: "B", connection: "C" };
  assert.deepEqual(againstBar(bar, frozen({ capture: at("B"), connection: at("A") })), { stands: "meets" });
  assert.deepEqual(againstBar(bar, frozen({ capture: at("C"), connection: at("C") })), {
    stands: "short",
    on: ["capture"],
  });
  assert.deepEqual(againstBar(bar, frozen({ connection: { state: "undetermined", letter: null } })), {
    stands: "short",
    on: ["capture", "connection"],
  });
  assert.deepEqual(againstBar({ capture: "C", connection: null }, frozen({ capture: at("C") })), { stands: "meets" });
  assert.deepEqual(againstBar({ capture: null, connection: "D" }, frozen()), { stands: "short", on: ["connection"] });
  assert.deepEqual(againstBar(null, frozen()), { stands: "no_bar" });
});

// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:6dyrxm — Testimony is the lowest grade and no other
// canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
// canon:4c74gj — A connection's grade states how it was established, and nothing else
test("a person's account has no capture and a connection of D, whatever bounds are given, named or not", () => {
  for (const sourceWithheld of [null, "account"] as const) {
    const account = facts({ capture: ["B"], connection: ["B"], testimony: true, credit: "cover", sourceWithheld });
    const { axes } = strengthOf({ top: [account] });
    assert.deepEqual(axesOf(strengthOf({ top: [account] })), { capture: "unrated", connection: "D", testimony: "D" });
    assert.equal(why(axes.capture.legs[0]), "no_grade");
    const leg = axes.connection.legs[0];
    assert.deepEqual(leg?.state === "counted" && leg.loweredBy, ["account"]);
  }
  assert.equal(axesOf(strengthOf({ top: [facts({ testimony: true })] })).connection, "unrated", "no bound, no letter");
  const same = strengthOf({ top: [facts({ connection: ["D"], testimony: true })] }).axes.connection.legs[0];
  assert.deepEqual(same?.state === "counted" && same.loweredBy, []);
});

// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
test("an answer read from a withheld source is marked, and so is all that rests on it, through findings and editions", () => {
  const paper = facts({ connection: ["B"] });
  const letter = facts({ connection: ["B"], sourceWithheld: "shown_genuine" });
  const marked = (chain: Record<string, readonly LegFacts[]>) => strengthOf(chain).axes.connection.sourceWithheld;
  assert.equal(marked({ top: [paper] }), false);
  assert.equal(marked({ top: [paper, letter] }), true, "the first of equals sets the letter, and it rests on both");
  const chain = { top: [on("below")], below: [letter] };
  assert.equal(marked(chain), true);
  assert.equal(strengthOf(chain).axes.connection.legs[0]?.sourceWithheld, true);
  assert.equal(marked({ ...chain, top: [on("below", { connection: ["C"] })] }), true, "bounded by its own connection");
  const kept = freezeStrength(strengthOf(chain));
  assert.deepEqual(kept.connection, { state: "graded", letter: "B", sourceWithheld: true });
  assert.equal(
    marked({ top: [facts({ kind: "imported_finding", inherits: { from: "edition", strength: kept } })] }),
    true,
  );
  // What the answer is not read from leaves no mark on it.
  assert.equal(marked({ top: [paper, { ...letter, role: "cuts_against" }] }), false);
  assert.equal(marked({ top: [paper, { ...letter, hunch: true }] }), false);
  const weaker = facts({ connection: ["C"], sourceWithheld: "document", ground: "letter" });
  assert.equal(marked({ top: [{ ...paper, ground: "paper" }, weaker] }), false, "a weaker set of reasons");
  assert.equal(marked({ top: [letter, on("gone")] }), false, "there is no letter to mark");
});
