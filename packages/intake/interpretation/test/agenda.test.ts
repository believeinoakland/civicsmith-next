import assert from "node:assert/strict";
import { test } from "node:test";
import { itemsOf, type Spot, type Stretch } from "../src/agenda.ts";

const at = (element: number): Spot => [element, 0, 0];
const link = (element: number) => [at(element), at(element)] as const;
const first = (more: Partial<Stretch>): Stretch => ({
  item: 0,
  opens: null,
  keyed: at(4),
  lineEnds: at(5),
  ends: null,
  subject: false,
  ...more,
});
const itemOf = (stretch: Stretch, element: number, gap: number | null = null) =>
  itemsOf([stretch], { isWeb: false, isGap: (one) => one === gap })(link(element));

// canon:8ghvb1 — Undetermined is a first-class answer
test("a link before the first item's number is no item's only where nothing says that it may be one's", () => {
  assert.equal(itemOf(first({}), 2), null, "no subject stands before it");
  assert.equal(itemOf(first({ opens: at(3), subject: true }), 2), null, "it stands before the subject");
  assert.equal(itemOf(first({ opens: at(1), subject: true }), 2), 0);
  assert.equal(itemOf(first({ opens: at(1), subject: true }), 2, 3), undefined, "text is missing after the subject");
  assert.equal(itemOf(first({ subject: true }), 2), undefined, "two subjects stand before the number");
});
