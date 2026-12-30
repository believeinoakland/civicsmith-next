// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFocusReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as attaching from "./attaching.ts";
import { ESCALATION_TYPES } from "./bundles.ts";
import { expungeFromEscalation, PARSE_EXPUNGING, runExpunge } from "./expunging.ts";
import { producer } from "./items.ts";
import * as judging from "./judging.ts";
import * as listing from "./listing.ts";
import * as opening from "./opening.ts";
import * as pursuing from "./pursuing.ts";
import { idOf, State } from "./state.ts";
import { ESCALATION } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const startEscalation: typeof C.startEscalation = (start) => {
  const state = new State(start);
  const handle: object = state;
  const registrations: (readonly [string, () => Registered])[] = ESCALATION_TYPES.map(({ name }) => [
    "kernel/record",
    () =>
      registerFocusReader(start.record, name, (bundle) => {
        const row = state.row(sql`SELECT project FROM ${ESCALATION} WHERE over_bundle = ${bundle}`);
        return row === null ? refuse("focus_unknown") : accept([idOf(row.project)]);
      }),
  ]);
  registrations.push(["kernel/notice", () => registerItemProducer(start.items, producer(state))]);
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  const provided: readonly ReturnType<typeof provideOp>[] = [
    provide(state, opening.beforeEscalating, opening.PARSE.before, opening.runBefore),
    provide(state, opening.openEscalation, opening.PARSE.open, opening.runOpen),
    provide(state, opening.declineToEscalate, opening.PARSE.decline, opening.runDecline),
    provide(state, opening.whetherEscalated, opening.PARSE.whether, opening.runWhether),
    provide(state, attaching.beforeAttaching, attaching.PARSE.before, attaching.runBefore),
    provide(state, attaching.attachAction, attaching.PARSE.attach, attaching.runAttach),
    provide(state, judging.evaluateResponse, judging.PARSE.evaluate, judging.runEvaluate),
    provide(state, judging.answerStage, judging.PARSE.answer, judging.runAnswer),
    provide(state, pursuing.changePursuit, pursuing.PARSE.change, pursuing.runChange),
    provide(state, pursuing.endEscalation, pursuing.PARSE.end, pursuing.runEnd),
    provide(state, pursuing.takeUpEscalation, pursuing.PARSE.takeUp, pursuing.runTakeUp),
    provide(state, listing.readEscalation, listing.PARSE.read, listing.runRead),
    provide(state, listing.escalations, listing.PARSE.list, listing.runEscalations),
    provide(state, listing.escalationHistory, listing.PARSE.history, listing.runHistory),
    provide(state, expungeFromEscalation, PARSE_EXPUNGING, runExpunge),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(handle as C.Escalations);
};

/** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
export const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
  state: State,
  op: Op<A, T, K, N>,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
) =>
  provideOp(
    state.given.ops,
    op,
    async (ctx, given) => {
      const args = parse(given);
      return args.ok ? run(state.during(ctx), ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
    },
    null,
    null,
  );
