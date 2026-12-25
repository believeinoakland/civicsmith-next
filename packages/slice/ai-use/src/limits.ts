// What an account has used, against each of its limits, and the room steps under way hold. A call's day and month are
// placed when asked. Every amount is an exact decimal, whatever its unit.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { amountOf, mostOf, type Unit, unitOf } from "./amounts.ts";
import type { Days, Stretch } from "./days.ts";
import { DAY_MS, instantOf } from "./instants.ts";
import { atLeast, type Decimal, decimal, isAbove, lessOrZero, most, plus, product, ZERO } from "./money.ts";
import type { Running } from "./running.ts";
import { AI_CALL, USE_HOLD } from "./tables.ts";

/** A loan as what is used of it is told: only what others than its lender did in the project counts. */
type LoanUsed = Parameters<Awaited<ReturnType<Accounts.UseOfAccounts["used"]>>["loan"]>[1];

export const covers = (limit: Accounts.AccountLimit, use: Accounts.AiUse): boolean =>
  limit.covers === "all" || limit.covers === use;

/** The room a step's hold took, in a unit; `null` in a currency it could not be told in, which no limit in that
 *  currency stood against when the step began. */
const roomIn = (row: Row, unit: Unit): Decimal | null => {
  if (unit === "tokens" || unit === "calls") return decimal(Number(row[unit]));
  return row.currency === unit.currency ? decimal(String(row.money)) : null;
};

