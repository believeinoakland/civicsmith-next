// Money and other measured amounts as exact decimals: adding, comparing, and what metered use costs by a plan's prices.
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
import type { Metered, Money, PriceLine } from "@civicsmith/slice-ai-catalog";
import type { Unit } from "./amounts.ts";
import { type Read, record } from "./shapes.ts";

export type { Decimal };

/** The longest amount taken from outside: far more digits than any price or limit has. */
const AMOUNT_MAX = 40;
/** The places a price for one unit is worked out to, far below the smallest amount of any currency. */
const PLACES = 18;

export function decimal(value: string | number): Decimal {
  const held = parseDecimal(String(value));
  if (held === null) throw new TypeError("ai-use: an amount is not a plain decimal");
  return held;
}

export const ZERO: Decimal = decimal(0);
export const plus = (...amounts: readonly Decimal[]): Decimal => amounts.reduce(addDecimals, ZERO);
/** What is left of an amount once another is taken from it, never below zero. */
export function lessOrZero(a: Decimal, b: Decimal): Decimal {
  const left = addDecimals(a, decimal(negated(decimalText(b))));
  return compareDecimals(left, ZERO) < 0 ? ZERO : left;
}
const negated = (amount: string): string => (amount.startsWith("-") ? amount.slice(1) : `-${amount}`);
export const atLeast = (a: Decimal, b: Decimal): boolean => compareDecimals(a, b) >= 0;
export const isAbove = (a: Decimal, b: Decimal): boolean => compareDecimals(a, b) > 0;
export const least = (a: Decimal, b: Decimal): Decimal => (isAbove(a, b) ? b : a);
export const most = (a: Decimal, b: Decimal): Decimal => (isAbove(b, a) ? b : a);

/** A decimal as text, without the zeros that end it. */
export function plain(amount: Decimal): string {
  const written = decimalText(amount);
  return written.includes(".") ? written.replace(/\.?0+$/, "") : written;
}

export const moneyOf = (amount: Decimal, currency: string): Money => ({ amount: plain(amount), currency });

/** An amount of money from outside: a plain decimal of zero or more, and a currency's three capital letters. */
export const money: Read<Money> = record<Money>({
  amount: (value) =>
    typeof value === "string" && value.length <= AMOUNT_MAX && /^\d+(\.\d+)?$/.test(value) ? value : undefined,
  currency: (value) => (typeof value === "string" && /^[A-Z]{3}$/.test(value) ? value : undefined),
});

/** Sums of money by currency, never added across two. */
export class Purse {
  readonly #held = new Map<string, Decimal>();

  add(amount: Money, times = 1): void {
    const more = times === 1 ? decimal(amount.amount) : product(decimal(amount.amount), times);
    this.#held.set(amount.currency, plus(this.#held.get(amount.currency) ?? ZERO, more));
  }

