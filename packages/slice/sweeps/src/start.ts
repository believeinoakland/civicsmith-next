// Starting sweeps: what it registers with the packages below, every op provided, and its handle made.
import { registerMandateReader } from "@civicsmith/intake-fetch";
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
import { registerLeftWords, registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerAuthority } from "@civicsmith/slice-looks";
import { fieldFaults, projectJoined } from "@civicsmith/slice-standing-acts";
import type { RegistrationRefused, Sweeps, SweepsStart } from "../contract.ts";
import { consumersOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { forgetterOf } from "./forget.ts";
import { forgetProposedWords, takeLeftWords } from "./free-words.ts";
import { producerOf } from "./items.ts";
import { registerKind } from "./kinds.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import * as proposing from "./proposing.ts";
import { sweepMandate, sweepSeen } from "./readers.ts";
import { heldSweep, mayAct, seenSweep } from "./sight.ts";
import { dueSlate } from "./slate.ts";
import { SweepsState } from "./state.ts";
import * as sweeping from "./sweeping.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startSweeps(start: SweepsStart): Outcome<Sweeps, RegistrationRefused | ProvisionCode, Detail> {
  const state = new SweepsState(start);
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  const handle: object = state;
  return refused === null ? accept(handle as Sweeps) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: SweepsState): Detail | null {
  const { fetching, items, looks, provenance, scheduler, withholding, work } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    ["slice-standing-acts", () => registerKind(state)],
    ["intake-fetch", () => registerMandateReader(fetching, "sweep", sweepMandate(state))],
    ["intake-withholding", () => registerDocumentForgetter(withholding, PACKAGE_NAME, forgetterOf(state))],
    // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
    ["kernel-provenance", () => registerActReader(provenance, "sweep", sweepSeen(state))],
    ["slice-looks", () => registerAuthority(looks, "sweep", sweepSeen(state))],
    ...consumersOf(state).map((one) => ["kernel-scheduler", () => registerConsumer(scheduler, one)] as const),
    ["kernel-work", () => registerWordsForgetter(work, forgetProposedWords(state))],
    ["kernel-work", () => registerLeftWords(work, takeLeftWords(state))],
    ["kernel-notice", () => registerItemProducer(items, producerOf(state))],
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

/** A guard of an act: whether the call, and the sweep named, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, sweep: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: SweepsState): ProvisionCode | null {
  const refusals: ProvisionCode[] = [];
  /** Provides an op whose guards are asked before it runs; one that acts on a sweep is asked them of that sweep by
   *  whoever wants to know what it needs. */
  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  const op = <A, T extends JsonValue, C extends string, N extends Nature>(
    given: Op<A, T, C, N>,
    guards: readonly Guard<NoInfer<C>>[],
    on: ((args: A) => string) | null,
    run: (ctx: CallContext, args: A) => Promise<Outcome<T, NoInfer<C>>>,
  ): void => {
    const refusedBy = (ctx: CallContext, sweep: string): C | null => {
      for (const guard of guards) {
        const code = guard(ctx, sweep);
        if (code !== null) return code;
      }
      return null;
    };
    const standing: StandingCheck<C> = async (ctx, sweep) => {
      const code = refusedBy(ctx, sweep);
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
  const seen: Guard<"act_unknown"> = (ctx, sweep) => (seenSweep(state, ctx, sweep) === null ? "act_unknown" : null);
  // Asked after `seen`, so that the sweep is held.
  const joined: Guard<"not_joined"> = (ctx, sweep) => {
    const held = heldSweep(state, sweep);
    if (held === null) return null;
    return projectJoined(state.given.acts, ctx, held.project) === null ? null : "not_joined";
  };
  const ofSweep = ({ sweep }: { readonly sweep: string }): string => sweep;

  op(D.checkStanding, [], null, async (_, { of, fields }) => accept(fieldFaults(state.given.acts, of, fields)));

  // ---- sweeps ----

  op(D.draftSweep, [session, contributes], null, (ctx, args) => sweeping.draftSweep(state, ctx, args));
  op(D.changeSweep, [session, contributes, seen, joined], ofSweep, (ctx, args) =>
    sweeping.changeSweep(state, ctx, args),
  );
  op(D.ratifySweep, [session, seen], ofSweep, (ctx, args) => sweeping.ratifySweep(state, ctx, args));
  op(D.sweeps, [], null, (ctx, args) => sweeping.sweeps(state, ctx, args));
  op(D.readSweep, [], null, (ctx, args) => sweeping.readSweep(state, ctx, args));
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
  return refusals[0] ?? null;
}
