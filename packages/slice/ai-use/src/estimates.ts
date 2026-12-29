// What a piece of AI work would take: from this copy's own steps where there are enough of the same kind, else from
// what the list measured.
import type { AiPart } from "@civicsmith/found-ai-gate";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import { type Decimal, decimal, isAbove, moneyOf, plus, product, ZERO } from "./money.ts";
import type { Running } from "./running.ts";
import type { ServingAi } from "./serving.ts";
import { AI_CALL, USE_HOLD } from "./tables.ts";
import { LOOK } from "./words.ts";

/** How many of a kind there must be before this copy's own steps are taken for what the next would be, and how many of
 *  the latest are read. */
const ENOUGH = 5;
const LATEST = 20;

type Known = Extract<Catalog.Estimate, { readonly known: true }>;

const spanOf = (counts: readonly number[]): Catalog.Span => ({ low: Math.min(...counts), high: Math.max(...counts) });

/** An estimate from this copy's latest steps of a part by an AI on a plan, asked in the one form, or `null` with too
 *  few. Neither a connection's test nor a look through limited documents is such a step. */
function fromSteps(state: Running, { ai, form }: ServingAi, plan: Catalog.AiPlanId, part: AiPart): Known | null {
  const steps = state.rows(
    sql`SELECT h.hold AS hold, COUNT(*) AS calls, SUM(c.tokens) AS tokens, SUM(c.tokens IS NULL) AS untold, SUM(c.cost IS NULL) AS silent
      FROM ${USE_HOLD} h JOIN ${AI_CALL} c ON c.hold = h.hold
      WHERE h.part = ${part} AND h.ai = ${ai} AND h.plan = ${plan} AND json_extract(h.asked_by, '$[0]') = ${form.adapter.name} AND h.use NOT IN (${"connection_test"}, ${LOOK}) AND h.ended_at IS NOT NULL
      GROUP BY h.hold ORDER BY h.made_ms DESC, h.hold LIMIT ${LATEST}`,
  );
  if (steps.length < ENOUGH) return null;
  // A step any of whose calls stated no tokens says nothing of how many one takes.
  const tokens = steps.filter((step) => Number(step.untold) === 0).map((step) => Number(step.tokens));
  const costs = new Map<string, Decimal[]>();
  for (const step of steps) {
    const sums = new Map<string, Decimal>();
    for (const row of costsUnder(state, String(step.hold)))
      sums.set(
        String(row.currency),
        plus(sums.get(String(row.currency)) ?? decimal(0), product(decimal(String(row.cost)), Number(row.n))),
      );
    for (const [currency, sum] of sums) costs.set(currency, [...(costs.get(currency) ?? []), sum]);
  }
  return {
    known: true,
    from: "own_acts",
    calls: spanOf(steps.map((step) => Number(step.calls))),
    tokens: tokens.length === 0 ? null : spanOf(tokens),
    money: [...costs]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([currency, sums]) => ({
        // A step with nothing in the currency took none of it.
        low: moneyOf(sums.length < steps.length ? decimal(0) : extreme(sums, "low"), currency),
        high: moneyOf(extreme(sums, "high"), currency),
      })),
    callsWithoutMoney: spanOf(steps.map((step) => Number(step.silent))),
  };
}

const costsUnder = (state: Running, hold: string): readonly Row[] =>
  state.rows(
    sql`SELECT currency, cost, COUNT(*) AS n FROM ${AI_CALL} WHERE hold = ${hold} AND cost IS NOT NULL GROUP BY currency, cost`,
  );

const extreme = (sums: readonly Decimal[], end: "low" | "high"): Decimal =>
  sums.reduce((held, one) => (isAbove(one, held) === (end === "high") ? one : held));

/** What one step of a part would take by an AI on a plan. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function estimateFor(
  state: Running,
  catalog: Catalog.CatalogNow,
  view: ServingAi,
  plan: Catalog.AiPlanId,
  part: AiPart,
): Catalog.Estimate {
  const own = fromSteps(state, view, plan, part);
  if (own !== null) return own;
  const typical = view.form.typical[part];
  if (typical === null) return { known: false };
  const money = catalog.plan(plan)?.money === "none" ? null : typical.money;
  return {
    known: true,
    from: "list",
    calls: typical.calls,
    tokens: typical.tokens,
    money: money === null ? [] : [money],
    callsWithoutMoney: money === null ? typical.calls : { low: 0, high: 0 },
  };
}

/** The most one step of a part has typically cost, in one currency or, given `null`, in whichever is known: by this
 *  copy's own steps, else by the list; `null` where neither tells of any. */
export function typicalCost(
  state: Running,
  catalog: Catalog.CatalogNow,
  view: ServingAi,
  plan: Catalog.AiPlanId,
  part: AiPart,
  currency: string | null,
): Catalog.Money | null {
  if (catalog.plan(plan)?.money === "none") return null;
  const listed = view.form.typical[part]?.money ?? null;
  const own = fromSteps(state, view, plan, part)?.money ?? [];
  const span = [...own, ...(listed === null ? [] : [listed])].find(
    ({ high }) => (currency === null || high.currency === currency) && isAbove(decimal(high.amount), ZERO),
  );
  return span?.high ?? null;
}

const sumSpans = (a: Catalog.Span, b: Catalog.Span, times: number): Catalog.Span => ({
  low: a.low + b.low * times,
  high: a.high + b.high * times,
});

/** One estimate for several steps, each taken so many times; money of two currencies stands apart. */
// canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
export function together(steps: readonly { readonly estimate: Known; readonly times: number }[]): Catalog.Estimate {
  if (steps.length === 0) return { known: false };
  const none: Catalog.Span = { low: 0, high: 0 };
  const money = new Map<string, { low: Decimal; high: Decimal }>();
  for (const { estimate, times } of steps)
    for (const { low, high } of estimate.money) {
      const held = money.get(low.currency) ?? { low: decimal(0), high: decimal(0) };
      money.set(low.currency, {
        low: plus(held.low, product(decimal(low.amount), times)),
        high: plus(held.high, product(decimal(high.amount), times)),
      });
    }
  return {
    known: true,
    from: steps.some(({ estimate }) => estimate.from === "list") ? "list" : "own_acts",
    calls: steps.reduce((sum, { estimate, times }) => sumSpans(sum, estimate.calls, times), none),
    // One step whose tokens nobody can tell leaves the sum untold.
    tokens: steps.reduce<Catalog.Span | null>(
      (sum, { estimate, times }) =>
        sum === null || estimate.tokens === null ? null : sumSpans(sum, estimate.tokens, times),
      none,
    ),
    money: [...money]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([currency, { low, high }]) => ({ low: moneyOf(low, currency), high: moneyOf(high, currency) })),
    callsWithoutMoney: steps.reduce(
      (sum, { estimate, times }) => sumSpans(sum, estimate.callsWithoutMoney, times),
      none,
    ),
  };
}
