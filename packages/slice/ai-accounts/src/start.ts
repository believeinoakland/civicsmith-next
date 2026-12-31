// Starting the package: its ops provided, its consumer registered, and its hold made; and what the hold gives the
// composition root to hand on.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAccountsOnPlans } from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { accountsExploring, noteUnnamed } from "./account.ts";
import * as acts from "./acts.ts";
import { onPlans } from "./catalog.ts";
import * as connecting from "./connect.ts";
import { OPS } from "./declare.ts";
import { heldOf } from "./held.ts";
import { beginKeyStore, removeKeyStore, teamsKeyStore } from "./key-store.ts";
import { endLoan, lendAccount } from "./loans.ts";
import * as looks from "./looks.ts";
import type { Declared } from "./ops.ts";
import { accept, must } from "./outcome.ts";
import { rankAccounts } from "./ranking.ts";
import { exploringSetBy, wantsSuggestions } from "./settings.ts";
import { AiState } from "./state.ts";
import { upkeepConsumer } from "./upkeep.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAiAccounts(
  start: C.AiAccountsStart,
): Outcome<C.AiAccountsRoot, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const state = new AiState(start);
  // An op's arguments are read by its parser whoever calls it, so a package's call is held to what one from outside is.
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    { op, parse }: Declared<A, T, Codes, N>,
    run: (state: AiState, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, object>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        // A parser's one refusal is among the codes of every op whose arguments can be malformed.
        return (args.ok ? await run(state, ctx, args.value) : args) as Outcome<T, Codes, OffendingItems>;
      },
      null,
      null,
    );
  const provisions = [
    provide(OPS.chooseAssistant, acts.chooseAssistant),
    provide(OPS.connectAccount, connecting.connectAccount),
    provide(OPS.reconnectAccount, connecting.reconnectAccount),
    provide(OPS.confirmKeyEntered, connecting.confirmKeyEntered),
    provide(OPS.teamsKeyStore, teamsKeyStore),
    provide(OPS.beginKeyStore, beginKeyStore),
    provide(OPS.removeKeyStore, removeKeyStore),
    provide(OPS.beginSignIn, connecting.beginSignIn),
    provide(OPS.finishSignIn, connecting.finishSignIn),
    provide(OPS.removeAccount, connecting.removeAccount),
    provide(OPS.switchAccount, acts.switchAccount),
    provide(OPS.acceptWarning, acts.acceptWarning),
    provide(OPS.setAccountUses, acts.setAccountUses),
    provide(OPS.switchSuggestions, acts.switchSuggestions),
    provide(OPS.setExploring, acts.setExploring),
    provide(OPS.setAccountAis, acts.setAccountAis),
    provide(OPS.openAccount, acts.openAccount),
    provide(OPS.lendAccount, lendAccount),
    provide(OPS.endLoan, endLoan),
    provide(OPS.clearStop, acts.clearStop),
    provide(OPS.orderAccounts, acts.orderAccounts),
    provide(OPS.rankAccounts, rankAccounts),
    provide(OPS.addTeamAccount, acts.addTeamAccount),
    provide(OPS.preferAi, acts.preferAi),
    provide(OPS.setLimits, acts.setLimits),
    provide(OPS.payPastFree, acts.payPastFree),
    provide(OPS.agreeToRecipient, acts.agreeToRecipient),
    provide(OPS.ownersAi, looks.ownersAi),
    provide(OPS.aiChanges, looks.aiChanges),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ai-accounts: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  must(registerConsumer(start.scheduler, upkeepConsumer(state)), "the upkeep");
  must(registerAccountsOnPlans(start.catalog, onPlans(state)), "what accounts do in the catalog's acts");
  noteUnnamed(state);
  const held: object = state;
  return accept(held as C.AiAccountsRoot);
}

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const suggestionsReader = (root: C.AiAccountsRoot): C.SuggestionsReader => {
  const state = AiState.of(root);
  return (member) => {
    try {
      return wantsSuggestions(state, member);
    } catch {
      return false;
    }
  };
};

// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
export const exploringAccounts = (root: C.AiAccountsRoot): (() => readonly C.AccountExploring[]) => {
  const state = AiState.of(root);
  return () =>
    accountsExploring(state).flatMap(({ account, owner, exploring }) => {
      const setBy = exploringSetBy(state, owner, account);
      return setBy === null || exploring === "no" ? [] : [{ account, owner, exploring, setBy }];
    });
};

export const accountsHeld = (root: C.AiAccountsRoot): C.AccountsHeld => heldOf(AiState.of(root));

export const registerUseOfAccounts = (root: C.AiAccountsRoot, use: C.UseOfAccounts): Outcome<true, C.UseRegistered> =>
  AiState.of(root).registerUse(use);
