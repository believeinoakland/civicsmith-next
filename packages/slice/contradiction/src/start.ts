// Starting contradiction: its id's resolver registered with the record, its dimension, its producer of items and its
// consumer, every op provided, and its handle and its hold made.
import { registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { candidateSeen } from "./candidate.ts";
import { consumerOf } from "./consumer.ts";
import * as D from "./declare.ts";
import { declarationOf } from "./dimension.ts";
import { expungeRun } from "./expunge.ts";
import { filesGone } from "./files-gone.ts";
import { forgetWords } from "./free-words.ts";
import { CANDIDATE_ID } from "./ids.ts";
import { producer } from "./items.ts";
import { marksRun } from "./marks.ts";
import { accept, refuse } from "./outcome.ts";
import { historyRun, listRun, readRun } from "./reading.ts";
import { Eyes } from "./sight.ts";
import { Acting, ContradictionState } from "./state.ts";
import { SIDE } from "./tables.ts";
import { askRun, respondRun, responsesRun, unseenRun } from "./unseen.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startContradiction: typeof C.startContradiction = (start) => {
  const state = new ContradictionState(start);
  const held: object = state;
  // Drawn now, so that no read has to.
  state.secret();
  // Of passages that became sides before this secret was held.
  if (state.passageKey() === null && state.row(sql`SELECT 1 AS held FROM ${SIDE} WHERE kind = 'passage' LIMIT 1`))
    state.write(null, (tx) => state.drawPassageKey(tx));
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () => registerRowKind(start.record, CANDIDATE_ID, (id, ctx) => candidateSeen(new Eyes(state, ctx), id) !== null),
    ],
    [
      "kernel/dimension",
      () => {
        const kinds = registerDimension(start.dimension, declarationOf(state));
        if (kinds.ok) state.tension = kinds.value[0] ?? null;
        return kinds;
      },
    ],
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, consumerOf(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, filesGone(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetWords(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides an op whose arguments are read by its own parser first, so that a package's call is held to the same
   *  checks as a request from outside. */
  const provide = <A, T extends JsonValue, Codes extends string, N extends Nature>(
    op: Op<A, T, Codes, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (
      state: ContradictionState,
      ctx: CallContext,
      args: A,
    ) => Promise<Outcome<NoInfer<T>, NoInfer<Codes>, OffendingItems>>,
  ) =>
    provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, Codes, OffendingItems>);
      },
      null,
      null,
    );
  const { PARSE } = D;
  const provisions = [
    provide(D.readCandidate, PARSE.readCandidate, readRun),
    provide(D.candidates, PARSE.candidates, listRun),
    provide(D.candidateHistory, PARSE.candidateHistory, historyRun),
    provide(D.marksOn, PARSE.marksOn, marksRun),
    provide(D.unseenConflicts, PARSE.unseenConflicts, unseenRun),
    provide(D.askToResolve, PARSE.askToResolve, askRun),
    provide(D.respondToConflict, PARSE.respondToConflict, respondRun),
    provide(D.conflictResponses, PARSE.conflictResponses, responsesRun),
    provide(D.expungeFromCandidate, PARSE.expungeFromCandidate, expungeRun),
  ];
  for (const provided of provisions) if (!provided.ok) return refuse(provided.code);
  const acting: object = new Acting(state);
  return accept({ contradictions: held as C.Contradictions, acting: acting as C.CandidatesHold });
};
