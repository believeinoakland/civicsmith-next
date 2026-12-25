import assert from "node:assert/strict";
import { test } from "node:test";
import { derivationCap, type Step } from "@civicsmith/found-text-chain";
import { type PictureGiven, type PictureRead, readPicture } from "../contract.ts";
import { failed, ocrAnswer, ocrRefused } from "./machine-support.ts";
import { by, line } from "./rules-support.ts";

type Read = Extract<PictureGiven["answer"], { readonly ok: true }>;

const TOLD = { engine: null, confidenceFloor: 0.6, conversion: null };
const PRODUCER = { ...by(3, "ocr-worker", "tess", "5.3"), build: "o1" };

/** The OCR worker's answer for a picture, which states no letter. */
function read(text: string, more: Partial<Read> = {}): Read {
  const { cap, measuredBy, ...answer } = ocrAnswer(0, text);
  return { ...answer, ...more };
}

const isRead = (got: PictureRead): Extract<PictureRead, { readonly ok: true }> => {
  assert.ok(got.ok, JSON.stringify(got));
  return got;
};

// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
test("a picture's words have a chain of their own, whose cap is undetermined, behind the document's conversion", () => {
  const lines = [line(0, "Revenue", 0.9), line(0, "smudge", 0.1), line(0, "2027", 0.6)];
  const got = isRead(readPicture(read("", { lines }), TOLD));
  assert.deepEqual([got.text, got.lines, got.producer], ["Revenue\n2027", [lines[0], lines[2]], PRODUCER]);
  assert.deepEqual(
    got.chain.map(({ step, engine, version }) => [step, engine, version]),
    [
      ["pixels", undefined, undefined],
      ["ocr", "tess", "5.3"],
    ],
  );
  const conversion: Step = { step: "convert", engine: "host-export", format: "odt" };
  const converted = isRead(readPicture(read("Revenue"), { ...TOLD, conversion }));
  assert.deepEqual(
    converted.chain.map(({ step }) => step),
    ["convert", "pixels", "ocr"],
  );
  for (const { chain } of [got, converted]) assert.equal(derivationCap(chain).letter, null);
});

// canon:vv4y3c — A scanned page is turned upright; under a fifth legible it yields no text, stated, and under four-fifths it is marked partly legible
test("a picture under four-fifths legible is marked, and one whose words were not rated is not", () => {
  for (const [legibility, partly] of [
    [{ words: 10, read: 7 }, true],
    [{ words: 10, read: 8 }, false],
    [null, false],
  ] as const)
    assert.equal(isRead(readPicture(read("Revenue", { legibility }), TOLD)).partlyLegible, partly);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a picture that gave no words says why, with the worker's code for a refusal or a failure and the engine where one answered", () => {
  const not = (unread: string, refusal: string | null, producer: object | null = null) => ({
    ok: false,
    unread,
    refusal,
    producer,
  });
  const rated = { words: 10, read: 1 };
  for (const [answer, expected] of [
    [ocrRefused("not-legible", "not-legible", rated), not("not-legible", "not-legible", PRODUCER)],
    [ocrRefused("nothing-read", "nothing-read"), not("nothing-read", "nothing-read", PRODUCER)],
    [ocrRefused("page-refused", "picture-not-taken"), not("refused", "picture-not-taken", PRODUCER)],
    [failed({ code: "worker-unreachable" }), not("worker-failed", "worker-unreachable")],
    [failed({ code: "ended", ended: true }), not("worker-failed", "ended")],
    [failed({ code: "no_storage", unavailable: true }), not("file-unavailable", "no_storage")],
    [read("", { lines: [line(0, "faint", 0.1)] }), not("below-floor", null, PRODUCER)],
    [read(" "), not("nothing-read", null, PRODUCER)],
    [read("Revenue", { engine: undefined } as unknown as Partial<Read>), not("worker-failed", "step_unnamed")],
  ] as const)
    assert.deepEqual(readPicture(answer, TOLD), expected);
  const other = { name: "tess", version: "5.4" };
  assert.deepEqual(
    readPicture(read("Revenue"), { ...TOLD, engine: other }),
    not("engine-differs", null, PRODUCER),
    "read with another engine than the request's first picture was",
  );
  assert.ok(readPicture(read("Revenue"), { ...TOLD, engine: { name: "tess", version: "5.3" } }).ok);
});
