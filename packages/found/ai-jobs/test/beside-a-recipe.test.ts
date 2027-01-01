// What an AI says beside a table's recipe that it wasn't asked for: what may change what comes out goes back with its name, and what
// says nothing of it costs no asking. The table is invented and the replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { tableRecipe } from "../contract.ts";
import { unaskedOf } from "../src/unasked.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

type Given = { readonly [id: string]: JsonValue };
const PARTS = ["can't", "always", "any", "group", "of", "take", "result", "sort", "order", "most"];
/** Every row, as the exchange holds such a recipe. */
const WHOLE: Given = {
  ...{ "can't": "none", always: [], any: [], group: "none", of: "none" },
  ...{ take: "list", result: "none", sort: "none", order: "none", most: "none" },
};
const HEADINGS = ["Who", "Kind", "Paid"];
const ELM = { column: "A", test: "is", value: "Elm" };
const MORE = { test: "more than", value: 40 };

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a field that is no part of a recipe goes back at the part it may change, with those that may have to change too", () => {
  const unasked = unaskedOf(PARTS, new Map([..."ABC"].map((letter, at) => [letter, HEADINGS[at] ?? ""])));
  const cases: readonly (readonly [Given, string, JsonValue, readonly string[]])[] = [
    [{}, "exclude", ELM, ["always"]],
    [{}, "Where", "only Elm", ["always"]],
    [{}, "top", 5, ["most", "sort", "order"]],
    [{ sort: "C", order: "down" }, "top", 5, ["most"]],
    [{ most: 5 }, "top", 5, []],
    [{}, "limit", 2, ["most", "sort", "order"]],
    [{}, "limit", MORE, ["result", "group"]],
    [{ group: "A" }, "limit", MORE, ["result"]],
    [{ group: "A", result: { test: "more than", value: "40" } }, "limit", MORE, []],
    [{}, "distinct", true, ["take", "of"]],
    [{ of: "A" }, "distinct", true, ["take"]],
    [{}, "distinct", false, []],
    [{ always: [ELM] }, "or", [[ELM]], ["any", "always"]],
    [{}, "Sort_By", "C", ["sort", "order"]],
    [{}, "direction", "down", ["order", "sort"]],
    [{}, "ascending", false, ["always"]],
    [{}, "offset", 3, ["always"]],
    [{}, "description", ELM, ["always"]],
    // Such a word as the whole of a text, under a name that else says nothing.
    [{}, "id", "or", ["any", "always"]],
    [{}, "title", "not", ["always"]],
    ...[null, "", [], {}, "none", " Null "].map((value) => [{}, "exclude", value, []] as const),
    ...["why", "explanation"].map((name) => [{}, name, { always: "Elm alone" }, []] as const),
    ...[["confidence", 0.9] as const, ["title", "Paid"] as const].map(([name, one]) => [{}, name, one, []] as const),
    [{ "can't": "No column has a street." }, "exclude", ELM, []],
    // A remark on a choice, under the name of its part.
    ...["Who", "the column Who", 'headed "Who"'].map((words) => [{ group: "A" }, "group", words, []] as const),
    [{ group: "A" }, "group", "Kind", ["group"]],
    [{}, "group", "all rows together", []],
    [{ sort: "result" }, "sort", "the sum", []],
    [{ sort: "C", order: "up" }, "order", "largest first", ["order"]],
    [{ sort: "C", order: "up" }, "order", "from smallest to largest", []],
    [{ sort: "C", order: "down" }, "order", "largest first", []],
    [{ sort: "C", order: "down" }, "order", "as asked", []],
    // The way of the order, told at the column: nothing where it is the one given.
    [{ sort: "C", order: "down" }, "sort", "largest first", []],
    [{ sort: "C", order: "up" }, "sort", "from largest to smallest", ["sort", "order"]],
    [{ sort: "C", order: "down" }, "sort", "largest first, then by Who", ["sort"]],
    [{}, "sort", "latest first", ["sort", "order"]],
    [{}, "sort", "only the latest is asked for", []],
    [{ sort: "result", order: "up" }, "sort", "largest first", ["sort", "order"]],
    [{ sort: "C", order: "down" }, "sort", "the largest", ["sort"]],
    [{ group: "A" }, "group", "by Who", []],
    // What only says again what was chosen.
    [{}, "take", "every row", []],
    [{}, "take", "every row but the last", ["take", "of"]],
    [{ take: "count" }, "take", "the number of rows", []],
    [{ take: "names", of: "A" }, "take", "each name once", []],
    [{ take: "sum", of: "C" }, "take", "total of Paid", []],
    [{ take: "sum", of: "C" }, "take", "total rows", ["take"]],
    [{ take: "sum", of: "C" }, "take", "total without the fees of Paid", ["take"]],
    // A remark by its name, on one part.
    [{}, "group_note", "one for each", []],
    [{}, "group_note", ELM, ["always"]],
    [{ take: "last", of: "C" }, "take", "the row with the latest day", []],
    [{ take: "count" }, "take", "each name once", ["take", "of"]],
    [{ take: "sum", of: "C" }, "take", "of Paid", []],
    [{ take: "sum", of: "C" }, "take", "Paid, without the fees", ["take"]],
  ];
  for (const [parts, name, value, back] of cases) {
    const given = new Map(Object.entries({ ...WHOLE, ...parts }));
    assert.deepEqual(unasked(name, value, given), back, JSON.stringify([parts, name, value]));
  }
  // Conditions of which one is enough aren't conditions that must all hold.
  const all = new Map(Object.entries(WHOLE));
  assert.deepEqual(unasked("or", { always: [ELM, { ...ELM, value: "Fir" }] }, all, true), ["any", "always"]);
  assert.deepEqual(unasked("or", { any: [[ELM]] }, all, true), []);
  // However they are wrapped, or their part is spelled; but a name that says nothing of them is a mere wrapping.
  const around: readonly (readonly [string, JsonValue, readonly string[]])[] = [
    ["or", { Always: [ELM] }, ["any", "always"]],
    ["or", [{ id: "1", item: "always", value: [ELM] }], ["any", "always"]],
    ["or_conditions", { always: [ELM] }, ["any", "always"]],
    ["not", [{ any: [[ELM]] }], ["any", "always"]],
    ["conditions", [{ always: [ELM] }], []],
  ];
  for (const [name, value, back] of around)
    assert.deepEqual(unasked(name, value, all, true), back, JSON.stringify([name, value]));
  const { order: _, most: __, ...some } = WHOLE;
  assert.deepEqual(unasked("offset", 3, new Map(Object.entries(some))), ["order", "most", "sort"]);
});

