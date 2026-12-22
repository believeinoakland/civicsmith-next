// What an account has used, against each of its limits, and the room steps under way hold. A call's day and month are
// placed when asked. Every amount is an exact decimal, whatever its unit.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Account, servedBy } from "./account.ts";
import type { Catalog } from "./catalog.ts";
import type { Days, Stretch } from "./days.ts";
import { DAY_MS, instantOf } from "./days.ts";
import {
  atLeast,
  type Decimal,
  decimal,
  isAbove,
  lessOrZero,
  moneyOf,
  most,
  plain,
  plus,
  product,
  ZERO,
} from "./money.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, AI_CALL, USE_HOLD } from "./tables.ts";

/** What a limit is counted in: tokens, calls, or one currency. */
type Unit = "tokens" | "calls" | { readonly currency: string };

export const unitOf = (amount: C.Amount): Unit =>
  amount.in === "money" ? { currency: amount.most.currency } : amount.in;
export const mostOf = (amount: C.Amount): Decimal => decimal(amount.in === "money" ? amount.most.amount : amount.most);

const amountOf = (value: Decimal, unit: Unit): C.Amount =>
  typeof unit === "string"
    ? { in: unit, most: Number(plain(value)) }
    : { in: "money", most: moneyOf(value, unit.currency) };

export const covers = (limit: C.AccountLimit, use: C.AiUse): boolean => limit.covers === "all" || limit.covers === use;

/** The currencies an account's use can be priced in. */
function currencies(catalog: Catalog, held: Account): ReadonlySet<string> {
  const found = new Set<string>();
  for (const view of servedBy(catalog, held))
    for (const line of view.prices(held.plan) ?? []) found.add(line.price.currency);
  return found;
}

/** Whether what an account spends can be told in a currency: its AIs' prices are all in it, or none has a price and its
 *  plan reports what each call cost. One AI priced in another would have its amounts held and shown as this one's. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function isMeasurable(catalog: Catalog, held: Account, unit: Unit): boolean {
  if (typeof unit === "string") return true;
  const plan = catalog.plan(held.plan);
  if (plan === null || plan.money === "none") return false;
  const priced = currencies(catalog, held);
  return priced.size === 0 ? plan.money === "reported" : priced.size === 1 && priced.has(unit.currency);
}

/** The room a step's hold took, in a unit; `null` in a currency it could not be told in, which no limit in that
 *  currency stood against when the step began. */
const roomIn = (row: Row, unit: Unit): Decimal | null => {
  if (unit === "tokens" || unit === "calls") return decimal(Number(row[unit]));
  return row.currency === unit.currency ? decimal(String(row.money)) : null;
};

/** What was stated of a hold's calls, in a unit. */
function statedUnder(state: AiState, hold: string, unit: Unit): Decimal {
  if (unit === "calls")
    return decimal(Number(state.row(sql`SELECT COUNT(*) AS n FROM ${AI_CALL} WHERE hold = ${hold}`)?.n ?? 0));
  if (unit === "tokens")
    return decimal(
      Number(state.row(sql`SELECT COALESCE(SUM(tokens), 0) AS n FROM ${AI_CALL} WHERE hold = ${hold}`)?.n ?? 0),
    );
  return sumCosts(
    state.rows(
      sql`SELECT cost, COUNT(*) AS n FROM ${AI_CALL} WHERE hold = ${hold} AND currency = ${unit.currency} GROUP BY cost`,
    ),
  );
}

const sumCosts = (rows: readonly Row[]): Decimal =>
  rows.reduce<Decimal>((sum, row) => plus(sum, product(decimal(String(row.cost)), Number(row.n))), ZERO);

type Used = {
  /** What is known to have been used. */
  readonly known: Decimal;
  /** How many calls did not state it, and the room of their steps that counts in its place. */
  readonly unstated: number;
  readonly unstatedRoom: Decimal;
  /** The room steps under way still hold, but for those already counted so. */
  readonly heldRoom: Decimal;
};

/** Whose use is added up: one account's, or that of every account on one plan. */
type Whose = { readonly account?: C.AiAccountId | null; readonly plan?: C.AiPlanId | null };

