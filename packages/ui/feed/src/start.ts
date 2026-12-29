// Starting: what is registered with other packages, and every op provided.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type Nature,
  type OffendingItems,
  type Op,
  provideOp,
  type StandingCheck,
} from "@civicsmith/kernel-ops";
import { registerTaskJudge } from "@civicsmith/kernel-provenance";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type * as C from "../contract.ts";
import { setItemsAsideRun, takeBackRun } from "./aside.ts";
import { askedConsumer, askedExpunged, expungeAskedRun, startAssistantRun } from "./asked.ts";
import { askedOfThingRun, forwardAskedRun, letGoAskedRun, takeAskedRun } from "./asked-whose.ts";
import * as D from "./declare.ts";
import { markDoneRun, takeBackDoneRun } from "./done.ts";
import {
  askForCheckRun,
  checksOfRun,
  forwardRun,
  handled,
  putAsideRun,
  readTaskRun,
  recordCheckRun,
  takable,
  takeCheckRun,
  theirs,
} from "./inbox.ts";
import { producers } from "./items.ts";
import {
  endMuteRun,
  endSnoozeRun,
  lookedAtCaseRun,
  muteItemRun,
  muteKindsRun,
  snoozeCaseRun,
  whatIQuietedRun,
} from "./quiet.ts";
import { openItemsRun, readFeedRun, recentlyResolvedRun, whatIAnsweredRun } from "./reads.ts";
import { State } from "./state.ts";
import { anothers, authorityConsumer, routingConsumer } from "./tasks.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };
/** What an act on a task judges by the caller and the task alone. */
type Judge = (
  state: State,
  ctx: CallContext,
  task: string,
) => { readonly ok: true } | ({ readonly ok: false; readonly code: string } & OffendingItems);

export const startFeed: typeof C.startFeed = (start) => {
  const state = new State(start);
  const held: object = state;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ...producers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
    ["kernel/scheduler", () => registerConsumer(start.scheduler, authorityConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, routingConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, askedExpunged(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, askedConsumer(state))],
    ["kernel/provenance", () => registerTaskJudge(start.provenance, (ctx, document) => anothers(state, ctx, document))],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  /** Provides an op, its arguments read by its own parser, so that a package's call is held to what a request is. */
  const provide = <A, T extends JsonValue, K extends string, N extends Nature>(
    op: Op<A, T, K, N>,
    parse: (input: unknown) => Outcome<A, "arguments_malformed">,
    run: (state: State, ctx: CallContext, args: A) => Promise<Outcome<NoInfer<T>, NoInfer<K>, OffendingItems>>,
    judge: Judge | null = null,
  ) => {
    const standing: StandingCheck<K> | null =
      judge === null
        ? null
        : async (ctx, task) => {
            const said = judge(state, ctx, task);
            if (said.ok) return [];
            const { ok: _, ...refusal } = said;
            return [refusal as { readonly code: string } & OffendingItems as { readonly code: K } & OffendingItems];
          };
    return provideOp(
      start.ops,
      op,
      async (ctx, given) => {
        const args = parse(given);
        return args.ok ? run(state, ctx, args.value) : (args as unknown as Outcome<T, K, OffendingItems>);
      },
      null,
      standing,
    );
  };
  const { PARSE } = D;
  const provided = [
    provide(D.readFeed, PARSE.readFeed, readFeedRun),
    provide(D.openItems, PARSE.none, openItemsRun),
    provide(D.recentlyResolved, PARSE.none, recentlyResolvedRun),
    provide(D.whatIAnswered, PARSE.whatIAnswered, whatIAnsweredRun),
    provide(D.muteItem, PARSE.muteItem, muteItemRun),
    provide(D.muteKinds, PARSE.muteKinds, muteKindsRun),
    provide(D.endMute, PARSE.endMute, endMuteRun),
    provide(D.snoozeCase, PARSE.snoozeCase, snoozeCaseRun),
    provide(D.endSnooze, PARSE.endSnooze, endSnoozeRun),
    provide(D.lookedAtCase, PARSE.lookedAtCase, lookedAtCaseRun),
    provide(D.whatIQuieted, PARSE.none, whatIQuietedRun),
    provide(D.markItemsDone, PARSE.markItemsDone, markDoneRun),
    provide(D.takeBackDone, PARSE.takeBackDone, takeBackDoneRun),
    provide(D.setItemsAside, PARSE.setItemsAside, setItemsAsideRun),
    provide(D.takeBackSettingAside, PARSE.takeBackSettingAside, takeBackRun),
    provide(D.readTask, PARSE.task, readTaskRun),
    provide(D.forwardTask, PARSE.forwardTask, forwardRun, handled),
    provide(D.putTaskAside, PARSE.putTaskAside, putAsideRun, handled),
    provide(D.askForCheck, PARSE.askForCheck, askForCheckRun),
    provide(D.takeCheck, PARSE.task, takeCheckRun, takable),
    provide(D.recordCheck, PARSE.recordCheck, recordCheckRun, theirs),
    provide(D.checksOf, PARSE.checksOf, checksOfRun),
    provide(D.takeAsked, PARSE.item, takeAskedRun),
    provide(D.letGoAsked, PARSE.item, letGoAskedRun),
    provide(D.forwardAsked, PARSE.forwardAsked, forwardAskedRun),
    provide(D.askedOfThing, PARSE.checksOf, askedOfThingRun),
    provide(D.startAssistantOn, PARSE.item, startAssistantRun),
    provide(D.expungeAskedWords, PARSE.expungeAskedWords, expungeAskedRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Feed);
};
