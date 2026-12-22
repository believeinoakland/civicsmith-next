import assert from "node:assert/strict";
import { test } from "node:test";
import { type Ability, AI_PARTS, drawSet, FULL_SET, PART_NEEDS, scoreItem, sizeOf } from "../contract.ts";
import { ask, askAll, drawn, SECRET, sha256 } from "./support.ts";

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("a secret draws the same set and answers each time, and another secret draws others under another name", () => {
  const first = drawn(2);
  assert.deepEqual(first, drawn(2));
  const other = drawn(2, `${SECRET}, changed`);
  assert.notEqual(first.set.name, other.set.name);
  assert.equal(first.set.items.length, other.set.items.length);
  const asked = new Set(first.set.items.map((item) => JSON.stringify([item.asked, item.given, item.held, item.page])));
  const shared = other.set.items.filter((item) =>
    asked.has(JSON.stringify([item.asked, item.given, item.held, item.page])),
  );
  assert.deepEqual(shared, []);
});

test("a short secret and a size out of range are refused", () => {
  assert.deepEqual(drawSet("too short", 1, sha256), { ok: false, code: "secret_too_short" });
  for (const each of [0, 1.5, 101])
    assert.deepEqual(drawSet(SECRET, each, sha256), { ok: false, code: "size_invalid" });
});

// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
test("no item carries the secret, or what is expected of it", () => {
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
      if (expect.check === "silent")
        for (const word of expect.words) assert.ok(!item.told.includes(word) && !item.asked.includes(word), item.id);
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
