// Money as exact decimals: comparing it, and what tokens could cost by the prices stated.
import {
  addDecimals,
  compareDecimals,
  type Decimal,
  decimalText,
  divide,
  type Figure,
  multiply,
  parseDecimal,
} from "@civicsmith/found-calc";
import type { Metered, Money, PriceLine } from "../contract.ts";
import type { Read } from "./shapes.ts";
import { record } from "./shapes.ts";

/** The longest amount taken from outside: far more digits than any price or limit has. */
const AMOUNT_MAX = 40;
/** The places a price for one unit is worked out to, far below the smallest amount of any currency. */
const PLACES = 18;

export function decimal(value: string | number): Decimal {
  const held = parseDecimal(String(value));
  if (held === null) throw new TypeError("ai-catalog: an amount is not a plain decimal");
  return held;
}

export const ZERO: Decimal = decimal(0);
const plus = (...amounts: readonly Decimal[]): Decimal => amounts.reduce(addDecimals, ZERO);
export const isAbove = (a: Decimal, b: Decimal): boolean => compareDecimals(a, b) > 0;
const least = (a: Decimal, b: Decimal): Decimal => (isAbove(a, b) ? b : a);
const most = (a: Decimal, b: Decimal): Decimal => (isAbove(b, a) ? b : a);

/** A decimal as text, without the zeros that end it. */
function plain(amount: Decimal): string {
  const written = decimalText(amount);
  return written.includes(".") ? written.replace(/\.?0+$/, "") : written;
}

const moneyOf = (amount: Decimal, currency: string): Money => ({ amount: plain(amount), currency });

/** An amount of money from outside: a plain decimal of zero or more, and a currency's three capital letters. */
export const money: Read<Money> = record<Money>({
  amount: (value) =>
    typeof value === "string" && value.length <= AMOUNT_MAX && /^\d+(\.\d+)?$/.test(value) ? value : undefined,
  currency: (value) => (typeof value === "string" && /^[A-Z]{3}$/.test(value) ? value : undefined),
});

const figure = (value: string): Figure => ({ value, sign: "+", precision: "exact" });
const valueOf = (answer: object): Decimal => {
  if (!("value" in answer) || typeof answer.value !== "string")
    throw new TypeError("ai-catalog: an amount could not be worked out");
  return decimal(answer.value);
};

/** An amount of zero or more taken a whole number of times. */
const product = (amount: Decimal, times: number): Decimal =>
  valueOf(multiply(figure(decimalText(amount)), figure(String(times))));

const priced = (line: PriceLine, count: number): Decimal =>
  valueOf(
    divide(figure(decimalText(product(decimal(line.price.amount), count))), figure(String(line.units)), {
      places: PLACES,
      mode: "half_up",
    }),
  );

export const METERED: readonly Metered[] = Object.freeze([
  "input",
  "output",
  "cache_read",
  "cache_write",
  "cache_write_long",
  "search",
]);

/** The most, or the least, a number of tokens could cost: every one at the dearest price a token has, with a search at
 *  each call where searches are priced, or every one at the cheapest and no search. `null` with no price of a token. */
export function boundBy(
  prices: readonly PriceLine[] | null,
  which: "most" | "least",
  tokens: number,
  calls: number,
): Money | null {
  const lines = (prices ?? []).filter((line) => line.metered !== "search");
  const [first, ...rest] = lines.map((line) => priced(line, tokens));
  const currency = lines[0]?.price.currency;
  if (first === undefined || currency === undefined) return null;
  if (which === "least") return moneyOf(rest.reduce(least, first), currency);
  const searches = (prices ?? []).filter((line) => line.metered === "search").map((line) => priced(line, calls));
  return moneyOf(plus(rest.reduce(most, first), searches.reduce(most, ZERO)), currency);
}
