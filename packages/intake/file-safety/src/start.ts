// Starting file safety: what it registers with the packages below, its consumers and producers, every op provided, and
// its handle made.
import { registerFileUse } from "@civicsmith/intake-captured-files";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { fileKeeperOf, fileKindOf } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { FileSafety, FileSafetyStart, OpeningWarning, RegistrationRefused } from "../contract.ts";
import { consumersOf } from "./consumers.ts";
import * as copy from "./copy.ts";
import * as D from "./declare.ts";
import { askCheck } from "./deeper.ts";
import { ownSession } from "./files.ts";
import { forgetDocument } from "./forget.ts";
import * as holds from "./holds.ts";
import { producersOf } from "./items.ts";
import { useReader } from "./judge.ts";
import { PACKAGE_NAME } from "./names.ts";
import * as notes from "./notes.ts";
import * as original from "./original.ts";
import { accept, refuse } from "./outcome.ts";
import { fetchSignatures, scannerState } from "./scanner-state.ts";
import { SafetyState } from "./state.ts";
import { toolRow } from "./tool-rows.ts";
import * as tools from "./tools.ts";
import { plain, said } from "./values.ts";
import * as view from "./view.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type StartCode = RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFileSafety(start: FileSafetyStart): Outcome<FileSafety, StartCode, Detail> {
  if (fileKindOf(start.derived) !== "derived" || fileKeeperOf(start.derived) !== PACKAGE_NAME)
    throw new TypeError("file safety: it was given files that are not its own space of derived ones");
  const state = new SafetyState(start);
  const handle: object = state;
  const safety = handle as FileSafety;
  const registered = register(state, safety);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  return provided === null ? accept(safety) : refuse(provided);
}

function register(state: SafetyState, safety: FileSafety): Detail | null {
  const { keeping, withholding, scheduler, items } = state.given;
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    ["intake-captured-files", () => registerFileUse(keeping, useReader(safety))],
    [
      "intake-withholding",
      () =>
        registerDocumentForgetter(withholding, PACKAGE_NAME, (tx, document) => forgetDocument(safety, tx, document)),
    ],
    ...consumersOf(state).map((consumer) => ["kernel-scheduler", () => registerConsumer(scheduler, consumer)] as const),
    ...producersOf(state).map((producer) => ["kernel-notice", () => registerItemProducer(items, producer)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code ?? "" };
  }
  return null;
}

