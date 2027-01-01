// The lines of a page's own text, each landed with the rectangle it stands in.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { LinesPlaced } from "@civicsmith/found-formats-pdf";
import { drive, type MadePage, pdf, type Readers, rangeOf, told, workerRead } from "./machine-support.ts";
import { missing } from "./rules-support.ts";

/** Readers of a made PDF that say where the lines of its pages stand. */
const placing = (pages: readonly MadePage[], lines: readonly LinesPlaced[]): Readers => ({
  ...pdf(pages),
  pages: (step) => {
    const range = rangeOf(pages, step);
    return { ok: true, range: { ...range, text: { ...range.text, lines } } };
  },
});
const stands = (page: number, text: string, rect: readonly [number, number, number, number]) => ({
  text,
  confidence: "none",
  source: { kind: "pdf-page", page, rect, space: "user" },
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("the lines of each page land with the reader whose text won, a blank one left out, and cut to the page", async () => {
  const pages: MadePage[] = [{ text: "First\n \nSecond" }, { text: "ab", marks: missing(1, 30) }];
  const own: LinesPlaced[] = [[[72, 700, 100, 712], null, [72, 672, 110, 684]], [[72, 700, 80, 712]]];
  const { pieces } = await drive(told(), {
    ...placing(pages, own),
    // Its own first page isn't taken, and neither are that page's places.
    "pdf-worker": (step) => workerRead(step, { 0: { lines: [[1, 1, 9, 9]] }, 1: { lines: [[72, -3, 100, 9]] } }),
  });
  assert.deepEqual(
    pieces.flatMap((piece) => piece.lines),
    [
      stands(0, "First", [72, 700, 100, 712]),
      stands(0, "Second", [72, 672, 110, 684]),
      stands(1, "worker 1", [72, 0, 100, 9]),
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a page of which one line has no place on it, or whose places are of other lines, lands with none", async () => {
  const pages: MadePage[] = [{ text: "First\nSecond" }, { text: "First\nSecond" }, { text: "First\n \n" }];
  const on = [72, 700, 100, 712] as const;
  const { pieces } = await drive(told(), placing(pages, [[on, [72, 900, 100, 912]], [on], [on, on, null]]));
  assert.deepEqual(
    pieces.flatMap((piece) => piece.lines),
    [],
  );
});
