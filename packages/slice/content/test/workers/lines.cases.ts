// A line of a PDF's page as a passage: its words alone, and what became of it in a newer copy.
import assert from "node:assert/strict";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { markCitable, readContent, survivesIn } from "../../contract.ts";
import { pdf, type Rect } from "./made.ts";
import { id, value, world } from "./support.ts";

const TOP = "Invitation to tender for the new footbridge";
const PRICE = "2. The total price of the works is 72000 pounds.";
const END = "Tenders close at noon.";
const COLUMN = 40;
/** Where a page of `pdf` has a line, by its number from the top: 12 points high, and each letter 7.2 wide. */
const lineAt = (line: number, words: string): Rect => {
  const baseline = 740 - 20 * line;
  return [COLUMN, baseline - 3, Math.round((COLUMN + 7.2 * words.length) * 1000) / 1000, baseline + 9];
};
const placeOf = (rect: Rect) => ({ kind: "pdf-page", ref: "page 1, region", page: 0, rect: [...rect], space: "user" });

export const Cases = casesObject({
  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  // canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
  "a line of a page is cited by its own words, and looked for among the lines of a newer copy": async (state, env) => {
    const w = await world(state, env);
    const read = (...text: readonly string[]) => w.read(pdf([{ text }]));
    const document = await read(TOP, PRICE, END);
    const mark = async (place: JsonValue) => {
      const { address } = await w.done("ann", markCitable, { document, place, quote: null });
      return w.done("ann", readContent, { document, address });
    };
    const price = await mark(placeOf(lineAt(1, PRICE)));
    assert.deepEqual([price.text.words, price.wordsWider, price.readInPart], [PRICE, false, false]);
    const [left, bottom, right, top] = [lineAt(2, END), lineAt(1, PRICE)].reduce(([a, b, c, d], one) => [
      Math.min(a, one[0]),
      Math.min(b, one[1]),
      Math.max(c, one[2]),
      Math.max(d, one[3]),
    ]);
    const both = await mark(placeOf([left, bottom, right, top]));
    assert.deepEqual([both.text.words, both.wordsWider], [`${PRICE}\n${END}`, false]);

    const ctx = await w.as("ann");
    const survives = async (...text: readonly string[]) =>
      value(await survivesIn(w.contents, ctx, { document, address: price.address }, id(await read(...text))));
    assert.deepEqual(await survives("Another title", PRICE), { grade: "A" });
    const moved = await survives(TOP, "1. The works begin in May.", PRICE, END);
    assert.deepEqual(moved, { grade: "B", at: placeOf(lineAt(2, PRICE)) });
    const dearer = PRICE.replace("72000", "80000");
    const changed = await survives(TOP, "1. The works begin in May.", dearer, END);
    assert.deepEqual([changed.grade, changed.grade === "C" && changed.at], ["C", placeOf(lineAt(2, dearer))]);
    assert.deepEqual(await survives(TOP, "The tender was withdrawn.", END), { grade: "not_found" });
  },
});
