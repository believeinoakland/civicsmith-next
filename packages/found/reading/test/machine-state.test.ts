import assert from "node:assert/strict";
import { test } from "node:test";
import type { Sha256Hex } from "@civicsmith/found-formats-container";
import {
  answerStep,
  beginReading,
  nextStep,
  type ReadingAnswer,
  type ReadingInput,
  readState,
  stateJson,
} from "../contract.ts";
import { answered, begun, CAPTURE, detected, failed, ocrAnswer, rangeOf, scan, told } from "./machine-support.ts";

test("stored data that is not this package's state, or was changed, is refused, whatever it is", () => {
  const good = stateJson(begun(told())) as Record<string, unknown>;
  const cycle: Record<string, unknown> = {};
  cycle.reading = cycle;
  const throwing = Object.defineProperty({}, "reading", {
    get() {
      throw new Error("x");
    },
  });
  const bad: readonly unknown[] = [
    undefined,
    null,
    7,
    "state",
    [],
    {},
    cycle,
    throwing,
    { ...good, form: "reading-state/0" },
    { ...good, check: 1 },
    { ...good, reading: `${good.reading} ` },
    { ...good, reading: String(good.reading).replace('"size":1000', '"size":1001') },
    { ...good, capture: "b".repeat(64) },
  ];
  for (const value of bad)
    assert.deepEqual(readState(value, CAPTURE), { ok: false, code: "state-unreadable" }, JSON.stringify(typeof value));
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("a figure that is none is refused as the reading begins, before a stored state could lose it", () => {
  const refused = (more: Partial<ReadingInput>) => {
    const begins = beginReading(told(more));
    return !begins.ok && begins.code === "figure-refused" ? begins.figure : begins.ok;
  };
  for (const confidenceFloor of [Number.NaN, Number.POSITIVE_INFINITY, -0.1, 1.1])
    assert.equal(refused({ confidenceFloor }), "confidence-floor");
  for (const size of [Number.NaN, Number.POSITIVE_INFINITY, -1, 0.5]) assert.equal(refused({ size }), "size");
  for (const confidenceFloor of [null, 0, 1]) assert.equal(refused({ confidenceFloor, size: 0 }), true);
});

test("another capture's state is told apart from one that cannot be read", () => {
  const other = "b".repeat(64) as Sha256Hex;
  assert.deepEqual(readState(stateJson(begun(told({ capture: other }))), CAPTURE), {
    ok: false,
    code: "state-of-another-capture",
  });
});

test("an answer to another step is refused, and the reading stays where it was", async () => {
  const answers: readonly ReadingAnswer[] = [
    { to: "format", answer: detected("pdf") },
    { to: "piece", answer: failed() },
    { to: "pages", answer: { ok: true, range: rangeOf([scan(0)], { from: 0, count: 1 }) } },
    { to: "pdf-worker", answer: failed() },
    { to: "ocr-worker", answer: ocrAnswer(0, "text") },
    { to: "transcriber", answer: failed() },
    { to: "calibration", answer: { ok: true, calibration: null } },
    { to: "land", n: 0 },
  ];
  let state = begun(told());
  for (const right of ["format", "pages", "land", "ocr-worker", "calibration"] as const) {
    for (const answer of answers)
      if (answer.to !== right)
        assert.deepEqual(
          await answerStep(state, answer),
          { ok: false, code: "answer-mismatch" },
          `${right}: ${answer.to}`,
        );
    state = await answered(state, answers.find(({ to }) => to === right) as ReadingAnswer);
  }
  assert.deepEqual(
    await answerStep(state, { to: "land", n: 0 }),
    { ok: false, code: "answer-mismatch" },
    "piece 1 waits",
  );
  state = await answered(state, { to: "land", n: 1 });
  assert.equal(nextStep(state).ask, "nothing");
  for (const answer of answers) assert.equal((await answerStep(state, answer)).ok, false);
});

test("a range that begins at another page is no answer to the range asked for", async () => {
  const state = await answered(begun(told()), { to: "format", answer: detected("pdf") });
  const range = rangeOf([scan(0), scan(1)], { from: 1, count: 1 });
  assert.deepEqual(await answerStep(state, { to: "pages", answer: { ok: true, range } }), {
    ok: false,
    code: "answer-mismatch",
  });
});
