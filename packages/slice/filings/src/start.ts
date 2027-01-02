// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerWordsCopied } from "@civicsmith/slice-action";
import { registerApprovedTexts } from "@civicsmith/slice-filing-templates";
import { registerPublisherWordsCopied } from "@civicsmith/slice-import";
import type * as C from "../contract.ts";
import {
  approveTextRun,
  beforeApprovingRun,
  recordSignatoryRun,
  recordTextSentRun,
  takeBackApprovalRun,
} from "./approving.ts";
import { filingsSent } from "./as-sent.ts";
import { focusReader } from "./bundle.ts";
import * as D from "./declare.ts";
import {
  actionWordsCopied,
  expungeRun,
  filingsExpunged,
  forgetFilingsWords,
  forgetUnsent,
  publisherWordsCopied,
  takeLeftWords,
} from "./expunge.ts";
import { textHeld } from "./held.ts";
import { holdNoticeRun } from "./hold-notice.ts";
import { producer } from "./items.ts";
import { compareCopyRun, lettersQuotingRun, readOutgoingRun, textsRun } from "./outgoing.ts";
import { calledOutsideRun } from "./outside.ts";
import { checkOwnWordsRun } from "./own-words.ts";
import { ownersProducer } from "./owners-told.ts";
import { prepareTextRun, reviseTextRun } from "./prepare.ts";
import { beforePreparingRun } from "./preparing.ts";
import { askForFilingsRun, openFilingsProposalsRun, proposeForFilingsRun } from "./proposals.ts";
import { State } from "./state.ts";
import { textsReader } from "./templates-from.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startFilings: typeof C.startFilings = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", () => focusReader(state)],
    ["slice/filing-templates", () => registerApprovedTexts(start.templates, textsReader(state))],
    ["slice/action", () => registerWordsCopied(start.actions, D.PACKAGE_NAME, actionWordsCopied(state))],
    ["slice/import", () => registerPublisherWordsCopied(start.importing, D.PACKAGE_NAME, publisherWordsCopied(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, filingsExpunged(state))],
    [
      "kernel/scheduler",
      () =>
        registerConsumer(
          start.scheduler,
          filingsSent(state, (ctx) => forgetUnsent(state, ctx)),
        ),
    ],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/notice", () => registerItemProducer(start.items, ownersProducer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetFilingsWords(state))],
    ["kernel/work", () => registerLeftWords(start.work, takeLeftWords(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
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
        state.moved();
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.beforePreparing, PARSE.beforePreparing, beforePreparingRun),
    provide(D.prepareText, PARSE.prepareText, prepareTextRun),
    provide(D.reviseText, PARSE.reviseText, reviseTextRun),
    provide(D.readOutgoing, PARSE.readOutgoing, readOutgoingRun),
    provide(D.texts, PARSE.texts, textsRun),
    provide(D.beforeApproving, PARSE.beforeApproving, beforeApprovingRun),
    provide(D.approveText, PARSE.approveText, approveTextRun),
    provide(D.takeBackApproval, PARSE.takeBackApproval, takeBackApprovalRun),
    provide(D.recordTextSent, PARSE.recordTextSent, recordTextSentRun),
    provide(D.lettersQuoting, PARSE.lettersQuoting, lettersQuotingRun),
    provide(D.compareCopy, PARSE.compareCopy, compareCopyRun),
    provide(D.calledOutside, PARSE.calledOutside, calledOutsideRun),
    provide(D.recordSignatory, PARSE.recordSignatory, recordSignatoryRun),
    provide(D.holdNotice, PARSE.holdNotice, holdNoticeRun),
    provide(D.checkOwnWords, PARSE.checkOwnWords, checkOwnWordsRun),
    provide(D.askForFilings, PARSE.askForFilings, askForFilingsRun),
    provide(D.proposeForFilings, PARSE.proposeForFilings, proposeForFilingsRun),
    provide(D.openFilingsProposals, PARSE.openFilingsProposals, openFilingsProposalsRun),
    provide(D.expungeFromFilings, PARSE.expungeFromFilings, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Filings);
};

// canon:6v3f9w — Nothing named in a litigation hold is purged
export const actionOfFiling: typeof C.actionOfFiling = (handle, bundle) =>
  textHeld(State.of(handle), bundle)?.action ?? null;
