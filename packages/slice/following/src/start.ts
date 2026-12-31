// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerFocusReader, registerReleaseJudge, registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerFollowReader } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { armAll, changeRun, endRun, followRun, stopRun, takeOverRun } from "./acts.ts";
import { FOLLOW_BUNDLE } from "./bundle.ts";
import * as D from "./declare.ts";
import { expungeRun, forgetProposedWords, takeLeftWords } from "./expunging.ts";
import { itemProducers } from "./items.ts";
import { followReader } from "./offered.ts";
import { versionsRun, watchesRun } from "./policy-reads.ts";
import { acceptRun, askRun, declineRun, openRun, proposeRun } from "./proposals.ts";
import { followsRun, historyRun } from "./reads.ts";
import { fillSlot } from "./slot.ts";
import { State, seenBy } from "./state.ts";
import { upkeepConsumer } from "./upkeep.ts";
import { accept } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startFollowing: typeof C.startFollowing = (start) => {
  const state = new State(start);
  const held: object = state;
  const { record } = start;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["slice/follow-readings", () => fillSlot(state)],
    // A follow belongs to the project it is restricted to, so a hold on that project covers it; and it is released by
    // nobody, since what a project follows is the project's.
    // canon:fycvfs — A project's interest in material is a property of the project
    ["kernel/record", () => registerFocusReader(record, FOLLOW_BUNDLE.name, (_, projects) => accept(projects ?? []))],
    ["kernel/record", () => registerReleaseJudge(record, FOLLOW_BUNDLE.name, () => false)],
    ["kernel/record", () => registerRowKind(record, D.POLICY_WATCH_ID, (id, ctx) => seenBy(state, ctx, id) !== null)],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, upkeepConsumer(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetProposedWords(state))],
    ["kernel/work", () => registerLeftWords(start.work, takeLeftWords(state))],
    ["substrate/time", () => registerFollowReader(start.time, followReader(held as C.Following))],
    ...itemProducers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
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
    provide(D.followSubject, PARSE.followSubject, followRun),
    provide(D.changeFollow, PARSE.changeFollow, changeRun),
    provide(D.setFollowEnd, PARSE.setFollowEnd, endRun),
    provide(D.stopFollow, PARSE.stopFollow, stopRun),
    provide(D.takeOverFollow, PARSE.takeOverFollow, takeOverRun),
    provide(D.follows, PARSE.follows, followsRun),
    provide(D.followHistory, PARSE.followHistory, historyRun),
    provide(D.expungeFollowWords, PARSE.expungeFollowWords, expungeRun),
    provide(D.policyWatches, PARSE.policyWatches, watchesRun),
    provide(D.policyVersions, PARSE.policyVersions, versionsRun),
    provide(D.askForFollow, PARSE.askForFollow, askRun),
    provide(D.proposeFollow, PARSE.proposeFollow, proposeRun),
    provide(D.openFollowProposals, PARSE.openFollowProposals, openRun),
    provide(D.acceptFollow, PARSE.acceptFollow, acceptRun),
    provide(D.declineFollow, PARSE.declineFollow, declineRun),
  ];
  for (const one of provided) if (!one.ok) return { ok: false, code: one.code };
  return accept(held as C.Following);
};

export const armFollowing: typeof C.armFollowing = (following) => armAll(State.of(following));
