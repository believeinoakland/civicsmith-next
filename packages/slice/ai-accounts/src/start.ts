// Starting the package: its ops provided, its consumers registered, and its hold made; and what the hold gives the
// composition root to hand on.
import type { KeepAwayReader } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { noteUnnamed } from "./account.ts";
import * as acts from "./acts.ts";
import { aiAttention, markAttentionSeen } from "./attention.ts";
import { costOf, count, credential, end, trouble } from "./calls.ts";
import { answerCheck, removeCheck, requireCheck, writeCheck } from "./checks.ts";
import { choose, estimate, others, wantsSuggestions } from "./choose.ts";
import * as connecting from "./connect.ts";
import { type Declared, OPS } from "./declare.ts";
import { chooseToExplore, chooseToTest } from "./explore.ts";
import { endLoan, lendAccount } from "./loans.ts";
import * as looks from "./looks.ts";
import { accept, must } from "./outcome.ts";
import * as own from "./own-ai.ts";
import { rankAccounts } from "./ranking.ts";
import { keptNow } from "./settings.ts";
import { AiState } from "./state.ts";
import { listConsumer, upkeepConsumer } from "./upkeep.ts";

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
      op as Op<A, T, Codes, N>,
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
    provide(OPS.beginSignIn, connecting.beginSignIn),
    provide(OPS.finishSignIn, connecting.finishSignIn),
    provide(OPS.removeAccount, connecting.removeAccount),
    provide(OPS.switchAccount, acts.switchAccount),
    provide(OPS.acceptWarning, acts.acceptWarning),
    provide(OPS.setAccountUses, acts.setAccountUses),
    provide(OPS.switchSuggestions, acts.switchSuggestions),
    provide(OPS.setExploring, acts.setExploring),
    provide(OPS.answerExploring, acts.answerExploring),
    provide(OPS.setAccountAis, acts.setAccountAis),
    provide(OPS.openAccount, acts.openAccount),
    provide(OPS.lendAccount, lendAccount),
    provide(OPS.endLoan, endLoan),
    provide(OPS.clearStop, acts.clearStop),
    provide(OPS.orderAccounts, acts.orderAccounts),
    provide(OPS.rankAccounts, rankAccounts),
    provide(OPS.addTeamAccount, acts.addTeamAccount),
    provide(OPS.allowAis, acts.allowAis),
    provide(OPS.preferAi, acts.preferAi),
    provide(OPS.requireCheck, requireCheck),
    provide(OPS.writeCheck, writeCheck),
    provide(OPS.removeCheck, removeCheck),
    provide(OPS.answerCheck, answerCheck),
    provide(OPS.setLimits, acts.setLimits),
    provide(OPS.payPastFree, acts.payPastFree),
    provide(OPS.keepFromAi, acts.keepFromAi),
    provide(OPS.agreeToRecipient, acts.agreeToRecipient),
    provide(OPS.markAttentionSeen, markAttentionSeen),
    provide(OPS.saveOwnAi, own.saveOwnAi),
    provide(OPS.removeOwnAi, own.removeOwnAi),
    provide(OPS.startTest, own.startTest),
    provide(OPS.stopTest, own.stopTest),
    provide(OPS.sendTestResults, own.sendTestResults),
    provide(OPS.shareCounts, acts.shareCounts),
    provide(OPS.switchRetests, acts.switchRetests),
    provide(OPS.keptFromAi, looks.keptFromAi),
    provide(OPS.aiCatalog, looks.aiCatalog),
    provide(OPS.aiResults, looks.aiResults),
    provide(OPS.myAi, looks.myAi),
    provide(OPS.ownersAi, looks.ownersAi),
    provide(OPS.aiChanges, looks.aiChanges),
    provide(OPS.aiUse, looks.aiUse),
    provide(OPS.aiAttention, aiAttention),
    provide(OPS.estimateTest, own.estimateTest),
    provide(OPS.aiTests, own.aiTests),
    provide(OPS.aiTestHolds, own.aiTestHolds),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ai-accounts: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  for (const consumer of [listConsumer(state), upkeepConsumer(state)])
    must(registerConsumer(start.scheduler, consumer), `the consumer ${consumer.name}`);
  noteUnnamed(state);
  const held: object = state;
  return accept(held as C.AiAccountsRoot);
}

// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function keepAwayReader(root: C.AiAccountsRoot): KeepAwayReader {
  const state = AiState.of(root);
  return () => keptNow(state);
}

// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export function suggestionsReader(root: C.AiAccountsRoot): C.SuggestionsReader {
  const state = AiState.of(root);
  return (member) => {
    try {
      return wantsSuggestions(state, member);
    } catch {
      return false;
    }
  };
}

// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export function accountsForWork(root: C.AiAccountsRoot): C.AccountsForWork {
  const state = AiState.of(root);
  return Object.freeze({
    choose: (ctx, asked) => choose(state, ctx, asked),
    others: (ctx, asked) => others(state, ctx, asked),
    chooseToExplore: (ctx, asked) => chooseToExplore(state, ctx, asked),
    chooseToTest: (ctx, account) => chooseToTest(state, ctx, account),
    estimate: (ctx, steps) => estimate(state, ctx, steps),
    credential: (ctx, hold, present) => credential(state, ctx, hold, present),
    count: (made) => count(state, made),
    trouble: (hold, connecting, what) => trouble(state, hold, connecting, what),
    end: (hold) => end(state, hold),
    costOf: (act) => costOf(state, act),
  } satisfies C.AccountsForWork);
}
