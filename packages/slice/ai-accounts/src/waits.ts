// The accounts a caller stands for as an owner, and what of them waits for the caller or is told them once, derived
// afresh from the tables at every look.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import type { AccountsHeld, AccountWaits } from "../contract.ts";
import { shown } from "./access.ts";
import { type Account, accountsBeyondTeam, isWarningAccepted, lineOf, liveAccounts, ownersList } from "./account.ts";
import { catalogNow } from "./catalog.ts";
import { objectionsTo } from "./openings.ts";
import { keyOf, ownerOf, ownersNow, TEAM } from "./owners.ts";
import type { AiState } from "./state.ts";
import { ACCOUNT, LISTED } from "./tables.ts";

/** The owners the caller stands for: the team, for an administrator; each project they own that has an account or a
 *  list here; and themselves. */
function ownersFor(state: AiState, ctx: CallContext): readonly C.AccountOwner[] {
  const projects = state
    .rows(
      sql`SELECT owner FROM ${ACCOUNT} WHERE owner LIKE ${"project:%"} UNION SELECT owner FROM ${LISTED} WHERE owner LIKE ${"project:%"} ORDER BY owner`,
    )
    .map((row) => ownerOf(String(row.owner)))
    .filter((owner) => ownersNow(state, owner).includes(ctx.caller));
  return [...(ctx.sight.administers ? [TEAM] : []), ...projects, { kind: "member", member: ctx.caller }];
}

function* ofAccount(catalog: Catalog.CatalogNow, held: Account): Generator<AccountWaits> {
  const { account } = held;
  if (held.connection === "refused") yield { about: "reconnect", account, since: held.refusedAt ?? held.connected };
  const empty = held.health.find(({ state }) => state === "no_credit");
  if (empty !== undefined) yield { about: "no_credit", account, since: empty.since };
  // One never turned on asks for its warning when it is; one that was serves nothing until the warning is accepted.
  // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
  if (!isWarningAccepted(catalog, held) && (held.warning !== null || held.wasEverOn))
    yield { about: "warning_changed", account, since: catalog.warnedSince(held.plan) ?? held.connected };
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  if (held.stop !== null)
    yield { about: "stopped", account, whose: held.owner.kind === "team" ? "team" : "another_owner", stop: held.stop };
}

/** What an owner's list, removed accounts and AIs' objections leave to tell. */
function* ofOwner(state: AiState, { caller }: CallContext, owner: C.AccountOwner): Generator<AccountWaits> {
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  for (const { account, generation, opening, toldOfLooks } of objectionsTo(state, owner))
    yield { about: "objection", account, connecting: generation, opening, toldOfLooks };
  // Neither which account left, why nor when is said, and its name here is a digest.
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  for (const { left, by } of ownersList(state, owner).left)
    if (by !== caller) yield { about: "left_list", left, list: owner };
  for (const row of state.rows(
    sql`SELECT account, name, plan, removed_at, removed_with FROM ${ACCOUNT} WHERE owner = ${keyOf(owner)} AND removed_with IS NOT NULL ORDER BY removed_at, account`,
  ))
    yield {
      about: "account_removed",
      removed: {
        account: row.account as C.AiAccountId,
        name: String(row.name),
        plan: row.plan as Catalog.AiPlanId,
        removed: row.removed_at as Instant,
      },
      aiName: String(row.removed_with),
    };
}

/** Each project the caller has joined and doesn't own whose list lost an account of another member's or another project's,
 *  and which has none now: who works there by it is told so, as its owners are by the list. A team's account that is no
 *  longer opened to projects goes on serving their members as the team's, so it is none of these. Whoever had it leave,
 *  and whose it is, know. */
// canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
function* ofJoined(state: AiState, { caller }: CallContext): Generator<AccountWaits> {
  for (const row of state.rows(
    sql`SELECT DISTINCT owner FROM ${LISTED} WHERE owner LIKE ${"project:%"} ORDER BY owner`,
  )) {
    const owner = ownerOf(String(row.owner));
    if (owner.kind !== "project" || state.given.joined(owner.project, caller) !== true) continue;
    if (ownersNow(state, owner).includes(caller)) continue;
    const { accounts, left } = ownersList(state, owner);
    if (accounts.length > 0) continue;
    const served = left.flatMap(({ left: name, held, by }) =>
      held === null || held.owner.kind === "team" || by === caller || isOwn(held, caller)
        ? []
        : [{ account: held.account, left: name }],
    );
    if (served.length > 0) yield { about: "project_without", project: owner.project, served };
  }
}
const isOwn = ({ owner }: Account, caller: Actor): boolean => owner.kind === "member" && owner.member === caller;

function waitsOf(state: AiState, ctx: CallContext, catalog: Catalog.CatalogNow) {
  const waits: AccountWaits[] = [];
  const owned = ownersFor(state, ctx).map((owner) => {
    const accounts = liveAccounts(state, owner);
    for (const held of accounts) waits.push(...ofAccount(catalog, held));
    waits.push(...ofOwner(state, ctx, owner));
    return { owner, accounts };
  });
  waits.push(...ofJoined(state, ctx));
  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  if (ctx.sight.administers)
    for (const held of accountsBeyondTeam(state))
      if (held.stop !== null)
        waits.push({ about: "stopped", account: held.account, whose: "another_owner", stop: held.stop });
  return { owned, waits };
}

export async function ofCaller(state: AiState, ctx: CallContext): ReturnType<AccountsHeld["ofCaller"]> {
  const used = await state.use.used(ctx);
  const catalog = await catalogNow(state);
  const { owned, waits } = waitsOf(state, ctx, catalog);
  return {
    owned: owned.map(({ owner, accounts }) => ({
      owner,
      accounts: accounts.map((held) => shown(state, catalog, used, held)),
    })),
    waits,
  };
}

export async function waitingOf(state: AiState, ctx: CallContext): ReturnType<AccountsHeld["waitingOf"]> {
  const catalog = await catalogNow(state);
  const { owned, waits } = waitsOf(state, ctx, catalog);
  const accounts = owned.flatMap((one) => one.accounts);
  return { accounts: accounts.map((held) => ({ ...lineOf(catalog, held), exploring: held.exploring })), waits };
}
