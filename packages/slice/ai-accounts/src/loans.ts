// A member's own API account lent to a project: lending and ending it, whether it stands now, and what is left of its
// limit to teammates.
import type { PositionCode, ProjectId } from "@civicsmith/kernel-authority";
import {
  destroySecret,
  type SealedSecretId,
  type SealKeyMissing,
  type SecretUnreadable,
} from "@civicsmith/kernel-credentials";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { accountToSet, answered, wake } from "./access.ts";
import { type Account, liveAccount, ownersList, putLast, putLeft } from "./account.ts";
import { unitOf } from "./amounts.ts";
import { isMeasurable, isOneCurrency, isWellFormed } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { destroyForLoans, openSignIn, sealForLoans, secretId } from "./outside.ts";
import { keyOf, memberOf, placeIn } from "./owners.ts";
import { json, MACHINE, type Put } from "./running.ts";
import { putChange } from "./settings.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, LOAN } from "./tables.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
export type Lent = { readonly project: ProjectId; readonly since: Instant; readonly limit: C.LoanLimit };

const lentOf = (row: Row): Lent => ({
  project: row.project as ProjectId,
  since: row.lent_at as Instant,
  limit: json(row.spends),
});

/** Whether an account on a plan of a kind, connected in a way, may be lent at all. */
// canon:g9d4dd — A member's own subscription serves only that member
const isApi = (kind: Catalog.ListedPlan["kind"] | undefined, way: Catalog.ConnectWay): boolean =>
  kind === "pay_per_use" && way !== "program";

/** Whether a lender was there all the while since they lent: they are active, were not
 *  deactivated since, and have been joined to the project from before they lent. */
const isThere = (state: AiState, member: Actor, loan: Lent): boolean =>
  !wasDeactivated(state, member, loan.since) &&
  state.given.joined(loan.project, member) === true &&
  state.given.joinedSince(loan.project, member) !== null &&
  !hasJoinedAnew(state, member, loan);

/** Whether a lender left the project after they lent, and has joined it again. */
function hasJoinedAnew(state: AiState, member: Actor, { project, since }: Lent): boolean {
  const joined = state.given.joinedSince(project, member);
  return joined !== null && Date.parse(joined) > Date.parse(since);
}

function wasDeactivated(state: AiState, member: Actor, since: Instant): boolean {
  const { active, left } = memberOf(state, member);
  return !active || (left !== null && Date.parse(left) >= Date.parse(since));
}

/** An account's loan to a project as it stands now, or `null`. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function loanTo(state: AiState, { account, owner }: Account, project: ProjectId): Lent | null {
  if (owner.kind !== "member") return null;
  const row = state.row(sql`SELECT * FROM ${LOAN} WHERE account = ${account} AND project = ${project}`);
  const loan = row === null ? null : lentOf(row);
  return loan !== null && isThere(state, owner.member, loan) ? loan : null;
}

/** Every loan of an account that stands now. */
export function loansOf(state: AiState, { account, owner }: Account): readonly Lent[] {
  if (owner.kind !== "member") return [];
  return state
    .rows(sql`SELECT * FROM ${LOAN} WHERE account = ${account} ORDER BY lent_at, project`)
    .map(lentOf)
    .filter((loan) => isThere(state, owner.member, loan));
}

/** The limit of every loan of an account, but one to `besides`; of one whose lender left and that is not ended yet too. */
export const loanAmounts = (state: AiState, account: C.AiAccountId, besides: string | null): readonly C.Amount[] =>
  state
    .rows(sql`SELECT * FROM ${LOAN} WHERE account = ${account} ORDER BY project`)
    .map(lentOf)
    .filter(({ project }) => project !== besides)
    .map(({ limit }) => limit.amount);

