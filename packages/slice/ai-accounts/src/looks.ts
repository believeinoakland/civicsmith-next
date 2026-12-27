// The looks: what a member's own page shows of accounts, an owner's AI, and the changes.
import type { NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import type { MemberAccounts } from "../contract.ts";
import { shown } from "./access.ts";
import { type Account, lineOf, openedTo, orderOf, ownersList, removedAccounts } from "./account.ts";
import { chosenNow } from "./acts.ts";
import { catalogNow } from "./catalog.ts";
import { accept, refuse } from "./outcome.ts";
import { maySet, notPlaced, ownersNow, sameOwner } from "./owners.ts";
import { changesOf, setting, wantsSuggestions } from "./settings.ts";
import type { AiState } from "./state.ts";
import { TOLD } from "./tables.ts";

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;

/** The most changes in a page. */
const CHANGES_MAX = 200;

// canon:62q7rj — Your AI
export async function ofMember(state: AiState, ctx: CallContext): Promise<MemberAccounts> {
  const member = ctx.caller;
  const own = { kind: "member", member } as const;
  const used = await state.use.used(ctx);
  const catalog = await catalogNow(state);
  const order = orderOf(state, own);
  return {
    prefers: setting(state, own, "prefers")?.value ?? null,
    ranking: setting(state, own, "ranking")?.value ?? null,
    order,
    accounts: inOrder(state, own).map((held) => shown(state, catalog, used, held)),
    removed: removedAccounts(state, own),
    canAdd: openedTo(state, own)
      .filter((held) => !order.accounts.includes(held.account))
      .map((held) => lineOf(catalog, held)),
    suggestions: wantsSuggestions(state, member),
    told: state
      .rows(sql`SELECT provider, host FROM ${TOLD} WHERE member = ${member} ORDER BY told_at, provider, host`)
      .map((row) => ({ provider: row.provider as Catalog.AiProviderId, host: row.host as Catalog.AiProviderId })),
  };
}

/** An owner's own live accounts, in the order of its list. */
const inOrder = (state: AiState, owner: C.AccountOwner): readonly Account[] =>
  ownersList(state, owner).accounts.filter((held) => sameOwner(held.owner, owner));

// canon:s8y8kv — AI for this project
// canon:a77h97 — AI providers
export async function ownersAi(
  state: AiState,
  ctx: CallContext,
  { of }: { readonly of: Exclude<Catalog.OwnerGiven, { readonly kind: "own" }> },
): Answer<C.OwnersAi, NotASession | PositionCode> {
  const project = of.kind === "project" ? of.project : null;
  const no = await notPlaced(state, ctx, project);
  if (no !== null) return refuse(no);
  const used = await state.use.used(ctx);
  const maySetIt = (await maySet(state, ctx, of)).ok;
  const catalog = await catalogNow(state);
  const seenBy = (held: Account): C.OwnersAi["accounts"][number] => {
    const isOwn = sameOwner(held.owner, of);
    if (isOwn && maySetIt) return shown(state, catalog, used, held);
    const line = lineOf(catalog, held);
    return project === null ? line : { ...line, limits: isOwn ? held.limits : null };
  };
  const order = orderOf(state, of);
  return accept({
    decide: ownersNow(state, of),
    order,
    accounts: ownersList(state, of).accounts.map(seenBy),
    // canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
    canAdd:
      project === null
        ? null
        : openedTo(state, { kind: "project", project })
            .filter((held) => held.owner.kind === "team" && !order.accounts.includes(held.account))
            .map((held) => lineOf(catalog, held)),
    removed: maySetIt ? removedAccounts(state, of) : null,
    federated: maySetIt
      ? state.given.reach.federated
          .filter((one) => sameOwner(one.owner, of))
          .map(({ name, provider }) => ({ name, provider }))
      : null,
    allowed: catalog.allowed(project),
    checks: catalog.checksOf(of),
    keptAway: catalog.keptAway(of),
    sharesCounts: project === null ? state.use.sharesCounts() : null,
    // Re-testing is on until an administrator switches it off.
    retests: project === null ? catalog.retestsOffSince === null : null,
    assistantChosen: project === null ? chosenNow(state) : null,
  });
}

// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export async function aiChanges(
  state: AiState,
  ctx: CallContext,
  {
    of,
    after,
    limit,
  }: { readonly of: Catalog.OwnerGiven; readonly after: C.ChangesAfter | null; readonly limit: number },
): Answer<{ readonly changes: readonly C.AiChange[]; readonly next: C.ChangesAfter | null }, Catalog.OwnerCode> {
  const may = await maySet(state, ctx, of);
  return may.ok ? changesOf(state, may.value, after, Math.min(limit, CHANGES_MAX)) : may;
}
