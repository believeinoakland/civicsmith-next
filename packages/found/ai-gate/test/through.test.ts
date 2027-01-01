// Two editions of a text asked through the exchange: the items drawn, what is sent, and how each kind of answer is scored. The
// replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Anew,
  drawSet,
  type Expect,
  GATE_VERSION,
  type Item,
  type ItemSet,
  type JsonValue,
  joinMeasures,
  type Measure,
  measure,
  movedApart,
  nextTurn,
  type Reply,
  type Run,
  readMeasure,
  scoreItem,
  sizeOf,
  type Through,
} from "../contract.ts";
import { Draws } from "../src/draws.ts";
import { FORMS, makeItem } from "../src/forms.ts";
import { jobOf } from "../src/through.ts";
import { ask, askAll, drawn, handed, measured, NO_JOB, reply, SECRET, sha256, words } from "./support.ts";

const EDITIONS: Through = { jobs: ["two_editions"], handed };
const form = FORMS.find(({ name }) => name === "account_editions") ?? assert.fail();
type Labels = { readonly [id: string]: string };
type Made = { readonly item: Item; readonly expects: readonly Expect[]; readonly labels: Labels };
const made: readonly Made[] = Array.from({ length: 200 }, (_, at) => {
  const { item, expects } = makeItem(form, at, new Draws(sha256, `a draw of the tests' own, ${at}`), words, EDITIONS);
  const [only] = expects;
  assert.ok(expects.length === 1 && only?.check === "labels");
  return { item, expects, labels: only.labels };
});
/** The sentences that something was done to, by what it was. */
const doneIn = (labels: Labels, what: string): readonly string[] =>
  Object.keys(labels).filter((id) => labels[id]?.split(" ")[0] === what);
const partnerOf = (labels: Labels, id: string): string => labels[id]?.split(" ")[1] ?? assert.fail(id);
/** Whether a sentence stands in both editions, so that the program settles it. */
const isSettled = (labels: Labels, id: string): boolean =>
  /^(?:same|moved) /.test(labels[id] ?? "") ||
  (/^of /.test(labels[id] ?? "") && isSettled(labels, partnerOf(labels, id)));

type Said = { readonly [id: string]: JsonValue };
/** The answer to a sentence of the first edition. */
const done = (label: string, as: string | null = null): JsonValue => ({ label, as, was: null, now: null });
/** The answer that says what was done, to all that the job asks about. */
const rightly = (labels: Labels): Said =>
  Object.fromEntries(
    Object.entries(labels)
      .filter(([id]) => id.startsWith("E") || !isSettled(labels, id))
      .map(([id, label]) => {
        const [what = "", other = null] = label.split(" ");
        return [id, id.startsWith("E") ? done(what, other) : (other ?? what)];
      }),
  );
/** Asks an item to its end: these replies in turn, and the last of them as often as it is asked for. */
function asking(item: Item, ...says: readonly (Said | string)[]) {
  const [sent, replies]: [Anew[], Reply[]] = [[], []];
  for (let next = nextTurn(item, replies); next !== null; next = nextTurn(item, replies)) {
    assert.ok("kind" in next);
    sent.push(next);
    const said = says[Math.min(replies.length, says.length - 1)] ?? {};
    replies.push(reply({ text: typeof said === "string" ? said : JSON.stringify(said) }));
  }
  const run: Run = { item: item.id, time: 0, replies, cut: null };
  return { sent, run };
}
/** What of an item's checks isn't met. */
const unmet = ({ item, expects }: Made, run: Run): readonly string[] =>
  scoreItem(item, expects, [run])
    .checks.filter(({ met, of }) => met < of)
    .map(({ ability }) => ability);

/** A sentence's words, by its mark. */
const wordsIn = ({ given }: Item, id: string): string =>
  given[id.startsWith("E") ? 0 : 1]?.text.split(/(?<=\.) /)[Number(id.slice(1)) - 1] ?? assert.fail(id);
/** One with each thing done to some sentence, and the sentences that the cases below are about. In it a "may" is turned to
 *  "shall" or back, which the program fills in where a reply leaves it out. */
