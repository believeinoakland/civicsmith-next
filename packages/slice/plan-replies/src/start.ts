// Starting: the producer of items and what forgets an AI's words registered, every op provided, and the handle made; and the one slot, filled after it.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { forgetOptionWords } from "./free-words.ts";
import { producer } from "./items.ts";
import { legalRun } from "./legal.ts";
import { adoptRun, askRun, proposalsRun, proposeRun, setAsideRun } from "./proposals.ts";
import { beforeRun, startedRun } from "./replies.ts";
import { State } from "./state.ts";
import { timelineRun } from "./timeline.ts";
import { accept, refuse } from "./values.ts";

export const startPlanReplies: typeof C.startPlanReplies = (start) => {
  const state = new State(start);
  const held: object = state;
  const registered = registerItemProducer(start.items, producer(state));
  if (!registered.ok) return refuse("registration_refused", { package: "kernel/notice", packageCode: registered.code });
  const forgets = registerWordsForgetter(start.work, forgetOptionWords(state));
  if (!forgets.ok) return refuse("registration_refused", { package: "kernel/work", packageCode: forgets.code });
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<NoInfer<A>, "arguments_malformed">,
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
    provide(D.askForOptions, PARSE.askForOptions, askRun),
    provide(D.beforeReply, PARSE.beforeReply, beforeRun),
    provide(D.startedByReply, PARSE.startedByReply, startedRun),
    provide(D.proposeOption, PARSE.proposeOption, proposeRun),
    provide(D.optionProposals, PARSE.optionProposals, proposalsRun),
    provide(D.adoptOption, PARSE.adoptOption, adoptRun),
    provide(D.setOptionProposalAside, PARSE.setOptionProposalAside, setAsideRun),
    provide(D.legalBeside, PARSE.legalBeside, legalRun),
    provide(D.planTimeline, PARSE.planTimeline, timelineRun),
    provide(D.expungeOptionProposal, PARSE.expungeOptionProposal, (own, ctx, { ground, ...asked }) =>
      expungeRun(own, ctx, { ...asked, ground: ground as ExpungeGround }),
    ),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.PlanReplies);
};

export const registerReplyRuns: typeof C.registerReplyRuns = (handle, runs) => {
  const state = State.of(handle);
  if (state.runs !== null) return refuse("slot_filled");
  state.runs = runs;
  return accept(true);
};
