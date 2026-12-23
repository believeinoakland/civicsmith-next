// A member's own API account lent to a project: lending and ending it, whether it stands now, and what is left of its
// limit to teammates.
import type { PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accountToSet, answered, wake } from "./access.ts";
import { type Account, liveAccount, ownersList, putLast } from "./account.ts";
import { catalogNow } from "./catalog.ts";
import { isMeasurable, isOneCurrency, isWellFormed, unitOf } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { sealForLoans } from "./outside.ts";
import { memberOf, placeIn } from "./owners.ts";
import { putChange } from "./settings.ts";
import { type AiState, json, type Put } from "./state.ts";
import { ACCOUNT, LOAN } from "./tables.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
export type Lent = { readonly project: ProjectId; readonly since: Instant; readonly limit: C.LoanLimit };

const lentOf = (row: Row): Lent => ({
  project: row.project as ProjectId,
  since: row.lent_at as Instant,
  limit: json(row.spends),
});

/** Whether an account on a plan of a kind, connected in a way, may be lent at all: one paid by use, but by a person's own
 *  sign-in in a provider's program. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:g9d4dd — A member's own subscription serves only that member
export const isApi = (kind: C.ListedPlan["kind"] | undefined, way: C.ConnectWay): boolean =>
  kind === "pay_per_use" && way !== "program";

/** Whether any loan of an account is recorded, standing now or not. */
export const isLent = (state: AiState, account: C.AiAccountId): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${LOAN} WHERE account = ${account} LIMIT 1`) !== null;

/** Whether a member may lend here at all now: they are active and have joined the project. */
const isThere = (state: AiState, member: Actor, project: ProjectId): boolean =>
  memberOf(state, member).active && state.given.joined(project, member) === true;

/** An account's loan to a project as it stands now, or `null`. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function loanTo(state: AiState, { account, owner }: Account, project: ProjectId): Lent | null {
  if (owner.kind !== "member" || !isThere(state, owner.member, project)) return null;
  const row = state.row(sql`SELECT * FROM ${LOAN} WHERE account = ${account} AND project = ${project}`);
  return row === null ? null : lentOf(row);
}

/** Every loan of an account that stands now. */
export function loansOf(state: AiState, { account, owner }: Account): readonly Lent[] {
  if (owner.kind !== "member") return [];
  return state
    .rows(sql`SELECT * FROM ${LOAN} WHERE account = ${account} ORDER BY lent_at, project`)
    .map(lentOf)
    .filter(({ project }) => isThere(state, owner.member, project));
}

/** The limit of every loan of an account, but one to `besides`; of one whose lender is away and may come back too. */
export const loanAmounts = (state: AiState, account: C.AiAccountId, besides: string | null): readonly C.Amount[] =>
  state
    .rows(sql`SELECT * FROM ${LOAN} WHERE account = ${account} ORDER BY project`)
    .map(lentOf)
    .filter(({ project }) => project !== besides)
    .map(({ limit }) => limit.amount);

/** Whether a member's own account would serve this work as one lent, and so by the loan's limit. */
export const isLentFor = (
  { owner }: Account,
  { member, project }: { readonly member: Actor | null; readonly project: ProjectId | null },
): boolean => owner.kind === "member" && member !== null && project !== null && owner.member !== member;

// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export async function lendAccount(
  state: AiState,
  ctx: CallContext,
  args: {
    readonly account: C.AiAccountId;
    readonly project: ProjectId;
    readonly limit: C.LoanLimit;
    readonly toldTheyPay: boolean;
  },
  /** What was sealed for the loans of the account, and the member's own secret it was made of. */
  sealed: { readonly of: string; readonly lentSecret: string | null } | null = null,
): Answer<
  C.AiAccount,
  | C.AccountCode
  | PositionCode
  | C.NotLendable
  | C.PaymentNotTold
  | C.LimitMalformed
  | C.MoneyNotMeasurable
  | "seal_key_missing"
  | "secret_unreadable"
> {
  const { account, project, limit, toldTheyPay } = args;
  const catalog = await catalogNow(state);
  const seen = await accountToSet(state, ctx, account);
  if (!seen.ok) return seen;
  const place = await placeIn(state, ctx, project);
  if (!place.ok) return place;
  const held = liveAccount(state, account);
  if (held === null) return refuse("account_absent");
  if (held.owner.kind !== "member" || !isApi(catalog.plan(held.plan)?.kind, held.way)) return refuse("not_lendable");
  if (!toldTheyPay) return refuse("payment_not_told");
  if (!isWellFormed(limit.amount)) return refuse("limit_malformed");
  // A teammate's step is held to the loan's limit and the account's own together.
  const beside = [...held.limits.map((one) => one.amount), ...loanAmounts(state, account, project)];
  if (!isMeasurable(catalog, held, unitOf(limit.amount)) || !isOneCurrency([limit.amount, ...beside]))
    return refuse("money_not_measurable");
  // Lent already, it has one that its loans share. Once none stood, that one may be on its way out.
  const isShared = held.lentSecret !== null && isLent(state, account);
  if (held.secret !== null && !isShared && sealed?.of !== held.secret) {
    const kept = await sealForLoans(state, ctx, { plan: held.plan, secret: held.secret });
    if (!kept.ok) return kept;
    await wake(state);
    // All was judged before the wait, so it is judged again.
    return lendAccount(state, ctx, args, { of: held.secret, lentSecret: kept.value });
  }
  const lentSecret = isShared ? held.lentSecret : (sealed?.lentSecret ?? null);
  const owner: C.AccountOwner = { kind: "project", project };
  const isListed = ownersList(state, owner).accounts.some((one) => one.account === account);
  const since = isListed ? (loanTo(state, held, project)?.since ?? state.now()) : state.now();
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${LOAN} (account, project, lent_at, spends) VALUES (${account}, ${project}, ${since}, ${JSON.stringify(limit)})
        ON CONFLICT (account, project) DO UPDATE SET lent_at = excluded.lent_at, spends = excluded.spends`,
    );
    put(sql`UPDATE ${ACCOUNT} SET lent_secret = ${lentSecret} WHERE account = ${account}`);
    // The member's own history outlives the project, so it does not name it.
    putChange(state, put, held.owner, ctx.caller, "lent", account, { limit });
    if (isListed) return;
    putLast(state, put, owner, account);
    putChange(state, put, owner, ctx.caller, "ordered", account, { added: account });
  });
  return accept(await answered(state, ctx, account));
}

// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export async function endLoan(
  state: AiState,
  ctx: CallContext,
  { account, project }: { readonly account: C.AiAccountId; readonly project: ProjectId },
): Answer<C.AiAccount, C.AccountCode | C.NotLent> {
  const held = await accountToSet(state, ctx, account);
  if (!held.ok) return held;
  if (state.row(sql`SELECT 1 AS held FROM ${LOAN} WHERE account = ${account} AND project = ${project}`) === null)
    return refuse("not_lent");
  state.write(ctx.caller, (put) => {
    dropLoan(put, account, project);
    putChange(state, put, held.value.owner, ctx.caller, "loan_ended", account, null);
  });
  return accept(await answered(state, ctx, account));
}

/** Ends a loan. Its place on the project's list stays as a row, by which the project's owners are told one left. */
const dropLoan = (put: Put, account: string, project: string): void =>
  put(sql`DELETE FROM ${LOAN} WHERE account = ${account} AND project = ${project}`);

/** Ends every loan whose lender left the project or the team, so that one who comes back lends anew. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function endLeftLoans(state: AiState, by: Actor): void {
  for (const row of state.rows(sql`SELECT account, project FROM ${LOAN} ORDER BY account, project`)) {
    const held = liveAccount(state, String(row.account));
    if (held === null || loanTo(state, held, row.project as ProjectId) === null)
      state.write(by, (put) => dropLoan(put, String(row.account), String(row.project)));
  }
}

/** Ends every loan of an account that may be lent no more, as it is connected another way or its plan changes, and says
 *  so in its owner's history. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:g9d4dd — A member's own subscription serves only that member
export function endUnlendable(
  state: AiState,
  put: Put,
  { account, owner }: Pick<Account, "account" | "owner">,
  kind: C.ListedPlan["kind"] | undefined,
  way: C.ConnectWay,
  by: Actor,
): void {
  if (isApi(kind, way)) return;
  for (const { project } of state.rows(sql`SELECT project FROM ${LOAN} WHERE account = ${account} ORDER BY project`)) {
    dropLoan(put, account, String(project));
    putChange(state, put, owner, by, "loan_ended", account, null);
  }
}

/** Ends every loan of an account whose plan a list just taken makes no API one. A plan it does not name is left be. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function endLoansBy(state: AiState, put: Put, plans: readonly C.ListedPlan[], by: Actor): void {
  for (const row of state.rows(sql`SELECT DISTINCT account FROM ${LOAN} ORDER BY account`)) {
    const held = liveAccount(state, String(row.account));
    const plan = plans.find((one) => one.plan === held?.plan);
    if (held !== null && plan !== undefined) endUnlendable(state, put, held, plan.kind, held.way, by);
  }
}

/** Ends every loan of an account, as it is removed. */
export const dropLoansOf = (put: Put, account: C.AiAccountId): void =>
  put(sql`DELETE FROM ${LOAN} WHERE account = ${account}`);
