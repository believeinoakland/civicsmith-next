// Starting this package: every op provided, the consumer registered, and its handle made.
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type { AttestationsStart, Attesting, ConsumerUnregistered } from "../contract.ts";
import { attestConsumer, captureAttestationsRun, requestArchiveSaveRun, requestTimestampRun } from "./attest.ts";
import * as D from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { archiveSavingNow, setSaving } from "./saving.ts";
import { AttestationsState, ownSession } from "./state.ts";

// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAttestations(
  start: AttestationsStart,
): Outcome<Attesting, ConsumerUnregistered | OpNotOwned | OpNameTaken, { readonly schedulerCode?: string }> {
  const state = new AttestationsState(start);
  const held: object = state;

  type Run<A, T extends JsonValue, C extends string> = (
    ctx: CallContext,
    args: A,
  ) => Promise<Outcome<T, C, OffendingItems>>;
  const provide = <A, T extends JsonValue, C extends string, N extends Nature>(op: Op<A, T, C, N>, run: Run<A, T, C>) =>
    provideOp(state.ops, op, run, null, null);

  const provisions = [
    provide(D.archiveSaving, async () => accept(archiveSavingNow(state))),
    // canon:y830vm — An administrator's powers beyond membership, and nothing else
    provide(D.setArchiveSaving, async (ctx, { on }) => {
      if (!ownSession(state, ctx)) return refuse("not_a_session");
      if (!ctx.sight.administers) return refuse("not_an_administrator");
      const saving = state.write(ctx.caller, (tx) => setSaving(state, tx, ctx.caller, on));
      keepBrowser(state.fetching, ctx);
      return accept(saving);
    }),
    provide(D.requestTimestamp, async (ctx, { capture }) =>
      ownSession(state, ctx) ? requestTimestampRun(state, ctx, capture) : refuse("not_a_session"),
    ),
    provide(D.requestArchiveSave, async (ctx, { capture }) =>
      ownSession(state, ctx) ? requestArchiveSaveRun(state, ctx, capture) : refuse("not_a_session"),
    ),
    provide(D.captureAttestations, async (ctx, { capture }) => captureAttestationsRun(state, ctx, capture)),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    if (provided.code === "op_not_owned" || provided.code === "op_name_taken") return refuse(provided.code);
    throw new TypeError(`attestations: an op's provision does not match its declaration (${provided.code})`);
  }
  const registered = registerConsumer(state.scheduler, attestConsumer(state));
  if (!registered.ok) return refuse("consumer_unregistered", { schedulerCode: registered.code });
  return accept(held as Attesting);
}
