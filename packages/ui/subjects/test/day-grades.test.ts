// What is said of how well a day that a document states is established, where no letter tells it, and what of it isn't
// said twice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { together, type View } from "@civicsmith/ui-shell";
import { doubtsByDay, gradeByDay } from "../src/parts.ts";
import { shown } from "./shown.ts";

type Of = Parameters<typeof gradeByDay>[0];
const KEYS = ["grade-untold", "grade-day-not-found", "day-untold", "day-not-found"];
/** How often each of the four is said of something so graded, by its grade and beside it. */
const counted = (of: Of) => {
  const { says } = shown({ memory: {}, draw: (): View => together(gradeByDay(of), ...doubtsByDay(of)) }, null, {});
  return KEYS.map((key) => says(`screen.subject.${key}`));
};
const capture = (letter: "B" | "C" | null): Of["grade"] => ({ scale: "capture", letter });

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
test("a day with no letter says why: that it wasn't found, that this can't be told, or that nothing tells how it was read, once", () => {
  assert.deepEqual(counted({ grade: capture(null), inText: false }), [0, 1, 0, 0]);
  assert.deepEqual(counted({ grade: capture(null), inText: null }), [0, 0, 1, 0]);
  assert.deepEqual(counted({ grade: capture(null), inText: true }), [1, 0, 0, 0], "a program's, with no letter");
  assert.deepEqual(counted({ grade: capture(null) }), [1, 0, 0, 0], "a source's row");
  // Where a letter stands, the doubt of its day stands beside it.
  assert.deepEqual(counted({ grade: capture("C"), inText: true }), [0, 0, 0, 0]);
  assert.deepEqual(counted({ grade: capture("B"), inText: false }), [0, 0, 0, 1]);
  assert.deepEqual(counted({ grade: capture("B"), inText: null }), [0, 0, 1, 0]);
  const author = "ann" as Extract<Of["grade"], { scale: "testimony" }>["author"];
  assert.deepEqual(counted({ grade: { scale: "testimony", letter: "D", author } }), [0, 0, 0, 0]);
});
