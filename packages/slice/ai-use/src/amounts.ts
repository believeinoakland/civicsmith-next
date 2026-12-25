// What an amount is counted in, and how much it is, as an exact decimal.
import type { AccountLimit, Amount } from "@civicsmith/slice-ai-accounts";
import { type Decimal, decimal, moneyOf, plain } from "./money.ts";

/** What a limit is counted in: tokens, calls, or one currency. */
export type Unit = "tokens" | "calls" | { readonly currency: string };

export const unitOf = (amount: Amount): Unit =>
  amount.in === "money" ? { currency: amount.most.currency } : amount.in;
export const mostOf = (amount: Amount): Decimal => decimal(amount.in === "money" ? amount.most.amount : amount.most);

export const amountOf = (value: Decimal, unit: Unit): Amount =>
  typeof unit === "string"
    ? { in: unit, most: Number(plain(value)) }
    : { in: "money", most: moneyOf(value, unit.currency) };

/** What tells an account's limits apart. */
export const limitKey = (limit: AccountLimit): string =>
  [
    limit.covers,
    limit.counts,
    limit.per,
    limit.does,
    limit.amount.in === "money" ? limit.amount.most.currency : limit.amount.in,
  ].join(" ");
