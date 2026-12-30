// Starting: what is registered with other packages, every op provided, and the handle made; and the slots, filled after it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { actionNames } from "@civicsmith/slice-action-keeping";
import { registerWorkReader } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { suggestOfficesRun } from "./addressees.ts";
import { changeActionRun, changeWithReasonRun, moveActionRun } from "./changing.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { actionKindsRun } from "./kinds.ts";
import { recordNoResponseRun, recordReceiptRun, takeBackEntryRun } from "./letters.ts";
import { linkArisenRun } from "./linking.ts";
import { PACKAGE_NAME } from "./name.ts";
import { ACTION_PARSE as PARSE } from "./parsing.ts";
import { endPromiseRun, recordPromiseRun } from "./promises.ts";
import { askFromActionRun, layOutReplyRun, markReplyPressureRun, sayNotQuotableRun } from "./replies.ts";
import { State } from "./state.ts";
import { createActionRun } from "./stated.ts";
import { stepProducts } from "./tying.ts";
import { accept, refuse } from "./values.ts";

export const startActions: typeof C.startActions = (start) => {
  const state = new State(start);
  const registrations = [
    ["kernel/notice", registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", registerConsumer(start.scheduler, stepProducts(state))],
  ] as const;
  for (const [name, done] of registrations)
    if (!done.ok) return { ok: false, code: "registration_refused", package: name, packageCode: done.code };
  // That a question arose from an entry is held by no edge.
  registerWorkReader(start.inquiries, PACKAGE_NAME, (question) => actionNames(start.held, question));
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const provided = [
    provide(D.suggestOffices, PARSE.suggestOffices, suggestOfficesRun),
    provide(D.actionKinds, PARSE.actionKinds, actionKindsRun),
    provide(D.createAction, PARSE.createAction, createActionRun),
    provide(D.changeAction, PARSE.changeAction, changeActionRun),
    provide(D.changeWithReason, PARSE.changeWithReason, changeWithReasonRun),
    provide(D.moveAction, PARSE.moveAction, moveActionRun),
    provide(D.recordNoResponse, PARSE.recordNoResponse, recordNoResponseRun),
    provide(D.recordReceipt, PARSE.recordReceipt, recordReceiptRun),
    provide(D.takeBackEntry, PARSE.takeBackEntry, takeBackEntryRun),
    provide(D.layOutReply, PARSE.layOutReply, layOutReplyRun),
    provide(D.sayNotQuotable, PARSE.sayNotQuotable, sayNotQuotableRun),
    provide(D.linkArisen, PARSE.linkArisen, linkArisenRun),
    provide(D.askFromAction, PARSE.askFromAction, askFromActionRun),
    provide(D.markReplyPressure, PARSE.markReplyPressure, markReplyPressureRun),
    provide(D.recordPromise, PARSE.recordPromise, recordPromiseRun),
    provide(D.endPromise, PARSE.endPromise, endPromiseRun),
  ];
  for (const one of provided) {
    if (one.ok) continue;
    if (one.code === "standing_check_mismatch") throw new TypeError("action: an op without a target was given a check");
    return refuse(one.code);
  }
  return accept(state.handle);
};

export const registerWordsCopied: typeof C.registerWordsCopied = (actions, name, empty) => {
  const { copied } = State.of(actions);
  if (copied.has(name)) return refuse("slot_filled");
  copied.set(name, empty);
  return accept(true);
};
export const registerLawCites: typeof C.registerLawCites = (actions, cites) => {
  const state = State.of(actions);
  if (state.lawCites !== null) return refuse("slot_filled");
  state.lawCites = cites;
  return accept(true);
};
