// Starting capture: what it registers with the packages below, its consumers, every op provided, and its handle made.
import { armAttestations } from "@civicsmith/intake-attestations";
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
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
import { registerAuthority, registerFrontierSource } from "@civicsmith/slice-looks";
import type {
  AsideAlready,
  CaptureStart,
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  LimitedAlready,
  NotAside,
  NotCollected,
  NotLimited,
  NotVerified,
  RegistrationRefused,
} from "../contract.ts";
import * as acts from "./acts.ts";
import { askForRun, askLater, captureNow, retry, takeOver, withdraw } from "./asking.ts";
import { captureCheck, releaseCheck } from "./checks.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { expungeOne } from "./expunge.ts";
import { adjacentFrontier, linkFrontier } from "./frontier.ts";
import * as held from "./held.ts";
import { INFORMATION } from "./ids.ts";
import { producersOf } from "./items.ts";
import * as limited from "./limited.ts";
import { classifyLink, linksOf, linkVerdicts } from "./links.ts";
import { accept, refuse } from "./outcome.ts";
import { recordUncaptured } from "./received.ts";
import * as redaction from "./redact.ts";
import { actReader, listRequests, mandateReader, seenRequest } from "./requests.ts";
import { limitedTo, ownSession, seenRow, sees, useOf } from "./sight.ts";
import { CaptureState } from "./state.ts";
import * as suggestions from "./suggestions.ts";
import * as uploads from "./uploads.ts";
import { said } from "./values.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type StartCode = RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

/** The slots of a passage of text a member wrote here: none is blank or too long. */
const everyWord = (...words: readonly (string | null)[]): boolean => words.every((one) => one === null || said(one));

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startCapture(start: CaptureStart): Outcome<Capturing, StartCode, Detail> {
  const state = new CaptureState(start);
  const handle: object = state;
  const capturing = handle as Capturing;
  const registered = register(state, capturing);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(capturing) : refuse(provided);
}

/** Registers what capture gives the packages below, and answers the first refusal, naming whose it is. */
function register(state: CaptureState, capturing: Capturing): Detail | null {
  const { record, provenance, fetching, looks, scheduler, items } = state.given;
  const from = (name: string, code: string): Detail => ({ package: `@civicsmith/${name}`, packageCode: code });
  // canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
  const corroborates = registerEdgeKind(
    record,
    "corroborates",
    "a member compared a document in hand with a posted copy, and they match",
  );
  if (!corroborates.ok) return from("kernel-record", corroborates.code);
  const filed = declareMechanicalOperation(record, "file_capture", ["title"]);
  if (!filed.ok) return from("kernel-record", filed.code);
  const linked = declareMechanicalOperation(record, "link_documents", ["references"]);
  if (!linked.ok) return from("kernel-record", linked.code);
  state.slots.registered = { corroborates: corroborates.value, filed: filed.value, linked: linked.value };

  const act = actReader(state);
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    ["kernel-record", () => registerCheck(record, captureCheck())],
    ["kernel-record", () => registerCheck(record, releaseCheck(state))],
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
    ["kernel-record", () => registerReleaseJudge(record, INFORMATION.name, limited.releaseJudge(state))],
    ["kernel-record", () => registerRestrictionJudge(record, INFORMATION.name, limited.restrictionJudge(state))],
    // A hold on a project covers what was limited to it; other material belongs to none.
    [
      "kernel-record",
      () => registerFocusReader(record, INFORMATION.name, (_, restrictedTo) => accept(restrictedTo ?? [])),
    ],
    // canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
    ["intake-fetch", () => registerMandateReader(fetching, "request", mandateReader(state))],
    ["kernel-provenance", () => registerActReader(provenance, "request", act)],
    ["slice-looks", () => registerAuthority(looks, "request", act)],
    ["slice-looks", () => registerFrontierSource(looks, "documents", "link", linkFrontier(capturing))],
    ["slice-looks", () => registerFrontierSource(looks, "documents", "adjacency", adjacentFrontier(capturing))],
    ...consumersOf(state).map((consumer) => ["kernel-scheduler", () => registerConsumer(scheduler, consumer)] as const),
    ...producersOf(state).map((producer) => ["kernel-notice", () => registerItemProducer(items, producer)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return from(name, done.code ?? "");
  }
  return null;
}

// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function armCapture(capturing: Capturing): Promise<void> {
  const state = CaptureState.of(capturing);
  await armAttestations(state.given.attesting);
  await state.arm();
}

