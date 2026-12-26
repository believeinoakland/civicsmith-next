// One page of three packages, over parts made up here: what its position tells, and how it goes on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { joinedPage, type Part } from "../src/joined.ts";

/** A part with these things, each a letter, whose own position is the place of the last one given. */
const partOf =
  (things: string): Part<string> =>
  (after, limit) => {
    const from = after === null ? 0 : Number(after);
    const items = [...things.slice(from, from + limit)];
    const next = from + items.length < things.length ? String(from + items.length) : null;
    return { items, next, withheld: false, sourceWithheld: false };
  };
const paged = (parts: readonly string[], after: string | null, limit: number) => {
  const page = joinedPage(
    parts.map(partOf),
    { after, limit },
    (a, b) => a < b,
    (one) => one,
  );
  return page.ok ? page.value : assert.fail(page.code);
};

test("the position is the same whether a part ended or goes on, and a page of another size goes on from it", () => {
  const [ended, goesOn] = [paged(["ac", "bd"], null, 3), paged(["ace", "bd"], null, 3)];
  assert.deepEqual([ended.items, ended.next], [["a", "b", "c"], goesOn.next]);
  for (const sizes of [[1], [3, 1], [1, 4, 1], [2, 1, 3]]) {
    const all: string[] = [];
    let after: string | null = null;
    for (let i = 0; i === 0 || after !== null; i++) {
      const page = paged(["acehij", "bdg", "f"], after, sizes[i % sizes.length] ?? 1);
      all.push(...page.items);
      after = page.next;
    }
    assert.equal(all.join(""), "abcdefghij", sizes.join());
  }
});
