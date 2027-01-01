// Starting guides: every op provided with its dry run and standing check, and its handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import type { Guides, GuidesStart, LibraryGuide } from "../contract.ts";
import * as acts from "./acts.ts";
import * as between from "./between.ts";
import * as D from "./declare.ts";
import { expungeForeseen, expungeGuideWordsRun, forgetProposedWords, takeLeftReasons } from "./expunge.ts";
import { CIVICSMITH_GUIDES } from "./library.ts";
import { accept, must } from "./outcome.ts";
import { procedureGuidesRun } from "./procedures.ts";
import * as proposals from "./proposals.ts";
import * as reads from "./reads.ts";
import * as stands from "./standing.ts";
import { GuidesState } from "./state.ts";

type Answered<T, C extends string> = Outcome<T, C, OffendingItems>;
type Asked<A, R> = (state: GuidesState, ctx: CallContext, args: A) => R;
type Parse<A, C extends string> = (input: unknown) => Outcome<A, C>;

/** Starts guides over a library, which is the release's for every caller but the tests of what a library guide allows. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startOver(
  start: GuidesStart,
  library: readonly LibraryGuide[],
): Outcome<Guides, OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch> {
  const state = new GuidesState(start, library);
  /** Provides an op that has neither a dry run nor an object. As every op here, it runs on what its parser read. */
  const read = <A, T extends JsonValue, C extends string, N extends Nature>(
    op: Op<A, T, C, N>,
    parse: Parse<A, C>,
    run: Asked<A, Promise<Answered<T, C>>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? await run(state, ctx, args.value) : args;
      },
      null,
      null,
    );
  /** Provides an act, whose dry run reads the very refusals the act stops at the first of. */
  // canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const act = <A, T extends JsonValue, C extends string>(
    op: Op<A, T, C, "authored">,
    parse: Parse<A, C>,
    run: Asked<A, Answered<T, C>>,
    refusals: Asked<A, Iterable<C>>,
    standing: Asked<string, Iterable<C>> | null = null,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : args;
      },
      async (ctx, given) => {
        const args = parse(given);
        return stands.all(args.ok ? refusals(state, ctx, args.value) : [args.code]);
      },
      standing === null ? null : async (ctx, target) => stands.all(standing(state, ctx, target)),
    );
  const provisions = [
    act(D.writeGuide, D.PARSE.writeGuide, acts.writeGuideRun, acts.writeRefusals),
    read(D.checkGuide, D.PARSE.checkGuide, reads.checkGuideRun),
    act(
      D.adoptGuide,
      D.PARSE.adoptGuide,
      acts.adoptGuideRun,
      (held, ctx, { guide }) => stands.adoptRefusals(held, ctx, guide),
      (held, ctx, guide) => stands.adoptStands(held, ctx, guide),
    ),
    act(D.reviewGuide, D.PARSE.reviewGuide, acts.reviewGuideRun, acts.reviewRefusals, stands.reviewStands),
    act(D.withdrawGuide, D.PARSE.withdrawGuide, acts.withdrawGuideRun, acts.withdrawRefusals, stands.teamsStands),
    act(D.retireGuide, D.PARSE.retireGuide, acts.retireGuideRun, acts.retireRefusals, stands.retireStands),
    act(D.shareGuide, D.PARSE.shareGuide, between.shareGuideRun, between.shareRefusals, stands.teamsStands),
    act(D.takeInGuide, D.PARSE.takeInGuide, between.takeInGuideRun, between.takeInRefusals),
    read(D.proposeGuide, D.PARSE.proposeGuide, proposals.proposeGuideRun),
    read(D.openGuideProposals, D.PARSE.openGuideProposals, proposals.openGuideProposalsRun),
    act(D.acceptGuideProposal, D.PARSE.acceptGuideProposal, proposals.acceptGuideProposalRun, proposals.acceptRefusals),
    act(
      D.setAsideGuideProposal,
      D.PARSE.setAsideGuideProposal,
      proposals.setAsideGuideProposalRun,
      proposals.setAsideRefusals,
    ),
    // Unlike the other acts it waits, for the litigation hold's answer.
    provideOp(
      start.ops,
      D.expungeGuideWords,
      async (ctx, given) => {
        const args = D.PARSE.expungeGuideWords(given);
        return args.ok ? await expungeGuideWordsRun(state, ctx, args.value) : args;
      },
      async (ctx, given) => {
        const args = D.PARSE.expungeGuideWords(given);
        return args.ok ? await expungeForeseen(state, ctx, args.value) : stands.all([args.code]);
      },
      null,
    ),
    read(D.guidesInForce, D.PARSE.guidesInForce, reads.guidesInForceRun),
    read(D.readGuide, D.PARSE.readGuide, reads.readGuideRun),
    read(D.listGuides, D.PARSE.listGuides, reads.listGuidesRun),
    read(D.guideReviews, D.PARSE.guideReviews, reads.guideReviewsRun),
    read(D.guideHistory, D.PARSE.guideHistory, reads.guideHistoryRun),
    read(D.procedureGuides, D.PARSE.procedureGuides, procedureGuidesRun),
  ];
  for (const provided of provisions) if (!provided.ok) return provided;
  must(registerWordsForgetter(start.work, forgetProposedWords(state)), "what removes an AI's words");
  must(registerLeftWords(start.work, takeLeftReasons(state)), "what takes the words that a hold kept");
  const held: object = state;
  return accept(held as Guides);
}

export const startGuides = (start: GuidesStart) => startOver(start, CIVICSMITH_GUIDES);
