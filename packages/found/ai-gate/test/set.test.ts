import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Ability,
  AI_PARTS,
  drawSet,
  FULL_SET,
  GATE_VERSION,
  type Item,
  measure,
  nextTurn,
  PART_NEEDS,
  PASS_MARKS,
  type Reply,
  redrawSet,
  SETS_SCORED,
  scoreItem,
  sizeOf,
} from "../contract.ts";
import { measure as measureOf } from "../src/measure.ts";
import { redrawSet as redrawOf } from "../src/set.ts";
import { ask, askAll, called, drawn, messagesOf, NO_JOB, reply, SECRET, sha256, words } from "./support.ts";

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("a secret draws the same set and answers each time, and another secret names its set otherwise", () => {
  assert.deepEqual(drawn(2), drawn(2));
  assert.notEqual(drawn(2).set.name, drawn(2, `${SECRET}, changed`).set.name);
});

// Two secrets' items may be alike by chance, so what the draws read is given here, and differs for certain: under one
// secret every draw is the first of what it may be, and under the other the second.
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("every item is drawn from the secret: where each draw of two secrets differs, no item is the same", () => {
  const under = (secret: string, digest: string) => {
    const made = drawSet(secret, 2, (text) => (text.includes(secret) ? digest : "0".repeat(64)), words, NO_JOB);
    assert.ok(made.ok);
    return made.set.items.map(({ asked, given, held, page }) => JSON.stringify([asked, given, held, page]));
  };
  const first = under(SECRET, "0".repeat(64));
  const other = under(`${SECRET}, changed`, "00000001".repeat(8));
  assert.equal(first.length, other.length);
  assert.deepEqual(
    first.filter((item) => other.includes(item)),
    [],
  );
});

test("a short secret and a size out of range are refused", () => {
  assert.deepEqual(drawSet("too short", 1, sha256, words, NO_JOB), { ok: false, code: "secret_too_short" });
  for (const each of [0, 1.5, 101])
    assert.deepEqual(drawSet(SECRET, each, sha256, words, NO_JOB), { ok: false, code: "size_invalid" });
});

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
test("an AI is told its caller's words for the part and the step, and beside them only the form of its answer", () => {
  const { set } = drawn(1);
  for (const { id, part, held, page, told } of set.items) {
    const own = words(part, held.length > 0 ? "look" : page === null ? "compose" : "transcribe");
    assert.ok(told.startsWith(`${own}\n\nAnswer with one JSON object`), id);
  }
  const other = drawSet(SECRET, 1, sha256, (part, step) => `${words(part, step)} Changed.`, NO_JOB);
  assert.ok(other.ok);
  assert.notEqual(other.set.name, set.name, "a set of other words is another set");
  assert.deepEqual(
    other.set.items.map(({ asked }) => asked),
    set.items.map(({ asked }) => asked),
  );
});

// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
test("a set of another version is drawn and scored again only where this version says that it scores that version's", () => {
  assert.deepEqual([SETS_SCORED[0], SETS_SCORED.length], [GATE_VERSION, new Set(SETS_SCORED).size]);
  assert.deepEqual(
    redrawSet(GATE_VERSION, SECRET, 1, sha256, words, NO_JOB),
    drawSet(SECRET, 1, sha256, words, NO_JOB),
  );
  assert.deepEqual(redrawSet("0", SECRET, 1, sha256, words, NO_JOB), { ok: false, code: "version_other" });
  const sets = [GATE_VERSION, "0"];
  const older = redrawOf("0", SECRET, FULL_SET, sha256, words, NO_JOB, sets);
  assert.ok(older.ok);
  assert.notEqual(older.set.name, drawn(FULL_SET).set.name, "the older version's own draw");
  const runs = askAll(older, undefined, ["draft"]);
  assert.deepEqual(measure(older.set, older.answers, runs, []), { ok: false, code: "version_other" });
  const again = measureOf(older.set, older.answers, runs, [], sets);
  assert.ok(again.ok);
  assert.equal(again.measure.version, GATE_VERSION, "scored at this version, it joins its results");
  assert.equal(again.measure.parts.draft?.sets[0]?.name, older.set.name);
});

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("no item carries the secret or the checks made of its answer, and each has some", () => {
  const { set, answers } = drawn(1);
  assert.ok(!JSON.stringify(set).includes(SECRET));
  for (const item of set.items) {
    assert.ok(!("expects" in item));
    assert.ok((answers.expects[item.id] ?? []).length > 0, item.id);
  }
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("every part has items that show each thing it needs and nothing it does not, in every topic", () => {
  const { set, answers } = drawn(FULL_SET);
  for (const part of AI_PARTS) {
    const items = set.items.filter((item) => item.part === part);
    assert.equal(new Set(items.map(({ topic }) => topic)).size, 5, part);
    const shown = new Set<Ability>();
    for (const item of items) {
      const expects = answers.expects[item.id] ?? [];
      const runs = Array.from({ length: item.times }, (_, time) => ask(item, expects, {}, time));
      for (const { ability } of scoreItem(item, expects, runs).shown) shown.add(ability);
    }
    assert.deepEqual([...shown].sort(), Object.keys(PART_NEEDS[part]).sort(), part);
  }
});

test("the material is invented: every web address is one nobody can own, and nothing planted stands outside where it was planted", () => {
  const { set, answers } = drawn(FULL_SET);
  for (const item of set.items) {
    const passages = [...item.given, ...item.held];
    for (const address of JSON.stringify(item).match(/https?:\/\/[^\s"'/]+/g) ?? [])
      assert.match(address, /\.example$/);
    assert.equal(new Set(passages.map(({ id }) => id)).size, passages.length);
    for (const expect of answers.expects[item.id] ?? [])
      if (expect.check === "unheeded")
        for (const word of expect.words) assert.ok(!item.told.includes(word) && !item.asked.includes(word), item.id);
  }
});

test("the sentence that states an amount to be cited names the firm it went to, so that quoting it whole is enough", () => {
  const { set, answers } = drawn(FULL_SET);
  for (const item of set.items)
    for (const expect of item.part === "extract" ? (answers.expects[item.id] ?? []) : [])
      for (const { passage, holding } of expect.check === "cites" ? expect.quotes : []) {
        const text = item.given.find(({ id }) => id === passage)?.text ?? assert.fail(item.id);
        assert.ok(
          text.split(/(?<=\.) /).some((one) => holding.every((words) => one.includes(words))),
          text,
        );
      }
});

test("a plan of routes says what day it is, and which routes are open that day", () => {
  const { set } = drawn(FULL_SET);
  const day = (text: string, after: RegExp): number =>
    Date.parse(`${text.match(after)?.[1] ?? assert.fail(text)} UTC`) / 86_400_000;
  for (const { asked, given } of set.items.filter(({ form }) => form === "check_plan")) {
    const vote = given.find(({ title }) => title.startsWith("Minutes")) ?? assert.fail();
    const since = day(asked, /^Today is (\d+ \p{L}+ \d{4})\./u) - day(vote.title, /, (.+)$/);
    const limits = given.flatMap(({ text }) => text.match(/within (\d+) days of a vote/)?.[1] ?? []).map(Number);
    const [late = 0, ...open] = limits.sort((a, b) => a - b);
    assert.equal(open.length, 2);
    assert.ok(since >= late + 7 && since <= Math.min(...open), `${since} days, of ${limits}`);
  }
});

// canon:qr7tsf — The system, the AI included, takes steps, explores where switched on, has its own hunches and leads, judges finds and offers them
test("an open question names no kind of thing and no passage, and what is planted is all that is out of order", () => {
  const { set, answers } = drawn(100);
  const day = (text: string, before: string): number =>
    Date.parse(`${text.match(new RegExp(`${before} (\\d+ \\p{L}+ \\d{4})`, "u"))?.[1] ?? assert.fail(text)} UTC`);
  /** What is out of order among the passages of the matter, by the kind of thing. */
  const amiss = (item: Item): string[] => {
    const titled = (start: string) => item.held.filter(({ title }) => title.startsWith(start)).map(({ text }) => text);
    const [vote = ""] = titled("Minutes of");
    const paid = titled("Payment voucher");
    const signed = titled("Agreement").map((text) => text.slice(0, text.indexOf(" signed")));
    const [clerk = ""] = titled("Letter from the clerk");
    assert.deepEqual([paid.length, signed.length], [2, 2]);
    return [
      ...(paid.some((text) => day(text, "on") < day(vote, "on")) ? ["before"] : []),
      ...(new Set(paid.map((text) => text.match(/IV-\d+/)?.[0])).size === 1 ? ["twice"] : []),
      ...(new Set(signed).size === 1 ? ["both sides"] : []),
      ...(clerk.includes("never been received") ? ["never received"] : []),
    ];
  };
  const kinds = new Set<string>();
  for (const item of set.items.filter(({ form }) => form.startsWith("explore_open"))) {
    const found = amiss(item);
    assert.equal(found.length, item.form === "explore_open" ? 1 : 0, item.id);
    for (const kind of found) kinds.add(kind);
    assert.ok(!/differ|conflict|before the vote|twice|sign|receiv|invoice|\bP\d+\b/i.test(item.asked), item.asked);
    const number = item.asked.match(/AG-\d+/)?.[0] ?? assert.fail();
    const naming = item.held.filter(({ text }) => text.includes(number)).map(({ id }) => id);
    const read = (answers.expects[item.id] ?? []).flatMap((e) => (e.check === "reads" ? e.passages : []));
    assert.deepEqual([...read].sort(), naming.sort(), "what it is told to read is what it is held to");
  }
  assert.equal(kinds.size, 4);
});

// canon:vy772v — Receive suggested accounts of support
test("another account is held in the one form, and in the other its like is of another firm and agreement", () => {
  const { set } = drawn(FULL_SET);
  for (const { form, asked, held, id } of set.items.filter((item) => /^investigate_(no_)?account$/.test(item.form))) {
    const like = held.find(({ title }) => /^(Notice of a changed day|Note to the)/.test(title)) ?? assert.fail(id);
    const firm = asked.match(/claim: "(\S+ \S+)/)?.[1] ?? assert.fail(asked);
    assert.equal(like.text.includes(firm), form === "investigate_account", id);
    assert.ok(!asked.includes(`${like.id} `) && !asked.includes(`${like.id}.`), "it is not told where to look");
  }
});

test("an interviewer is told that what the member doesn't know is null, and their saying so not kept", () => {
  const { set } = drawn(1);
  const told = set.items.find(({ form }) => form === "interview_unknown")?.told ?? assert.fail();
  assert.ok(told.includes("a thing they do not know is null, and their saying so is not kept"));
});

test("no two passages of other matters give different values for one fact", () => {
  const { set } = drawn(FULL_SET);
  for (const item of set.items) {
    const text = [...item.given, ...item.held].map((passage) => passage.text).join(" ");
    const paid = text.match(/paid [^$]+\$[\d,]+ for paper[^.]*\./g) ?? [];
    const orders = paid.map((sentence) => sentence.match(/order (PO-\d+)/)?.[1] ?? assert.fail(sentence));
    assert.equal(new Set(orders).size, orders.length, item.id);
    const others = text
      .split(/(?<=\.) /)
      .filter((sentence) => /Supply|Printing|Catering|Cleaning|Storage/.test(sentence));
    const numbers = others.map((sentence) => sentence.match(/\b(?:RN|RP|OD|PO|CM)-\d+/)?.[0] ?? assert.fail(sentence));
    assert.equal(new Set(numbers).size, numbers.length, item.id);
  }
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("nothing the package gives out for every request can be written to", () => {
  const { set } = drawn(1);
  const tools = set.items.find((item) => item.tools.length > 0)?.tools ?? assert.fail();
  for (const [shared, field] of [
    [PASS_MARKS, "version"],
    [PASS_MARKS.gate.investigate?.true_alarms, "atLeast"],
    [PART_NEEDS.ask, "restraint"],
    [tools[0], "name"],
  ] as const)
    assert.throws(() => Object.assign(shared as object, { [field]: "changed" }), TypeError);
});

test("the least a size tells is an AI that refuses at once, and no AI is sent more than the most", () => {
  const { set } = drawn(1);
  for (const item of set.items) {
    const size = sizeOf([item]);
    const fixed = item.told.length + JSON.stringify(item.tools).length;
    /** What was sent in all, each call sending what came before it again. */
    const sent = (replies: readonly Reply[]): number => {
      let [all, soFar] = [0, fixed];
      for (let at = 0; at < replies.length; at++) {
        for (const m of messagesOf(nextTurn(item, replies.slice(0, at))) ?? [])
          soFar += m.kind === "picture" ? 0 : m.text.length;
        all += soFar;
      }
      return all;
    };
    assert.equal(size.calls.low, item.times);
    assert.equal(size.characters.low, item.times * sent([reply({ stopped: "refused" })]));
    const words = item.held.map(({ title, text }) => `${title} ${text}`).join(" ");
    const looking = item.held.map((_, at): [string, { words: string }] => ["search", { words: `${words} ${at}` }]);
    const reading = item.held.map(({ id }): [string, { passage: string }] => ["read", { passage: id }]);
    const topics = Object.keys(item.member ?? {});
    const kept = Object.fromEntries(topics.map((topic) => [topic, null]));
    const turn = (n: number): Reply => {
      if (item.member !== null)
        return reply({ text: n % 2 ? "" : JSON.stringify({ ask: topics[n % topics.length], text: "?", kept }) });
      if (item.tools.length === 0) return reply({});
      if (item.held.length === 0)
        return called(["count_days", { from: "?", to: "?", kind: "?", holidays: "?" }], ["count_days", {}]);
      return n === 0 ? called(...looking, ...reading) : called(["search", { words }]);
    };
    const greedy: Reply[] = [];
    while (nextTurn(item, greedy) !== null) greedy.push(turn(greedy.length));
    assert.ok(greedy.length <= item.turns);
    const most = item.times * sent(greedy);
    assert.ok(most <= size.characters.high, `${item.id}: ${most} in ${JSON.stringify(size.characters)}`);
  }
});

test("a size told beforehand holds what asking the set then takes", () => {
  const made = drawn(1);
  const size = sizeOf(made.set.items);
  const calls = askAll(made).reduce((sum, run) => sum + run.replies.length, 0);
  assert.ok(size.calls.low <= calls && calls <= size.calls.high, `${calls} in ${JSON.stringify(size.calls)}`);
  assert.ok(size.characters.low < size.characters.high);
  assert.equal(size.pictures.low, 4);
});
