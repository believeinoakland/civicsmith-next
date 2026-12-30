// How much of a norm was taken in: the table by which a portion is reached, and the cases of it run in workerd.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PortionPath } from "@civicsmith/found-passages";
import { workersSuite } from "@civicsmith/workers-test";
import { partTaken } from "../contract.ts";
import { reaches, takesOf } from "../src/taken.ts";

const at = (path: string) => path as PortionPath;

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:8ghvb1 — Undetermined is a first-class answer
test("what was taken in reaches the part named and what lies within it, says nothing of what is apart, and leaves the rest open", () => {
  const rows = [
    ["3", "3", "holds"],
    ["3", "3(a)", "holds"],
    ["3", "5", "gone"],
    ["3", "3.2", "not_known"],
    ["3(a)", "3", "not_known"],
    ["3(a)", "3(b)", "gone"],
    ["Chapter 3", "3.2", "not_known"],
    ["(a)", "(a)", "holds"],
    ["(a)", "(a)(1)", "not_known"],
    ["Subdivision (a)", "(a)(1)", "not_known"],
    ["(a)", "subd. (a)", "not_known"],
    ["paragraph 2", "paragraph 2", "holds"],
    ["paragraph 2", "paragraph 2(a)", "not_known"],
    ["Part 2", "Part 2(a)", "holds"],
    ["B", "B", "holds"],
    ["B", "B(1)", "not_known"],
    ["II", "II(A)", "holds"],
  ] as const;
  for (const [taken, asked, reach] of rows)
    assert.equal(
      reaches({ whole: false, path: at(taken) }, { kind: "standard" }, at(asked)),
      reach,
      `${taken}: ${asked}`,
    );
  assert.equal(reaches({ whole: false, path: at("3") }, { kind: "ordinance" }, at("3.2")), "gone");
  for (const path of [null, at("3")]) {
    assert.equal(reaches({ whole: true }, { kind: "standard" }, path), "holds");
    assert.equal(reaches({ whole: false, path: null }, { kind: "standard" }, path), "not_known");
  }
  assert.equal(reaches({ whole: false, path: at("3") }, { kind: "standard" }, null), "not_known");
});

test("a row that says nothing of how much was taken in is never read as the whole", () => {
  assert.deepEqual(takesOf({ takes: null }), { whole: false, path: null });
  assert.deepEqual(takesOf({ takes: '{"whole":true}' }), { whole: true });
});

test("how much was taken in is read from outside as the whole, a part, or a part that isn't named, and nothing else", () => {
  assert.deepEqual(partTaken({ whole: true }), { whole: true });
  assert.deepEqual(partTaken({ whole: false, path: null }), { whole: false, path: null });
  assert.deepEqual(partTaken({ whole: false, path: "3" }), { whole: false, path: "3" });
  for (const wrong of [null, "whole", {}, { whole: false }, { whole: true, path: null }, { whole: false, path: "" }])
    assert.equal(partTaken(wrong), null, JSON.stringify(wrong));
});

workersSuite(new URL("./workers/part-taken.cases.ts", import.meta.url));
