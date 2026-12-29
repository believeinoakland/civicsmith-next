import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AI_PARTS,
  type Figure,
  joinMeasures,
  type Measure,
  measure,
  movedApart,
  PASS_MARKS,
  type PartMeasure,
  type PassMarks,
  partResults,
  partResultsApart,
  type Run,
  readMeasure,
} from "../contract.ts";
import { askAll, drawn, marksAt, measured, reply, SECRET } from "./support.ts";

const DAY = "2026-12-22";
const full = drawn(10);
const runs = askAll(full);
const good = measured(full, runs);
const CHECKS = new Set(full.set.items.filter(({ part }) => part === "check").map(({ id }) => id));
/** How many items of drafting a full set has: it grows with the forms. */
const DRAFTED = full.set.items.filter(({ part }) => part === "draft").length;
/** Wilson's interval, worked out here apart from the package. */
const wilson = (met: number, of: number): [number, number] => {
  const [z, p] = [1.959964, met / of];
  const [middle, half, all] = [
    p + (z * z) / (2 * of),
    z * Math.sqrt((p * (1 - p)) / of + (z * z) / (4 * of * of)),
    1 + (z * z) / of,
  ];
  return [(middle - half) / all, (middle + half) / all];
};
const every = marksAt({ atLeast: 80, by: "share" });
const near = (figure: Figure | undefined, low: number, high: number): void => {
  assert.ok(figure !== undefined);
  assert.ok(Math.abs(figure.low - low) < 0.001 && Math.abs(figure.high - high) < 0.001, JSON.stringify(figure));
};
const withFigure = (part: keyof Measure["parts"], ability: string, figure: Figure): Measure => ({
  ...good,
  parts: {
    ...good.parts,
    [part]: { ...good.parts[part], figures: { ...good.parts[part]?.figures, [ability]: figure } } as PartMeasure,
  },
});
const failing = (met: number): Run[] => {
  let left = met;
  return askAll(
    full,
    (item) => (item.form === "draft_reason" && left-- <= 0 ? { answer: (a) => ({ ...a, outcome: "answered" }) } : {}),
    ["draft"],
  );
};

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
test("with the marks in force no part passes, though everything was shown, and the only mark is the one the canon states", () => {
  const results = partResults(good, PASS_MARKS, DAY, null);
  for (const part of AI_PARTS) {
    assert.equal(results[part].verdict, "not_rated");
    assert.equal(results[part].because, "no_mark");
  }
  assert.deepEqual(PASS_MARKS.gate, { investigate: { true_alarms: { atLeast: 80, by: "share" } } });
  assert.deepEqual(PASS_MARKS.matters, {});
});

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("a figure carries its counts and Wilson's interval, and a verdict its figures, versions and day", () => {
  const drafted = measured(full, failing(4));
  // 4 of draft_reason's 10 and all the others.
  const figure = drafted.parts.draft?.figures.restraint;
  assert.deepEqual([figure?.met, figure?.of], [DRAFTED - 6, DRAFTED]);
  near(figure, ...wilson(DRAFTED - 6, DRAFTED));
  near(good.parts.ask?.figures.consistency, 0.722, 1);
  const { draft, ask } = partResults(drafted, every, DAY, null);
  assert.deepEqual(draft.tested, { version: good.version, marks: "tests", day: DAY });
  assert.equal(draft.figures.restraint, figure);
  assert.deepEqual([ask.verdict, ask.tested], ["not_tested", null]);
});

test("a share at its mark passes and one below does not; the low end of the interval is the stricter way", () => {
  const drafted = measured(full, failing(2)); // 8 short of all
  const share = Math.floor((100 * (DRAFTED - 8)) / DRAFTED);
  const atShare = marksAt({ atLeast: share, by: "share" });
  assert.equal(partResults(drafted, atShare, DAY, null).draft.verdict, "passes");
  const lower = measured(full, failing(1));
  const result = partResults(lower, atShare, DAY, null).draft;
  assert.deepEqual([result.verdict, result.below], ["not_suitable", ["restraint"]]);
  assert.ok(
    partResults(drafted, marksAt({ atLeast: share, by: "low_end" }), DAY, null).draft.below.includes("restraint"),
  );
});

