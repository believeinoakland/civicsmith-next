// One picture beside a document's text: what it gives, and why it gives nothing.

import assert from "node:assert/strict";
import { test } from "node:test";
import { derivationCap } from "@civicsmith/found-text-chain";
import { type OcrLine, type PictureGiven, readPicture } from "../contract.ts";

const line = (text: string, value = 0.9): OcrLine => ({
  text,
  confidence: { basis: "engine", value },
  source: { kind: "pdf-page", page: 2, rect: [0, 0, 9, 9], space: "image-px" },
});
const engine = { name: "tesseract", version: "5" };
const read = (more: object = {}): PictureGiven["answer"] => ({
  ok: true,
  build: "b1",
  engine,
  page: 2,
  lines: [line("Invoice 12"), line("smudge", 0.1)],
  legibility: { words: 10, read: 7 },
  ...more,
});
const given = { engine: null, confidenceFloor: 0.5, conversion: null };

// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
test("a picture's words have a chain of their own with no letter, and leave out what is under the floor", () => {
  const got = readPicture(read(), given);
  assert.ok(got.ok);
  assert.equal(got.text, "Invoice 12");
  assert.equal(got.partlyLegible, true);
  assert.deepEqual(got.producer, { tier: 3, program: "ocr-worker", build: "b1", engine: "tesseract", version: "5" });
  assert.deepEqual(
    got.chain.map((step) => step.step),
    ["pixels", "ocr"],
  );
  assert.deepEqual(derivationCap(got.chain), { letter: null, undetermined: "unmeasured_step", step: "pixels" });
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a picture that gives nothing says why", () => {
  const why = (answer: PictureGiven["answer"], more: object = {}) => {
    const got = readPicture(answer, { ...given, ...more });
    return got.ok ? "read" : [got.unread, got.refusal, got.producer?.engine ?? null];
  };
  assert.deepEqual(why(read({ lines: [line("x", 0.1)] })), ["below-floor", null, "tesseract"]);
  assert.deepEqual(why(read({ lines: [] })), ["nothing-read", null, "tesseract"]);
  assert.deepEqual(why(read(), { engine: { name: "tesseract", version: "4" } }), ["engine-differs", null, "tesseract"]);
  assert.deepEqual(why(read({ engine: { name: "", version: "" } })), ["worker-failed", "step_unnamed", null]);
  for (const [refused, unread] of [
    ["not-legible", "not-legible"],
    ["nothing-read", "nothing-read"],
    ["page-refused", "refused"],
  ] as const)
    assert.deepEqual(why({ ok: false, refused, code: "c", legibility: null }), [unread, "c", null]);
  assert.deepEqual(why({ ok: false, code: "gone", again: false, ended: true }), ["worker-failed", "gone", null]);
});
