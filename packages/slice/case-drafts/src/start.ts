// Starting case-drafts: its consumer, every op provided, and its handle made; and the slot of the keeper of copies.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type Nature, type Op, provideOp, type StandingCheck } from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { keptVersionsGoing } from "./consumer.ts";
import * as D from "./declare.ts";
import { asideRun, setCaseRun, startRun, takeUpRun, writeRun } from "./drafting.ts";
import { ENDS, RESUMES, standing, WRITES } from "./drafts.ts";
import { forgetDraftingWords } from "./free-words.ts";
import { keptRun } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import * as P from "./proposals.ts";
import { listRun, readRun } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import type { Parser } from "./shapes.ts";
import { DraftsState } from "./state.ts";

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startCaseDrafts: typeof C.startCaseDrafts = (start) => {
  const state = new DraftsState(start);
  const consumer = registerConsumer(start.scheduler, keptVersionsGoing(state));
  if (!consumer.ok) return refuse("registration_refused", { package: "kernel/scheduler", packageCode: consumer.code });
  const forgetter = registerWordsForgetter(start.work, forgetDraftingWords(state));
  if (!forgetter.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgetter.code });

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
  const writes = standing(state, WRITES);
  const provisions = [
    provide(D.startDraft, PARSE.startDraft, startRun),
    provide(D.writeDraft, PARSE.writeDraft, writeRun, writes),
    provide(D.setDraftCase, PARSE.setDraftCase, setCaseRun, standing(state, ENDS)),
    provide(D.setDraftAside, PARSE.setDraftAside, asideRun, standing(state, ENDS)),
    provide(D.takeUpDraft, PARSE.takeUpDraft, takeUpRun, standing(state, RESUMES)),
    provide(D.drafts, PARSE.drafts, listRun),
    provide(D.readDraft, PARSE.readDraft, readRun),
    provide(D.keptVersions, PARSE.keptVersions, keptRun),
    provide(D.proposeDrafting, PARSE.proposeDrafting, P.proposeRun),
    provide(D.askForDrafting, PARSE.askForDrafting, P.askRun, writes),
    provide(D.openDraftings, PARSE.openDraftings, P.openRun),
    provide(D.takeUpDrafting, PARSE.takeUpDrafting, P.takeUpRun),
    provide(D.setDraftingAside, PARSE.setDraftingAside, P.setAsideRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const held: object = state;
  return accept(held as C.CaseDrafts);
};

export const registerCopyKeeper: typeof C.registerCopyKeeper = (drafts, keeper) =>
  DraftsState.of(drafts).keepCopiesBy(keeper) ? accept(true) : refuse("copy_keeper_registered");