  sums(): readonly Money[] {
    return [...this.#held].sort(([a], [b]) => (a < b ? -1 : 1)).map(([currency, sum]) => moneyOf(sum, currency));
  }
}

const figure = (value: string): Figure => ({ value, sign: "+", precision: "exact" });
const valueOf = (answer: object): Decimal => {
  if (!("value" in answer) || typeof answer.value !== "string")
    throw new TypeError("ai-use: an amount could not be worked out");
  return decimal(answer.value);
};

/** An amount of zero or more taken a whole number of times. */
export const product = (amount: Decimal, times: number): Decimal =>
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
/** What is counted in tokens. */
const TOKENS: readonly Metered[] = Object.freeze(METERED.filter((one) => one !== "search"));

export type MeteredUse = { readonly [M in Metered]: number | null };

/** All the tokens that were sent and answered, or `null` where nobody said any of them. */
export function tokensOf(use: MeteredUse): number | null {
  const stated = TOKENS.map((one) => use[one]).filter((count) => count !== null);
  return stated.length === 0 ? null : stated.reduce((sum, count) => sum + count, 0);
}

/** The price that holds for what is metered at that many tokens sent. */
const lineFor = (prices: readonly PriceLine[], metered: Metered, sent: number): PriceLine | undefined =>
  prices
    .filter((line) => line.metered === metered && (line.aboveInput === null || sent > line.aboveInput))
    .sort((a, b) => (b.aboveInput ?? -1) - (a.aboveInput ?? -1))[0];

/** What a call cost by the prices, or `null` where they do not give it: what was sent or answered was not said, or
 *  something metered has no price. A cost worked out in part would read as the whole. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function costBy(prices: readonly PriceLine[] | null, use: MeteredUse): Money | null {
  const currency = prices?.[0]?.price.currency;
  if (prices === null || currency === undefined || use.input === null || use.output === null) return null;
  const sent = (use.input ?? 0) + (use.cache_read ?? 0) + (use.cache_write ?? 0) + (use.cache_write_long ?? 0);
  let sum = ZERO;
  for (const metered of METERED) {
    const count = use[metered] ?? 0;
    if (count === 0) continue;
    const line = lineFor(prices, metered, sent);
    if (line === undefined) return null;
    sum = plus(sum, priced(line, count));
  }
  return moneyOf(sum, currency);
}

/** What may be metered of what is sent. */
const READ: readonly Metered[] = Object.freeze(["input", "cache_read", "cache_write", "cache_write_long"]);

/** What a call takes, before it is known how it was metered. */
type Takes = { readonly reads: number; readonly writes: number; readonly searches: number };
/** What calls that send so much cost at the most: each token read at the dearest price of one, and one token written or
 *  one search, `null` where nothing prices searches; `null` in all where nothing prices what is read or written. */
export function mostAt(prices: readonly PriceLine[] | null, sent: number, currency: string) {
  const lineOf = (metered: Metered) => lineFor(prices ?? [], metered, sent);
  const [written, search] = [lineOf("output"), lineOf("search")];
  const isRead = lineOf("input") !== undefined;
  const isOther = (prices ?? []).some((line) => line.price.currency !== currency);
  if (written === undefined || !isRead || isOther) return null;
  const reading = READ.map(lineOf)
    .flatMap((line) => (line === undefined ? [] : [priced(line, sent)]))
    .reduce(most, ZERO);
  return {
    reading,
    /** What a call of that many tokens sent costs in all; `null` where it searched and nothing prices that. */
    whole: ({ writes, searches }: Omit<Takes, "reads">): Decimal | null =>
      searches > 0 && search === undefined
        ? null
        : plus(reading, priced(written, writes), search === undefined ? ZERO : priced(search, searches)),
    writesFor: (amount: Decimal): number => boughtBy(written, amount),
    searchesFor: (amount: Decimal): number => (search === undefined ? 0 : boughtBy(search, amount)),
    searching: (searches: number): Decimal => (search === undefined ? ZERO : priced(search, searches)),
  };
}

/** A call may go out with a statement before it, which is answered too. */
const ANSWERS = 2;
/** Whether what is left of a limit bears sending so many tokens and an answer. Where it isn't known how many, or nothing
 *  prices them, anything left does. */
export function bears(prices: readonly PriceLine[] | null, sent: number, left: Decimal, unit: Unit): boolean {
  if (sent === 0 || unit === "calls") return isAbove(left, ZERO);
  if (unit === "tokens") return atLeast(left, decimal(sent + ANSWERS));
  const at = mostAt(prices, sent, unit.currency);
  return at === null ? isAbove(left, ZERO) : at.writesFor(lessOrZero(left, at.reading)) >= ANSWERS;
}

/** How many whole units an amount buys: without end of what costs nothing. */
function boughtBy(line: PriceLine, amount: Decimal): number {
  const price = decimal(line.price.amount);
  if (!isAbove(price, ZERO)) return Number.POSITIVE_INFINITY;
  const units = divide(figure(decimalText(product(amount, line.units))), figure(decimalText(price)), {
    places: PLACES,
    mode: "half_up",
  });
  return Math.floor(Number(plain(valueOf(units))));
}

/** The most a number of tokens could cost: every one at the dearest price a token has, with a search at each call where
 *  searches are priced; `null` with no price of a token. */
export function mostFor(prices: readonly PriceLine[] | null, tokens: number, calls: number): Money | null {
  const lines = (prices ?? []).filter((line) => line.metered !== "search");
  const [first, ...rest] = lines.map((line) => priced(line, tokens));
  const currency = lines[0]?.price.currency;
  if (first === undefined || currency === undefined) return null;
  const searches = (prices ?? []).filter((line) => line.metered === "search").map((line) => priced(line, calls));
  return moneyOf(plus(rest.reduce(most, first), searches.reduce(most, ZERO)), currency);
}
