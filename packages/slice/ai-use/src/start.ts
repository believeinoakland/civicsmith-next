// Starting the package: its ops provided, what it tells of accounts registered with them, its consumer registered, and
// its hold made; and what the hold gives the assistant's seam.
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
import { registerUseOfAccounts, type UseOfAccounts } from "@civicsmith/slice-ai-accounts";
import type { AccountsForWork, AiUseRoot, AiUseStart } from "../contract.ts";
import { aiAttention, markAttentionSeen } from "./attention.ts";
import { costOf, count, credential, end, fits, trouble } from "./calls.ts";
import { choose, estimate, others } from "./choose.ts";
import { setCounts, sharesCounts } from "./counts.ts";
import { daysFor } from "./days.ts";
import { OPS } from "./declare.ts";
import { answerExploring, chooseToExplore, chooseToTest } from "./explore.ts";
import { registerItems } from "./items.ts";
import { useOfFree, useOfLimit, useOfLoan } from "./limits.ts";
import { chooseToLook } from "./look.ts";
import { aiLooksCost, aiUse, myAi } from "./looks.ts";
import type { Declared } from "./ops.ts";
import { accept, must } from "./outcome.ts";
import { UseState } from "./state.ts";
import { upkeepConsumer } from "./upkeep.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAiUse(start: AiUseStart): Outcome<AiUseRoot, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const state = new UseState(start);
  // An op's arguments are read by its parser whoever calls it, so a package's call is held to what one from outside is.
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    { op, parse }: Declared<A, T, Codes, N>,
    run: (state: UseState, ctx: CallContext, args: A) => Promise<Outcome<T, Codes, object>>,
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
    provide(OPS.answerExploring, answerExploring),
    provide(OPS.markAttentionSeen, markAttentionSeen),
    provide(OPS.shareCounts, (given, ctx) => setCounts(given, ctx, true)),
    provide(OPS.stopSharingCounts, (given, ctx) => setCounts(given, ctx, false)),
    provide(OPS.myAi, myAi),
    provide(OPS.aiUse, aiUse),
    provide(OPS.aiLooksCost, aiLooksCost),
    provide(OPS.aiAttention, aiAttention),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ai-use: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  must(registerConsumer(start.scheduler, upkeepConsumer(state)), "the upkeep");
  must(registerUseOfAccounts(start.accounts, useOfAccounts(state)), "what is told of the use of accounts");
  must(registerItems(state), "what waits for an account's owners");
  const held: object = state;
  return accept(held as AiUseRoot);
}

const useOfAccounts = (state: UseState): UseOfAccounts =>
  Object.freeze({
    used: async (ctx) => {
      const days = await daysFor(state, ctx);
      return {
        limits: (account, limits) => limits.map((limit) => useOfLimit(state, account, limit, days)),
        loan: (account, loan) => useOfLoan(state, account, loan, days),
        free: (plan, most) => useOfFree(state, plan, most),
      };
    },
    sharesCounts: () => sharesCounts(state),
  } satisfies UseOfAccounts);

// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export function accountsForWork(root: AiUseRoot): AccountsForWork {
  const state = UseState.of(root);
  return Object.freeze({
    choose: (ctx, asked) => choose(state, ctx, asked),
    others: (ctx, asked) => others(state, ctx, asked),
    chooseToExplore: (ctx, asked) => chooseToExplore(state, ctx, asked),
    chooseToLook: (ctx, asked) => chooseToLook(state, ctx, asked),
    chooseToTest: (ctx, account) => chooseToTest(state, ctx, account),
    estimate: (ctx, steps) => estimate(state, ctx, steps),
    credential: (ctx, hold, present) => credential(state, ctx, hold, present),
    count: (made) => count(state, made),
    trouble: (hold, connecting, what) => trouble(state, hold, connecting, what),
    fits: (hold, room, made, wanted) => fits(state, hold, room, made, wanted),
    end: (hold) => end(state, hold),
    costOf: (act) => costOf(state, act),
  } satisfies AccountsForWork);
}
