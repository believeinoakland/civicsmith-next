// Money and other amounts as exact decimals: reading them from outside, and comparing.
import { compareDecimals, type Decimal, parseDecimal } from "@civicsmith/found-calc";
import type { Money } from "@civicsmith/slice-ai-catalog";
import { type Read, record } from "./shapes.ts";

export type { Decimal };

/** The longest amount taken from outside: far more digits than any price or limit has. */
const AMOUNT_MAX = 40;

export function decimal(value: string | number): Decimal {
  const held = parseDecimal(String(value));
  if (held === null) throw new TypeError("ai-accounts: an amount is not a plain decimal");
  return held;
}

export const ZERO: Decimal = decimal(0);
export const isAbove = (a: Decimal, b: Decimal): boolean => compareDecimals(a, b) > 0;

/** An amount of money from outside: a plain decimal of zero or more, and a currency's three capital letters. */
export const money: Read<Money> = record<Money>({
  amount: (value) =>
    typeof value === "string" && value.length <= AMOUNT_MAX && /^\d+(\.\d+)?$/.test(value) ? value : undefined,
  currency: (value) => (typeof value === "string" && /^[A-Z]{3}$/.test(value) ? value : undefined),
});
