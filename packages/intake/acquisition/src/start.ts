// Starting: what is registered with other packages, every op provided, the handle made, and the slots filled after it.
import { registerDocumentForgetter } from "@civicsmith/intake-capture";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, type Nature, type OffendingItems, type Op, provideOp } from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerFrontierSource, registerRepairReader } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { calibratingHandlers, engineItems } from "./calibrating/index.ts";
import { consumers } from "./consumers.ts";
import { kindsHandlers } from "./kinds/index.ts";
import type { Handlers } from "./ops.ts";
import { CALIBRATING_OPS } from "./ops-calibrating.ts";
import { KINDS_OPS } from "./ops-kinds.ts";
import { PARTS_OPS } from "./ops-parts.ts";
import { PROPOSING_OPS } from "./ops-proposing.ts";
import { SHOWING_OPS } from "./ops-showing.ts";
import { STANDING_OPS } from "./ops-standing.ts";
import { PACKAGE_NAME, PART_ASK_ID } from "./package.ts";
import { partAskSeen, partsHandlers } from "./parts/index.ts";
import { proposingHandlers } from "./proposing/index.ts";
import { showingHandlers } from "./showing/index.ts";
import {
  forgetText,
  heldSource,
  mentionSource,
  readingItems,
  repairReader,
  standingHandlers,
} from "./standing/index.ts";
import { State } from "./state.ts";
import { accept, must, type Parser, refuse } from "./values.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };
/** A section's ops and their work, whatever each takes and answers. */
type AnyOps = Readonly<
  Record<string, { readonly op: Op<unknown, JsonValue, string, Nature>; readonly parse: Parser<unknown> }>
>;
type AnyWork = (state: State, ctx: CallContext, args: never) => Promise<Outcome<JsonValue, string, OffendingItems>>;
const missing = (name: string): never => {
  throw new TypeError(`acquisition: ${name} has no work`);
};

export const startAcquisition: typeof C.startAcquisition = (start) => {
  const state = new State(start);
  const held = state as object as C.Acquiring;
  const { record, items, scheduler, looks, capturing } = start;
  const registrations: readonly (readonly [string, () => Registered])[] = [
    // From here the record knows a request's id: an edge may name it, and `heldAndVisible` answers for it.
    ["kernel/record", () => registerRowKind(record, PART_ASK_ID, partAskSeen(state))],
    ["kernel/notice", () => registerItemProducer(items, readingItems(state))],
    ["kernel/notice", () => registerItemProducer(items, engineItems(state))],
    ...consumers(state).map((one) => ["kernel/scheduler", () => registerConsumer(scheduler, one)] as const),
    ["slice/looks", () => registerFrontierSource(looks, "content", "held", heldSource(state, "content"))],
    ["slice/looks", () => registerFrontierSource(looks, "meaning", "held", heldSource(state, "meaning"))],
    ["slice/looks", () => registerFrontierSource(looks, "meaning", "mention", mentionSource(state))],
    ["slice/looks", () => registerRepairReader(looks, "content", repairReader(state))],
    [
      "intake/capture",
      () =>
        // A throw undoes the whole removal, and nothing less may: what isn't forgotten here would outlive the document.
        registerDocumentForgetter(capturing, PACKAGE_NAME, (tx, document, ground, by, hold) => {
          must(forgetText(held, tx, document, ground, by, hold), "forgetting a document's text");
        }),
    ],
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }

  /** Provides a section's ops, the arguments of each read by its own parser, so that a package's call is held to what a
   *  request is. */
  const provided = <Ops extends AnyOps>(ops: Ops, work: Handlers<Ops> & Readonly<Record<keyof Ops, AnyWork>>) =>
    Object.keys(ops).map((name) => {
      const { op, parse } = ops[name] ?? missing(name);
      const run: AnyWork = work[name] ?? missing(name);
      return provideOp<unknown, JsonValue, string, Nature>(
        start.ops,
        op,
        async (ctx, given) => {
          const args = parse(given);
          return args.ok ? run(state, ctx, args.value as never) : args;
        },
        null,
        null,
      );
    });
  const all = [
    ...provided(STANDING_OPS, standingHandlers),
    ...provided(SHOWING_OPS, showingHandlers),
    ...provided(KINDS_OPS, kindsHandlers),
    ...provided(PARTS_OPS, partsHandlers),
    ...provided(PROPOSING_OPS, proposingHandlers),
    ...provided(CALIBRATING_OPS, calibratingHandlers),
  ];
  for (const one of all) if (!one.ok) return refuse(one.code);
  return accept(held);
};

// ---- the slots, each filled once ----

export const registerTextIndex: typeof C.registerTextIndex = (handle, index) => {
  const state = State.of(handle);
  if (state.index !== null) return refuse("text_index_registered");
  state.index = index;
  return accept(true);
};
export const registerReadingListener: typeof C.registerReadingListener = (handle, listener) => {
  const state = State.of(handle);
  if (state.listener !== null) return refuse("reading_listener_registered");
  state.listener = listener;
  return accept(true);
};
export const registerTranscriber: typeof C.registerTranscriber = (handle, transcriber) => {
  const state = State.of(handle);
  if (state.transcriber !== null) return refuse("transcriber_registered");
  state.transcriber = transcriber;
  return accept(true);
};
export const registerPurposeWords: typeof C.registerPurposeWords = (handle, reader) => {
  const state = State.of(handle);
  if (state.purposeWords !== null) return refuse("purpose_words_registered");
  state.purposeWords = reader;
  return accept(true);
};
export const registerRegisterFiles: typeof C.registerRegisterFiles = (handle, holds) => {
  const state = State.of(handle);
  if (state.registerFiles !== null) return refuse("register_files_registered");
  state.registerFiles = holds;
  return accept(true);
};
export const registerWorkOrder: typeof C.registerWorkOrder = (handle, order) => {
  const state = State.of(handle);
  if (state.workOrder !== null) return refuse("work_order_registered");
  state.workOrder = order;
  return accept(true);
};
