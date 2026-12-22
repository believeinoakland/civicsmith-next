// What one piece of work of each part took, from what a test measured. Pure.
import type { ResultGiven } from "@civicsmith/dist-ai-list";
import type { PriceLine } from "@civicsmith/fleet-ai-tester";
import { AI_PARTS, type AiPart, type Measure, type Run } from "@civicsmith/found-ai-gate";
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
import type { MoneySpan, TypicalUse } from "@civicsmith/slice-ai-accounts";

/** Far below the smallest amount of any currency. */
const PLACES = 18;
const figure = (value: string): Figure => ({ value, sign: "+", precision: "exact" });
const must = <T>(value: T | null | undefined): T => {
  if (value === null || value === undefined) throw new TypeError("ai-scorer: an amount could not be worked out");
  return value;
};
const valueOf = (answer: object): string => must("value" in answer ? (answer.value as string) : null);
const priced = ({ price, units }: PriceLine, count: number): Decimal => {
  const product = figure(valueOf(multiply(figure(price.amount), figure(String(count)))));
  return must(parseDecimal(valueOf(divide(product, figure(String(units)), { places: PLACES, mode: "half_up" }))));
};
const plain = (amount: Decimal): string => {
  const text = decimalText(amount);
  return text.includes(".") ? text.replace(/\.?0+$/, "") : text;
};

/** What an asking cost at the prices given, `null` where a reply does not say what it used. A reply says nothing of what
 *  was read from a cache, so all it was sent is taken at the full price. */
function costOf({ replies }: Run, prices: readonly PriceLine[]): Decimal | null {
  let sum = must(parseDecimal("0"));
  for (const { input, output } of replies) {
    if (input === null || output === null) return null;
    const line = (metered: string): PriceLine | undefined =>
      prices
        .filter((one) => one.metered === metered && (one.aboveInput === null || input > one.aboveInput))
        .sort((a, b) => (b.aboveInput ?? -1) - (a.aboveInput ?? -1))[0];
    const [read, wrote] = [line("input"), line("output")];
    if (read === undefined || wrote === undefined) return null;
    sum = addDecimals(sum, addDecimals(priced(read, input), priced(wrote, output)));
  }
  return sum;
}

function moneyOf(runs: readonly Run[], prices: readonly PriceLine[] | null): MoneySpan | null {
  const currency = prices?.[0]?.price.currency;
  if (prices === null || currency === undefined) return null;
  const costs = runs.map((run) => costOf(run, prices));
  let [low = null] = costs;
  let high = low;
  for (const cost of costs) {
    if (cost === null || low === null || high === null) return null;
    if (compareDecimals(cost, low) < 0) low = cost;
    if (compareDecimals(cost, high) > 0) high = cost;
  }
  return low === null || high === null
    ? null
    : { low: { amount: plain(low), currency }, high: { amount: plain(high), currency } };
}

/** Takes what was measured, the askings with the part each is of, or `null` where they were not handed on, and the
 *  prices, `null` where none are known; and returns what one asking of each part took, and the same as standard jobs, one
 *  for each part by its name, with the seconds each took. A part whose replies did not say is left out. */
// canon:npzxaq — Results other teams sent
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function usesOf(
  { parts }: Measure,
  asked: { readonly runs: readonly Run[]; readonly partOf: (item: string) => AiPart | null } | null,
  prices: readonly PriceLine[] | null,
): Pick<ResultGiven, "jobs" | "typical"> {
  const useOf = (part: AiPart): TypicalUse | null => {
    const took = parts[part]?.took;
    if (took === undefined || took.over === 0 || took.calls === null || took.tokens === null) return null;
    const { over, calls, tokens } = took;
    const ran = asked?.runs.filter(
      ({ item, cut, replies }) => cut === null && replies.length > 0 && asked.partOf(item) === part,
    );
    return { calls, tokens, money: moneyOf(ran ?? [], prices), over };
  };
  const uses = AI_PARTS.map((part) => [part, useOf(part)] as const);
  return {
    typical: Object.fromEntries(uses) as ResultGiven["typical"],
    jobs: uses.flatMap(([part, typical]) => {
      const ms = parts[part]?.took.ms ?? null;
      if (typical === null || ms === null) return [];
      return [{ job: part, seconds: { low: Math.floor(ms.low / 1000), high: Math.ceil(ms.high / 1000) }, typical }];
    }),
  };
}
