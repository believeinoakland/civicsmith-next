// What results come to: figures added together with their interval, and how they compare. Pure.
import { compareDecimals, parseDecimal } from "@civicsmith/found-calc";
import type { AiPart, Day, MoneySpan, PartResult, SharedResult, Span, TypicalUse } from "@civicsmith/slice-ai-accounts";
import type { GroupCombined, GroupTried, PartFigures } from "../contract.ts";

/** Says what a part's figures come to by the pass marks, and the limits it passed with. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type Judge = (part: AiPart, figures: PartFigures) => Pick<PartResult, "verdict" | "limits">;

/** The judge while no pass mark is set: no figures pass, and none fail. */
export const noMarksSet: Judge = (_part, { limits }) => ({ verdict: "not_tested", limits });

export const isPass = ({ verdict }: Pick<PartResult, "verdict">): boolean =>
  verdict === "passes" || verdict === "passes_with_limits";

/** The figures of several tests of one part, added group by group, with every limit any of them found. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
export function pooled(tests: readonly PartFigures[]): PartFigures {
  const groups = new Map<string, GroupTried>();
  for (const { group, passed, tried } of tests.flatMap((test) => test.groups)) {
    const held = groups.get(group);
    groups.set(group, { group, passed: passed + (held?.passed ?? 0), tried: tried + (held?.tried ?? 0) });
  }
  return { groups: [...groups.values()], limits: [...new Set(tests.flatMap((test) => test.limits))] };
}

/** The normal deviate of a 95% interval. */
const Z = 1.959964;

/** A share with its Wilson score interval; nothing tried could be any share. */
export function withInterval({ group, passed, tried }: GroupTried): GroupCombined {
  if (tried === 0) return { group, passed, tried, low: 0, high: 1 };
  const share = passed / tried;
  const spread = Z * Math.sqrt((share * (1 - share)) / tried + (Z * Z) / (4 * tried * tried));
  const scale = 1 + (Z * Z) / tried;
  const middle = share + (Z * Z) / (2 * tried);
  // At either end the bound is exact, and arithmetic would leave it a hair off.
  return {
    group,
    passed,
    tried,
    low: passed === 0 ? 0 : (middle - spread) / scale,
    high: passed === tried ? 1 : (middle + spread) / scale,
  };
}

/** Whether two tests of a part share a group on which their intervals do not touch. */
export const areApart = (one: PartFigures, other: PartFigures): boolean =>
  one.groups.map(withInterval).some((mine) => {
    const held = other.groups.find((group) => group.group === mine.group);
    if (held === undefined) return false;
    const theirs = withInterval(held);
    return mine.high < theirs.low || theirs.high < mine.low;
  });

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
