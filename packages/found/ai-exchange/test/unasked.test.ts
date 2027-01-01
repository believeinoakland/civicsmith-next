// What a reply holds that nobody asked for, where the job says what of it goes back. The job and the replies are invented: no AI is
// asked.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { begin, type Job, type JsonValue, next, outcomeOf, take } from "../contract.ts";

const choice = (...of: string[]) => ({ is: "choice" as const, of });
const GOES_BACK: ReadonlyMap<string, string> = new Map([
  ["cap", "most"],
  ["hue", "of"],
  ["take", "take"],
]);
const BARE: Job = {
  ...{ name: "unasked", version: "1", told: "The rules.", hasForm: true, later: null },
  digest: (text) => createHash("sha256").update(text).digest("hex"),
  elements: [
    { id: "take", words: "", form: "count or last", shape: choice("count", "last") },
    { id: "of", words: "", form: "a column", shape: choice("A", "B", "none") },
    { id: "most", words: "", form: "a number", shape: choice("3", "none") },
  ],
  asks: () => "The question.",
  cite: () => null,
  leftOut: (id) => (id === "most" ? "none" : null),
  mend: (_, value) => ({ value, repairs: [] }),
  check: (values) =>
    new Map(
      values.get("of") === "B" ? [["of", [{ code: "contradicts_itself", says: "B has no day.", isFirm: true }]]] : [],
    ),
};
/** What came of these replies, and what the job was handed of them. */
function after(replies: readonly (JsonValue | string)[], job?: Job) {
  const handed: [string, JsonValue][] = [];
  const around: string[] = [];
  const unasked: Job["unasked"] = (name, value, _, isAround) => {
    if (isAround) around.push(name);
    else handed.push([name, value]);
    return [GOES_BACK.get(name) ?? []].flat();
  };
  const own = job ?? { ...BARE, unasked };
  let state = begin(own);
  const said: (string | undefined)[] = [];
  for (const reply of replies) {
    const text = typeof reply === "string" ? reply : JSON.stringify(reply);
    state = take(own, state, next(own, state)?.id ?? "", text);
    said.push(next(own, state)?.said);
  }
  const outcome = outcomeOf(own, state);
  assert.ok(outcome !== null);
  return { handed, around, said, state, ended: outcome.ended, lacking: outcome.lacking, elements: outcome.elements };
}
const GAVE = (words: string) => `You gave '${words}', and this can only have one of the answers named below.`;

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("a field under a wrong name goes back with its name, and nothing is filled in for what it stands for", () => {
  const first = { take: "count", of: "none", cap: 3 };
  const named = after([first, { most: "none" }]);
  assert.deepEqual(named.handed, [["cap", 3]]);
  assert.ok(named.said[0]?.includes(`"most"\n${GAVE('"cap": 3')}`));
  assert.deepEqual([named.ended, named.lacking, named.elements[2]?.value], ["met", [], "none"]);
  // Without the function it is dropped, and the part is filled in.
  const dropped = after([first], BARE);
  assert.deepEqual([dropped.ended, dropped.elements[2]?.value], ["met", "none"]);
  // Where nothing usable came, that there is no answer is all that is told.
  const nothing = after([{ hue: "blue" }]);
  assert.deepEqual(nothing.handed, []);
  assert.ok(nothing.said[0]?.includes('"of"\nYou gave no answer to this item.'));
});

test("a remark on a choice goes back where the job says so, and the same answer without it stands", () => {
  const rest = { of: "none", most: "none" };
  const remark = { take: "count (blue ones)", ...rest };
  const put = after([remark, { take: "count" }]);
  assert.deepEqual(put.handed, [["take", "blue ones"]]);
  assert.ok(put.said[0]?.includes(`"take"\nYour answer: "count"\n${GAVE("count (blue ones)")}`));
  assert.deepEqual([put.ended, put.lacking], ["met", []]);
  const again = { take: "count (blue ones)" };
  const kept = after([remark, again, again, again, again, again]);
  assert.deepEqual([kept.lacking, kept.elements[0]?.value], [["take"], "count"]);
  assert.deepEqual(after([{ take: "count.", ...rest }]).handed, []);
});

test("the outermost field is handed over once, one that holds the answers as such, and not another answer said again", () => {
  const within = { take: "count", of: "none", most: "none", hue: "blue", cap: { hue: 1 } };
  const { handed, around, ended, elements } = after([{ recipe: within }, { of: "none", most: "none", take: "last" }]);
  assert.deepEqual(handed, [
    ["hue", "blue"],
    ["cap", { hue: 1 }],
  ]);
  assert.deepEqual(around, ["recipe"]);
  assert.deepEqual([ended, elements[0]?.value], ["met", "count"]);
});

test("what belongs to an answer that wasn't asked for is told at the one that was", () => {
  const first = { take: "last", of: "B", most: "none" };
  const { said, ended } = after([first, { of: "A", cap: 3 }, { of: "A" }]);
  assert.ok(said[0]?.includes("B has no day."));
  assert.ok(said[1]?.includes(`"of"\nYour answer: "A"\n${GAVE('"cap": 3')}`));
  assert.equal(ended, "met");
});

test("of a hostile reply no more than ten things are told, each cut, and none nested too deep is handed over", () => {
  const handed: JsonValue[] = [];
  const unasked: Job["unasked"] = (_, value) => {
    handed.push(value);
    return ["most"];
  };
  const deep = `${"[".repeat(40)}1${"]".repeat(40)}`;
  const more = Array.from({ length: 20_000 }, (_, n) => `"f${n}":1`).join();
  const reply = `{"take":"count","of":"none","most":"none","deep":${deep},"long":"${"x".repeat(1000)}","__proto__":1,${more}}`;
  const { state } = after([reply], { ...BARE, unasked });
  const told = state.versions.most?.[0]?.unasked ?? [];
  assert.deepEqual([handed.length, handed[0], handed[2], told.length], [10, "…", 1, 10]);
  assert.deepEqual(
    [told[0]?.words, told[1]?.words, told[2]?.words],
    ['"deep": "…"', `"long": "${"x".repeat(290)}…`, '"__proto__": 1'],
  );
});
