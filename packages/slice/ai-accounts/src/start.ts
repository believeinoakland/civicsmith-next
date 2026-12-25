// Starting the package: its ops provided, its consumers registered, and its hold made; and what the hold gives the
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
import { noteUnnamed } from "./account.ts";
import * as acts from "./acts.ts";
import { onPlans } from "./catalog.ts";
import * as connecting from "./connect.ts";
import { OPS } from "./declare.ts";
import { accountsHeld } from "./held.ts";
import { endLoan, lendAccount } from "./loans.ts";
import * as looks from "./looks.ts";
import type { Declared } from "./ops.ts";
import { accept, must } from "./outcome.ts";
import { rankAccounts } from "./ranking.ts";
import { wantsSuggestions } from "./settings.ts";
import { AiState } from "./state.ts";
import { upkeepConsumer } from "./upkeep.ts";
import { aiAttention, markAttentionSeen } from "./use/attention.ts";
import { countsConsumer, shareCounts } from "./use/counts.ts";
import { answerExploring } from "./use/explore.ts";
import { aiUse, myAi } from "./use/looks.ts";
import { seamOf, useOfAccounts } from "./use/start.ts";
import { UseState } from "./use/state.ts";
import { forgetPurged, nextForgetting } from "./use/upkeep.ts";

/** What the hold is: the accounts, and their use, each reached by the other only as `between.ts` says. */
class Root {
  readonly accounts: AiState;
  readonly use: UseState;

  constructor(accounts: AiState, use: UseState) {
    this.accounts = accounts;
    this.use = use;
  }

  static of(value: C.AiAccountsRoot): Root {
    const held: object = value;
    if (!(held instanceof Root)) throw new TypeError("ai-accounts: the hold was not made by startAiAccounts");
    return held;
  }
}

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAiAccounts(
  start: C.AiAccountsStart,
): Outcome<C.AiAccountsRoot, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const state = new AiState(start);
  const { catalog, store, ops, scheduler, clock, randomness, joined, hidden, projects } = start;
  const use = new UseState({
    ...{ catalog, store, ops, scheduler, clock, randomness, joined, hidden, projects },
    accounts: accountsHeld(state),
    suggests: suggestionsOf(state),
    send: start.reach.send,
  });
  state.registerUse(useOfAccounts(use));
  // An op's arguments are read by its parser whoever calls it, so a package's call is held to what one from outside is.
  const provideOver = <S, A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    state: S,
    { op, parse }: Declared<A, T, Codes, N>,
    run: (state: S, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, object>>,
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
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    declared: Declared<A, T, Codes, N>,
    run: (state: AiState, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, object>>,
  ) => provideOver(state, declared, run);
  const provisions = [
    provide(OPS.chooseAssistant, acts.chooseAssistant),
    provide(OPS.connectAccount, connecting.connectAccount),
    provide(OPS.reconnectAccount, connecting.reconnectAccount),
    provide(OPS.confirmKeyEntered, connecting.confirmKeyEntered),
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
    provideOver(use, OPS.answerExploring, answerExploring),
    provideOver(use, OPS.markAttentionSeen, markAttentionSeen),
    provideOver(use, OPS.shareCounts, shareCounts),
    provideOver(use, OPS.myAi, myAi),
    provideOver(use, OPS.aiUse, aiUse),
    provideOver(use, OPS.aiAttention, aiAttention),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ai-accounts: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  const forgetting = {
    next: (ran: number | null) => nextForgetting(use, ran),
    run: () => forgetPurged(use),
  };
  for (const consumer of [countsConsumer(use), upkeepConsumer(state, forgetting)])
    must(registerConsumer(start.scheduler, consumer), `the consumer ${consumer.name}`);
  must(registerAccountsOnPlans(start.catalog, onPlans(state)), "what accounts do in the catalog's acts");
  noteUnnamed(state);
  const held: object = new Root(state, use);
  return accept(held as C.AiAccountsRoot);
}

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
const suggestionsOf =
  (state: AiState): C.SuggestionsReader =>
  (member) => {
    try {
      return wantsSuggestions(state, member);
    } catch {
      return false;
    }
  };

export const suggestionsReader = (root: C.AiAccountsRoot): C.SuggestionsReader => suggestionsOf(Root.of(root).accounts);

export const accountsForWork = (root: C.AiAccountsRoot): C.AccountsForWork => seamOf(Root.of(root).use);
