// Starting: what is registered with other packages, every op provided, and the handle made; and the slots filled after.
import { registerFollowsFiling, registerWake } from "@civicsmith/intake-capture";
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { entriesRun } from "./entries.ts";
import { mandateOf, type OwnRequests, seenBy } from "./readers.ts";
import { follows } from "./slot.ts";
import { State } from "./state.ts";
import * as U from "./uploads.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

/** No request is made yet by any act here, so none authorizes or shows anything. */
const NO_REQUESTS: OwnRequests = { mandate: () => null, seen: () => false };

export const startGathering: typeof C.startGathering = (start) => {
  const state = new State(start);
  const held: object = state;
  const mandate = mandateOf(state, NO_REQUESTS);
  const seen = seenBy(state, NO_REQUESTS);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/capture", () => registerFollowsFiling(start.captureHold, follows(state))],
    ["intake/fetch", () => registerMandateReader(start.fetching, "request", mandate)],
    ["kernel/provenance", () => registerActReader(start.provenance, "request", seen)],
    ["slice/looks", () => registerAuthority(start.looks, "request", seen)],
    ...consumersOf(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  registerWake(start.captureHold, D.PACKAGE_NAME, async () => {
    await arm(start.scheduler);
  });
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
    provide(D.beginUpload, PARSE.beginUpload, U.beginRun),
    provide(D.putUploadPart, PARSE.putUploadPart, U.partRun),
    provide(D.finishUpload, PARSE.finishUpload, U.finishRun),
    provide(D.openUploads, PARSE.openUploads, U.openRun),
    provide(D.abandonUpload, PARSE.abandonUpload, U.abandonRun),
    provide(D.recordUncaptured, PARSE.recordUncaptured, U.uncapturedRun),
    provide(D.archiveEntries, PARSE.archiveEntries, entriesRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Gathering);
};
