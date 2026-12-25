// Starting standing acts: what is registered with the packages below, every op provided, the handle made, and the slots
// other packages fill.
import { keepBrowser, registerUnattendedGate } from "@civicsmith/intake-fetch";
import type { PauseKind, PauseReader } from "@civicsmith/kernel-authority";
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
import { registerFileReferences, registerFocusReader, registerReleaseJudge } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import type {
  ActId,
  ActKind,
  ActKindHold,
  ActKindSpec,
  FieldFinding,
  ProjectStandingReader,
  ProjectUnknown,
  registerWords as RegisterWords,
  RegistrationRefused,
  SlotFilled,
  StandingAct,
  StandingActs,
  StandingActsStart,
  WorkOrder,
} from "../contract.ts";
import { hasJoined, isAbandoned, mayAct, mayContribute, mayJoinIn, stopAct, takeOver } from "./acting.ts";
import { upkeepOf } from "./consuming.ts";
import * as D from "./declare.ts";
import { expungeStandingWords } from "./expunge.ts";
import { actHistory } from "./history.ts";
import { OPERATIONS_BUNDLES } from "./ids.ts";
import { producersOf } from "./items.ts";
import { accept, refuse } from "./outcome.ts";
import { administers, fetchingPauses, pauseFetching, resumeFetching, unattendedGate } from "./pausing.ts";
import { looksItself } from "./schedule.ts";
import { actRow, actsHeld, type Held, seenAct, stands } from "./sight.ts";
import { ActsState, fill, KindHold } from "./state.ts";
import { idOf, textOrNull } from "./values.ts";

type Detail = { readonly package?: string; readonly packageCode?: string };
type ProvisionCode = OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch;

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startStandingActs(
  start: StandingActsStart,
): Outcome<StandingActs, RegistrationRefused | ProvisionCode, Detail> {
  const state = new ActsState(start);
  const registered = register(state);
  if (registered !== null) return refuse("registration_refused", registered);
  const refused = provide(state);
  const handle: object = state;
  return refused === null ? accept(handle as StandingActs) : refuse(refused);
}

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

function register(state: ActsState): Detail | null {
  const { fetching, items, record, scheduler } = state.given;
  const each: readonly (readonly [string, () => Registered])[] = [
    // canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
    ["intake-fetch", () => registerUnattendedGate(fetching, () => unattendedGate(state))],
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
    ["kernel-scheduler", () => registerConsumer(scheduler, upkeepOf(state))],
    ...producersOf(state).map((one) => ["kernel-notice", () => registerItemProducer(items, one)] as const),
  ];
  for (const [name, attempt] of each) {
    const done = attempt();
    if (!done.ok) return { package: `@civicsmith/${name}`, packageCode: done.code };
  }
  return null;
}

// ---- the kinds, and the slots ----

export function registerActKind(acts: StandingActs, kind: ActKindSpec): Outcome<ActKindHold, SlotFilled> {
  const state = ActsState.of(acts);
  if (state.kinds.has(kind.kind)) return refuse("slot_filled");
  state.kinds.set(kind.kind, kind);
  const hold: object = new KindHold(state, kind);
  return accept(hold as ActKindHold);
}

export function registerWords(
  hold: ActKindHold,
  source: Parameters<typeof RegisterWords>[1],
): Outcome<true, SlotFilled> {
  const { state } = KindHold.of(hold);
  return source.of === "proposal" ? fill(state, "proposal", source) : fill(state, "declined", source);
}

export const registerProjectStanding = (acts: StandingActs, reader: ProjectStandingReader): Outcome<true, SlotFilled> =>
  fill(ActsState.of(acts), "standing", reader);
export const registerWorkOrder = (acts: StandingActs, order: WorkOrder): Outcome<true, SlotFilled> =>
  fill(ActsState.of(acts), "order", order);

// ---- what the packages of the kinds, and those above, read ----

export const armActs = (acts: StandingActs): Promise<void> => ActsState.of(acts).arm();

export const actSeen = (acts: StandingActs, ctx: CallContext, act: string): StandingAct | null =>
  seenAct(ActsState.of(acts), ctx, act)?.act ?? null;

export const projectJoined = (
  acts: StandingActs,
  ctx: CallContext,
  project: string | null,
): ProjectUnknown | "not_joined" | null => mayJoinIn(ActsState.of(acts), ctx, project);

export function fieldFaults(acts: StandingActs, kind: ActKind, fields: unknown): readonly FieldFinding[] {
  const spec = ActsState.of(acts).kinds.get(kind);
  if (spec === undefined) throw new TypeError(`standing acts: no package supplies the kind ${kind}`);
  return spec.faults(fields);
}

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const standingBehind =
  (acts: StandingActs, kind: PauseKind): PauseReader =>
  async (member) => {
    const state = ActsState.of(acts);
    return actsHeld(state, member)
      .filter((held) => (held.act.kind === "sweep") === (kind === "sweep") && looksItself(state, held))
      .map(({ act: { act, project } }) => ({ ref: idOf(act), project }));
  };

// ---- the ops ----

/** A guard of an act: whether the call, and the act named, pass, or the code they are refused with. */
type Guard<C extends string> = (ctx: CallContext, act: string) => C | null;

/** Provides every op, and answers the first refusal of a provision. */
function provide(state: ActsState): ProvisionCode | null {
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
  const seen: Guard<"act_unknown"> = (ctx, act) => (seenAct(state, ctx, act) === null ? "act_unknown" : null);
  /** A guard of an act, asked after `seen`. */
  const ofHeld =
    <C extends string>(guard: (ctx: CallContext, held: Held) => C | null): Guard<C> =>
    (ctx, act) => {
      const held = seenAct(state, ctx, act);
      return held === null ? null : guard(ctx, held);
    };
  const ofAct = ({ act }: { readonly act: string }): string => act;

  const standing = ofHeld((_, { row }) => (stands(row) ? null : "act_standing"));
  op(D.stopAct, [session, seen, standing], ofAct, (ctx, args) => stopAct(state, ctx, args));
  const joined = ofHeld((ctx, held) => hasJoined(state, ctx, held));
  const abandoned = ofHeld((_, held) => (isAbandoned(held) ? null : "act_standing"));
  op(D.takeOverAct, [session, contributes, seen, joined, abandoned], ofAct, async (ctx, { act }) => {
    // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
    keepBrowser(state.given.fetching, ctx);
    const taken = takeOver(state, ctx, act);
    await state.arm();
    return taken.ok ? accept({ act: act as ActId, behind: taken.value }) : taken;
  });
  op(D.actHistory, [], null, (ctx, args) => actHistory(state, ctx, args));
  op(D.expungeStandingWords, [session, contributes], null, (ctx, args) => expungeStandingWords(state, ctx, args));
  op(D.pauseFetching, [session, administrator], null, (ctx, args) => pauseFetching(state, ctx, args));
  op(D.resumeFetching, [session, administrator], null, (ctx) => resumeFetching(state, ctx));
  op(D.fetchingPauses, [], null, (_, args) => fetchingPauses(state, args));
  return refusals[0] ?? null;
}