/** Whether an account has any loan, one whose lender left and that is not ended yet among them. */
export const isLent = (state: AiState, account: C.AiAccountId): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${LOAN} WHERE account = ${account} LIMIT 1`) !== null;

/** Whether a member's own account could serve this member's work only as one lent, and so by a loan's limit. */
export const isLentFor = ({ owner }: Account, { member }: { readonly member: Actor | null }): boolean =>
  owner.kind === "member" && member !== null && owner.member !== member;

// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export async function lendAccount(
  state: AiState,
  ctx: CallContext,
  args: Lending,
): Answer<C.AiAccount, LendCode | SealKeyMissing | SecretUnreadable> {
  const may = await lendable(state, ctx, args);
  if (!may.ok) return may;
  let held = may.value;
  let sealed: SealedSecretId | null = null;
  if (held.secret !== null) {
    const { secret } = held;
    const readied = await readyForLoans(state, ctx, held, secretId(secret));
    if (!readied.ok) return readied;
    sealed = readied.value;
    // Much may have changed while it was sealed, and is judged again; what was sealed then for nothing is let go.
    const now = await lendable(state, ctx, args);
    if (!now.ok || now.value.secret !== secret || (sealed === null && now.value.loanSecret === null)) {
      if (sealed !== null) destroySecret(state.given.secrets, ctx, sealed);
      return now.ok ? lendAccount(state, ctx, args) : now;
    }
    held = now.value;
  }
  putLent(state, ctx, held, args, sealed);
  if (sealed !== null && held.loanSecret !== null) destroySecret(state.given.secrets, ctx, secretId(held.loanSecret));
  return accept(await answered(state, ctx, args.account));
}

type Lending = {
  readonly account: C.AiAccountId;
  readonly project: ProjectId;
  readonly limit: C.LoanLimit;
  readonly toldTheyPay: boolean;
};
type LendCode =
  C.AccountCode | PositionCode | C.NotLendable | C.PaymentNotTold | C.LimitMalformed | C.MoneyNotMeasurable;

/** What opens an account's sign-in, sealed anew for its loans, or `null` where what is sealed for them still opens. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
async function readyForLoans(
  state: AiState,
  ctx: CallContext,
  { plan, loanSecret }: Account,
  secret: SealedSecretId,
): Promise<Outcome<SealedSecretId | null, SealKeyMissing | SecretUnreadable | "not_a_session" | C.AccountAbsent>> {
  if (loanSecret !== null && (await openSignIn(state, ctx, secretId(loanSecret))).ok) return accept(null);
  const opened = await openSignIn(state, ctx, secret);
  if (opened.ok) return sealForLoans(state, ctx, { plan, ref: opened.value });
  if (opened.code === "seal_key_missing" || opened.code === "secret_unreadable") return refuse(opened.code);
  return refuse(opened.code === "not_the_calls" ? "not_a_session" : "account_absent");
}

/** The account, if it may be lent as is asked. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
async function lendable(
  state: AiState,
  ctx: CallContext,
  { account, project, limit, toldTheyPay }: Lending,
): Answer<Account, LendCode> {
  await state.catalog.ready();
  const seen = await accountToSet(state, ctx, account);
  if (!seen.ok) return seen;
  const place = await placeIn(state, ctx, project);
  if (!place.ok) return place;
  const held = liveAccount(state, account);
  if (held === null) return refuse("account_absent");
  const catalog = state.catalog.now();
  if (held.owner.kind !== "member" || !isApi(catalog.plan(held.plan)?.kind, held.way)) return refuse("not_lendable");
  if (!toldTheyPay) return refuse("payment_not_told");
  if (!isWellFormed(limit.amount)) return refuse("limit_malformed");
  // A teammate's step is held to the loan's limit and the account's own together.
  const beside = [...held.limits.map((one) => one.amount), ...loanAmounts(state, account, project)];
  if (!isMeasurable(catalog, held, unitOf(limit.amount)) || !isOneCurrency([limit.amount, ...beside]))
    return refuse("money_not_measurable");
  return accept(held);
}

/** Records a loan, with what was sealed for the account's loans, where anything was. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
function putLent(
  state: AiState,
  ctx: CallContext,
  held: Account,
  { account, project, limit }: Lending,
  sealed: SealedSecretId | null,
): void {
  const owner: C.AccountOwner = { kind: "project", project };
  const isListed = ownersList(state, owner).accounts.some((one) => one.account === account);
  const since = isListed ? (loanTo(state, held, project)?.since ?? state.now()) : state.now();
  state.write(ctx.caller, (put) => {
    put(
      sql`INSERT INTO ${LOAN} (account, project, lent_at, spends) VALUES (${account}, ${project}, ${since}, ${JSON.stringify(limit)})
        ON CONFLICT (account, project) DO UPDATE SET lent_at = excluded.lent_at, spends = excluded.spends`,
    );
    if (sealed !== null) put(sql`UPDATE ${ACCOUNT} SET loan_secret = ${sealed} WHERE account = ${account}`);
    // The member's own history outlives the project, so it does not name it.
    putChange(state, put, held.owner, ctx.caller, "lent", account, { limit });
    if (isListed) return;
    putLast(state, put, owner, account);
    putChange(state, put, owner, ctx.caller, "ordered", account, { added: account });
  });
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
    dropLoan(put, account, project, ctx.caller);
    putChange(state, put, held.value.owner, ctx.caller, "loan_ended", account, null);
  });
  const { loanSecret } = held.value;
  if (loanSecret !== null && !isLent(state, account)) destroyForLoans(state, ctx, secretId(loanSecret));
  return accept(await answered(state, ctx, account));
}

/** Ends a loan. Its place on the project's list stays as a row, by which those it concerns are told that one left, but for
 *  whoever ended it. */
function dropLoan(put: Put, account: string, project: string, by: Actor): void {
  put(sql`DELETE FROM ${LOAN} WHERE account = ${account} AND project = ${project}`);
  putLeft(put, account, by, keyOf({ kind: "project", project: project as ProjectId }));
}

/** Ends every loan whose lender left the project or the team, so that one who comes back lends anew, and answers whether
 *  there was one. Where it cannot be read whether they have joined, the loan serves nobody and is left be. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function endLeftLoans(state: AiState): boolean {
  let hasEnded = false;
  for (const row of state.rows(sql`SELECT * FROM ${LOAN} ORDER BY account, project`)) {
    const owner = liveAccount(state, String(row.account))?.owner;
    const loan = lentOf(row);
    const { project, since } = loan;
    if (
      owner?.kind === "member" &&
      !wasDeactivated(state, owner.member, since) &&
      state.given.joined(project, owner.member) !== false &&
      !hasJoinedAnew(state, owner.member, loan)
    )
      continue;
    state.write(MACHINE, (put) => dropLoan(put, String(row.account), project, MACHINE));
    hasEnded = true;
  }
  return hasEnded;
}

/** Ends the same as a step is judged, so that a loan once refused for its lender's being away does not stand again when
 *  they are back before the upkeep looks. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function settleLoans(state: AiState): Promise<void> {
  if (endLeftLoans(state)) await wake(state);
}

/** Ends every loan of an account that may be lent no more, as it is connected another way or its plan changes, and says
 *  so in its owner's history. A plan whose kind the list held does not say (`undefined`) ends none by itself. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
// canon:g9d4dd — A member's own subscription serves only that member
export function endUnlendable(
  state: AiState,
  put: Put,
  { account, owner }: Pick<Account, "account" | "owner">,
  kind: Catalog.ListedPlan["kind"] | undefined,
  way: Catalog.ConnectWay,
  by: Actor,
): void {
  if (isApi(kind ?? "pay_per_use", way)) return;
  for (const { project } of state.rows(sql`SELECT project FROM ${LOAN} WHERE account = ${account} ORDER BY project`)) {
    dropLoan(put, account, String(project), by);
    putChange(state, put, owner, by, "loan_ended", account, null);
  }
}

/** Ends every loan of an account whose plan a list just taken makes no API one. A plan it does not name is left be. */
// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
export function endLoansBy(state: AiState, put: Put, plans: readonly Catalog.ListedPlan[], by: Actor): void {
  for (const row of state.rows(sql`SELECT DISTINCT account FROM ${LOAN} ORDER BY account`)) {
    const held = liveAccount(state, String(row.account));
    const plan = plans.find((one) => one.plan === held?.plan);
    if (held !== null && plan !== undefined) endUnlendable(state, put, held, plan.kind, held.way, by);
  }
}

/** Ends every loan of an account, as it is removed. */
export const dropLoansOf = (put: Put, account: C.AiAccountId): void =>
  put(sql`DELETE FROM ${LOAN} WHERE account = ${account}`);
