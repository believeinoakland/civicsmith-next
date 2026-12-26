// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import * as aspirations from "./aspirations.ts";
import { orphansConsumer } from "./consumer.ts";
import { contactsRun, judgeRun } from "./contacts.ts";
import * as D from "./declare.ts";
import * as goals from "./goals.ts";
import { aspirationSeen } from "./held.ts";
import { deadEndRun, pursuitRun } from "./pursuit.ts";
import { State } from "./state.ts";
import { accept } from "./values.ts";
import { expungeRun, wordsRun } from "./words.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startAspirations: typeof C.startAspirations = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () => registerRowKind(start.record, D.ASPIRATION_ID, (id, ctx) => aspirationSeen(state, ctx, id) !== null),
    ],
    [
      "kernel/record",
      () => registerRowKind(start.record, D.GOAL_ID, (id, ctx) => goals.goalHeld(state, ctx, id) !== null),
    ],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, orphansConsumer(state))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return { ok: false, code: "registration_refused", package: name, packageCode: done.code };
  }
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
    provide(D.declareAspiration, PARSE.declareAspiration, aspirations.declareRun),
    provide(D.reviseAspiration, PARSE.reviseAspiration, aspirations.reviseRun),
    provide(D.retireAspiration, PARSE.retireAspiration, aspirations.retireRun),
    provide(D.departFromAspiration, PARSE.departFromAspiration, aspirations.departRun),
    provide(D.aspirations, PARSE.aspirations, aspirations.aspirationsRun),
    provide(D.readAspiration, PARSE.readAspiration, aspirations.readRun),
    provide(D.contacts, PARSE.contacts, contactsRun),
    provide(D.judgeContact, PARSE.judgeContact, judgeRun),
    provide(D.declareGoal, PARSE.declareGoal, goals.declareRun),
    provide(D.reviseGoal, PARSE.reviseGoal, goals.reviseRun),
    provide(D.linkObjective, PARSE.linkObjective, goals.linkRun),
    provide(D.closeGoal, PARSE.closeGoal, goals.closeRun),
    provide(D.readGoal, PARSE.readGoal, goals.readRun),
    provide(D.goals, PARSE.goals, goals.goalsRun),
    provide(D.recordDeadEnd, PARSE.recordDeadEnd, deadEndRun),
    provide(D.pursuit, PARSE.pursuit, pursuitRun),
    provide(D.aspirationWords, PARSE.aspirationWords, wordsRun),
    provide(D.expungeFromAspirations, PARSE.expungeFromAspirations, expungeRun),
  ];
  for (const one of provided) if (!one.ok) return one;
  return accept(held as C.Aspiring);
};