/** What of a limit is used in a stretch of time, by one member or by everyone. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function usedOf(
  state: AiState,
  { account = null, plan = null }: Whose,
  limit: Pick<C.AccountLimit, "covers" | "amount">,
  { begins, ends }: Stretch,
  member: Actor | null,
): Used {
  const unit = unitOf(limit.amount);
  // A filter that does not apply is given as `null`, which its clause passes.
  const use = limit.covers === "all" ? null : limit.covers;
  const currency = typeof unit === "string" ? null : unit.currency;
  const known =
    currency !== null
      ? sumCosts(
          state.rows(
            sql`SELECT cost, COUNT(*) AS n FROM ${AI_CALL} WHERE account IN (SELECT account FROM ${ACCOUNT} WHERE account = ${account} OR plan = ${plan}) AND ms >= ${begins} AND ms < ${ends}
              AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND currency = ${currency} GROUP BY cost`,
          ),
        )
      : decimal(
          Number(
            state.row(
              sql`SELECT COUNT(*) AS calls, COALESCE(SUM(tokens), 0) AS tokens FROM ${AI_CALL} WHERE account IN (SELECT account FROM ${ACCOUNT} WHERE account = ${account} OR plan = ${plan}) AND ms >= ${begins} AND ms < ${ends}
                AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member})`,
            )?.[unit === "calls" ? "calls" : "tokens"] ?? 0,
          ),
        );

  let unstated = 0;
  // What nobody can tell the room of takes all that is left, as it would have had the limit stood when it began.
  const left = (): Decimal => lessOrZero(mostOf(limit.amount), plus(known, unstatedRoom));
  let unstatedRoom = ZERO;
  let isUntold = false;
  const silent = new Set<string>();
  if (unit !== "calls")
    for (const row of state.rows(
      sql`SELECT hold, COUNT(*) AS n FROM ${AI_CALL} WHERE account IN (SELECT account FROM ${ACCOUNT} WHERE account = ${account} OR plan = ${plan}) AND ms >= ${begins} AND ms < ${ends}
        AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member})
        AND ((${currency} IS NULL AND tokens IS NULL) OR (${currency} IS NOT NULL AND currency IS NOT ${currency})) GROUP BY hold`,
    )) {
      silent.add(String(row.hold));
      unstated += Number(row.n);
      const held = state.row(sql`SELECT * FROM ${USE_HOLD} WHERE hold = ${row.hold ?? null}`);
      const room = held === null ? ZERO : roomLeft(state, held, unit);
      if (room === null) isUntold = true;
      else unstatedRoom = plus(unstatedRoom, room);
    }
  if (isUntold) unstatedRoom = plus(unstatedRoom, left());
  const heldRoom = state
    .rows(
      sql`SELECT * FROM ${USE_HOLD} WHERE account IN (SELECT account FROM ${ACCOUNT} WHERE account = ${account} OR plan = ${plan}) AND ended_at IS NULL AND lapses_ms > ${state.nowMs()}
        AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member})`,
    )
    .filter((row) => !silent.has(String(row.hold)))
    .reduce<Decimal>((sum, row) => {
      const room = roomLeft(state, row, unit);
      return room === null ? most(sum, left()) : plus(sum, room);
    }, ZERO);
  return { known, unstated, unstatedRoom, heldRoom };
}

/** What of a step's room its calls have not stated they used, or `null` where its room cannot be told. */
function roomLeft(state: AiState, hold: Row, unit: Unit): Decimal | null {
  const room = roomIn(hold, unit);
  return room === null ? null : lessOrZero(room, statedUnder(state, String(hold.hold), unit));
}

/** How a limit stands for some work now: whether it is reached, and what of it no step holds. */
export type Against = { readonly isReached: boolean; readonly free: Decimal };

export function against(
  state: AiState,
  held: Account,
  limit: C.AccountLimit,
  days: Days,
  member: Actor | null,
): Against {
  const used = usedOf(
    state,
    { account: held.account },
    limit,
    days.around(state.nowMs(), limit.per),
    limit.counts === "each_member" ? member : null,
  );
  const top = mostOf(limit.amount);
  const counted = plus(used.known, used.unstatedRoom);
  return { isReached: atLeast(counted, top), free: lessOrZero(lessOrZero(top, counted), used.heldRoom) };
}

/** What is used of a limit in a period, by one member or by everyone, as it is answered. */
function usedAs(
  state: AiState,
  held: Account,
  limit: C.AccountLimit,
  period: Stretch,
  member: Actor | null,
): { readonly used: C.LimitUsed; readonly total: Decimal } {
  const unit = unitOf(limit.amount);
  const { known, unstated, unstatedRoom } = usedOf(state, { account: held.account }, limit, period, member);
  return {
    used: {
      used: amountOf(known, unit),
      unstated: unstated === 0 ? null : { calls: unstated, counted: amountOf(unstatedRoom, unit) },
    },
    total: plus(known, unstatedRoom),
  };
}