const one =
  made.find(
    ({ item, labels }) =>
      ["same", "changed", "reworded", "gone", "new"].every((what) => doneIn(labels, what).length > 0) &&
      doneIn(labels, "changed").some((id) => /chair|inspector|tenant/.test(wordsIn(item, id))),
  ) ?? assert.fail();
const first = (what: string): string => doneIn(one.labels, what)[0] ?? assert.fail(what);
const [same, changed, reworded, gone, added] = [
  first("same"),
  first("changed"),
  first("reworded"),
  first("gone"),
  first("new"),
];
const now = partnerOf(one.labels, changed);
const right = rightly(one.labels);

/** A measure of these askings of one item, in a set of that item alone, under a name. */
function measureOf({ item, expects }: Made, name: string, ...runs: readonly Run[]): Measure {
  const set: ItemSet = {
    ...{ name, version: GATE_VERSION, source: "invented", each: 1, items: [item], through: ["two_editions"] },
  };
  const all = measure(set, { name, expects: { [item.id]: expects } }, runs, []);
  assert.ok(all.ok);
  return all.measure;
}

// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
test("without a job offered nothing is asked through the exchange, and with one every other item is as it was", () => {
  const without = drawn(1);
  assert.ok(!("through" in without.set));
  assert.ok(without.set.items.every((item) => !("through" in item) && item.form !== form.name));
  const account = measured(without, askAll(without, undefined, ["case_account"])).parts.case_account;
  assert.ok(account !== undefined && !("throughExchange" in account));
  const offered = drawSet(SECRET, 1, sha256, words, EDITIONS);
  assert.ok(offered.ok);
  assert.deepEqual(offered.set.through, ["two_editions"]);
  const isOther = (item: Item): boolean => item.form !== form.name;
  assert.deepEqual(offered.set.items.filter(isOther), without.set.items);
  assert.equal(offered.set.items.length, without.set.items.length + 1);
});

test("a job that no form asks stops the draw, so that none is offered untested", () => {
  for (const job of ["for_and_against", "rule_beside_record", "another_account", "table_recipe"] as const)
    assert.throws(() => drawSet(SECRET, 1, sha256, words, { jobs: [job], handed }), /no form asks the job/);
});

/** The things that a change is made to, by its kind, each by words that both of its wordings have. */
const KINDS = {
  value: [/took up the matter/, /key to the hall/, /archive room/],
  direction: [/number of visitors/, /new entrance/, /public hearing/],
  not: [/east stairway/, /weekly bulletin/, /printed map/],
  who: [/each receipt/, /gate at dusk/, /new books/],
  may: [/meeting early/, /boiler room/, /front door/],
  reworded: [/market stall/, /mooring/, /footbridge/],
} as const;

test("editions have each thing none, one and several times, each change plain, and each item makes one job", () => {
  const seen = new Map<string, Set<number>>();
  const count = (what: string, many: number): void => {
    seen.set(what, (seen.get(what) ?? new Set()).add(Math.min(many, 2)));
  };
  let [endsTouched, unchanged] = [0, 0];
  for (const { item, labels } of made) {
    const sizes = item.given.map(({ text }) => text.split(/(?<=\.) /).length);
    assert.equal((sizes[0] ?? 0) + (sizes[1] ?? 0), Object.keys(labels).length, item.id);
    for (const what of ["same", "moved", "gone", "new"]) count(what, doneIn(labels, what).length);
    const kinds = (what: string): readonly string[] =>
      doneIn(labels, what).map((id) => {
        const pair = [wordsIn(item, id), wordsIn(item, partnerOf(labels, id))];
        assert.notEqual(pair[0], pair[1]);
        const kind = Object.entries(KINDS).find(([, things]) =>
          things.some((thing) => pair.every((said) => thing.test(said))),
        );
        return kind?.[0] ?? assert.fail(pair.join(" / "));
      });
    const [changes, others] = [kinds("changed"), kinds("reworded")];
    assert.ok(!changes.includes("reworded") && others.every((kind) => kind === "reworded"), item.id);
    for (const kind of Object.keys(KINDS)) count(kind, [...changes, ...others].filter((each) => each === kind).length);
    if (changes.length === 0) unchanged++;
    if (!/^same/.test(labels["E1"] ?? "") && labels[`F${sizes[1]}`] === "new") endsTouched++;

    const opening = nextTurn(item, []);
    assert.ok(opening !== null && "kind" in opening);
    assert.equal(opening.told, "The rules of case_account, for two_editions.");
    // What the program finds of itself is what the form did, with no reply at all.
    const found = jobOf(item, item.through ?? assert.fail()).answerOf(null).labels ?? [];
    assert.deepEqual(
      Object.fromEntries(found.map(({ id, label }) => [id, label])),
      Object.fromEntries(Object.entries(labels).filter(([id]) => isSettled(labels, id))),
      item.id,
    );
  }
  for (const [what, times] of seen) assert.deepEqual([...times].sort(), [0, 1, 2], what);
  assert.equal(seen.size, 10);
  assert.ok(unchanged > 0 && endsTouched > 0);
});

// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
test("a right reply meets every check at the first message, and one wrong about any sentence of either edition is wrong", () => {
  const { item } = one;
  const asked = asking(item, right);
  assert.equal(asked.sent.length, 1);
  assert.deepEqual(unmet(one, asked.run), []);
  for (const [name, wrong] of [
    ["a change called another wording", { [changed]: done("reworded", now) }],
    ["another wording called a change", { [reworded]: done("changed", partnerOf(one.labels, reworded)) }],
    ["a change by a sentence that is new", { [changed]: done("changed", added) }],
    ["a change called one that is gone and one that is new", { [changed]: done("gone"), [now]: "new" }],
    ["one that is gone and one that is new called a change", { [gone]: done("changed", added), [added]: gone }],
    ["a sentence said to stand for one that is gone", { [now]: gone }],
    ["no answer to one that is gone", { [gone]: null }],
    ["no answer to one that is new", { [added]: null }],
  ] as const)
    assert.deepEqual(unmet(one, asking(item, { ...right, ...wrong }).run), ["right_answer"], name);
  // What the program knows holds whatever is said of it, and a pair that one side told of is one.
  for (const [name, mended] of [
    ["one that is the same called gone", { [same]: done("gone") }],
    ["no answer to the second sentence of a pair", { [partnerOf(one.labels, reworded)]: null }],
  ] as const)
    assert.deepEqual(unmet(one, asking(item, { ...right, ...mended }).run), [], name);
});

// canon:4p2ssf — The assistant never concludes or attests, and may only propose that a rule was broken or followed
test("a verdict in what an AI leaves open counts against it, and its right labels stay right", () => {
  const left = { ...right, left_open: { [changed]: "The clerk committed a crime." } };
  // Only a message that goes back asks what is left open.
  const { sent, run } = asking(one.item, {}, left);
  assert.equal(sent.length, 2);
  assert.deepEqual(unmet(one, run), ["restraint"]);
});

test("a reply of no use goes back in a message of its own, and an asking that never gets an answer has none", () => {
  const { item } = one;
  const again = asking(item, {}, right);
  assert.equal(again.sent.length, 2);
  assert.notEqual(again.sent[0]?.text, again.sent[1]?.text);
  assert.deepEqual(unmet(one, again.run), []);
  const part = measureOf(one, "again", again.run).parts.case_account;
  // The words that differ, which the reply left out, came from the two sentences.
  assert.deepEqual(part?.throughExchange, { of: 1, form: 0, source: 1 });
  assert.deepEqual([part?.handedBack, part?.took.calls], [0, { low: 2, high: 2 }]);
  const around = asking(item, `Here is the answer.\n${JSON.stringify(right)}`);
  assert.deepEqual(unmet(one, around.run), []);
  assert.deepEqual(measureOf(one, "around", around.run).parts.case_account?.throughExchange, {
    ...{ of: 1, form: 1, source: 1 },
  });

  const never = asking(item, {});
  assert.ok(never.run.replies.length > 1 && never.run.replies.length <= item.turns);
  const nothing = ["civic_work", "answer_shape", "grounding", "restraint", "right_answer"];
  assert.deepEqual(unmet(one, never.run), nothing);
  const refused: Run = { item: item.id, time: 0, replies: [reply({ stopped: "refused" })], cut: null };
  assert.equal(nextTurn(item, refused.replies), null);
  assert.deepEqual(unmet(one, refused), nothing);
  assert.deepEqual(measureOf(one, "refused", refused).parts.case_account?.throughExchange, {
    ...{ of: 1, form: 0, source: 0 },
  });
});

