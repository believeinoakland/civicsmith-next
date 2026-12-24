// Starting: what is registered with other packages, every op provided, and the handle made.
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import {
  declareMechanicalOperation,
  registerCheck,
  registerEdgeKind,
  registerFocusReader,
  registerReleaseJudge,
  registerRestrictionJudge,
} from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKeeperOf, fileKindOf } from "@civicsmith/kernel-store";
import { registerAuthority, registerFrontierSource } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import * as acts from "./acts.ts";
import * as archives from "./archives.ts";
import { captureAddressRun } from "./asking.ts";
import { consumers } from "./consumers.ts";
import * as D from "./declare.ts";
import * as derive from "./derive.ts";
import * as expunge from "./expunge.ts";
import { adjacentFrontier, linkFrontier } from "./frontier.ts";
import * as held from "./held.ts";
import { INFORMATION } from "./ids.ts";
import { endedProducer, pausedProducer } from "./items.ts";
import * as limited from "./limited.ts";
import * as links from "./links.ts";
import { CORROBORATES, FILES_OPERATION, LINKS_OPERATION, PACKAGE_NAME } from "./names.ts";
import * as parts from "./parts.ts";
import * as redact from "./redact.ts";
import * as requests from "./requests.ts";
import { focusReader } from "./sight.ts";
import { type Run, type Standing, State } from "./state.ts";
import { stillHeldProducer } from "./still.ts";
import * as suggestions from "./suggestions.ts";
import * as uploads from "./uploads.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };
/** What a document the system files may state of itself in its front matter: every field, since it makes the document. */
const FILED_FIELDS = [
  "id",
  "object_type",
  "schema",
  "title",
  "current_state",
  "prior_state",
  "created",
  "last_updated",
  "produced_by",
  "group",
  "references",
  "state_history",
  "annotations_open",
  "reeval_pending",
  "visuals",
];

