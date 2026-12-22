import assert from "node:assert/strict";
import { test } from "node:test";
import type { Confidence } from "@civicsmith/found-text-chain";
import type { OcrLine } from "../contract.ts";
import { ocrText } from "../src/rules/ocr.ts";
import { line } from "./rules-support.ts";

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("lines at or above the floor are the page's text; those below it are gone, their words counted", () => {
  const kept = [line(0, "notice of public hearing", 0.9), line(0, "on the plan", 0.6), line(0, "unrated", null)];
  const read = ocrText(
    [kept[0], line(0, "faint blurred lower paragraph here", 0.1), kept[1], kept[2]] as OcrLine[],
    0.6,
  );
  assert.deepEqual(read, {
    lines: kept,
    text: "notice of public hearing\non the plan\nunrated",
    unreadWords: 5,
    unanchored: 0,
    empty: false,
  });
  assert.equal(ocrText([line(0, "faint", 0.1)], null).text, "faint", "with no floor nothing is discarded");
});

// canon:r90enf — A region read below the floor is undetermined, and its text is discarded
test("a page whose every line is below the floor, or that has none, is empty", () => {
  const below = ocrText([line(0, "faint blurred words", 0.1)], 0.6);
  assert.deepEqual([below.text, below.lines, below.unreadWords, below.empty], ["", [], 3, true]);
  assert.equal(ocrText([], 0.6).empty, true);
  assert.equal(ocrText([line(0, "  ", 0.9)], 0.6).empty, true);
});

// canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
test("a line whose confidence the engine did not compute, or a floor that is no figure, keeps no text", () => {
  const pseudo = { ...line(0, "two words", 1), confidence: { basis: "model", value: 1 } as unknown as Confidence };
  assert.deepEqual([ocrText([pseudo], null).lines, ocrText([pseudo], null).unreadWords], [[], 2]);
  for (const floor of [Number.NaN, 1.5, -1])
    assert.deepEqual(
      [ocrText([line(0, "two words", 1)], floor).lines, ocrText([line(0, "two words", 1)], floor).unreadWords],
      [[], 2],
    );
});

// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
test("a line with no usable rectangle is dropped and counted", () => {
  const source = (value: unknown): OcrLine => ({ ...line(0, "adrift", 0.9), source: value as OcrLine["source"] });
  const lines = [
    source(null),
    source({ kind: "pdf-page", page: 0, rect: [0, 0, Number.NaN, 1] }),
    line(0, "held", 0.9),
  ];
  const read = ocrText(lines, 0.5);
  assert.deepEqual([read.text, read.unanchored, read.unreadWords], ["held", 2, 0]);
});
