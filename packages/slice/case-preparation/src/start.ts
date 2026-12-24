// Starting case-preparation: the slots of others it fills, its items, its consumer, every op provided, and its handle
// made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type Nature, type Op, provideOp, type StandingCheck } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { draftFor, registerDraftComposer } from "@civicsmith/slice-case-drafts";
import { registerLateDisclosures } from "@civicsmith/slice-docket";
import { registerAuthority } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { acknowledgeRun } from "./acknowledge.ts";
import { composerOf } from "./composer.ts";
import { preparedCasesConsumer } from "./consumer.ts";
import { askForCreditsRun, chooseCreditRun, creditAskedRun, creditsRun } from "./credits.ts";
import * as D from "./declare.ts";
import { leaveOutRun, readyEvidenceRun, sayHowRun } from "./evidence.ts";
import { expungeMineRun, expungeRun } from "./expunge.ts";
import { checkHomeDetailsRun, homeDetailsRun, leaveVisibleRun } from "./home.ts";
import { producer } from "./items.ts";
import { lateDisclosures } from "./late.ts";
import { accept, refuse } from "./outcome.ts";
import { checkCaseRun, prepareCaseRun } from "./prepare.ts";
import { endHoldRun, preparedCasesRun, readPreparedRun } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import type { Parser } from "./shapes.ts";
import { entered, HANDS, isSession, OWNERS, standing } from "./sight.ts";
import { preparedAt, standsNow } from "./standing.ts";
import { PreparingState } from "./state.ts";

/** The standing check of the act that ends a hold. */
const ending =
  (state: PreparingState): StandingCheck<string> =>
  async (ctx, id) => {
    if (!isSession(ctx)) return [{ code: "not_a_session" }];
    for (const project of state.given.everyProject()) {
      const place = entered(state, ctx, project);
      const one = place === null ? null : preparedAt(place.shelf, id);
      if (place === null || one === null) continue;
      if (!place.isOwner) return [{ code: "not_an_owner" }];
      const { is } = standsNow(place.shelf, one);
      return is === "held" || is === "undetermined" ? [] : [{ code: "not_held" }];
    }
    return [{ code: "preparation_unknown" }];
  };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startCasePreparation: typeof C.startCasePreparation = (start) => {
  const state = new PreparingState(start);
  const refusedBy = (name: string, refused: { readonly code: string }) =>
    refuse("registration_refused", { package: name, packageCode: refused.code });

  const composer = registerDraftComposer(start.caseDrafts, composerOf(state));
  if (!composer.ok) return refusedBy("slice/case-drafts", composer);
  const late = registerLateDisclosures(start.docket, lateDisclosures(state));
  if (!late.ok) return refusedBy("slice/docket", late);
  // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
  const authority = registerAuthority(start.looks, "ratification", (ctx, draft) =>
    start
      .everyProject()
      .some((project) => entered(state, ctx, project) !== null && draftFor(start.caseDrafts, ctx, project, draft).ok),
  );
  if (!authority.ok) return refusedBy("slice/looks", authority);
  const told = registerItemProducer(start.items, producer(state));
  if (!told.ok) return refusedBy("kernel/notice", told);
  const consumer = registerConsumer(start.scheduler, preparedCasesConsumer(state));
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
  const owners = standing(state, OWNERS);
  const provisions = [
    provide(D.credits, PARSE.credits, creditsRun),
    provide(D.askForCredits, PARSE.askForCredits, askForCreditsRun, owners),
    provide(D.creditAsked, PARSE.creditAsked, creditAskedRun),
    provide(D.chooseCredit, PARSE.chooseCredit, chooseCreditRun),
    provide(D.readyEvidence, PARSE.readyEvidence, readyEvidenceRun, standing(state, HANDS)),
    provide(D.leaveOutOfCase, PARSE.leaveOutOfCase, leaveOutRun, owners),
    provide(D.sayHowTheyKnow, PARSE.sayHowTheyKnow, sayHowRun, owners),
    provide(D.homeDetails, PARSE.homeDetails, homeDetailsRun),
    provide(D.checkHomeDetails, PARSE.checkHomeDetails, checkHomeDetailsRun, standing(state, HANDS)),
    provide(D.leaveVisible, PARSE.leaveVisible, leaveVisibleRun, standing(state, HANDS)),
    provide(D.acknowledgeForCase, PARSE.acknowledgeForCase, acknowledgeRun, owners),
    provide(D.checkCase, PARSE.checkCase, checkCaseRun),
    provide(D.prepareCase, PARSE.prepareCase, prepareCaseRun, owners),
    provide(D.preparedCases, PARSE.preparedCases, preparedCasesRun),
    provide(D.readPrepared, PARSE.readPrepared, readPreparedRun),
    provide(D.endHold, PARSE.endHold, endHoldRun, ending(state)),
    provide(D.expungeFromPreparation, PARSE.expungeFromPreparation, expungeRun),
    provide(D.expungeMyCredit, PARSE.expungeMyCredit, expungeMineRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const held: object = state;
  return accept(held as C.Preparing);
};