test("words that say a choice again aren't taken so where they name another column than the one chosen", () => {
  const headings = ["Net", "Total", "Day", "Paid on"];
  const unasked = unaskedOf(PARTS, new Map([..."ABCD"].map((letter, at) => [letter, headings[at] ?? ""])));
  const cases: readonly (readonly [string, string, string, readonly string[]])[] = [
    ["sum", "A", "of Total", ["take", "of"]],
    ["sum", "A", "total of Total", ["take", "of"]],
    ["sum", "A", "of B", ["take", "of"]],
    ["sum", "B", "of Total", []],
    ["sum", "B", "the total of Total", []],
    ["last", "D", "the latest in Day", ["take", "of"]],
    ["last", "D", "the row with the latest day", []],
  ];
  for (const [take, of, words, back] of cases) {
    const given = new Map(Object.entries({ ...WHOLE, take, of }));
    assert.deepEqual(unasked("take", words, given), back, `${take} ${of} (${words})`);
  }
});

const ROWS = [
  ["Fir", "fee", "12"],
  ["Oak", "fee", "27"],
  ["Fir", "rent", "35"],
  ["Elm", "rent", "58"],
].map((cells, n) => ({ id: `q-${n + 1}`, cells }));
const LIST: Given = { ...WHOLE, "can't": null, result: null, most: null };
const driven = (...replies: readonly Given[]) =>
  drive(
    tableRecipe(HANDED, { title: "", headings: HEADINGS, rows: ROWS, question: "Who was paid?" }),
    inTurn(...replies),
  );
