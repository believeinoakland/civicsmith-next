// Use added up from calls grouped by what they cost, so that a sum of money is exact and never of two currencies.
import type { Row } from "@civicsmith/kernel-store";
import type { UseTotals } from "../contract.ts";
import { Purse } from "./money.ts";

/** Takes rows of calls grouped by their cost at least (`calls`; `tokens`, and `untold`, the calls that stated none;
 *  `cost`; `currency`), adds up those that share a key, and answers each key's first row and totals, in the order
 *  met. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function totalsOf(
  rows: readonly Row[],
  keyOf: (row: Row) => string,
): readonly { readonly row: Row; readonly totals: UseTotals }[] {
  const held = new Map<
    string,
    { row: Row; calls: number; tokens: number; untold: number; purse: Purse; silent: number }
  >();
  for (const row of rows) {
    const key = keyOf(row);
    let sum = held.get(key);
    if (sum === undefined) {
      sum = { row, calls: 0, tokens: 0, untold: 0, purse: new Purse(), silent: 0 };
      held.set(key, sum);
    }
    const calls = Number(row.calls);
    sum.calls += calls;
    sum.tokens += Number(row.tokens ?? 0);
    sum.untold += Number(row.untold);
    if (row.cost === null) sum.silent += calls;
    else sum.purse.add({ amount: String(row.cost), currency: String(row.currency) }, calls);
  }
  return [...held.values()].map(({ row, calls, tokens, untold, purse, silent }) => ({
    row,
    totals: { calls, tokens, callsWithoutTokens: untold, money: purse.sums(), callsWithoutMoney: silent },
  }));
}

export const NO_USE: UseTotals = Object.freeze({
  calls: 0,
  tokens: 0,
  callsWithoutTokens: 0,
  money: [],
  callsWithoutMoney: 0,
});
