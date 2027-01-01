// Starting: what is registered with other packages, every op provided, and the handle made; and the slots, filled after
// it.
import { registerWake } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { clearConsumer } from "./clearing.ts";
import { handRun, limitedRun, openRun, shareRun } from "./confiding.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { limitRun } from "./limiting.ts";
import { approveRun, flagRun, forgetFlagWords, passOverRun, redactionsRun, redactRun } from "./redacting.ts";
import { expungeRun, removalToldRun } from "./removing.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startWithholding: typeof C.startWithholding = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, clearConsumer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetFlagWords(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  registerWake(start.captureHold, D.PACKAGE_NAME, async () => void (await arm(start.scheduler)));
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
  const { PARSE } = D;
  const provided = [
    provide(D.limitedDocuments, PARSE.limitedDocuments, limitedRun),
    provide(D.shareWithProjects, PARSE.shareWithProjects, shareRun),
    provide(D.openToTeam, PARSE.openToTeam, openRun),
    provide(D.handOver, PARSE.handOver, handRun),
    provide(D.limitToProjects, PARSE.limitToProjects, limitRun),
    provide(D.flagForRedaction, PARSE.flagForRedaction, flagRun),
    provide(D.redactionsOf, PARSE.redactionsOf, redactionsRun),
    provide(D.passOverCandidates, PARSE.passOverCandidates, passOverRun),
    provide(D.redactDocument, PARSE.redactDocument, redactRun),
    provide(D.approveRedaction, PARSE.approveRedaction, approveRun),
    provide(D.expungeDocument, PARSE.expungeDocument, expungeRun),
    provide(D.removalTold, PARSE.removalTold, removalToldRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.WithholdingActs);
};

export const registerPublishedReader: typeof C.registerPublishedReader = (withholding, reader) => {
  const state = State.of(withholding);
  if (state.published !== null) return refuse("published_reader_registered");
  state.published = reader;
  return accept(true);
};

export const registerSentLetters: typeof C.registerSentLetters = (withholding, reader) => {
  const state = State.of(withholding);
  if (state.sentLetters !== null) return refuse("sent_letters_registered");
  state.sentLetters = reader;
  return accept(true);
};

export const registerDocumentForgetter: typeof C.registerDocumentForgetter = (withholding, owner, forget) => {
  const state = State.of(withholding);
  if (!state.given.forgetters.includes(owner)) return refuse("document_forgetter_unexpected");
  if (state.forgetters.has(owner)) return refuse("document_forgetter_registered");
  state.forgetters.set(owner, forget);
  return accept(true);
};

export const registerRestingReader: typeof C.registerRestingReader = (withholding, owner, reader) => {
  const state = State.of(withholding);
  if (!state.given.resting.includes(owner)) return refuse("resting_reader_unexpected");
  if (state.resting.has(owner)) return refuse("resting_reader_registered");
  state.resting.set(owner, reader);
  return accept(true);
};

export const registerPlaceJudge: typeof C.registerPlaceJudge = (withholding, judge) => {
  const state = State.of(withholding);
  if (state.places !== null) throw new TypeError("withholding: what judges the places in a document is registered");
  state.places = judge;
};