type Items = OffendingItems;
/** A guard of an act: each code it may refuse with, and whether the call and the thing acted on pass. */
type Guards<C extends string> = readonly (readonly [C, (ctx: CallContext, on: string) => boolean])[];
type Acting = NotASession | CapabilityMissing;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: CaptureState): Exclude<StartCode, RegistrationRefused> | null {
  const refusals: Exclude<StartCode, RegistrationRefused>[] = [];
  const session = (ctx: CallContext): boolean => ownSession(state, ctx);
  const contributes = (ctx: CallContext): boolean => state.given.contribute(ctx);

  /** Leaves the alarm set for whatever an act owes now, a refused one that dropped something included. */
  const armed = async <R>(acts: boolean, answer: R): Promise<R> => {
    if (acts) await state.arm();
    return answer;
  };

  /** The first guard that refuses the call. */
  const guarded = <C extends string>(guards: Guards<C>, ctx: CallContext, on: string): C | null =>
    guards.find(([, holds]) => !holds(ctx, on))?.[0] ?? null;
  const itemsOf = (on: string): Items => (on === "" ? {} : { items: [on as Id<string>] });

  type Run<A, T extends JsonValue, C extends string> = (
    ctx: CallContext,
    args: A,
  ) => Promise<Outcome<T, C, Items>> | Outcome<T, C, Items>;

  /** Provides an op whose guards are asked before it runs; one that acts on a thing is asked them of that thing by
   *  whoever wants to know what the act needs. */
  const op = <A, T extends JsonValue, C extends string, N extends Nature, G extends C>(
    given: Op<A, T, C, N>,
    guards: Guards<G>,
    on: ((args: A) => string) | null,
    run: Run<A, T, C>,
  ): void => {
    const { target } = given.description;
    const standing: StandingCheck<C> | null =
      target === null
        ? null
        : async (ctx, id) =>
            guards
              .filter(([, holds]) => !holds(ctx, id))
              .slice(0, 1)
              .map(([code]) => ({ code, ...itemsOf(id) }));
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const refused = guarded(guards, ctx, thing);
        if (refused !== null) return refuse(refused, itemsOf(thing)) as Outcome<T, C, Items>;
        return armed(given.description.nature !== "look", await run(ctx, args));
      },
      null,
      standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const SESSION: Guards<NotASession> = [["not_a_session", session]];
  const ACTING: Guards<Acting> = [...SESSION, ["capability_missing", contributes]];
  const seen = (ctx: CallContext, document: string): boolean => sees(state, ctx, document);
  const SEEN: Guards<DocumentUnknown> = [["document_unknown", seen]];
  const ON_DOCUMENT: Guards<Acting | DocumentUnknown> = [...ACTING, ...SEEN];
  const stands = (is: string) => (ctx: CallContext, document: string) => acts.stateOf(state, ctx, document) === is;
  const NONE: Guards<never> = [];
  const inUse = (ctx: CallContext, document: string): boolean => useOf(state, ctx, document)?.inUse === true;

  // ---- capturing an address ----

  op(D.captureAddress, ACTING, null, (ctx, args) => captureNow(state, ctx, args));
  op(D.askForCapture, ACTING, null, (ctx, args) => askLater(state, ctx, args));
  op(D.requestCapture, NONE, null, (ctx, args) => askForRun(state, ctx, args));
  op(D.captureRequests, NONE, null, (ctx, { which, after, limit }) => listRequests(state, ctx, which, after, limit));
  const asked = (ctx: CallContext, request: string): boolean => seenRequest(state, ctx, request).ok;
  const REQUESTED: Guards<"request_unknown"> = [["request_unknown", asked]];
  op(
    D.retryCaptureRequest,
    [...ACTING, ...REQUESTED],
    ({ request }) => request,
    (ctx, { request, signIn }) => retry(state, ctx, request, signIn),
  );
  op(
    D.withdrawCaptureRequest,
    [...SESSION, ...REQUESTED],
    ({ request }) => request,
    (ctx, { request }) => withdraw(state, ctx, request),
  );
  op(
    D.takeOverCaptureRequest,
    [...ACTING, ...REQUESTED],
    ({ request }) => request,
    (ctx, { request }) => takeOver(state, ctx, request),
  );

  // ---- a file a member brings ----

  // canon:tyq3dm — Only a signed-in member uploads
  op(D.beginUpload, ACTING, null, (ctx, stated) => uploads.beginUpload(state, ctx, stated));
  op(D.putUploadPart, SESSION, null, (ctx, { upload, index, bytes }) =>
    uploads.putPart(state, ctx, upload, index, bytes),
  );
  op(D.finishUpload, ACTING, null, (ctx, { upload }) => uploads.finishUpload(state, ctx, upload));
  op(D.openUploads, SESSION, null, (ctx) => accept(uploads.openUploads(state, ctx)));
  op(D.abandonUpload, SESSION, null, (ctx, { upload }) => uploads.abandonUpload(state, ctx, upload));
  op(D.recordUncaptured, ACTING, null, (ctx, given) => recordUncaptured(state, ctx, given));

  // ---- what was limited ----

  op(D.limitedDocuments, SESSION, null, (ctx, { after, limit }) => limited.limitedDocuments(state, ctx, after, limit));
  const isLimited = (_: CallContext, document: string): boolean => limitedTo(state, document) !== null;
  const OPENING: Guards<NotASession | DocumentUnknown | NotLimited> = [...SESSION, ...SEEN, ["not_limited", isLimited]];
  provideSet(D.openToTeam, OPENING, SESSION, (ctx, { documents, reason }) =>
    everyWord(reason) ? accept(limited.openEach(state, ctx, documents, reason)) : refuse("words_malformed"),
  );
  provideSet(D.handOver, OPENING, SESSION, (ctx, { documents, to, reason }) =>
    everyWord(reason) ? accept(limited.handEach(state, ctx, documents, to, reason)) : refuse("words_malformed"),
  );
  const LIMITING: Guards<NotASession | DocumentUnknown | LimitedAlready> = [
    ...SESSION,
    ...SEEN,
    ["limited_already", (ctx, document) => !isLimited(ctx, document)],
  ];
  provideSet(D.limitToProjects, LIMITING, SESSION, (ctx, { documents, projects, reason }) =>
    everyWord(reason) ? limited.limitAll(state, ctx, documents, projects, reason) : refuse("words_malformed"),
  );

  // ---- what is held ----

  op(
    D.heldDocument,
    SEEN,
    ({ document }) => document,
    (ctx, { document }) => {
      const row = seenRow(state, ctx, document);
      return row === null ? refuse("document_unknown") : accept(held.heldOf(state, ctx, row));
    },
  );
  op(D.repeatsOf, NONE, null, (ctx, { document, after, limit }) => held.repeatsOf(state, ctx, document, after, limit));
  op(
    D.weighDocument,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, { document, weighing, reason }) =>
      everyWord(reason)
        ? accept(acts.weighDocument(state, ctx, document, weighing, reason))
        : refuse("words_malformed"),
  );
  op(D.heldAt, NONE, null, (ctx, { at, after, limit }) => held.heldAt(state, ctx, at, after, limit));
  op(D.observationsOf, NONE, null, (ctx, { document, after, limit }) =>
    held.observationsOf(state, ctx, document, after, limit),
  );
  op(D.partsOf, NONE, null, (ctx, { document, after, limit }) => held.partsOf(state, ctx, document, after, limit));
  op(
    D.fileOnItsOwn,
    ON_DOCUMENT,
    ({ page }) => page,
    (ctx, { page, part, weighing }) => acts.filePart(state, ctx, page, part, weighing),
  );
  op(D.archiveEntries, NONE, null, (ctx, { document, state: which, after, limit }) =>
    held.archiveEntries(state, ctx, document, which, after, limit),
  );
  op(D.linksOf, NONE, null, (ctx, { document, after, limit }) => linksOf(state, ctx, document, after, limit));
  op(D.linkVerdicts, NONE, null, (ctx, { document, index }) => linkVerdicts(state, ctx, document, index));
  op(
    D.classifyLink,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, given) => (everyWord(given.reason) ? classifyLink(state, ctx, given) : refuse("words_malformed")),
  );

  // ---- captures still held ----

  op(D.heldCaptures, NONE, null, (ctx, { of, which, after, limit }) =>
    held.heldCaptures(state, ctx, of, which, after, limit),
  );
  const isAside = (_: CallContext, document: string): boolean => held.asideOf(state, document) !== null;
  const ASIDE: Guards<Acting | DocumentUnknown | NotCollected | AsideAlready> = [
    ...ON_DOCUMENT,
    ["not_collected", stands("collected")],
    ["aside_already", (ctx, document) => !isAside(ctx, document)],
  ];
  provideSet(D.setAsideDocuments, ASIDE, ACTING, (ctx, { documents, reason }) =>
    everyWord(reason) ? acts.setAside(state, ctx, documents, reason) : refuse("words_malformed"),
  );
  const RESTORING: Guards<Acting | DocumentUnknown | NotAside> = [...ON_DOCUMENT, ["not_aside", isAside]];
  provideSet(D.restoreDocuments, RESTORING, ACTING, (ctx, { documents, reason }) =>
    everyWord(reason) ? acts.restore(state, ctx, documents, reason) : refuse("words_malformed"),
  );

  // ---- releasing ----

  op(D.reviewForRelease, SESSION, null, (ctx, { document }) => acts.review(state, ctx, document));
  const RELEASING: Guards<Acting | DocumentUnknown | NotCollected | AsideAlready | DocumentNotInUse> = [
    ...ASIDE,
    ["document_not_in_use", inUse],
  ];
  // canon:p8n46s — Verifying a captured item is a named member's act
  provideSet(D.releaseDocuments, RELEASING, ACTING, (ctx, { documents, reason, alike }) => {
    if (!everyWord(reason, alike)) return refuse("words_malformed");
    if (documents.length > 1 && alike === null) return refuse("batch_unacknowledged");
    return accept(acts.releaseEach(state, ctx, documents, reason, alike));
  });
  const RETIRING: Guards<Acting | DocumentUnknown | NotVerified> = [
    ...ON_DOCUMENT,
    ["not_verified", stands("verified")],
  ];
  op(
    D.retireDocument,
    RETIRING,
    ({ document }) => document,
    (ctx, { document, reason }) =>
      everyWord(reason) ? acts.retire(state, ctx, document, reason) : refuse("words_malformed"),
  );

  // ---- suggestions ----

  op(D.suggestHeldCapture, NONE, null, (ctx, given) =>
    everyWord(given.reason) ? suggestions.suggest(state, ctx, given) : refuse("words_malformed"),
  );
  op(D.heldSuggestions, SESSION, null, (ctx, { question }) => suggestions.suggestionsFor(state, ctx, question));
  op(D.answerSuggestion, SESSION, null, (ctx, { suggestion, taken }) =>
    suggestions.answer(state, ctx, suggestion, taken),
  );
  op(D.wantSuggestions, SESSION, null, (ctx, { wanted }) => accept(suggestions.want(state, ctx, wanted)));

  // ---- what a member says of a document ----

  op(
    D.declareOrigin,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, { document, system, reason }) => {
      if (!everyWord(reason)) return refuse("words_malformed");
      if (!state.given.systemKnown(system)) return refuse("system_unknown");
      return accept(acts.declareOrigin(state, ctx, document, system, reason));
    },
  );
  op(D.corroborateCopy, ACTING, null, (ctx, { held: inHand, posted, reason }) =>
    everyWord(reason) ? acts.corroborate(state, ctx, inHand, posted, reason) : refuse("words_malformed"),
  );
  const accounting: Guards<NotASession | DocumentUnknown | "not_the_capturer"> = [
    ...SESSION,
    ...SEEN,
    ["not_the_capturer", (ctx, document) => acts.isCapturer(state, document, ctx.caller)],
  ];
  op(
    D.addCaptureAccount,
    accounting,
    ({ document }) => document,
    (ctx, { document, ...given }) =>
      everyWord(given.words) ? acts.addAccount(state, ctx, document, given) : refuse("words_malformed"),
  );
  op(
    D.captureAccounts,
    [...SESSION, ...SEEN],
    ({ document }) => document,
    (_, { document }) => accept(acts.accountsOf(state, document)),
  );

  // ---- redaction ----

  op(
    D.flagForRedaction,
    [...SEEN, ["document_not_in_use", inUse]] as Guards<DocumentUnknown | DocumentNotInUse>,
    ({ document }) => document,
    (ctx, { document, removals }) => {
      // A machine's flag is a proposal; a member's is made in their own session.
      if (!everyWord(...removals.map(({ reason }) => reason))) return refuse("words_malformed");
      return accept({ flagged: redaction.flag(state, ctx, document, removals) });
    },
  );
  op(
    D.redactionsOf,
    [...SESSION, ...SEEN],
    ({ document }) => document,
    (ctx, { document }) => accept(redaction.redactionsOf(state, ctx, document)),
  );
  op(
    D.passOverCandidates,
    ON_DOCUMENT,
    ({ document }) => document,
    (ctx, { document, candidates }) => accept({ passed: redaction.endCandidates(state, ctx, document, candidates) }),
  );
  op(
    D.redactDocument,
    [...ON_DOCUMENT, ["document_not_in_use", inUse]] as Guards<Acting | DocumentUnknown | DocumentNotInUse>,
    ({ document }) => document,
    async (ctx, { document, removals, copy }) =>
      everyWord(...removals.map(({ reason }) => reason))
        ? redaction.redact(state, ctx, document, removals, copy)
        : refuse("words_malformed"),
  );
  op(D.approveRedaction, ACTING, null, async (ctx, given) => {
    if (!everyWord(given.reason)) return refuse("words_malformed");
    return redaction.approve(state, ctx, given);
  });

  // ---- expunging ----

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  op(
    D.expungeDocument,
    ON_DOCUMENT,
    ({ document }) => document,
    async (ctx, { document, ground, reason }) => {
      if (!everyWord(reason)) return refuse("words_malformed");
      if (ground.ground === "court_order" && ground.order.trim() === "") return refuse("ground_incomplete");
      if (ground.ground === "lawful_demand" && (ground.demand.trim() === "" || ground.demandKind.trim() === ""))
        return refuse("ground_incomplete");
      // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
      if (ground.ground === "lawful_demand" && !state.given.demandKnown(ground.demandKind))
        return refuse("demand_kind_unlisted");
      return expungeOne(state, ctx, document, ground, reason);
    },
  );
  return refusals[0] ?? null;

  /** Provides an act on a set: what is asked of each thing is asked by whoever wants to know what the act needs, and
   *  by the act itself of every one, while the call is held only to what turns on the caller. What one thing is
   *  refused with is a code of its own item, which an op's type states apart from its codes. */
  function provideSet<A, T extends JsonValue, C extends string, G extends string>(
    given: Op<A, T, C, "authored">,
    guards: Guards<G>,
    caller: Guards<C & Acting> | Guards<NotASession>,
    run: Run<A, T, C>,
  ): void {
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const refused = guarded(caller as Guards<C>, ctx, "");
        return refused === null ? armed(true, await run(ctx, args)) : (refuse(refused) as Outcome<T, C, Items>);
      },
      null,
      (async (ctx: CallContext, id: Id<string>) =>
        guards
          .filter(([, holds]) => !holds(ctx, id))
          .slice(0, 1)
          .map(([code]) => ({ code, ...itemsOf(id) }))) as unknown as StandingCheck<C>,
    );
    if (!provided.ok) refusals.push(provided.code);
  }
}