/** What was stated of a hold's calls, in a unit. */
function statedUnder(state: Running, hold: string, unit: Unit): Decimal {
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

/** What some calls and steps took in a stretch of time: the sum of what calls stated, in the unit; the holds of those
 *  that stated none, each with how many; and the holds of steps under way, whose room is held whenever they began. */
type Taken = { readonly known: Decimal; readonly silent: readonly Row[]; readonly open: readonly Row[] };

/** What was taken of one account, of all uses or one, by one member or by everyone; and, of an account lent, by others
 *  than its lender in the project's work. */
function takenOf(
  state: Running,
  account: Accounts.AiAccountId,
  unit: Unit,
  { covers: covered, member, lent }: Whose,
  { begins, ends }: Stretch,
): Taken {
  // A filter that does not apply is given as `null`, which its clause passes.
  const use = covered === "all" ? null : covered;
  const currency = typeof unit === "string" ? null : unit.currency;
  const [project, lender] = [lent?.project ?? null, lent?.lender ?? null];
  const known =
    currency !== null
      ? sumCosts(
          state.rows(
            sql`SELECT cost, COUNT(*) AS n FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
              AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND (${project} IS NULL OR hold IN (SELECT hold FROM ${USE_HOLD} WHERE project = ${project} AND account = ${account} AND member <> ${lender})) AND currency = ${currency} GROUP BY cost`,
          ),
        )
      : decimal(
          Number(
            state.row(
              sql`SELECT COUNT(*) AS calls, COALESCE(SUM(tokens), 0) AS tokens FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
                AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND (${project} IS NULL OR hold IN (SELECT hold FROM ${USE_HOLD} WHERE project = ${project} AND account = ${account} AND member <> ${lender}))`,
            )?.[unit === "calls" ? "calls" : "tokens"] ?? 0,
          ),
        );
  const silent =
    unit === "calls"
      ? []
      : state.rows(
          sql`SELECT hold, COUNT(*) AS n FROM ${AI_CALL} WHERE account = ${account} AND ms >= ${begins} AND ms < ${ends}
            AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND (${project} IS NULL OR hold IN (SELECT hold FROM ${USE_HOLD} WHERE project = ${project} AND account = ${account} AND member <> ${lender}))
            AND ((${currency} IS NULL AND tokens IS NULL) OR (${currency} IS NOT NULL AND currency IS NOT ${currency})) GROUP BY hold`,
        );
  const open = state.rows(
    sql`SELECT * FROM ${USE_HOLD} WHERE account = ${account} AND ended_at IS NULL AND lapses_ms > ${state.nowMs()}
      AND (${use} IS NULL OR use = ${use}) AND (${member} IS NULL OR member = ${member}) AND (${project} IS NULL OR (project = ${project} AND member <> ${lender}))`,
  );
  return { known, silent, open };
}
type Whose = {
  readonly covers: Accounts.AccountLimit["covers"];
  readonly member: Actor | null;
  readonly lent: Pick<LoanUsed, "project" | "lender"> | null;
};

/** The same of every account of the copy on one plan together, in money. The plan is each step's own, kept with its
 *  hold. The calls of the stretch are gone through first, whatever they were of, since a plan's steps are without
 *  end. */
function takenOn(state: Running, plan: Catalog.AiPlanId, currency: string, { begins, ends }: Stretch): Taken {
  const known = sumCosts(
    state.rows(
      sql`SELECT c.cost AS cost, COUNT(*) AS n FROM ${AI_CALL} c CROSS JOIN ${USE_HOLD} h ON h.hold = c.hold
        WHERE c.ms >= ${begins} AND c.ms < ${ends} AND h.plan = ${plan} AND c.currency = ${currency} GROUP BY c.cost`,
    ),
  );
  const silent = state.rows(
    sql`SELECT c.hold AS hold, COUNT(*) AS n FROM ${AI_CALL} c CROSS JOIN ${USE_HOLD} h ON h.hold = c.hold
      WHERE c.ms >= ${begins} AND c.ms < ${ends} AND h.plan = ${plan} AND c.currency IS NOT ${currency} GROUP BY c.hold`,
  );
  const open = state.rows(
    sql`SELECT * FROM ${USE_HOLD} WHERE plan = ${plan} AND ended_at IS NULL AND lapses_ms > ${state.nowMs()}`,
  );
  return { known, silent, open };
}

/** What of a limit is used. */
// canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
function usedOf(state: Running, amount: Accounts.Amount, { known, silent, open }: Taken): Used {
  const unit = unitOf(amount);
  let unstated = 0;
  let unstatedRoom = ZERO;
  // What nobody can tell the room of takes all that is left, as it would have had the limit stood when it began.
  const left = (): Decimal => lessOrZero(mostOf(amount), plus(known, unstatedRoom));
  let isUntold = false;
  const quiet = new Set<string>();
  for (const row of silent) {
    quiet.add(String(row.hold));
    unstated += Number(row.n);
    const held = state.row(sql`SELECT * FROM ${USE_HOLD} WHERE hold = ${row.hold ?? null}`);
    const room = held === null ? ZERO : roomLeft(state, held, unit);
    if (room === null) isUntold = true;
    else unstatedRoom = plus(unstatedRoom, room);
  }
  if (isUntold) unstatedRoom = plus(unstatedRoom, left());
  const heldRoom = open
    .filter((row) => !quiet.has(String(row.hold)))
    .reduce<Decimal>((sum, row) => {
      const room = roomLeft(state, row, unit);
      return room === null ? most(sum, left()) : plus(sum, room);
    }, ZERO);
  return { known, unstated, unstatedRoom, heldRoom };
}

/** What of a step's room its calls have not stated they used, or `null` where its room cannot be told. */
function roomLeft(state: Running, hold: Row, unit: Unit): Decimal | null {
  const room = roomIn(hold, unit);
  return room === null ? null : lessOrZero(room, statedUnder(state, String(hold.hold), unit));
}

/** How a limit stands for some work now: whether it is reached, and what of it no step holds. */
export type Against = { readonly isReached: boolean; readonly free: Decimal };

const standsAt = (amount: Accounts.Amount, { known, unstatedRoom, heldRoom }: Used): Against => {
  const top = mostOf(amount);
  const counted = plus(known, unstatedRoom);
  return { isReached: atLeast(counted, top), free: lessOrZero(lessOrZero(top, counted), heldRoom) };
};

const shownAs = ({ known, unstated, unstatedRoom }: Used, unit: Unit): Accounts.LimitUsed => ({
  used: amountOf(known, unit),
  unstated: unstated === 0 ? null : { calls: unstated, counted: amountOf(unstatedRoom, unit) },
});

/** Whether what is used of a limit reaches it. */
export const isReached = (
  { amount }: Pick<Accounts.AccountLimit, "amount">,
  { used, unstated }: Accounts.LimitUsed,
): boolean => atLeast(plus(mostOf(used), unstated === null ? ZERO : mostOf(unstated.counted)), mostOf(amount));

// ---- an account's own limits ----

/** What is used of a limit in a period, by one member or by everyone. */
function limitUsed(
  state: Running,
  account: Accounts.AiAccountId,
  { covers, amount }: Accounts.AccountLimit,
  period: Stretch,
  member: Actor | null,
): Used {
  return usedOf(state, amount, takenOf(state, account, unitOf(amount), { covers, member, lent: null }, period));
}

export const against = (
  state: Running,
  account: Accounts.AiAccountId,
  limit: Accounts.AccountLimit,
  days: Days,
  member: Actor | null,
): Against => {
  const period = days.around(state.nowMs(), limit.per);
  return standsAt(
    limit.amount,
    limitUsed(state, account, limit, period, limit.counts === "each_member" ? member : null),
  );
};

/** What is used of a limit in the period now: by everyone, or by each member who used the account, with the most any
 *  one has. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export function useOfLimit(
  state: Running,
  account: Accounts.AiAccountId,
  limit: Accounts.AccountLimit,
  days: Days,
): Accounts.LimitUse {
  const period = days.around(state.nowMs(), limit.per);
  const unit = unitOf(limit.amount);
  const stretch = { begins: instantOf(period.begins), ends: instantOf(period.ends) };
  if (limit.counts === "everyone")
    return { ...stretch, ...shownAs(limitUsed(state, account, limit, period, null), unit), byMember: null };
  const each = state
    .rows(
      sql`SELECT DISTINCT member FROM ${AI_CALL} WHERE account = ${account} AND member IS NOT NULL AND ms >= ${period.begins} AND ms < ${period.ends} ORDER BY member`,
    )
    .map((row) => {
      const member = row.member as Actor;
      return { member, used: limitUsed(state, account, limit, period, member) };
    });
  const nobodys: Used = { known: ZERO, unstated: 0, unstatedRoom: ZERO, heldRoom: ZERO };
  const top = each.reduce<Used>((held, { used }) => {
    const [one, other] = [totalOf(used), totalOf(held)];
    return isAbove(one, other) || (used.unstated > held.unstated && !isAbove(other, one)) ? used : held;
  }, nobodys);
  return {
    ...stretch,
    ...shownAs(top, unit),
    byMember: each.map(({ member, used }) => ({ member, ...shownAs(used, unit) })),
  };
}

const totalOf = ({ known, unstatedRoom }: Used): Decimal => plus(known, unstatedRoom);

/** A member's budgets on an account: the limits on each member's use that stop it, with what is left of each to
 *  them. */
// canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
export const budgetsOf = (
  state: Running,
  { line: { account }, limits }: Accounts.AccountToPay,
  days: Days,
  member: Actor,
): readonly C.MyBudget[] =>
  limits
    .filter((limit) => limit.counts === "each_member" && limit.does === "stop")
    .map(({ measurable, ...limit }) => {
      const unit = unitOf(limit.amount);
      const period = days.around(state.nowMs(), limit.per);
      const used = limitUsed(state, account, limit, period, member);
      // Where nothing can measure a budget any more it lets nothing through, so nothing of it is left.
      const left = measurable ? lessOrZero(mostOf(limit.amount), totalOf(used)) : ZERO;
      return { account, limit, ...shownAs(used, unit), left: amountOf(left, unit), ends: instantOf(period.ends) };
    });

// ---- a plan's free amount ----

/** The day the provider counts by, whatever the team's own zone. */
const utcDayOf = (ms: number): Stretch => {
  const begins = Math.floor(ms / DAY_MS) * DAY_MS;
  return { begins, ends: begins + DAY_MS };
};

// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
function freeUsed(state: Running, plan: Catalog.AiPlanId, given: Catalog.Money) {
  const day = utcDayOf(state.nowMs());
  const amount: Accounts.Amount = { in: "money", most: given };
  return { amount, day, used: usedOf(state, amount, takenOn(state, plan, given.currency, day)) };
}

/** How a plan's free amount stands for an account that may use no more than that, and until when. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export function againstFree(
  state: Running,
  plan: Catalog.AiPlanId,
  given: Catalog.Money,
): Against & { readonly until: Instant } {
  const { amount, day, used } = freeUsed(state, plan, given);
  return { ...standsAt(amount, used), until: instantOf(day.ends) };
}

/** What is used of a plan's free amount today, as it is answered. */
export function useOfFree(state: Running, plan: Catalog.AiPlanId, given: Catalog.Money) {
  const { amount, day, used } = freeUsed(state, plan, given);
  return { ...shownAs(used, unitOf(amount)), ends: instantOf(day.ends) };
}

// ---- an account lent ----

/** What teammates used of an account in a project it is lent to, in the loan's period now. */
function lentUsed(state: Running, account: Accounts.AiAccountId, { limit, ...lent }: LoanUsed, days: Days) {
  const period = days.around(state.nowMs(), limit.per);
  const whose: Whose = { covers: "all", member: null, lent };
  return { period, used: usedOf(state, limit.amount, takenOf(state, account, unitOf(limit.amount), whose, period)) };
}

/** How a loan's limit stands for a teammate's work now. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export const againstLoan = (state: Running, account: Accounts.AiAccountId, loan: LoanUsed, days: Days): Against =>
  standsAt(loan.limit.amount, lentUsed(state, account, loan, days).used);

/** What is used of a loan's limit, as it is answered. */
export function useOfLoan(state: Running, account: Accounts.AiAccountId, loan: LoanUsed, days: Days) {
  const { period, used } = lentUsed(state, account, loan, days);
  return { ...shownAs(used, unitOf(loan.limit.amount)), ends: instantOf(period.ends) };
}
