// Starting: the producer of items and the consumer registered, every op provided, and the handle made. The slots that a package above fills are
// fields of `State`.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerQuestionWake } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { ageingConsumer } from "./ageing.ts";
import * as Aside from "./aside.ts";
import * as Asking from "./asking.ts";
import * as D from "./declare.ts";
import { producer } from "./items.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import * as Waits from "./waits.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startInquiry: typeof C.startInquiry = (start) => {
  const state = new State(start);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/notice", () => registerItemProducer(start.items, producer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, ageingConsumer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  registerQuestionWake(start.held, D.PACKAGE_NAME, async () => void (await arm(start.scheduler)));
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
    provide(D.personsNamed, PARSE.personsNamed, Asking.namedRun),
    provide(D.openQuestion, PARSE.openQuestion, Asking.openRun),
    provide(D.surfaceQuestion, PARSE.surfaceQuestion, Asking.surfaceRun),
    provide(D.takeUpQuestion, PARSE.takeUpQuestion, Asking.takeUpRun),
    provide(D.takeUpForTeam, PARSE.takeUpForTeam, Asking.takeUpForTeamRun),
    provide(D.rewordQuestion, PARSE.rewordQuestion, Asking.rewordRun),
    provide(D.tieSubjects, PARSE.tieSubjects, Asking.tieRun),
    provide(D.makeTeamQuestion, PARSE.makeTeamQuestion, Asking.makeTeamRun),
    provide(D.reopenQuestion, PARSE.reopenQuestion, Aside.reopenRun),
    provide(D.setQuestionAside, PARSE.setQuestionAside, Aside.setAsideRun),
    provide(D.setWait, PARSE.setWait, Waits.setWaitRun),
    provide(D.answerWait, PARSE.answerWait, Waits.answerWaitRun),
    provide(D.remindMeOfWait, PARSE.remindMeOfWait, Waits.remindRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(state as object as C.Inquiries);
};
