// Starting the package: its ops provided, its consumers registered, and its hold made; and what the hold gives the
// composition root to hand on.
import type { KeepAwayReader } from "@civicsmith/kernel-authority";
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
import type * as C from "../contract.ts";
import * as acts from "./acts.ts";
import { answerCheck, removeCheck, requireCheck, writeCheck } from "./checks.ts";
import { type Declared, OPS } from "./declare.ts";
import * as looks from "./looks.ts";
import { accept, must } from "./outcome.ts";
import * as own from "./own-ai.ts";
import { keptNow } from "./settings.ts";
import { AiState } from "./state.ts";
import { listConsumer, upkeepConsumer } from "./upkeep.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAiCatalog(
  start: C.AiCatalogStart,
): Outcome<C.AiCatalogRoot, OpNotOwned | OpNameTaken | DryRunMismatch> {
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
    provide(OPS.allowAis, acts.allowAis),
    provide(OPS.requireCheck, requireCheck),
    provide(OPS.writeCheck, writeCheck),
    provide(OPS.removeCheck, removeCheck),
    provide(OPS.answerCheck, answerCheck),
    provide(OPS.keepFromAi, acts.keepFromAi),
    provide(OPS.saveOwnAi, own.saveOwnAi),
    provide(OPS.removeOwnAi, own.removeOwnAi),
    provide(OPS.startTest, own.startTest),
    provide(OPS.stopTest, own.stopTest),
    provide(OPS.sendTestResults, own.sendTestResults),
    provide(OPS.keepTestResults, own.keepTestResults),
    provide(OPS.switchRetests, acts.switchRetests),
    provide(OPS.keptFromAi, looks.keptFromAi),
    provide(OPS.aiCatalog, looks.aiCatalog),
    provide(OPS.aiResults, looks.aiResults),
    provide(OPS.estimateTest, own.estimateTest),
    provide(OPS.aiTests, own.aiTests),
    provide(OPS.aiTestHolds, own.aiTestHolds),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("ai-catalog: an op's provision does not match its declaration (standing_check_mismatch)");
    return { ok: false, code: provided.code };
  }
  for (const consumer of [listConsumer(state), upkeepConsumer(state)])
    must(registerConsumer(start.scheduler, consumer), `the consumer ${consumer.name}`);
  const held: object = state;
  return accept(held as C.AiCatalogRoot);
}

// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export function keepAwayReader(root: C.AiCatalogRoot): KeepAwayReader {
  const state = AiState.of(root);
  return () => keptNow(state);
}
