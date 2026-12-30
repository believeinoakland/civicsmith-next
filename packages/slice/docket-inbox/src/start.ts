// Starting: the two kinds of inbox item bound, what is registered with other packages, every op provided, and the handle
// made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerFilingExpunged } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { goneConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { expungeRun, filingExpunged, forgetSuggestedWords } from "./expunging.ts";
import { asidesRun, fileRun, sentRun, setAsideRun } from "./filing.ts";
import { producer } from "./items.ts";
import { doorRun, sendRun, standingRun, subjectsRun } from "./outside.ts";
import { bindKind } from "./sent.ts";
import { State } from "./state.ts";
import { askRun, openRun, setSuggestionAsideRun, suggestRun, takeUpRun } from "./suggestions.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };
const refusedBy = (name: string, code: string) =>
  ({ ok: false, code: "registration_refused", package: name, packageCode: code }) as const;

export const startDocketInbox: typeof C.startDocketInbox = (start) => {
  const claimed = bindKind(start.inbox, "docket_response");
  if (!claimed.ok) return refusedBy("intake/inbox", claimed.code);
  const unclaimed = bindKind(start.inbox, "docket_submission");
  if (!unclaimed.ok) return refusedBy("intake/inbox", unclaimed.code);
  const state = new State(start, { docket_response: claimed.value, docket_submission: unclaimed.value });
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, goneConsumer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetSuggestedWords(state))],
    ["slice/docket", () => registerFilingExpunged(start.docket, filingExpunged(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refusedBy(name, done.code);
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
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provided = [
    provide(D.subjectsOf, PARSE.subjectsOf, subjectsRun),
    provide(D.standingOf, PARSE.standingOf, standingRun),
    provide(D.docketDoor, PARSE.docketDoor, doorRun),
    provide(D.sendToDocket, PARSE.sendToDocket, sendRun),
    provide(D.sentToCase, PARSE.sentToCase, sentRun),
    provide(D.fileSubmission, PARSE.fileSubmission, fileRun),
    provide(D.setClaimAside, PARSE.setClaimAside, setAsideRun),
    provide(D.claimsSetAside, PARSE.claimsSetAside, asidesRun),
    provide(D.askForResponses, PARSE.askForResponses, askRun),
    provide(D.suggestResponse, PARSE.suggestResponse, suggestRun),
    provide(D.openSuggestedResponses, PARSE.openSuggestedResponses, openRun),
    provide(D.takeUpResponse, PARSE.takeUpResponse, takeUpRun),
    provide(D.setResponseAside, PARSE.setResponseAside, setSuggestionAsideRun),
    provide(D.expungeFromDocketInbox, PARSE.expungeFromDocketInbox, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.DocketInbox);
};
