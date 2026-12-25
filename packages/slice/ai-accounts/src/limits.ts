// What binds an account's use, as its owner set it and its plan has it: whether each can stand, and whether it can be
// measured. What is used of it is told by the use of accounts, and put beside it here.
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Account, servedBy } from "./account.ts";
import { mostOf, type Unit, unitOf } from "./amounts.ts";
import { type Lent, loansOf } from "./loans.ts";
import { isAbove, ZERO } from "./money.ts";
import type { AiState } from "./state.ts";

/** What the use of accounts tells of them in one call. */
export type Used = Awaited<ReturnType<C.UseOfAccounts["used"]>>;

/** The currencies an account's use can be priced in. */
function currencies(catalog: Catalog.CatalogNow, held: Account): ReadonlySet<string> {
  const found = new Set<string>();
  for (const view of servedBy(catalog, held)) for (const line of view.prices ?? []) found.add(line.price.currency);
  return found;
}

/** Whether amounts are in one currency, or none is money: a step is held to one sum, and two are never added. */
export const isOneCurrency = (amounts: readonly C.Amount[]): boolean =>
  new Set(amounts.flatMap((amount) => (amount.in === "money" ? [amount.most.currency] : []))).size <= 1;

/** Whether what an account spends can be told in a currency: its AIs' prices are all in it, or none has a price and its
 *  plan reports what each call cost; and what the plan gives for nothing is in no other. One AI priced in another would
 *  have its amounts held and shown as this one's. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function isMeasurable(catalog: Catalog.CatalogNow, held: Account, unit: Unit): boolean {
  if (typeof unit === "string") return true;
  const plan = catalog.plan(held.plan);
  if (plan === null || plan.money === "none") return false;
  const free = plan.freeEachDay;
  if (free?.known === true && free.value.currency !== unit.currency) return false;
  const priced = currencies(catalog, held);
  return priced.size === 0 ? plan.money === "reported" : priced.size === 1 && priced.has(unit.currency);
}

/** Whether an amount may be a limit: above zero, and whole where it is of tokens or calls. */
export const isWellFormed = (amount: C.Amount): boolean =>
  (amount.in === "money" || Number.isSafeInteger(amount.most)) && isAbove(mostOf(amount), ZERO);

/** Whether a limit is one that lets an account be paid for: no use of the account goes past it. */
export const isWhole = (limit: C.AccountLimit): boolean =>
  limit.covers === "all" && limit.counts === "everyone" && limit.does === "stop" && limit.amount.in === "money";

// ---- a provider's free amount ----

/** What the plan of an account gives for nothing each day, and whether the account may go past it; `null` where the
 *  plan gives nothing. */
// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
export function freeOn(
  catalog: Catalog.CatalogNow,
  held: Account,
): { readonly most: Catalog.Money; readonly goesPast: boolean } | null {
  const fact = catalog.plan(held.plan)?.freeEachDay ?? null;
  if (fact === null || !fact.known) return null;
  return { most: fact.value, goesPast: held.paysPastFree !== null && held.limits.some(isWhole) };
}

// ---- with what is used of each ----

/** An account's limits with what is used of each in the period now. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export function standingsOf(catalog: Catalog.CatalogNow, used: Used, held: Account): readonly C.LimitStanding[] {
  const uses = used.limits(held.account, held.limits);
  return held.limits.flatMap((limit, at) => {
    const use = uses[at];
    if (use === undefined) throw new TypeError("ai-accounts: what is used of a limit was not told");
    return [{ ...limit, ...use, measurable: isMeasurable(catalog, held, unitOf(limit.amount)) }];
  });
}

/** The free amount of an account as it is answered. */
export function freeOf(catalog: Catalog.CatalogNow, used: Used, held: Account): C.FreeAmount | null {
  const free = freeOn(catalog, held);
  return free === null ? null : { ...free, ...used.free(held.plan, free.most), agreed: held.paysPastFree };
}

/** An account's loans as its owner sees them. */
export function loanStandingsOf(
  state: AiState,
  catalog: Catalog.CatalogNow,
  used: Used,
  held: Account,
): readonly C.Loan[] {
  const { owner } = held;
  if (owner.kind !== "member") return [];
  return loansOf(state, held).map(({ project, since, limit }: Lent) => ({
    ...{ project, since, limit, measurable: isMeasurable(catalog, held, unitOf(limit.amount)) },
    ...used.loan(held.account, { project, limit, lender: owner.member }),
  }));
}
