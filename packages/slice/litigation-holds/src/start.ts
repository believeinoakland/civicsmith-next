// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerDraftHolds } from "@civicsmith/slice-case-drafts";
import { registerPreparationHolds } from "@civicsmith/slice-case-preparation";
import type * as C from "../contract.ts";
import { noHoldRun, noticeRun, placeRun, releaseRun } from "./acts.ts";
import { holdsConsumer } from "./consumer.ts";
import * as D from "./declare.ts";
import { destroyRun } from "./destroying.ts";
import { expungeRun } from "./expunging.ts";
import { publicationHeld } from "./held-asked.ts";
import { producers } from "./items.ts";
import { leftWordsConsumer } from "./left-words.ts";
import { askRun, markRun, pressuresRun, recordRun } from "./pressure.ts";
import { beforeRun, holdsRun } from "./reads.ts";
import { holdFor, pressureSeenHere } from "./sight.ts";
import { State } from "./state.ts";
import { bearsRun, disputeRun, keepRun, tellRun } from "./told.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startLitigationHolds: typeof C.startLitigationHolds = (start) => {
  const state = new State(start);
  const handle = state as object as C.LitigationHolds;
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  const held = (project: Parameters<typeof publicationHeld>[1], of: Parameters<typeof publicationHeld>[2]) =>
    publicationHeld(handle, project, of);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () => registerRowKind(start.record, D.HOLD_ID, (id, ctx) => holdFor(state, ctx, id, "look") !== null),
    ],
    [
      "kernel/record",
      () => registerRowKind(start.record, D.PRESSURE_ID, (id, ctx) => pressureSeenHere(state, ctx, id) !== null),
    ],
    ["slice/case-drafts", () => registerDraftHolds(start.caseDrafts, held)],
    ["slice/case-preparation", () => registerPreparationHolds(start.preparing, held)],
    ...producers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
    ["kernel/scheduler", () => registerConsumer(start.scheduler, holdsConsumer(state))],
    ["kernel/scheduler", () => registerConsumer(start.scheduler, leftWordsConsumer(state))],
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
    provide(D.recordPressure, PARSE.recordPressure, recordRun),
    provide(D.markRecordedPressure, PARSE.markRecordedPressure, markRun),
    provide(D.askFromPressure, PARSE.askFromPressure, askRun),
    provide(D.pressures, PARSE.pressures, pressuresRun),
    provide(D.placeHold, PARSE.placeHold, placeRun),
    provide(D.beforeReleasing, PARSE.beforeReleasing, beforeRun),
    provide(D.releaseLitigationHold, PARSE.releaseLitigationHold, releaseRun),
    provide(D.sayNoHoldNeeded, PARSE.sayNoHoldNeeded, noHoldRun),
    provide(D.litigationHolds, PARSE.litigationHolds, holdsRun),
    provide(D.recordHoldNotice, PARSE.recordHoldNotice, noticeRun),
    provide(D.expungeFromHolds, PARSE.expungeFromHolds, expungeRun),
    provide(D.tellOfHold, PARSE.tellOfHold, tellRun),
    provide(D.holdDispute, PARSE.holdDispute, disputeRun),
    provide(D.askedToKeep, PARSE.askedToKeep, keepRun),
    provide(D.sayItBears, PARSE.sayItBears, bearsRun),
    provide(D.destroyLockedCopy, PARSE.destroyLockedCopy, destroyRun),
  ];
  for (const one of provided) {
    if (one.ok) continue;
    // No op here names what it acts on by a kind of its own, so none is owed a standing check.
    if (one.code === "standing_check_mismatch") throw new TypeError("litigation-holds: a standing check is owed");
    return refuse(one.code);
  }
  return accept(handle);
};