/** A guard of an act: the code it refuses with, and whether the call, and the thing acted on, pass. */
type Guards<C extends string> = readonly (readonly [C, (ctx: CallContext, on: string) => boolean])[];

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: SafetyState): Exclude<StartCode, RegistrationRefused> | null {
  const refusals: Exclude<StartCode, RegistrationRefused>[] = [];
  const itemsOf = (on: string): OffendingItems => (on === "" ? {} : { items: [on as Id<string>] });
  const refusedBy = <C extends string>(guards: Guards<C>, ctx: CallContext, on: string): C | null =>
    guards.find(([, holdsFor]) => !holdsFor(ctx, on))?.[0] ?? null;

  /** Provides an op whose guards are asked before it runs; one that acts on a thing is asked them of that thing by
   *  whoever wants to know what the act needs. */
  const op = <A, T extends JsonValue, C extends string, N extends Nature, G extends C>(
    given: Op<A, T, C, N>,
    guards: Guards<G>,
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, C, object>> | Outcome<T, C, object>,
  ): void => {
    const standing: StandingCheck<C> | null =
      on === null
        ? null
        : async (ctx, id) => {
            const code = refusedBy(guards, ctx, id);
            return code === null ? [] : [{ code, ...itemsOf(id) }];
          };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const thing = on === null ? "" : on(args);
        const refused = refusedBy(guards, ctx, thing);
        if (refused !== null) return refuse(refused, itemsOf(thing)) as Outcome<T, C, OffendingItems>;
        const answer = await run(ctx, args);
        if (given.description.nature !== "look") await state.arm();
        return answer as Outcome<T, C, OffendingItems>;
      },
      null,
      standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const NONE: Guards<never> = [];
  const SESSION: Guards<NotASession> = [["not_a_session", (ctx) => ownSession(state, ctx)]];
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  const ADMINISTERING: Guards<NotASession | NotAnAdministrator> = [
    ...SESSION,
    ["not_an_administrator", (ctx) => ctx.sight.administers],
  ];

  op(D.verdictNotes, NONE, null, (ctx, { after, limit, ...asked }) =>
    notes.verdictNotes(state, ctx, asked, after, limit),
  );
  op(D.standingHolds, SESSION, null, (ctx, { after, limit }) => holds.standingHolds(state, ctx, after, limit));

  const onHold = ({ hold }: { readonly hold: string }): string => hold;
  const seen = ["hold_unknown", (ctx: CallContext, hold: string) => holds.seenHold(state, ctx, hold) !== null] as const;
  op(
    D.releaseHold,
    [
      ...SESSION,
      ["capability_missing", (ctx) => state.given.contribute(ctx)],
      seen,
      ["hold_released", (ctx, hold) => holds.seenHold(state, ctx, hold)?.state === "stands"],
    ],
    onHold,
    (ctx, { hold, reason }) => (said(reason) ? holds.releaseHold(state, ctx, hold, reason) : refuse("words_malformed")),
  );
  op(D.takeBackRelease, [...SESSION, seen], onHold, (ctx, { hold, reason }) =>
    said(reason) ? holds.takeBack(state, ctx, hold, reason) : refuse("words_malformed"),
  );

  op(D.fileSafetyOf, NONE, null, async (ctx, asked) => plain(await original.fileSafetyOf(state, ctx, asked)));

  op(D.safeView, SESSION, null, (ctx, { from, ...asked }) => view.safeView(state, ctx, asked, from, false));
  op(D.askSafeView, SESSION, null, (ctx, asked) => view.safeView(state, ctx, asked, null, true));
  op(D.waitingView, SESSION, null, (ctx, { item, from }) => view.waitingView(state, ctx, item, from, false));
  op(D.askWaitingView, SESSION, null, (ctx, { item }) => view.waitingView(state, ctx, item, null, true));

  op(D.askDeeperCheck, SESSION, null, (ctx, asked) => askCheck(state, ctx, asked));
  op(D.askSafeCopy, SESSION, null, (ctx, asked) => copy.askCopy(state, ctx, asked));
  op(D.safeCopyOf, SESSION, null, (ctx, asked) => copy.safeCopyOf(state, ctx, asked));

  op(D.toolCatalog, ADMINISTERING, null, () => tools.toolCatalog(state));
  op(D.securityTools, ADMINISTERING, null, (ctx) => accept(tools.securityTools(state, ctx)));
  op(D.addSecurityTool, ADMINISTERING, null, (ctx, asked) => tools.addTool(state, ctx, asked));
  const ON_TOOL: Guards<NotASession | NotAnAdministrator | "tool_unknown"> = [
    ...ADMINISTERING,
    ["tool_unknown", (_, tool) => toolRow(state, tool) !== null],
  ];
  op(
    D.testSecurityTool,
    ON_TOOL,
    ({ tool }) => tool,
    (ctx, { tool }) => tools.testTool(state, ctx, tool),
  );
  op(
    D.removeSecurityTool,
    ON_TOOL,
    ({ tool }) => tool,
    (ctx, { tool }) => tools.removeTool(state, ctx, tool),
  );
  op(D.scannerState, ADMINISTERING, null, async (ctx) => accept(await scannerState(state, ctx)));
  op(D.fetchSignatures, ADMINISTERING, null, () => fetchSignatures(state));
  return refusals[0] ?? null;
}

// ---- what is no op, since it answers a stream ----

export const registerWaitingFiles: typeof C.registerWaitingFiles = (safety, reader) => {
  const { slots } = SafetyState.of(safety);
  if (slots.waiting !== null) return refuse("waiting_files_registered");
  slots.waiting = reader;
  return accept(true);
};

/** What an item given its arguments from outside by the edge judges of them first, as an op's parser does. */
const isWarning = (value: unknown): value is OpeningWarning => value === "own_device" || value === "macros_off";

export const openOriginal: typeof C.openOriginal = async (safety, ctx, asked, confirmed) => {
  if (!D.isFileAsked(asked) || !Array.isArray(confirmed) || !confirmed.every(isWarning))
    return refuse("arguments_malformed");
  const state = SafetyState.of(safety);
  const answer = await original.openOriginal(state, ctx, asked, confirmed);
  await state.arm();
  return answer;
};

export const safeViewBytes: typeof C.safeViewBytes = async (safety, ctx, asked) =>
  D.isFileAsked(asked) ? view.safeViewBytes(SafetyState.of(safety), ctx, asked) : refuse("arguments_malformed");

export const waitingViewBytes: typeof C.waitingViewBytes = async (safety, ctx, item) =>
  view.waitingViewBytes(SafetyState.of(safety), ctx, item);

export const safeCopyBytes: typeof C.safeCopyBytes = async (safety, ctx, asked) =>
  D.isFileAsked(asked) ? copy.safeCopyBytes(SafetyState.of(safety), ctx, asked) : refuse("arguments_malformed");
