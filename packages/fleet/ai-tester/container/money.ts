// What a call costs by the prices stated, and what is left under the ceiling.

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
import type { Money, PriceLine, UseTotals } from "../contract.ts";

/** Far below the smallest amount of any currency. */
const PLACES = 18;

function decimal(text: string): Decimal {
  const read = parseDecimal(text);
  if (read === null) throw new TypeError("ai-tester: an amount is not a plain decimal");
  return read;
}
const ZERO = decimal("0");
const figure = (value: string): Figure => ({ value, sign: "+", precision: "exact" });
const valueOf = (answer: object): string => {
  if (!("value" in answer) || typeof answer.value !== "string")
    throw new TypeError("ai-tester: an amount could not be worked out");
  return answer.value;
};
const priced = ({ price, units }: PriceLine, count: number): Decimal =>
  decimal(
    valueOf(
      divide(figure(valueOf(multiply(figure(price.amount), figure(String(count))))), figure(String(units)), {
        places: PLACES,
        mode: "half_up",
      }),
    ),
  );
const plus = (amounts: readonly Decimal[]): Decimal => amounts.reduce(addDecimals, ZERO);

function plain(amount: Decimal): string {
  const written = decimalText(amount);
  return written.includes(".") ? written.replace(/\.?0+$/, "") : written;
}

/** Prices known to hold for what is sent and what is written, in one currency. */
class Prices {
  readonly #lines: readonly PriceLine[];

  constructor(lines: readonly PriceLine[]) {
    this.#lines = lines;
  }

  /** The price that holds with that many tokens sent. What has none of its own is priced as what is sent; and what is
   *  written to a cache for long, first as what is written to one. */
  #line(metered: string, sent: number): PriceLine {
    const [line] = this.#lines
      .filter((one) => one.metered === metered && (one.aboveInput === null || sent > one.aboveInput))
      .sort((a, b) => (b.aboveInput ?? -1) - (a.aboveInput ?? -1));
    if (line !== undefined) return line;
    if (metered === "input" || metered === "output") throw new TypeError("ai-tester: a price is missing");
    return this.#line(metered === "cache_write_long" ? "cache_write" : "input", sent);
  }

  costOf(usage: Usage): Decimal | null {
    const { input, cacheRead, cacheWrite, cacheWriteLong, output } = usage;
    if (input === null || output === null) return null;
    const sent = sentOf(usage);
    return plus([
      priced(this.#line("input", sent), input),
      priced(this.#line("cache_read", sent), cacheRead),
      priced(this.#line("cache_write", sent), cacheWrite),
      priced(this.#line("cache_write_long", sent), cacheWriteLong),
      priced(this.#line("output", sent), output),
    ]);
  }

  /** The most a call can cost that sends and writes no more than that: each at the dearest price there may be. */
  most(input: number, output: number): Decimal {
    const dearest = (among: readonly string[], count: number): Decimal =>
      this.#lines
        .filter((line) => among.includes(line.metered) && (line.aboveInput ?? -1) < input)
        .map((line) => priced(line, count))
        .reduce((a, b) => (compareDecimals(a, b) < 0 ? b : a), ZERO);
    return plus([
      dearest(["input", "cache_read", "cache_write", "cache_write_long"], input),
      dearest(["output"], output),
    ]);
  }
}

/** Room held for a call under way. */
export type Held = { readonly most: Decimal };

/** The tokens of one call. `input` is what was sent and neither read from a cache nor written to one; `cacheWriteLong`
 *  is what was written to be kept there for long, and none of `cacheWrite`; `null` is what was not stated. */
export type Usage = {
  readonly input: number | null;
  readonly cacheRead: number;
  readonly cacheWrite: number;
  readonly cacheWriteLong: number;
  readonly output: number | null;
};

/** All the tokens that a call is known to have sent. */
export const sentOf = ({ input, cacheRead, cacheWrite, cacheWriteLong }: Usage): number =>
  (input ?? 0) + cacheRead + cacheWrite + cacheWriteLong;

export class Purse {
  readonly #ceiling: Decimal;
  readonly #currency: string;
  readonly #prices: Prices;
  readonly #held = new Set<Held>();
  /** The most that calls whose cost was not stated can have come to. */
  #unknown = ZERO;
  #spent = ZERO;
  #settled: (() => void)[] = [];
  #totals: Omit<UseTotals, "money"> = { calls: 0, tokens: 0, callsWithoutTokens: 0, callsWithoutMoney: 0 };

  constructor(ceiling: Money, lines: readonly PriceLine[]) {
    this.#ceiling = decimal(ceiling.amount);
    this.#currency = ceiling.currency;
    this.#prices = new Prices(lines);
  }

  /** Holds room for a call at the most it can cost, waiting for calls under way where they may leave enough; `null`
   *  where they could not. */
  async hold(input: number, output: number): Promise<Held | null> {
    const held: Held = { most: this.#prices.most(input, output) };
    for (;;) {
      const all = plus([this.#spent, this.#unknown, held.most, ...[...this.#held].map(({ most }) => most)]);
      if (compareDecimals(all, this.#ceiling) <= 0) {
        this.#held.add(held);
        return held;
      }
      if (this.#held.size === 0) return null;
      await new Promise<void>((resolve) => this.#settled.push(resolve));
    }
  }

  /** Gives the room back, and counts the call: by what it used, by the most where that is not known, or not at all where
   *  it was not charged. */
  settle(held: Held, used: Usage | "unknown" | "not_charged"): void {
    this.#held.delete(held);
    if (used !== "not_charged") this.#count(held, used === "unknown" ? null : used);
    for (const go of this.#settled.splice(0)) go();
  }

  #count({ most }: Held, usage: Usage | null): void {
    const cost = usage === null ? null : this.#prices.costOf(usage);
    const isStated = usage !== null && usage.input !== null && usage.output !== null;
    if (cost === null) this.#unknown = addDecimals(this.#unknown, most);
    else this.#spent = addDecimals(this.#spent, cost);
    const { calls, tokens, callsWithoutTokens, callsWithoutMoney } = this.#totals;
    const used = usage === null ? 0 : sentOf(usage) + (usage.output ?? 0);
    this.#totals = {
      calls: calls + 1,
      tokens: tokens + used,
      callsWithoutTokens: callsWithoutTokens + (isStated ? 0 : 1),
      callsWithoutMoney: callsWithoutMoney + (cost === null ? 1 : 0),
    };
  }

  /** What is spent. A call under way may be charged, and what it uses is not known yet. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  totals(): UseTotals {
    const { calls, tokens, callsWithoutTokens, callsWithoutMoney } = this.#totals;
    const underWay = this.#held.size;
    return {
      calls: calls + underWay,
      tokens,
      callsWithoutTokens: callsWithoutTokens + underWay,
      money: calls === callsWithoutMoney ? [] : [{ amount: plain(this.#spent), currency: this.#currency }],
      callsWithoutMoney: callsWithoutMoney + underWay,
    };
  }
}