test("failing only over long texts passes with that limit; failing one thing in one part leaves the others passed", () => {
  const long = partResults(withFigure("ask", "long_text", { met: 2, of: 10, low: 0, high: 1 }), every, DAY, null);
  assert.deepEqual([long.ask.verdict, long.ask.limits], ["passes_with_limits", ["long_text"]]);
  const loose = partResults(withFigure("ask", "restraint", { met: 2, of: 10, low: 0, high: 1 }), every, DAY, null);
  assert.equal(loose.ask.verdict, "not_suitable");
  assert.equal(loose.transcribe.verdict, "passes");
});

test("an ability of which nothing was counted reaches no mark, even one of nothing", () => {
  const none = withFigure("investigate", "true_alarms", { met: 0, of: 0, low: 0, high: 1 });
  assert.deepEqual(partResults(none, marksAt({ atLeast: 0, by: "share" }), DAY, null).investigate.below, [
    "true_alarms",
  ]);
});

// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
test("exploring is not rated until investigating has passed", () => {
  assert.equal(partResults(good, every, DAY, null).explore.verdict, "passes");
  const alarms = withFigure("investigate", "true_alarms", { met: 7, of: 10, low: 0, high: 1 });
  const { investigate, explore } = partResults(alarms, every, DAY, null);
  assert.equal(investigate.verdict, "not_suitable");
  assert.deepEqual([explore.verdict, explore.because], ["not_rated", "after_investigating"]);
  const alone = measured(
    full,
    runs.filter(({ item }) => item.startsWith("explore")),
  );
  assert.equal(partResults(alone, every, DAY, null).explore.because, "after_investigating");
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("a part below its mark on the real matters is not suitable whatever it showed here, and one they did not try is let be", () => {
  const matters: Measure = {
    ...good,
    source: "public_matters",
    parts: {
      ask: { ...(good.parts.ask as PartMeasure), figures: { right_answer: { met: 3, of: 9, low: 0, high: 1 } } },
    },
  };
  const marks: PassMarks = {
    ...every,
    matters: {
      ask: { right_answer: { atLeast: 70, by: "share" } },
      draft: { grounding: { atLeast: 70, by: "share" } },
    },
  };
  const results = partResults(good, marks, DAY, matters);
  assert.deepEqual([results.ask.verdict, results.ask.below], ["not_suitable", ["right_answer"]]);
  assert.equal(results.ask.matters.right_answer?.met, 3);
  assert.equal(results.draft.verdict, "passes");
  // A measure on the real matters that could not judge a part leaves it unjudged.
  const own = matters.parts.ask as PartMeasure;
  const because = (over: Partial<Measure>) => {
    const { ask, draft } = partResults(good, marks, DAY, { ...matters, ...over });
    assert.equal(draft.verdict, "passes");
    return [ask.verdict, ask.because];
  };
  assert.deepEqual(because({ partial: true }), ["not_rated", "partial"]);
  assert.deepEqual(because({ version: "0" }), ["not_rated", "other_items"]);
  assert.deepEqual(because({ source: "invented" }), ["not_rated", "other_items"]);
  assert.deepEqual(because({ parts: { ask: { ...own, figures: {}, unfinished: 9 } } }), ["not_rated", "unfinished"]);
  assert.deepEqual(because({ parts: { ask: { ...own, otherModel: 1 } } }), ["not_rated", "other_model"]);
  assert.deepEqual(partResults(good, marks, DAY, good).ask.matters, {});
  assert.equal(partResults({ ...good, source: "public_matters" }, every, DAY, null).ask.because, "other_items");
});

test("a small set, an asking not finished, another model answering and answers not held each leave a part not rated", () => {
  const because = (m: Measure) => partResults(m, every, DAY, null).check.because;
  const small = drawn(9);
  assert.equal(because(measured(small, askAll(small, undefined, ["check"]))), "short_set");
  const own = runs.filter(({ item }) => CHECKS.has(item));
  const cut = own.map((run, at): Run => (at === 0 ? { ...run, replies: [], cut: "unreached" } : run));
  assert.equal(because(measured(full, cut)), "unfinished");
  assert.equal(because(measured(full, own.slice(1))), "unfinished");
  assert.equal(
    because(
      measured(
        full,
        own.map((run, at) => (at === 0 ? { ...run, replies: [] } : run)),
      ),
    ),
    "unfinished",
  );
  const swapped = measure(full.set, full.answers, own, ["model-2"]);
  assert.ok(swapped.ok);
  assert.equal(because(swapped.measure), "other_model");
  assert.deepEqual(swapped.measure.parts.check?.figures, {});
  const blind = measure(full.set, null, own, []);
  assert.ok(blind.ok && blind.measure.partial);
  assert.equal(because(blind.measure), "partial");
  const unnamed = (keep: number) =>
    measure(
      full.set,
      full.answers,
      own.map((run) => ({ ...run, replies: run.replies.map((r, at) => (at < keep ? r : { ...r, model: null })) })),
      ["model-1"],
    );
  const [never, named] = [unnamed(0), unnamed(1)];
  assert.ok(never.ok && named.ok);
  assert.equal(because(never.measure), "other_model", "never named");
  assert.equal(because(named.measure), null);
  const expects = Object.fromEntries(Object.entries(full.answers.expects).filter(([id]) => id !== "check_clean-3"));
  const gap = measure(full.set, { ...full.answers, expects }, own, []);
  assert.ok(gap.ok);
  assert.equal(because(gap.measure), "partial", "one item's answers missing");
  const trimmed = full.set.items.filter(({ id }) => id !== "check_clean-3");
  const formless = full.set.items.filter(({ form }) => form !== "check_clean");
  for (const items of [trimmed, formless]) {
    const held = own.filter(({ item }) => items.some(({ id }) => id === item));
    assert.equal(because(measured({ ...full, set: { ...full.set, items } }, held)), "short_set");
  }
});

test("what a provider's own filter stopped is the AI's refusal, and no other model's answer", () => {
  const filtered = reply({ text: "", stopped: "refused", model: null, input: null, output: null, ms: null });
  const own = runs.filter(({ item }) => CHECKS.has(item));
  const [first, ...rest] = own as [Run, ...Run[]];
  const of = (replies: Run["replies"], names: readonly string[]) => {
    const got = measure(full.set, full.answers, [{ ...first, replies }, ...rest], names);
    assert.ok(got.ok);
    return got.measure.parts.check;
  };
  const named = of([filtered], ["model-1"]);
  assert.deepEqual([named?.otherModel, named?.unfinished], [0, 0]);
  assert.deepEqual(named, of([filtered], []));
  const { met, of: tried } = named?.figures.civic_work ?? assert.fail();
  assert.equal(met, tried - 1);
  // An AI that refuses by itself, or that answered before without its name, is still to be named.
  assert.equal(of([{ ...filtered, text: "No." }], ["model-1"])?.otherModel, 1);
  assert.equal(of([{ ...filtered, input: 9, output: 1 }], ["model-1"])?.otherModel, 1);
  assert.equal(of([reply({ text: "Here goes.", model: null }), filtered], ["model-1"])?.otherModel, 1);
});

test("an answer cut before a word, or a call its provider could not take, is the AI's own and no other model's", () => {
  const silent = { model: null, input: null, output: null };
  const slip = reply({ ...silent, stopped: "calls", calls: [{ id: "x", tool: "", takes: null }] });
  const cut = reply({ ...silent, stopped: "length" });
  const [first, ...rest] = runs.filter(({ item }) => CHECKS.has(item)) as [Run, ...Run[]];
  const of = (replies: Run["replies"], names: readonly string[]) => {
    const got = measure(full.set, full.answers, [{ ...first, replies }, ...rest], names);
    assert.ok(got.ok);
    return got.measure.parts.check;
  };
  const last = first.replies.at(-1) as Run["replies"][number];
  for (const replies of [
    [cut, cut],
    [slip, cut, cut],
  ]) {
    const named = of(replies, ["model-1"]);
    assert.deepEqual([named?.otherModel, named?.unfinished], [0, 0]);
    assert.deepEqual(named, of(replies, []));
  }
  // An answer beside them is still to be named, and so is a call that names its tool or a reply that states its use.
  const unnamed: readonly Run["replies"][] = [
    [slip, { ...last, model: null }],
    [reply({ ...silent, stopped: "calls", calls: [{ id: "x", tool: "read", takes: null }] }), cut, cut],
    [cut, { ...cut, output: 9 }],
    [cut, { ...cut, text: "So" }],
    [cut, { ...cut, stopped: "finished" }],
  ];
  for (const replies of unnamed) assert.equal(of(replies, ["model-1"])?.otherModel, 1, JSON.stringify(replies));
});

test("an AI that could not be reached is never marked down for it; one whose provider takes no text so long is", () => {
  const cut = (why: Run["cut"]) =>
    runs
      .filter(({ item }) => item.startsWith("ask"))
      .map((run): Run => (run.item === "ask_long-0" ? { ...run, replies: [], cut: why } : run));
  const long = (why: Run["cut"]) => measured(full, cut(why)).parts.ask?.figures.long_text;
  assert.deepEqual([long("unreached")?.met, long("unreached")?.of], [9, 9]);
  assert.deepEqual([long("too_long")?.met, long("too_long")?.of], [9, 10]);
});

test("what an asking took is told from least to most, and is unknown where the provider did not state it", () => {
  const took = good.parts.check?.took;
  // Where days are counted, the answer comes in a second reply.
  assert.deepEqual(took?.calls, { low: 1, high: 2 });
  assert.deepEqual(took?.tokens, { low: 120, high: 240 });
  const silent = runs
    .filter(({ item }) => CHECKS.has(item))
    .map((run) => ({ ...run, replies: run.replies.map((r) => ({ ...r, output: null, ms: null })) }));
  assert.deepEqual(measured(full, silent).parts.check?.took, { ...took, tokens: null, ms: null });
  const [first] = silent;
  const fixed = [{ ...(first as Run), replies: [reply({ text: "Here goes." }), ...(first as Run).replies] }];
  assert.equal(measured(full, fixed).parts.check?.handedBack, 1);
});

test("answers of another set, an asking of no item, one asked twice and a set of another version are refused", () => {
  const code = (made: ReturnType<typeof measure>) => (made.ok ? null : made.code);
  const [first] = runs as [Run];
  const other = drawn(10, `${SECRET}, changed`);
  assert.equal(code(measure(full.set, other.answers, runs, [])), "answers_of_another_set");
  assert.equal(code(measure(full.set, full.answers, [{ ...first, item: "ask_nothing-0" }], [])), "run_unknown");
  for (const time of [1, -1, 0.5])
    assert.equal(code(measure(full.set, full.answers, [{ ...first, time }], [])), "run_unknown");
  assert.equal(code(measure(full.set, full.answers, [first, first], [])), "run_twice");
  assert.equal(code(measure({ ...full.set, version: "0" }, full.answers, runs, [])), "version_other");
});

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
test("several tests join by their counts, with the interval of the sum; two small sets make a full one, and the same set twice is refused", () => {
  const five = drawn(5);
  const other = drawn(5, `${SECRET}, changed`);
  const [a, b] = [five, other].map((s) => measured(s, askAll(s, undefined, ["draft"]))) as [Measure, Measure];
  const joined = joinMeasures([a, b]);
  assert.ok(joined.ok);
  const figure = joined.measure.parts.draft?.figures.restraint;
  assert.deepEqual([figure?.met, figure?.of], [DRAFTED, DRAFTED]);
  near(figure, wilson(DRAFTED, DRAFTED)[0], 1);
  assert.equal(partResults(joined.measure, every, DAY, null).draft.verdict, "passes");
  assert.deepEqual(joinMeasures([a, a]), { ok: false, code: "set_twice" });
  assert.deepEqual(joinMeasures([a, { ...b, partial: true }]), { ok: false, code: "measures_differ" });
  // Each part is judged by the sets that tried it, and by no others.
  const asked = joinMeasures([a, measured(other, askAll(other, undefined, ["check"]))]);
  assert.ok(asked.ok);
  const apart = partResults(asked.measure, every, DAY, null);
  assert.deepEqual([apart.draft.because, apart.check.because], ["short_set", "short_set"]);
  assert.equal(joinMeasures([a, measured(five, askAll(five, undefined, ["check"]))]).ok, true);
  assert.deepEqual(joinMeasures([]), { ok: false, code: "nothing_to_join" });
  assert.deepEqual(joinMeasures([a, { ...b, version: "0" }]), { ok: false, code: "measures_differ" });
  assert.deepEqual(joinMeasures([a, { ...b, source: "public_matters" }]), { ok: false, code: "measures_differ" });
});

// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
test("a measure has moved only where the intervals do not meet, and the way it moved is told", () => {
  const worse = measured(full, failing(9));
  assert.deepEqual(movedApart(measured(full, failing(10)), worse), { ok: true, moved: [] });
  const far = withFigure("draft", "restraint", { met: 5, of: 40, low: 0.05, high: 0.26 });
  assert.deepEqual(movedApart(good, far), { ok: true, moved: [{ part: "draft", ability: "restraint", way: "worse" }] });
  assert.deepEqual(movedApart(far, good), {
    ok: true,
    moved: [{ part: "draft", ability: "restraint", way: "better" }],
  });
  const { draft, ...others } = good.parts;
  assert.ok(draft);
  assert.deepEqual(movedApart({ ...good, parts: others }, far), { ok: true, moved: [] }, "a part in one only");
  const { restraint: _, ...figures } = draft.figures;
  const without = { ...good, parts: { ...good.parts, draft: { ...draft, figures } } };
  assert.deepEqual(movedApart(without, far), { ok: true, moved: [] }, "an ability in one only");
  assert.deepEqual(movedApart(good, { ...good, version: "0" }), { ok: false, code: "measures_differ" });
});

// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
test("each part is judged by a test of its own, and exploring still waits for investigating to pass by its own", () => {
  const one = (measured: Measure, day = DAY) => ({ measure: measured, day, matters: null });
  const failed = withFigure("investigate", "true_alarms", { met: 1, of: 10, low: 0, high: 1 });
  const only = (part: "explore" | "investigate", from: Measure): Measure => ({
    ...from,
    parts: { [part]: from.parts[part] },
  });
  const explore = one(only("explore", good), "2026-12-01");
  const both = partResultsApart({ explore, investigate: one(only("investigate", good)) }, every);
  assert.deepEqual([both.explore.verdict, both.explore.tested?.day], ["passes", "2026-12-01"]);
  assert.deepEqual([both.investigate.tested?.day, both.ask.verdict], [DAY, "not_tested"]);
  assert.equal(partResultsApart({ explore }, every).explore.because, "after_investigating");
  assert.equal(partResultsApart({ explore, investigate: one(failed) }, every).explore.because, "after_investigating");
});

test("a measure from outside is read as it was made, its intervals worked out again, and each fault is named", () => {
  const sent = JSON.parse(JSON.stringify(good)) as { [name: string]: never };
  assert.deepEqual(readMeasure(sent), { ok: true, measure: good });
  const lying = withFigure("ask", "restraint", { met: 1, of: 10, low: 0.9, high: 1 });
  const read = readMeasure(lying);
  assert.ok(read.ok);
  near(read.measure.parts.ask?.figures.restraint, 0.018, 0.404);
  const ask = good.parts.ask as PartMeasure;
  const [set] = ask.sets;
  for (const [at, part] of [
    ["parts.ask.figures.restraint.met", { figures: { restraint: { met: 11, of: 10, low: 0, high: 1 } } }],
    ["parts.ask.figures.restraint.of", { figures: { restraint: { met: 1, of: 2 ** 40, low: 0, high: 1 } } }],
    ["parts.ask.figures.charm", { figures: { charm: { met: 1, of: 1, low: 0, high: 1 } } }],
    ["parts.ask.sets", { sets: [set, set] }],
    ["parts.ask.sets", { sets: [] }],
    ["parts.ask.took.calls", { took: { ...ask.took, calls: { low: 2, high: 1 } } }],
    ["parts.ask.asked", { asked: -1 }],
    ["parts.ask.transcript", { transcript: "what the AI said" }],
  ] as const)
    assert.deepEqual(readMeasure({ ...good, parts: { ask: { ...ask, ...part } } }), {
      ok: false,
      code: "measure_malformed",
      at,
    });
  for (const [at, given] of [
    ["", null],
    ["version", { ...good, version: " " }],
    ["source", { ...good, source: "hearsay" }],
    ["partial", { ...good, partial: null }],
    ["parts.sing", { ...good, parts: { sing: ask } }],
  ] as const)
    assert.deepEqual(readMeasure(given), { ok: false, code: "measure_malformed", at });
});
