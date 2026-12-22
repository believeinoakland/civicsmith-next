// What the standard jobs of several tests come to together, and how long a result counts. Pure.
import { compareDecimals, parseDecimal } from "@civicsmith/found-calc";
import type { Day, MoneySpan, SharedResult, Span, TypicalUse } from "@civicsmith/slice-ai-accounts";

const across = (spans: readonly Span[]): Span => ({
  low: Math.min(...spans.map((span) => span.low)),
  high: Math.max(...spans.map((span) => span.high)),
});

const isBelow = (one: string, other: string): boolean => {
  const [a, b] = [parseDecimal(one), parseDecimal(other)];
  if (a === null || b === null) throw new TypeError("ai-list: an amount is not a plain decimal");
  return compareDecimals(a, b) < 0;
};

/** The range over several, or `null` where one is not known or two are of different currencies. */
function acrossMoney(spans: readonly (MoneySpan | null)[]): MoneySpan | null {
  const [first, ...rest] = spans;
  let held = first ?? null;
  for (const span of rest) {
    if (held === null || span === null || span.low.currency !== held.low.currency) return null;
    held = {
      low: isBelow(span.low.amount, held.low.amount) ? span.low : held.low,
      high: isBelow(held.high.amount, span.high.amount) ? span.high : held.high,
    };
  }
  return held;
}

const typicalAcross = (uses: readonly TypicalUse[]): TypicalUse => ({
  calls: across(uses.map((use) => use.calls)),
  tokens: across(uses.map((use) => use.tokens)),
  money: acrossMoney(uses.map((use) => use.money)),
  over: uses.reduce((sum, use) => sum + use.over, 0),
});

/** The standard jobs of several tests, each job's ranges over all of them. */
export function jobsAcross(tests: readonly SharedResult["jobs"][]): SharedResult["jobs"] {
  const jobs = new Map<string, SharedResult["jobs"][number][]>();
  for (const job of tests.flat()) jobs.set(job.job, [...(jobs.get(job.job) ?? []), job]);
  return [...jobs].map(([job, held]) => ({
    job,
    seconds: across(held.map((one) => one.seconds)),
    typical: typicalAcross(held.map((one) => one.typical)),
  }));
}

/** The first day on which a result no longer counts: six months on, or the last day of a month too short to have it. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export function endsCounting(tested: Day): Day {
  const [year = 0, month = 0, date = 0] = tested.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + 6, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(date, last.getUTCDate())))
    .toISOString()
    .slice(0, 10) as Day;
}