/** A limit with what is used of it in the period now: by everyone, or by each member who used the account, with the
 *  most any one has. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
function standingOf(
  state: AiState,
  catalog: Catalog,
  held: Account,
  limit: C.AccountLimit,
  days: Days,
): C.LimitStanding {
  const period = days.around(state.nowMs(), limit.per);
  const unit = unitOf(limit.amount);
  const common = {
    ...limit,
    measurable: isMeasurable(catalog, held, unit),
    begins: instantOf(period.begins) as Instant,
    ends: instantOf(period.ends) as Instant,
  };
  if (limit.counts === "everyone")
    return { ...common, ...usedAs(state, held, limit, period, null).used, byMember: null };
  const each = state
    .rows(
      sql`SELECT DISTINCT member FROM ${AI_CALL} WHERE account = ${held.account} AND member IS NOT NULL AND ms >= ${period.begins} AND ms < ${period.ends} ORDER BY member`,
    )
    .map((row) => ({ member: row.member as Actor, ...usedAs(state, held, limit, period, row.member as Actor) }));
  const nobodys: C.LimitUsed = { used: amountOf(ZERO, unit), unstated: null };
  const top = each.reduce<{ readonly used: C.LimitUsed; readonly total: Decimal }>(
    (most, one) => {
      const isUntold = (one.used.unstated?.calls ?? 0) > (most.used.unstated?.calls ?? 0);
      return isAbove(one.total, most.total) || (isUntold && !isAbove(most.total, one.total)) ? one : most;
    },
    { used: nobodys, total: ZERO },
  );
  return { ...common, ...top.used, byMember: each.map(({ member, used }) => ({ member, ...used })) };
}

export const standingsOf = (state: AiState, catalog: Catalog, held: Account, days: Days): readonly C.LimitStanding[] =>
  held.limits.map((limit) => standingOf(state, catalog, held, limit, days));

// ---- a provider's free amount ----

/** The day the provider counts by, whatever the team's own zone. */
const utcDayOf = (ms: number): Stretch => {
  const begins = Math.floor(ms / DAY_MS) * DAY_MS;
  return { begins, ends: begins + DAY_MS };
};

/** Whether a limit is one that lets an account be paid for: no use of the account goes past it. */
export const isWhole = (limit: C.AccountLimit): boolean =>
  limit.covers === "all" && limit.counts === "everyone" && limit.does === "stop" && limit.amount.in === "money";

/** What the plan of an account gives for nothing each day, with what is used of it, or `null` where it gives none. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
function freeUsed(state: AiState, catalog: Catalog, held: Account) {
  const fact = catalog.plan(held.plan)?.freeEachDay ?? null;
  if (fact === null || !fact.known) return null;
  const most = fact.value;
  const amount: C.Amount = { in: "money", most };
  const day = utcDayOf(state.nowMs());
  return { most, day, used: usedOf(state, { plan: held.plan }, { covers: "all", amount }, day, null) };
}

const goesPast = (held: Account): boolean => held.paysPastFree !== null && held.limits.some(isWhole);

/** What is left of the free amount where that is all an account may use, as a limit stands; `null` where nothing holds
 *  it to that. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export function freeLeft(
  state: AiState,
  catalog: Catalog,
  held: Account,
): (Against & { readonly currency: string; readonly until: Instant }) | null {
  const free = goesPast(held) ? null : freeUsed(state, catalog, held);
  if (free === null) return null;
  const { most, day, used } = free;
  const top = decimal(most.amount);
  const counted = plus(used.known, used.unstatedRoom);
  return {
    isReached: atLeast(counted, top),
    free: lessOrZero(lessOrZero(top, counted), used.heldRoom),
    currency: most.currency,
    until: instantOf(day.ends),
  };
}

/** The free amount of an account as it is answered. */
export function freeOf(state: AiState, catalog: Catalog, held: Account): C.FreeAmount | null {
  const free = freeUsed(state, catalog, held);
  if (free === null) return null;
  const { most, day, used } = free;
  const { known, unstated, unstatedRoom } = used;
  const unit = { currency: most.currency };
  return {
    most,
    used: amountOf(known, unit),
    unstated: unstated === 0 ? null : { calls: unstated, counted: amountOf(unstatedRoom, unit) },
    ends: instantOf(day.ends),
    agreed: held.paysPastFree,
    goesPast: goesPast(held),
  };
}

/** A member's budgets on an account: the limits on each member's use that stop it, with what is left of each to
 *  them. */
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export const budgetsOf = (
  state: AiState,
  catalog: Catalog,
  held: Account,
  days: Days,
  member: Actor,
): readonly C.MyBudget[] =>
  held.limits
    .filter((limit) => limit.counts === "each_member" && limit.does === "stop")
    .map((limit) => {
      const unit = unitOf(limit.amount);
      const period = days.around(state.nowMs(), limit.per);
      const { used, total } = usedAs(state, held, limit, period, member);
      // Where nothing can measure a budget any more it lets nothing through, so nothing of it is left.
      const left = isMeasurable(catalog, held, unit) ? lessOrZero(mostOf(limit.amount), total) : ZERO;
      return {
        account: held.account,
        limit,
        ...used,
        left: amountOf(left, unit),
        ends: instantOf(period.ends) as Instant,
      };
    });

/** Whether what is used of a limit reaches it. */
export const isReached = ({ amount }: C.AccountLimit, { used, unstated }: C.LimitUsed): boolean =>
  atLeast(plus(mostOf(used), unstated === null ? ZERO : mostOf(unstated.counted)), mostOf(amount));

/** What tells an account's limits apart. */
export const limitKey = (limit: C.AccountLimit): string =>
  [
    limit.covers,
    limit.counts,
    limit.per,
    limit.does,
    limit.amount.in === "money" ? limit.amount.most.currency : limit.amount.in,
  ].join(" ");
