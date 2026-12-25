// Starting: what is registered with other packages, every op provided, and the handle made; and the slots filled after.
import { registerFollowsFiling, registerWake } from "@civicsmith/intake-capture";
import { registerMandateReader } from "@civicsmith/intake-fetch";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerActReader } from "@civicsmith/kernel-provenance";
import { arm, registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import * as A from "./asking.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { entriesRun } from "./entries.ts";
import { producers } from "./items.ts";
import { ownRun, partsRun } from "./parts.ts";
import { mandateOf, seenBy } from "./readers.ts";
import { follows } from "./slot.ts";
import { State } from "./state.ts";
import { listRun, ownRequests } from "./told.ts";
import * as U from "./uploads.ts";
import { accept, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startGathering: typeof C.startGathering = (start) => {
  const state = new State(start);
  const held: object = state;
  const own = ownRequests(state);
  const mandate = mandateOf(state, own);
  const seen = seenBy(state, own);
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["intake/capture", () => registerFollowsFiling(start.captureHold, follows(state))],
    ["intake/fetch", () => registerMandateReader(start.fetching, "request", mandate)],
    ["kernel/provenance", () => registerActReader(start.provenance, "request", seen)],
    ["slice/looks", () => registerAuthority(start.looks, "request", seen)],
    ...producers(state).map((one) => ["kernel/notice", () => registerItemProducer(start.items, one)] as const),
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
    provide(D.captureAddress, PARSE.captureAddress, A.captureRun),
    provide(D.askForCapture, PARSE.askForCapture, A.askRun),
    provide(D.requestCapture, PARSE.requestCapture, A.requestRun),
    provide(D.captureRequests, PARSE.captureRequests, listRun),
    provide(D.retryCaptureRequest, PARSE.retryCaptureRequest, A.retryRun),
    provide(D.withdrawCaptureRequest, PARSE.withdrawCaptureRequest, A.withdrawRun),
    provide(D.takeOverCaptureRequest, PARSE.takeOverCaptureRequest, A.takeOverRun),
    provide(D.beginUpload, PARSE.beginUpload, U.beginRun),
    provide(D.putUploadPart, PARSE.putUploadPart, U.partRun),
    provide(D.finishUpload, PARSE.finishUpload, U.finishRun),
    provide(D.openUploads, PARSE.openUploads, U.openRun),
    provide(D.abandonUpload, PARSE.abandonUpload, U.abandonRun),
    provide(D.recordUncaptured, PARSE.recordUncaptured, U.uncapturedRun),
    provide(D.partsOf, PARSE.partsOf, partsRun),
    provide(D.fileOnItsOwn, PARSE.fileOnItsOwn, ownRun),
    provide(D.archiveEntries, PARSE.archiveEntries, entriesRun),
  ];
  for (const one of provided) if (!one.ok) return refuse(one.code);
  return accept(held as C.Gathering);
};

// ---- the slots other packages fill ----

// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
export const registerNamedRequests: typeof C.registerNamedRequests = (handle, readers) => {
  const state = State.of(handle);
  if (state.named !== null) return refuse("named_requests_registered");
  state.named = readers;
  return accept(true);
};
export const registerRunReader: typeof C.registerRunReader = (handle, reader) => {
  const state = State.of(handle);
  if (state.runs !== null) return refuse("run_reader_registered");
  state.runs = reader;
  return accept(true);
};
export const registerHeldLater: typeof C.registerHeldLater = (handle, reader) => {
  const state = State.of(handle);
  if (state.heldLater !== null) return refuse("held_later_registered");
  state.heldLater = reader;
  return accept(true);
};
export const registerReasonKept: typeof C.registerReasonKept = (handle, keeper) => {
  const state = State.of(handle);
  if (state.reasonKept !== null) return refuse("reason_kept_registered");
  state.reasonKept = keeper;
  return accept(true);
};
