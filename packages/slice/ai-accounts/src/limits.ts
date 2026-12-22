// What an account has used, against each of its limits, and the room steps under way hold. A call's day and month are
// placed when asked. Every amount is an exact decimal, whatever its unit.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Account, servedBy } from "./account.ts";
import type { Catalog } from "./catalog.ts";
import type { Days, Stretch } from "./days.ts";
import { instantOf } from "./days.ts";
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
import { AI_CALL, USE_HOLD } from "./tables.ts";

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

/** What of a limit is used in a stretch of time, by one member or by everyone. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function usedOf(
  state: AiState,
  account: C.AiAccountId,
  limit: C.AccountLimit,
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
            sql`SELECT cost, COUNT(*) AS n FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
              AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND currency = ${currency} GROUP BY cost`,
          ),
        )
      : decimal(
          Number(
            state.row(
              sql`SELECT COUNT(*) AS calls, COALESCE(SUM(tokens), 0) AS tokens FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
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
      sql`SELECT hold, COUNT(*) AS n FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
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
      sql`SELECT * FROM ${USE_HOLD} WHERE account = ${account} AND ended_at IS NULL AND lapses_ms > ${state.nowMs()}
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
    held.account,
    limit,
    days.around(state.nowMs(), limit.per),
    limit.counts === "each_member" ? member : null,
  );
  const top = mostOf(limit.amount);
  const counted = plus(used.known, used.unstatedRoom);
  return { isReached: atLeast(counted, top), free: lessOrZero(lessOrZero(top, counted), used.heldRoom) };
}

/** A limit with what is used of it in the period now, the most any one member has where each is counted apart. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function standingOf(
  state: AiState,
  catalog: Catalog,
  held: Account,
  limit: C.AccountLimit,
  days: Days,
): C.LimitStanding {
  const period = days.around(state.nowMs(), limit.per);
  const unit = unitOf(limit.amount);
  const members: readonly (Actor | null)[] =
    limit.counts === "everyone"
      ? [null]
      : state
          .rows(
            sql`SELECT DISTINCT member FROM ${AI_CALL} WHERE account = ${held.account} AND member IS NOT NULL AND ms >= ${period.begins} AND ms < ${period.ends}`,
          )
          .map((row) => row.member as Actor);
  let top = { known: ZERO, unstated: 0, room: ZERO, total: ZERO };
  for (const member of members) {
    const used = usedOf(state, held.account, limit, period, member);
    const total = plus(used.known, used.unstatedRoom);
    if (isAbove(total, top.total) || (used.unstated > top.unstated && !isAbove(top.total, total)))
      top = { known: used.known, unstated: used.unstated, room: used.unstatedRoom, total };
  }
  return {
    ...limit,
    used: amountOf(top.known, unit),
    unstated: top.unstated === 0 ? null : { calls: top.unstated, counted: amountOf(top.room, unit) },
    measurable: isMeasurable(catalog, held, unit),
    begins: instantOf(period.begins) as Instant,
    ends: instantOf(period.ends) as Instant,
  };
}

export const standingsOf = (state: AiState, catalog: Catalog, held: Account, days: Days): readonly C.LimitStanding[] =>
  held.limits.map((limit) => standingOf(state, catalog, held, limit, days));

/** Whether a standing has reached its limit. */
export const isReached = (standing: C.LimitStanding): boolean =>
  atLeast(
    plus(mostOf(standing.used), standing.unstated === null ? ZERO : mostOf(standing.unstated.counted)),
    mostOf(standing.amount),
  );

/** What tells an account's limits apart. */
export const limitKey = (limit: C.AccountLimit): string =>
  [
    limit.covers,
    limit.counts,
    limit.per,
    limit.does,
    limit.amount.in === "money" ? limit.amount.most.currency : limit.amount.in,
  ].join(" ");
