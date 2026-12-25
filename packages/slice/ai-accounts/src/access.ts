// Reaching an account by its id, as its owners may, and answering one as they see it.
import type { NotAnAdministrator, NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Account, heldAccount, liveAccount, wholeOf } from "./account.ts";
import type { Used } from "./between.ts";
import { catalogNow } from "./catalog.ts";
import { freeOf, loanStandingsOf, standingsOf } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { isActiveSession, maySet } from "./owners.ts";
import type { Put } from "./running.ts";
import { putChange } from "./settings.ts";
import type { AiState } from "./state.ts";

type Codes = NotASession | C.AccountAbsent | NotAnAdministrator | NotAnOwner;

/** The account of the id, if the caller may set it. One they may not see answers as one that is not there; the team's,
 *  and one of a project they joined, are seen by those who may not set them. */
// canon:g9d4dd — A member's own subscription serves only that member
// canon:m8v6tg — A refusal never names a project the caller cannot see
export async function accountToSet(
  state: AiState,
  ctx: CallContext,
  id: string,
  { orRemoved = false } = {},
): Promise<Outcome<Account, Codes>> {
  if (!isActiveSession(state, ctx)) return refuse("not_a_session");
  const held = orRemoved ? heldAccount(state, id) : liveAccount(state, id);
  if (held === null) return refuse("account_absent");
  const { owner } = held;
  if (owner.kind === "member") return owner.member === ctx.caller ? accept(held) : refuse("account_absent");
  const may = await maySet(state, ctx, owner);
  if (may.ok) {
    // The account may have gone while its owner's place was asked.
    const now = orRemoved ? heldAccount(state, id) : liveAccount(state, id);
    return now === null ? refuse("account_absent") : accept(now);
  }
  return may.code === "not_an_administrator" || may.code === "not_an_owner" || may.code === "not_a_session"
    ? refuse(may.code)
    : refuse("account_absent");
}

/** An account as its owners see it, as it stands now. */
export const shown = (state: AiState, catalog: Catalog.CatalogNow, used: Used, held: Account): C.AiAccount =>
  wholeOf(state, catalog, held, {
    limits: standingsOf(catalog, used, held),
    free: freeOf(catalog, used, held),
    lentTo: loanStandingsOf(state, catalog, used, held),
  });

/** The account of the id as its owners see it, read again after what was just written. */
export async function answered(state: AiState, ctx: CallContext, id: C.AiAccountId): Promise<C.AiAccount> {
  const used = await state.use.used(ctx);
  const catalog = await catalogNow(state);
  const held = heldAccount(state, id);
  if (held === null) throw new TypeError("ai-accounts: an account just written is not held");
  return shown(state, catalog, used, held);
}

/** Changes one account in one transaction, with the change recorded beside it. */
export function change(
  state: AiState,
  ctx: CallContext,
  held: Account,
  what: C.AiChange["what"],
  set: JsonValue,
  work: (put: Put) => void,
): void {
  state.write(ctx.caller, (put) => {
    work(put);
    putChange(state, put, held.owner, ctx.caller, what, held.account, set);
  });
}

/** Has the alarm set for what an act left to be done. */
export async function wake(state: AiState): Promise<void> {
  await arm(state.given.scheduler);
}
