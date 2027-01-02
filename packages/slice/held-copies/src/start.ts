// Starting: what is registered with other packages, every op provided, and the handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { agreeRun, askRun, openRun, stopRun, takingsRun } from "./acts.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunging.ts";
import { producers } from "./items.ts";
import { makeRun, myFilesRun, ownFor, stopOwnRun } from "./own.ts";
import { takingFor } from "./sight.ts";
import { State } from "./state.ts";
import { stopToldRun, toldFilesRun } from "./team-told.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startHeldCopies: typeof C.startHeldCopies = (start) => {
  const state = new State(start);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    [
      "kernel/record",
      () =>
        registerRowKind(
          start.record,
          D.TAKING_ID,
          (id, ctx) => takingFor(state, ctx, id) !== null || ownFor(state, ctx, id) !== null,
        ),
    ],
    ...producers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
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
    provide(D.askForLockedCopies, PARSE.ask, askRun),
    provide(D.agreeToLockedCopies, PARSE.agree, agreeRun),
    provide(D.stopLockedCopies, PARSE.stop, stopRun),
    provide(D.takingsOf, PARSE.takings, takingsRun),
    provide(D.openTakings, PARSE.open, openRun),
    provide(D.makeMyLawyersFile, PARSE.make, makeRun),
    provide(D.stopMyLawyersFile, PARSE.stopOwn, stopOwnRun),
    provide(D.myLawyersFiles, PARSE.open, myFilesRun),
    provide(D.toldFiles, PARSE.open, toldFilesRun),
    provide(D.stopToldFile, PARSE.stopTold, stopToldRun),
    provide(D.expungeFromTaking, PARSE.expunge, expungeRun),
  ];
  for (const one of provided) {
    if (one.ok) continue;
    // No op here names what it acts on by a kind of its own, so none is owed a standing check.
    if (one.code === "standing_check_mismatch") throw new TypeError("held-copies: a standing check is owed");
    return refuse(one.code);
  }
  return accept(state as object as C.HeldCopies);
};
