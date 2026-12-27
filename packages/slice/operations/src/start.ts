// Starting operations: what it registers with the packages below, every op provided, and its handle made.

import { registerNamedRequests } from "@civicsmith/intake-gathering";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import {
  type CallContext,
  type DryRunMismatch,
  type Nature,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
  type StandingCheck,
  type StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { registerAuthority } from "@civicsmith/slice-looks";
import { projectJoined, type SlotFilled } from "@civicsmith/slice-standing-acts";
import type { MeetingClock, Operating, OperationsStart, RegistrationRefused, WatchReliers } from "../contract.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { forgetterOf } from "./forget.ts";
import { producersOf } from "./items.ts";
import { registerKinds } from "./kinds.ts";
import { looksFor } from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { requestReaders, watchSeen } from "./readers.ts";
import * as requesting from "./requesting.ts";
import { declineWatch, proposedWatches } from "./resting.ts";
import { followsMeetings } from "./schedule.ts";
import { heldAct, mayAct, seenAct, stands } from "./sight.ts";
import { fill, OperationsState, plan, runIn } from "./state.ts";
import { SOURCE } from "./tables.ts";
import * as watching from "./watching.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startOperations(
  start: OperationsStart,
): Outcome<Operating, RegistrationRefused | ProvisionCode, Detail> {
  const state = new OperationsState(start);
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  const handle: object = state;
  return refused === null ? accept(handle as Operating) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: OperationsState): Detail | null {
  const { gathering, items, looks, scheduler, withholding } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["slice-standing-acts", () => registerKinds(state)],
    ["intake-gathering", () => registerNamedRequests(gathering, requestReaders(state))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    ["slice-looks", () => registerAuthority(looks, "watch", watchSeen(state))],
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ...producersOf(state).map((one) => ["kernel-notice", () => registerItemProducer(items, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

// ---- the slots ----

export const registerMeetingClock = (operating: Operating, clock: MeetingClock): Outcome<true, SlotFilled> =>
  fill(operating, "meetings", clock);

// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const registerWatchReliers = (operating: Operating, reliers: WatchReliers): Outcome<true, SlotFilled> =>
  fill(operating, "reliers", reliers);

// canon:n3n7eb — Ask for a document to be monitored
export function meetingsChanged(operating: Operating, open: Transaction, document: Id<string>): void {
  const state = OperationsState.of(operating);
  const tx = state.join(open);
  for (const row of runIn(tx, sql`SELECT * FROM ${SOURCE} WHERE against = ${document} ORDER BY seq`)) {
    const act = heldAct(state, String(row.act));
    if (act !== null && stands(act) && followsMeetings({ act, row })) plan(state, tx, act);
  }
}

// ---- the ops ----

/** A guard of an act: whether the call, and the act named, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, act: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: OperationsState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  /** Provides an op whose guards are asked before it runs; one that acts on an act is asked them of that act by whoever
   *  wants to know what it needs. */
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: readonly Guard<NoInfer<C>>[],
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, NoInfer<C>>>,
  ): void => {
    const refusedBy = (ctx: CallContext, act: string): C | null => {
      for (const guard of guards) {
        const code = guard(ctx, act);
        if (code !== null) return code;
      }
      return null;
    };
    const standing: StandingCheck<C> = async (ctx, act) => {
      const code = refusedBy(ctx, act);
      return code === null ? [] : [{ code }];
    };
    const provided = provideOp(
      state.given.ops,
      given,
      async (ctx, args) => {
        const code = refusedBy(ctx, on === null ? "" : on(args));
        return code === null ? await run(ctx, args) : refuse(code);
      },
      null,
      given.description.target === null ? null : standing,
    );
    if (!provided.ok) refusals.push(provided.code);
  };

  const session: Guard<"not_a_session"> = (ctx) => mayAct(ctx);
  const contributes: Guard<"capability_missing"> = (ctx) => (state.given.contribute(ctx) ? null : "capability_missing");
  const seen =
    (...kinds: readonly ("watch" | "request")[]): Guard<"act_unknown"> =>
    (ctx, act) =>
      seenAct(state, ctx, act, ...kinds) === null ? "act_unknown" : null;
  // Asked after `seen`, so that the act is held.
  const joined: Guard<"not_joined"> = (ctx, act) => {
    const held = heldAct(state, act);
    if (held === null) return null;
    return projectJoined(state.given.acts, ctx, held.project) === null ? null : "not_joined";
  };
  const stopped: Guard<"act_standing"> = (_, act) => {
    const held = heldAct(state, act);
    return held !== null && stands(held) ? "act_standing" : null;
  };
  const ofAct = ({ act }: { readonly act: string }): string => act;
  const ofWatch = ({ watch }: { readonly watch: string }): string => watch;
  const ofRequest = ({ request }: { readonly request: string }): string => request;

  // ---- looks ----

  op(D.looksFor, [], null, (ctx, args) => looksFor(state, ctx, args));
  op(D.checkNow, [session, contributes, seen("watch", "request")], ofAct, (ctx, args) =>
    requesting.checkNow(state, ctx, args),
  );
  op(D.takeVersion, [session, contributes, seen("watch", "request"), joined], ofAct, (ctx, args) =>
    watching.takeVersion(state, ctx, args),
  );

  // ---- watches ----

  op(D.watchDocument, [session, contributes], null, (ctx, args) => watching.watchDocument(state, ctx, args));
  op(D.changeWatch, [session, contributes, seen("watch"), joined], ofWatch, (ctx, args) =>
    watching.changeWatch(state, ctx, args),
  );
  op(D.setWatchEnd, [session, contributes, seen("watch"), joined], ofWatch, (ctx, args) =>
    watching.setWatchEnd(state, ctx, args),
  );
  op(D.setFrequency, [session, seen("watch")], ofWatch, (ctx, args) => watching.setFrequency(state, ctx, args));
  op(D.watches, [], null, (ctx, args) => watching.watches(state, ctx, args));
  op(D.readWatch, [], null, (ctx, args) => watching.readWatch(state, ctx, args));

  // ---- named requests ----

  op(D.plantRequest, [session, contributes], null, (ctx, args) => requesting.plantRequest(state, ctx, args));
  op(D.changeRequest, [session, contributes, seen("request"), joined], ofRequest, (ctx, args) =>
    requesting.changeRequest(state, ctx, args),
  );
  op(D.resumeRequest, [session, contributes, seen("request"), joined, stopped], ofRequest, (ctx, args) =>
    requesting.resumeRequest(state, ctx, args),
  );
  op(D.namedRequests, [], null, (ctx, args) => requesting.namedRequests(state, ctx, args));
  op(D.readNamedRequest, [], null, (ctx, args) => requesting.readNamedRequest(state, ctx, args));

  // ---- sources nobody watches ----

  op(D.proposedWatches, [], null, (ctx, args) => proposedWatches(state, ctx, args));
  op(D.declineWatch, [session], null, (ctx, args) => declineWatch(state, ctx, args));
  return refusals[0] ?? null;
}
