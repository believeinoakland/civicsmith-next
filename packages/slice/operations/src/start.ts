// Starting operations: what it registers with the packages below, every op provided, and its handle made.

import { registerMandateReader, registerUnattendedGate } from "@civicsmith/intake-fetch";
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
import { registerActReader } from "@civicsmith/kernel-provenance";
import { registerFileReferences, registerFocusReader, registerReleaseJudge } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { registerAuthority } from "@civicsmith/slice-looks";
import type {
  ActId,
  MeetingClock,
  Operating,
  OperationsStart,
  ProjectStandingReader,
  RegistrationRefused,
  SlotFilled,
  WorkOrder,
} from "../contract.ts";
import { hasJoined, isAbandoned, mayAct, mayContribute, stopAct, takeOver } from "./acting.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { expungeStandingWords } from "./expunge.ts";
import { requestFaults, sweepFaults } from "./fields.ts";
import { forgetterOf } from "./forget.ts";
import { actHistory } from "./history.ts";
import { type ActKind, OPERATIONS_BUNDLES } from "./ids.ts";
import { producersOf } from "./items.ts";
import { looksFor } from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { administers, fetchingPauses, pauseFetching, resumeFetching, unattendedGate } from "./pausing.ts";
import * as proposing from "./proposing.ts";
import { requestReaders, sweepMandate, sweepSeen, watchSeen } from "./readers.ts";
import * as requesting from "./requesting.ts";
import { declineWatch, proposedWatches } from "./resting.ts";
import { stands } from "./schedule.ts";
import { actRow, seenAct } from "./sight.ts";
import { dueSlate } from "./slate.ts";
import { fill, OperationsState } from "./state.ts";
import * as sweeping from "./sweeping.ts";
import { textOrNull } from "./values.ts";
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
  const { fetching, gathering, items, looks, provenance, record, scheduler, withholding } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
    ["intake-fetch", () => registerUnattendedGate(fetching, () => unattendedGate(state))],
    ["intake-fetch", () => registerMandateReader(fetching, "sweep", sweepMandate(state))],
    ["intake-gathering", () => registerNamedRequests(gathering, requestReaders(state))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
    ["kernel-provenance", () => registerActReader(provenance, "sweep", sweepSeen(state))],
    ["slice-looks", () => registerAuthority(looks, "sweep", sweepSeen(state))],
    ["slice-looks", () => registerAuthority(looks, "watch", watchSeen(state))],
    ...OPERATIONS_BUNDLES.flatMap(({ name }) => [
      // canon:c68ta4 — A sweep is a team-scoped record that names a project as its focus
      [
        "kernel-record",
        () =>
          registerFocusReader(record, name, (act) => {
            const project = textOrNull<Id<string>>(actRow(state, act)?.project);
            return accept(project === null ? [] : [project]);
          }),
      ] as const,
      ["kernel-record", () => registerReleaseJudge(record, name, () => false)] as const,
      ["kernel-record", () => registerFileReferences(record, name, () => [])] as const,
    ]),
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

export const registerProjectStanding = (
  operating: Operating,
  reader: ProjectStandingReader,
): Outcome<true, SlotFilled> => fill(operating, "standing", reader);
export const registerMeetingClock = (operating: Operating, clock: MeetingClock): Outcome<true, SlotFilled> =>
  fill(operating, "meetings", clock);
export const registerWorkOrder = (operating: Operating, order: WorkOrder): Outcome<true, SlotFilled> =>
  fill(operating, "order", order);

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
  const contributes: Guard<"capability_missing"> = (ctx) => mayContribute(state, ctx);
  const administrator: Guard<"not_an_administrator"> = (ctx) =>
    administers(state, ctx) ? null : "not_an_administrator";
  const seen =
    (...kinds: readonly ActKind[]): Guard<"act_unknown"> =>
    (ctx, act) =>
      seenAct(state, ctx, act, ...kinds) === null ? "act_unknown" : null;
  // Asked after `seen`, so that the act is held.
  const joined: Guard<"not_joined"> = (ctx, act) => {
    const row = actRow(state, act);
    return row === null ? null : hasJoined(state, ctx, row);
  };
  const standing =
    (stops: boolean): Guard<"act_standing"> =>
    (_, act) => {
      const row = actRow(state, act);
      return row !== null && stands(row) === stops ? null : "act_standing";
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
  op(D.resumeRequest, [session, contributes, seen("request"), joined, standing(false)], ofRequest, (ctx, args) =>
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

  // ---- any act ----

  op(D.stopAct, [session, seen(), standing(true)], ofAct, (ctx, args) => stopAct(state, ctx, args));
  op(
    D.takeOverAct,
    [
      session,
      contributes,
      seen(),
      joined,
      (_, act) => {
        const row = actRow(state, act);
        return row !== null && isAbandoned(state, row) ? null : "act_standing";
      },
    ],
    ofAct,
    async (ctx, { act }) => {
      requesting.keep(state, ctx);
      const taken = takeOver(state, ctx, act);
      await state.arm();
      return taken.ok ? accept({ act: act as ActId, behind: taken.value }) : taken;
    },
  );
  op(D.actHistory, [], null, (ctx, args) => actHistory(state, ctx, args));

  op(D.expungeStandingWords, [session, contributes], null, (ctx, args) => expungeStandingWords(state, ctx, args));

  // ---- the pause, and what is due ----

  op(D.pauseFetching, [session, administrator], null, (ctx, args) => pauseFetching(state, ctx, args));
  op(D.resumeFetching, [session, administrator], null, (ctx) => resumeFetching(state, ctx));
  op(D.fetchingPauses, [], null, (_, args) => fetchingPauses(state, args));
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
