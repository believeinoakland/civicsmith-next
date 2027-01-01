// What a contradiction and a document's page say of an amount that the words cited for it weren't found to give. Drawn
// from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { FactLabel, FigureInText } from "@civicsmith/substrate-money";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { type Side, sideShown, type TensionView } from "../src/contradiction.ts";
import { figuresRead } from "../src/figures.ts";
import type { DocumentView } from "../src/seen.ts";
import { yes } from "./drawing.ts";

const LABEL: FactLabel = {
  ...{ figure: "£90,000", currency: "GBP", kind: "payment", phase: "adopted", stage: null, withdrawn: false },
  ...{ standing: "undetermined", payer: { stated: false }, payee: { stated: false } },
  period: { period: { value: "2026-04-01/2027-03-31", precision: "edtf", zone: "Europe/London" }, fiscal: null },
};
const labels = (amount: FigureInText["amount"]): Reading<never> =>
  yes([{ id: "MNY-1", label: { ...LABEL, inText: { amount, period: null } } }]);
const side = (of: Side["side"]): Side => ({
  ...{ side: of, words: "£90,000", wordsAbsent: null, readInPart: false, document: null, date: null, kind: null },
  ...{ standing: null, by: null },
});
const SAID = ["screen.money.amount-not-found", "screen.money.not-found-unread"];
const told = (keys: readonly string[]): readonly number[] =>
  SAID.map((key) => keys.filter((one) => one === key).length);

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a side that is an amount says that it wasn't found, in a conflict seen whole and in one of which the other side isn't", () => {
  const amount = side({ amount: "MNY-1" as never });
  const drawn = (name: "amounts" | "unseenAmounts", read: Reading<never>, one = amount) => {
    const view = {
      address: { subject: "CTD-1" },
      readings: { [name]: yes({ given: {}, each: [read] }) },
      liking: { language: "en" },
    } as unknown as TensionView;
    return told(keysIn(sideShown(view, "screen.contradiction.first", one, true)));
  };
  assert.deepEqual(drawn("amounts", labels(false)), [1, 0]);
  assert.deepEqual(drawn("unseenAmounts", labels(false)), [1, 0]);
  assert.deepEqual(drawn("amounts", labels(null)), [0, 0]);
  assert.deepEqual(drawn("amounts", labels(true)), [0, 0]);
  assert.deepEqual(drawn("amounts", { is: "unreached" }), [0, 1]);
  const passage = side({ passage: { document: "INFO-1", address: "A1" } } as never);
  assert.deepEqual(drawn("amounts", labels(false), passage), [0, 0]);
});

// canon:a91wgz — Document
test("an amount read from a document's words that wasn't found there is listed as that", () => {
  const listed = (amount: boolean) => {
    const figures = yes({ given: { facts: ["MNY-1"], more: false }, each: [labels(amount)] });
    return told(keysIn(figuresRead({ readings: { figures } } as unknown as DocumentView)));
  };
  assert.deepEqual(
    [listed(false), listed(true)],
    [
      [1, 0],
      [0, 0],
    ],
  );
});
