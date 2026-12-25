// Starting operations: what it registers with the packages below, every op provided, and its handle made.

import { registerMandateReader } from "@civicsmith/intake-fetch";
import { registerNamedRequests } from "@civicsmith/intake-gathering";
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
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
import { registerActReader } from "@civicsmith/kernel-provenance";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import { type ActKind, haltAct, projectJoined, type SlotFilled } from "@civicsmith/slice-standing-acts";
import type {
  MeetingClock,
  Operating,
  OperationsStart,
  RegistrationRefused,
  takeOutOfForce as TakeOutOfForce,
} from "../contract.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { requestFaults, sweepFaults } from "./fields.ts";
import { forgetterOf } from "./forget.ts";
import { producersOf } from "./items.ts";
import { registerKinds } from "./kinds.ts";
import { looksFor } from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import * as proposing from "./proposing.ts";
import { requestReaders, sweepMandate, sweepSeen, watchSeen } from "./readers.ts";
import * as requesting from "./requesting.ts";
import { declineWatch, proposedWatches } from "./resting.ts";
import { heldAct, mayAct, seenAct, stands } from "./sight.ts";
import { dueSlate } from "./slate.ts";
import { fill, OperationsState } from "./state.ts";
import * as sweeping from "./sweeping.ts";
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
  const { fetching, gathering, items, looks, provenance, scheduler, withholding } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["slice-standing-acts", () => registerKinds(state)],
    ["intake-fetch", () => registerMandateReader(fetching, "sweep", sweepMandate(state))],
    ["intake-gathering", () => registerNamedRequests(gathering, requestReaders(state))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
    ["kernel-provenance", () => registerActReader(provenance, "sweep", sweepSeen(state))],
    ["slice-looks", () => registerAuthority(looks, "sweep", sweepSeen(state))],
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
// ---- a sweep taken out of force ----

// canon:0fbxqg — Anyone, the instance included, may take a sweep out of force, and stopping breadth is never refused
export function takeOutOfForce(...[operating, tx, ctx, sweep, why]: Parameters<typeof TakeOutOfForce>) {
  const halted = haltAct(OperationsState.of(operating).hold("sweep"), tx, ctx, sweep, why);
  return halted.ok ? accept(true as const) : halted;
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
    (...kinds: readonly ActKind[]): Guard<"act_unknown"> =>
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
  const ofSweep = ({ sweep }: { readonly sweep: string }): string => sweep;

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
  op(D.checkStanding, [], null, async (_, { of, fields }) =>
    accept(of === "request" ? requestFaults(fields) : sweepFaults(fields)),
  );

  // ---- named requests ----

  op(D.plantRequest, [session, contributes], null, (ctx, args) => requesting.plantRequest(state, ctx, args));
  op(D.changeRequest, [session, contributes, seen("request"), joined], ofRequest, (ctx, args) =>
    requesting.changeRequest(state, ctx, args),
  );
  op(D.resumeRequest, [session, contributes, seen("request"), joined, stopped], ofRequest, (ctx, args) =>
    requesting.resumeRequest(state, ctx, args),
  );
  op(D.namedRequests, [], null, (ctx, args) => requesting.namedRequests(state, ctx, args));

  // ---- sweeps ----

  op(D.draftSweep, [session, contributes], null, (ctx, args) => sweeping.draftSweep(state, ctx, args));
  op(D.changeSweep, [session, contributes, seen("sweep"), joined], ofSweep, (ctx, args) =>
    sweeping.changeSweep(state, ctx, args),
  );
  op(D.ratifySweep, [session, seen("sweep")], ofSweep, (ctx, args) => sweeping.ratifySweep(state, ctx, args));
  op(D.sweeps, [], null, (ctx, args) => sweeping.sweeps(state, ctx, args));
  op(D.sweepRuns, [], null, (ctx, args) => sweeping.sweepRuns(state, ctx, args));
  op(D.sweepPassedOver, [], null, (ctx, args) => sweeping.sweepPassedOver(state, ctx, args));

  // ---- what is due ----
  op(D.dueSlate, [], null, (ctx, args) => dueSlate(state, ctx, args));

  // ---- proposals ----

  op(D.askForStanding, [session, contributes], null, (ctx, args) => proposing.askForStanding(state, ctx, args));
  op(D.proposeStanding, [], null, (ctx, args) => proposing.proposeStanding(state, ctx, args));
  op(D.openStandingProposals, [], null, (ctx, args) => proposing.openStandingProposals(state, ctx, args));
  op(D.acceptStanding, [session, contributes], null, (ctx, args) => proposing.acceptStanding(state, ctx, args));
  op(D.declineStanding, [session, contributes], null, (ctx, args) => proposing.declineStanding(state, ctx, args));

  // ---- sources nobody watches ----

  op(D.proposedWatches, [], null, (ctx, args) => proposedWatches(state, ctx, args));
  op(D.declineWatch, [session], null, (ctx, args) => declineWatch(state, ctx, args));
  return refusals[0] ?? null;
}
