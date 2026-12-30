// Starting: what is registered with other packages, every op provided, and the handle made.
import { registerWake } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerEdgeKind } from "@civicsmith/kernel-record";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKeeperOf } from "@civicsmith/kernel-store";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerFrontierSource } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { accountRun, accountsRun } from "./accounts.ts";
import { restoreRun, setAsideRun } from "./aside.ts";
import { giveReasonRun, whyBroughtInRun } from "./brought.ts";
import { deriveConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { heldCapturesRun } from "./held.ts";
import { adjacentFrontier, classifyRun, linkFrontier, linksRun, verdictsRun } from "./links.ts";
import { corroborateRun, MATCHES, matchesRun, withdrawRun } from "./matches.ts";
import { declareRun, originsRun } from "./origins.ts";
import { releaseRun, retireRun, reviewRun, standingRun } from "./releasing.ts";
import { heldDocumentRun, repeatsRun } from "./seen.ts";
import { State } from "./state.ts";
import { answerRun, dismissedRun, forgetSuggestedWords, suggestionsRun, suggestRun, wantRun } from "./suggesting.ts";
import { accept, refuse } from "./values.ts";
import { heldAtRun } from "./versions.ts";

export const startReview: typeof C.startReview = (start) => {
  // Another package's files would be removed here as named by no page.
  if (fileKeeperOf(start.derived) !== D.PACKAGE_NAME)
    throw new TypeError("review: the derived files given aren't this package's own");
  const matches = registerEdgeKind(start.record, MATCHES.name, MATCHES.meaning);
  if (!matches.ok) return refuse("registration_refused", { package: "kernel/record", packageCode: matches.code });
  const state = new State(start, matches.value);
  const held: object = state;
  registerWake(start.captureHold, D.PACKAGE_NAME, async () => void (await arm(start.scheduler)));
  const consumer = registerConsumer(start.scheduler, deriveConsumer(state));
  if (!consumer.ok) return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumer.code });
  const forgets = registerWordsForgetter(start.work, forgetSuggestedWords(state));
  if (!forgets.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgets.code });
  const handle = held as C.Reviewing;
  for (const [channel, source] of [
    ["link", linkFrontier(handle)],
    ["adjacency", adjacentFrontier(handle)],
  ] as const) {
    const registered = registerFrontierSource(start.looks, "documents", channel, source);
    if (!registered.ok) return refuse("registration_refused", { package: "slice/looks", packageCode: registered.code });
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
    provide(D.heldDocument, PARSE.heldDocument, heldDocumentRun),
    provide(D.repeatsOf, PARSE.repeatsOf, repeatsRun),
    provide(D.heldAt, PARSE.heldAt, heldAtRun),
    provide(D.linksOf, PARSE.linksOf, linksRun),
    provide(D.linkVerdicts, PARSE.linkVerdicts, verdictsRun),
    provide(D.classifyLink, PARSE.classifyLink, classifyRun),
    provide(D.heldCaptures, PARSE.heldCaptures, heldCapturesRun),
    provide(D.setAsideDocuments, PARSE.setAsideDocuments, setAsideRun),
    provide(D.restoreDocuments, PARSE.restoreDocuments, restoreRun),
    provide(D.reviewForRelease, PARSE.reviewForRelease, reviewRun),
    provide(D.releaseDocuments, PARSE.releaseDocuments, releaseRun),
    provide(D.retireDocument, PARSE.retireDocument, retireRun),
    provide(D.documentStanding, PARSE.documentStanding, standingRun),
    provide(D.suggestHeldCapture, PARSE.suggestHeldCapture, suggestRun),
    provide(D.heldSuggestions, PARSE.heldSuggestions, suggestionsRun),
    provide(D.dismissedSuggestions, PARSE.dismissedSuggestions, dismissedRun),
    provide(D.answerSuggestion, PARSE.answerSuggestion, answerRun),
    provide(D.wantSuggestions, PARSE.wantSuggestions, wantRun),
    provide(D.declareOrigin, PARSE.declareOrigin, declareRun),
    provide(D.originsDeclared, PARSE.originsDeclared, originsRun),
    provide(D.giveReasonBroughtIn, PARSE.giveReasonBroughtIn, giveReasonRun),
    provide(D.whyBroughtIn, PARSE.whyBroughtIn, whyBroughtInRun),
    provide(D.corroborateCopy, PARSE.corroborateCopy, corroborateRun),
    provide(D.withdrawMatch, PARSE.withdrawMatch, withdrawRun),
    provide(D.matchesRecorded, PARSE.matchesRecorded, matchesRun),
    provide(D.addCaptureAccount, PARSE.addCaptureAccount, accountRun),
    provide(D.captureAccounts, PARSE.captureAccounts, accountsRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  // Drawn now, since a list is read in whatever transaction its caller has open.
  state.secret();
  return accept(handle);
};