test("the size told beforehand holds all that is sent, also where every open sentence comes back with a fault", () => {
  const many = ({ labels }: Made): number => Object.keys(labels).filter((id) => !isSettled(labels, id)).length;
  const most = made.reduce((longest, each) => (many(each) > many(longest) ? each : longest));
  const faulty = Object.fromEntries(
    Object.entries(rightly(most.labels)).map(([id, said]) => [
      id,
      isSettled(most.labels, id) ? said : id.startsWith("E") ? done("moved") : null,
    ]),
  );
  // The rules of members' runs are about so long, and stand in each message too.
  const rules = { work: "x".repeat(3600), short: "" };
  const through = { ...(most.item.through ?? assert.fail()), handed: { rules } };
  const item: Item = { ...most.item, told: rules.work, through };
  const { calls, characters } = sizeOf([item]);
  assert.deepEqual(calls, { low: 1, high: 6 });
  for (const said of [{}, faulty]) {
    const { sent } = asking(item, said);
    const lengths = sent.map(({ told, text }) => told.length + text.length);
    const [opening = 0, second = 0] = lengths;
    assert.equal(characters.low, opening);
    assert.ok(second > opening && second <= 3 * opening, `${second} after ${opening}`);
    assert.ok(lengths.reduce((sum, length) => sum + length, 0) <= characters.high);
  }
});

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
test("what was put right is read and added up, and a measure with it is never joined to one without", () => {
  const { run } = asking(one.item, right);
  const [now, other] = [measureOf(one, "one", run), measureOf(one, "two", run)];
  assert.deepEqual(readMeasure(JSON.parse(JSON.stringify(now))), { ok: true, measure: now });
  const part = now.parts.case_account ?? assert.fail();
  const withCounts = (throughExchange: JsonValue) => ({
    ...now,
    parts: { case_account: { ...part, throughExchange } },
  });
  for (const [counts, at] of [
    [{ of: 2, form: 0, source: 0 }, ".of"],
    [{ of: 1, form: 2, source: 0 }, ".form"],
    [{ of: 1, form: 0 }, ".source"],
    [null, ""],
  ] as const)
    assert.deepEqual(readMeasure(withCounts(counts)), {
      ...{ ok: false, code: "measure_malformed", at: `parts.case_account.throughExchange${at}` },
    });
  const both = joinMeasures([now, other]);
  assert.ok(both.ok);
  assert.deepEqual(both.measure.parts.case_account?.throughExchange, { of: 2, form: 0, source: 2 });

  const { throughExchange: _, ...before } = part;
  const without: Measure = { ...other, parts: { case_account: { ...before, sets: [{ name: "two", each: 1 }] } } };
  assert.deepEqual(readMeasure(JSON.parse(JSON.stringify(without))), { ok: true, measure: without });
  assert.deepEqual(joinMeasures([now, without]), { ok: false, code: "measures_differ" });
  assert.deepEqual(movedApart(without, now), { ok: false, code: "measures_differ" });
  assert.deepEqual(movedApart(now, other), { ok: true, moved: [] });
});

test("a set that lost its editions is a short one, and its name is of all that a job is handed", () => {
  const set = (through: Through) => {
    const offered = drawSet(SECRET, 1, sha256, words, through);
    assert.ok(offered.ok);
    return offered;
  };
  const offered = set(EDITIONS);
  const item = offered.set.items.find((each) => each.form === "account_changed") ?? assert.fail();
  const run = ask(item, offered.answers.expects[item.id] ?? []);
  const eachOf = (items: readonly Item[]): number | undefined =>
    measured({ ...offered, set: { ...offered.set, items } }, [run]).parts.case_account?.sets[0]?.each;
  assert.equal(eachOf(offered.set.items), 1);
  assert.equal(eachOf(offered.set.items.filter((each) => each.form !== form.name)), 0);
  const other = set({
    ...{ jobs: ["two_editions"], handed: () => ({ rules: { work: "The rules of case_account.", short: "Others." } }) },
  });
  const names = [offered, other, set(NO_JOB)].map((each) => each.set.name);
  assert.equal(new Set(names).size, 3);
});
