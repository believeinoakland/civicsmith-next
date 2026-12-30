// Starting review-copies: the slot of `slice/case-drafts` filled, its kind of inbox item, its producer of items, its
// consumer, every op provided, and its handle made.
import { bindInboxKind } from "@civicsmith/intake-inbox";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type Op, provideOp, type StandingCheck } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerCopyKeeper } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { READING_KIND, readAbout } from "./about.ts";
import { reviewCopies } from "./consumer.ts";
import { exportRun, readCopyRun } from "./copy.ts";
import * as D from "./declare.ts";
import { openRun, sendRun } from "./door.ts";
import { drawRun } from "./drawing.ts";
import { expungeRun } from "./expunge.ts";
import { GRANTS, grantRow, grantRun, grantsRun, revokeRun } from "./grants.ts";
import { producer } from "./items.ts";
import { keeperOf } from "./keeper.ts";
import { READING_BOUNDS } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { CHANGES, EDITS, entered, isSession, standing, whereHeld } from "./reach.ts";
import type { RunOf } from "./runs.ts";
import {
  ACKNOWLEDGES,
  acknowledgeRun,
  commentRun,
  commentsRun,
  readingItem,
  recordRun,
  SAYS,
  waitingRun,
} from "./saying.ts";
import type { Parser } from "./shapes.ts";
import { CopiesState } from "./state.ts";

/** The standing check of the act that ends a grant. */
const revoking =
  (state: CopiesState): StandingCheck<string> =>
  async (ctx, id) => {
    if (!isSession(ctx)) return [{ code: "not_a_session" }];
    const place = whereHeld(state, ctx, (shelf) => grantRow(shelf, id));
    if (place === null) return [{ code: "grant_unknown" }];
    return place.isOwner ? [] : [{ code: "not_an_owner" }];
  };
/** The standing check of the act that records what a reader sent. */
const recording =
  (state: CopiesState): StandingCheck<string> =>
  async (ctx, id) => {
    if (!isSession(ctx)) return [{ code: "not_a_session" }];
    const found = await readingItem(state, ctx, id);
    if (found === null || entered(state, ctx, found.about.project) === null) return [{ code: "reading_unknown" }];
    if (!state.given.contribute(ctx)) return [{ code: "capability_missing" }];
    const isGone = found.item.status === "discarded" || found.item.status === "expunged";
    return isGone ? [{ code: "reading_gone" }] : [];
  };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startReviewCopies: typeof C.startReviewCopies = (start) => {
  const state = new CopiesState(start);
  const refusedBy = (name: string, refused: { readonly code: string }) =>
    refuse("registration_refused", { package: name, packageCode: refused.code });

  const kept = registerCopyKeeper(start.drafts, keeperOf(state));
  if (!kept.ok) return refusedBy("slice/case-drafts", kept);
  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  const inbox = bindInboxKind(start.inbox, {
    name: READING_KIND,
    bounds: READING_BOUNDS,
    bytesMax: 0,
    discardable: true,
    seen: (ctx, about) => entered(state, ctx, readAbout(about).project) !== null,
  });
  if (!inbox.ok) return refusedBy("intake/inbox", inbox);
  state.inbox = inbox.value;
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refusedBy("kernel/notice", told);
  const consumer = registerConsumer(start.scheduler, reviewCopies(state));
  if (!consumer.ok) return refusedBy("kernel/scheduler", consumer);

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: Parser<A>,
    run: RunOf<Op<A, T, Codes, N>>,
    check: StandingCheck<string> | null = null,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        // A parser's one refusal is among every op's codes.
        return args.ok
          ? (run as (...given: unknown[]) => Promise<Outcome<T, Codes>>)(state, ctx, args.value)
          : (args as unknown as Outcome<T, Codes>);
      },
      null,
      check as StandingCheck<Codes> | null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.drawCopy, PARSE.drawCopy, drawRun, standing(state, CHANGES)),
    provide(D.readReviewCopy, PARSE.readReviewCopy, readCopyRun),
    provide(D.exportReviewCopy, PARSE.exportReviewCopy, exportRun),
    provide(D.grantReview, PARSE.grantReview, grantRun, standing(state, GRANTS)),
    provide(D.revokeReview, PARSE.revokeReview, revokeRun, revoking(state)),
    provide(D.grants, PARSE.grants, grantsRun),
    provide(D.openReviewCopy, PARSE.openReviewCopy, openRun),
    provide(D.sendReading, PARSE.sendReading, sendRun),
    provide(D.commentOnDraft, PARSE.commentOnDraft, commentRun, standing(state, SAYS)),
    provide(D.commentsOnDraft, PARSE.commentsOnDraft, commentsRun),
    provide(D.readingsWaiting, PARSE.readingsWaiting, waitingRun),
    provide(D.acknowledgeStatement, PARSE.acknowledgeStatement, acknowledgeRun, standing(state, ACKNOWLEDGES)),
    provide(D.recordReading, PARSE.recordReading, recordRun, recording(state)),
    provide(D.expungeFromDraft, PARSE.expungeFromDraft, expungeRun, standing(state, EDITS)),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const held: object = state;
  return accept(held as C.ReviewCopies);
};

export const registerDraftComposer: typeof C.registerDraftComposer = (copies, composer) => {
  const state = CopiesState.of(copies);
  if (state.composer !== null) return refuse("composer_registered");
  state.composer = composer;
  return accept(true);
};
