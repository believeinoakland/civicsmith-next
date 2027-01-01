// How a case and Civicsmith's own statement write an amount of money.
import assert from "node:assert/strict";
import { test } from "node:test";
import { moneyWords } from "../contract.ts";

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
test("money is written with its currency's sign and every digit of the record, and by its code where that has no sign of its own", () => {
  for (const [amount, currency, words] of [
    ["72000", "GBP", "£72,000"],
    ["-4200000.50", "USD", "-$4,200,000.50"],
    ["999", "EUR", "€999"],
    ["750,125", "JPY", "¥750,125"],
    ["72000", "CAD", "CAD 72,000"],
  ] as const)
    assert.equal(moneyWords(amount, currency), words);
});