const GAVE = (words: string) => `You gave '${words}', and this can only have one of the answers named below.`;

test("no recipe is carried out as if nothing had stood beside it, and put right it is", () => {
  const exclude = { exclude: ELM };
  const put = driven({ ...LIST, ...exclude }, { always: [{ ...ELM, test: "is not" }] });
  assert.equal(put.sent.length, 2);
  assert.ok(put.sent[1]?.said.includes(`"always"\nYour answer: []\n${GAVE(`"exclude": ${JSON.stringify(ELM)}`)}`));
  assert.deepEqual(put.result.came, { is: "rows", isWhole: true, rows: ["q-1", "q-2", "q-3"] });
  const kept = driven({ ...LIST, ...exclude }, { always: [], ...exclude }).result;
  assert.deepEqual([kept.came, kept.notCarried], [null, "at_fault"]);

  const { result: _, ...summed }: Given = { ...LIST, take: "sum", of: "C" };
  // A name that turns round the answers within it isn't a wrapping, as "recipe" is.
  const { always: ___, ...others } = LIST;
  const turned = driven({ ...others, not: { always: [ELM] } }, { always: [{ ...ELM, test: "is not" }] });
  assert.ok(turned.sent[1]?.said.includes(GAVE(`"not": ${JSON.stringify({ always: [ELM] })}`)));
  assert.deepEqual(turned.result.came, { is: "rows", isWhole: true, rows: ["q-1", "q-2", "q-3"] });
  assert.equal(driven({ ...others, conditions: { always: [ELM] } }).sent.length, 1);

  const limited = driven({ ...summed, limit: MORE }, { result: MORE, group: "A" });
  assert.equal(limited.sent.length, 2);
  assert.deepEqual(limited.result.came, {
    ...{ is: "groups", isWhole: true },
    groups: [
      { cell: "Fir", figure: "47" },
      { cell: "Elm", figure: "58" },
    ],
  });

  const topped = driven({ ...LIST, top: 2 }, { sort: "C", order: "down", most: 2 });
  assert.equal(topped.sent.length, 2);
  assert.deepEqual(topped.result.came, { is: "rows", isWhole: true, rows: ["q-4", "q-3"] });

  const once = driven({ ...LIST, take: "count (each name once)" }, { take: "names", of: "A" });
  assert.ok(once.sent[1]?.said.includes(GAVE("count (each name once)")));
  assert.ok(once.sent[1]?.said.includes(GAVE('"take": "count (each name once)"')));
  assert.deepEqual(once.result.came, {
    ...{ is: "names", isWhole: true },
    names: [
      { cell: "Fir", rows: 2 },
      { cell: "Oak", rows: 1 },
      { cell: "Elm", rows: 1 },
    ],
  });
});

test("conditions of which one is enough go back, however far in they stand", () => {
  const both = { always: [ELM, { ...ELM, value: "Fir" }] };
  const { always: _, ...others } = LIST;
  for (const or of [[both], { recipe: both }]) {
    const { sent, result } = driven({ ...others, or }, { always: [], any: [[ELM], [{ ...ELM, value: "Fir" }]] });
    assert.equal(sent.length, 2);
    assert.ok(sent[1]?.said.includes(GAVE(`"or": ${JSON.stringify(or)}`)));
    assert.deepEqual(result.came, { is: "rows", isWhole: true, rows: ["q-1", "q-3", "q-4"] });
  }
});

test("remarks beside a whole recipe cost no asking", () => {
  const { sent, result } = driven({
    ...{ ...LIST, take: "sum", of: "C", group: "A (the column Who)", sort: "result", order: "down (largest first)" },
    ...{ why: "as asked", confidence: 0.9, title: "Paid to each" },
  });
  assert.equal(sent.length, 1);
  assert.deepEqual(result.came, {
    ...{ is: "groups", isWhole: true },
    groups: [
      { cell: "Elm", figure: "58" },
      { cell: "Fir", figure: "47" },
      { cell: "Oak", figure: "27" },
    ],
  });
});
