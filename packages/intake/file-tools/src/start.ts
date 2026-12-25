// Starting this package: what it registers with the packages below, its consumers and producers, every op provided, and its
// handle made.
import { registerOutsideTools } from "@civicsmith/intake-file-safety";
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
import { joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileTools, FileToolsStart, RegistrationRefused } from "../contract.ts";
import { consumersOf } from "./consumers.ts";
import * as D from "./declare.ts";
import { producersOf } from "./items.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { ownSession, runIn, ToolsState } from "./state.ts";
import { USED } from "./tables.ts";
import { toolRow } from "./tool-rows.ts";
import * as tools from "./tools.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type StartCode = RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startFileTools(start: FileToolsStart): Outcome<FileTools, StartCode, Detail> {
  const state = new ToolsState(start);
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const provided = provide(state);
  const handle: object = state;
  return provided === null ? accept(handle as FileTools) : refuse(provided);
}

/** Forgets what a tool was used for of a document that is expunged. A month's calls together stay, which name none. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const forgetUse = (state: ToolsState, open: Transaction, document: Id<string>): void =>
  void runIn(joinTransaction(open, state.given.store), sql`DELETE FROM ${USED} WHERE document = ${document}`);

function register(state: ToolsState): Detail | null {
  const { safety, withholding, scheduler, items } = state.given;
  const each: readonly (readonly [string, () => { readonly ok: boolean; readonly code?: string }])[] = [
    ["intake-file-safety", () => registerOutsideTools(safety, tools.doorOf(state))],
    [
      "intake-withholding",
      () => registerDocumentForgetter(withholding, PACKAGE_NAME, (tx, document) => forgetUse(state, tx, document)),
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
function provide(state: ToolsState): Exclude<StartCode, RegistrationRefused> | null {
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

  const SESSION: Guards<NotASession> = [["not_a_session", (ctx) => ownSession(state, ctx)]];
  // canon:y830vm — An administrator's powers beyond membership, and nothing else
  const ADMINISTERING: Guards<NotASession | NotAnAdministrator> = [
    ...SESSION,
    ["not_an_administrator", (ctx) => ctx.sight.administers],
  ];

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
  return refusals[0] ?? null;
}
