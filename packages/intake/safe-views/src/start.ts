// Starting this package: what it registers with the packages below, its consumers, every op provided, and its handle made.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKeeperOf, fileKindOf } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { RegistrationRefused, SafeViews, SafeViewsStart } from "../contract.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { forgetDocument } from "./forget.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { ownSession, ViewsState } from "./state.ts";
import * as view from "./view.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvideCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startSafeViews(start: SafeViewsStart): Outcome<SafeViews, RegistrationRefused | ProvideCode, Detail> {
  if (fileKindOf(start.derived) !== "derived" || fileKeeperOf(start.derived) !== PACKAGE_NAME)
    throw new TypeError("safe views: it was given files that are not its own space of derived ones");
  const state = new ViewsState(start);
  const handle: object = state;
  const views = handle as SafeViews;
  const registered = register(state, views);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(views) : refuse(provided);
}

function register(state: ViewsState, views: SafeViews): Detail | null {
  const { withholding, scheduler } = state.given;
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    [
      "intake-withholding",
      () => registerDocumentForgetter(withholding, PACKAGE_NAME, (tx, document) => forgetDocument(views, tx, document)),
    ],
    ...consumersOf(state).map((consumer) => ["kernel-scheduler", () => registerConsumer(scheduler, consumer)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code ?? "" };
  }
  return null;
}

/** Provides every op, each for a member's own session alone, and answers the first refusal of a provision. */
function provide(state: ViewsState): ProvideCode | null {
  const refusals: ProvideCode[] = [];
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, C>>,
  ): void => {
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        // Every op's codes hold this one, which the type of a single op can't say.
        if (!ownSession(state, ctx)) return refuse("not_a_session") as Outcome<T, never> as Outcome<T, C>;
        const answer = await run(ctx, args);
        if (given.description.nature !== "look") await state.arm();
        return answer;
      },
      null,
      null,
    );
    if (!provided.ok) refusals.push(provided.code);
  };
  op(D.safeView, (ctx, { from, ...asked }) => view.safeView(state, ctx, asked, from, false));
  op(D.askSafeView, (ctx, asked) => view.safeView(state, ctx, asked, null, true));
  op(D.waitingView, (ctx, { item, from }) => view.waitingView(state, ctx, item, from, false));
  op(D.askWaitingView, (ctx, { item }) => view.waitingView(state, ctx, item, null, true));
  return refusals[0] ?? null;
}

// ---- what is no op, since it answers a stream or fills a slot ----

export const registerWaitingFiles: typeof C.registerWaitingFiles = (views, reader) => {
  const { slots } = ViewsState.of(views);
  if (slots.waiting !== null) return refuse("waiting_files_registered");
  slots.waiting = reader;
  return accept(true);
};

export const safeViewBytes: typeof C.safeViewBytes = async (views, ctx, asked) =>
  D.isFileAsked(asked) ? view.safeViewBytes(ViewsState.of(views), ctx, asked) : refuse("arguments_malformed");

export const waitingViewBytes: typeof C.waitingViewBytes = async (views, ctx, item) =>
  view.waitingViewBytes(ViewsState.of(views), ctx, item);