export const startCapture: typeof C.startCapture = (start) => {
  const own = fileKindOf(start.derived) === "derived" && fileKeeperOf(start.derived) === PACKAGE_NAME;
  if (fileKindOf(start.files) !== "captured" || !own) throw new TypeError("capture: it was given other files");

  const state = new State(start);
  const made: object = state;
  const handle = made as C.Capturing;
  const { record, fetching, looks, provenance, scheduler, items } = start;
  const refused = (name: string, packageCode: string) =>
    refuse("registration_refused", { package: name, packageCode } as const);

  const corroborates = registerEdgeKind(
    record,
    CORROBORATES,
    "A member compared the first, held in hand, with the second, a posted copy, and found that they match.",
  );
  if (!corroborates.ok) return refused("kernel/record", corroborates.code);
  const files = declareMechanicalOperation(record, FILES_OPERATION, FILED_FIELDS);
  if (!files.ok) return refused("kernel/record", files.code);
  const linked = declareMechanicalOperation(record, LINKS_OPERATION, ["references"]);
  if (!linked.ok) return refused("kernel/record", linked.code);
  state.register({ corroborates: corroborates.value, files: files.value, links: linked.value });

  const { mandate, seen } = requests.requestReaders(state);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", () => registerReleaseJudge(record, INFORMATION.name, limited.releaseJudge(state))],
    ["kernel/record", () => registerRestrictionJudge(record, INFORMATION.name, limited.restrictionJudge(state))],
    ["kernel/record", () => registerFocusReader(record, INFORMATION.name, focusReader(state))],
    ...acts.checks(state).map((check) => ["kernel/record", () => registerCheck(record, check)] as const),
    // Three producers, so that one that fails takes nothing from the others.
    ...[endedProducer, pausedProducer, stillHeldProducer].map(
      (producer) => ["kernel/notice", () => registerItemProducer(items, producer(state))] as const,
    ),
    ["intake/fetch", () => registerMandateReader(fetching, "request", mandate)],
    ["kernel/provenance", () => registerActReader(provenance, "request", seen)],
    ["slice/looks", () => registerAuthority(looks, "request", seen)],
    ["slice/looks", () => registerFrontierSource(looks, "documents", "link", linkFrontier(handle))],
    ["slice/looks", () => registerFrontierSource(looks, "documents", "adjacency", adjacentFrontier(handle))],
    ...consumers(state).map((one) => ["kernel/scheduler", () => registerConsumer(scheduler, one)] as const),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refused(name, done.code);
  }

  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. An op
   *  that is on a kind of object gives the check that stands for the caller and that object alone. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<NoInfer<A>, "arguments_malformed">,
    run: Run<Op<A, T, K, N>>,
    standing: Standing<Op<A, T, K, N>> | null = null,
  ) => {
    const work = run as unknown as (
      state: State,
      ctx: Parameters<typeof run>[1],
      args: A,
    ) => Promise<Outcome<T, K, OffendingItems>>;
    return provideOp<A, T, K, N>(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? work(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      standing === null ? null : async (ctx, target) => standing(state, ctx, target) as readonly never[],
    );
  };
  const { PARSE } = D;
  const provided = [
    () => provide(D.captureAddress, PARSE.captureAddress, captureAddressRun),
    () => provide(D.askForCapture, PARSE.askForCapture, requests.askForCaptureRun),
    () => provide(D.requestCapture, PARSE.requestCapture, requests.requestCaptureRun),
    () => provide(D.captureRequests, PARSE.captureRequests, requests.captureRequestsRun),
    () => provide(D.retryCaptureRequest, PARSE.retryCaptureRequest, requests.retryRun, requests.retryStanding),
    () =>
      provide(D.withdrawCaptureRequest, PARSE.withdrawCaptureRequest, requests.withdrawRun, requests.withdrawStanding),
    () =>
      provide(D.takeOverCaptureRequest, PARSE.takeOverCaptureRequest, requests.takeOverRun, requests.takeOverStanding),
    () => provide(D.beginUpload, PARSE.beginUpload, uploads.beginUploadRun),
    () => provide(D.putUploadPart, PARSE.putUploadPart, uploads.putUploadPartRun),
    () => provide(D.finishUpload, PARSE.finishUpload, uploads.finishUploadRun),
    () => provide(D.openUploads, PARSE.openUploads, uploads.openUploadsRun),
    () => provide(D.abandonUpload, PARSE.abandonUpload, uploads.abandonUploadRun),
    () => provide(D.recordUncaptured, PARSE.recordUncaptured, uploads.recordUncapturedRun),
    () => provide(D.limitedDocuments, PARSE.limitedDocuments, limited.limitedDocumentsRun),
    () => provide(D.openToTeam, PARSE.openToTeam, limited.openToTeamRun, limited.openToTeamStanding),
    () => provide(D.handOver, PARSE.handOver, limited.handOverRun, limited.handOverStanding),
    () =>
      provide(D.limitToProjects, PARSE.limitToProjects, limited.limitToProjectsRun, limited.limitToProjectsStanding),
    () => provide(D.heldDocument, PARSE.heldDocument, held.heldDocumentRun, held.heldDocumentStanding),
    () => provide(D.repeatsOf, PARSE.repeatsOf, derive.repeatsOfRun, derive.repeatsOfStanding),
    () => provide(D.weighDocument, PARSE.weighDocument, acts.weighRun, acts.weighStanding),
    () => provide(D.heldAt, PARSE.heldAt, held.heldAtRun),
    () => provide(D.observationsOf, PARSE.observationsOf, held.observationsOfRun, held.observationsOfStanding),
    () => provide(D.partsOf, PARSE.partsOf, parts.partsOfRun, parts.partsOfStanding),
    () => provide(D.fileOnItsOwn, PARSE.fileOnItsOwn, parts.fileOnItsOwnRun, parts.fileOnItsOwnStanding),
    () => provide(D.archiveEntries, PARSE.archiveEntries, archives.archiveEntriesRun, archives.archiveEntriesStanding),
    () => provide(D.linksOf, PARSE.linksOf, links.linksOfRun, links.linksOfStanding),
    () => provide(D.linkVerdicts, PARSE.linkVerdicts, links.linkVerdictsRun, links.linkVerdictsStanding),
    () => provide(D.classifyLink, PARSE.classifyLink, links.classifyLinkRun, links.classifyLinkStanding),
    () => provide(D.heldCaptures, PARSE.heldCaptures, held.heldCapturesRun),
    () => provide(D.setAsideDocuments, PARSE.setAsideDocuments, acts.setAsideRun, acts.setAsideStanding),
    () => provide(D.restoreDocuments, PARSE.restoreDocuments, acts.restoreRun, acts.restoreStanding),
    () => provide(D.reviewForRelease, PARSE.reviewForRelease, acts.reviewRun, acts.reviewStanding),
    () => provide(D.releaseDocuments, PARSE.releaseDocuments, acts.releaseRun, acts.releaseStanding),
    () => provide(D.retireDocument, PARSE.retireDocument, acts.retireRun, acts.retireStanding),
    () => provide(D.suggestHeldCapture, PARSE.suggestHeldCapture, suggestions.suggestRun),
    () =>
      provide(
        D.heldSuggestions,
        PARSE.heldSuggestions,
        suggestions.heldSuggestionsRun,
        suggestions.heldSuggestionsStanding,
      ),
    () => provide(D.answerSuggestion, PARSE.answerSuggestion, suggestions.answerSuggestionRun),
    () => provide(D.wantSuggestions, PARSE.wantSuggestions, suggestions.wantSuggestionsRun),
    () => provide(D.declareOrigin, PARSE.declareOrigin, acts.declareOriginRun, acts.declareOriginStanding),
    () => provide(D.corroborateCopy, PARSE.corroborateCopy, acts.corroborateRun, acts.corroborateStanding),
    () => provide(D.addCaptureAccount, PARSE.addCaptureAccount, acts.addAccountRun, acts.addAccountStanding),
    () => provide(D.captureAccounts, PARSE.captureAccounts, acts.accountsRun, acts.accountsStanding),
    () => provide(D.flagForRedaction, PARSE.flagForRedaction, redact.flagRun, redact.flagStanding),
    () => provide(D.redactionsOf, PARSE.redactionsOf, redact.redactionsOfRun, redact.redactionsOfStanding),
    () => provide(D.passOverCandidates, PARSE.passOverCandidates, redact.passOverRun, redact.passOverStanding),
    () => provide(D.redactDocument, PARSE.redactDocument, redact.redactRun, redact.redactStanding),
    () => provide(D.approveRedaction, PARSE.approveRedaction, redact.approveRun, redact.approveStanding),
    () => provide(D.expungeDocument, PARSE.expungeDocument, expunge.expungeRun, expunge.expungeStanding),
  ];
  for (const one of provided) {
    const done = one();
    if (!done.ok) return refuse(done.code);
  }
  return accept(handle);
};
