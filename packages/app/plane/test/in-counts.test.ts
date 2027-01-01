// What a text is told to have of a figure that is no money, as one is typed into a calculation: a number of days counts,
// and a percentage is never told to be found, since which unit a number has there isn't read.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import { combine, type ProfileId, type View } from "@civicsmith/found-jurisdictions";
import { givesAmount } from "../src/in-figures.ts";

const made = combine(["test-port-ellery" as ProfileId]);
assert.ok(made.ok);
const view: View = made.view;
const typed = (text: string): Figure => {
  const figure = parseFigure(text);
  assert.ok(figure.ok, text);
  return figure;
};
const found = (text: string, figure: string) => givesAmount({ pieces: [text], isWhole: true }, typed(figure), view);

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
test("a count is found in a length of time and missed there, a sum of money is neither, and a percentage is never found", () => {
  const rows: readonly (readonly [text: string, figure: string, found: boolean | null])[] = [
    // `mayBeIt` takes a length of time for a figure with no currency alone.
    ["within 30 days", "30", true],
    ["within 30 days", "45", false],
    // Its digits stand there, and nothing there may be an amount of money.
    ["within 30 days", "£30", null],
    ["within 30 days", "£45", null],
    ["Permits given 399, 4% refused", "412", false],
    ["Permits given 399, 4% refused", "4", null],
    // A year is no number that may be meant, and its digits stand there (`YEAR`).
    ["in 2019", "2019", null],
    ["12 permits", "12%", null],
    ["12% of permits", "12%", null],
    ["12 percent of permits", "12%", null],
    // The same share, as a part of one.
    ["a share of 0.5", "50%", null],
    ["Permits given 14", "12%", false],
    // A word may say it (`SAYS_NUMBER`), and no money is asked after by one.
    ["a dozen permits, 14 refused", "12", null],
    ["half of the 300 permits", "50%", null],
    ["half of the 300 permits", "412", false],
    ["half of the £300", "£41", false],
  ];
  for (const [text, figure, is] of rows) assert.equal(found(text, figure), is, `${text} of ${figure}`);
});
