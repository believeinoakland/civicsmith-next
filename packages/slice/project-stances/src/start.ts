// Starting: what is registered with other packages, every op provided, and the handle and the hold made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerEdgeKind, registerFileReferences } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { drawingsWillBeTold } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import {
  applyInProjectRun,
  concludeRun,
  drawOnRun,
  lookedAgainRun,
  setStanceRun,
  standOnRun,
  withdrawConclusionRun,
} from "./acts.ts";
import { declareBarRun, projectBarRun } from "./bar.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { BAR, filesName, STANCE_TYPE } from "./documents.ts";
import { producer } from "./items.ts";
import { readStanceRun, stancesRun, whereEvidenceStandsRun } from "./reads.ts";
import { Joining, State } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startProjectStances: typeof C.startProjectStances = (start) => {
  const state = new State(start);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () => {
        const kind = registerEdgeKind(
          start.record,
          "draws_on",
          "The project draws on the question, which is no evidence of anything.",
        );
        if (kind.ok) state.drawsOn = kind.value;
        return kind;
      },
    ],
    ["kernel/record", () => registerFileReferences(start.record, BAR, filesName)],
    ["kernel/record", () => registerFileReferences(start.record, STANCE_TYPE, filesName)],
    ...consumersOf(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  drawingsWillBeTold(start.inquiries);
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
    provide(D.declareBar, PARSE.declareBar, declareBarRun),
    provide(D.projectBar, PARSE.projectBar, projectBarRun),
    provide(D.drawOn, PARSE.drawOn, drawOnRun),
    provide(D.setStance, PARSE.setStance, setStanceRun),
    provide(D.standOn, PARSE.standOn, standOnRun),
    provide(D.conclude, PARSE.conclude, concludeRun),
    provide(D.withdrawConclusion, PARSE.withdrawConclusion, withdrawConclusionRun),
    provide(D.lookedAgain, PARSE.lookedAgain, lookedAgainRun),
    provide(D.applyInProject, PARSE.applyInProject, applyInProjectRun),
    provide(D.stances, PARSE.stances, stancesRun),
    provide(D.readStance, PARSE.readStance, readStanceRun),
    provide(D.whereEvidenceStands, PARSE.whereEvidenceStands, whereEvidenceStandsRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept({
    stances: state as unknown as C.ProjectStances,
    joining: new Joining(state) as unknown as C.StancesForProjects,
  });
};
