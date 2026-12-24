// Starting an action: what a member states judged whole, so that they see every reason at once before anything is
// written, and written as they stated it.
import type { PositionCode } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type StepId, stepOf } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { ActionId, ActionShown } from "../contract.ts";
import { type ActRefused, act } from "./acting.ts";
import type { Action, Ref } from "./action.ts";
import {
  basisJudged,
  basisShown,
  claimRefused,
  disclosuresOf,
  type Ground,
  groundJudged,
  keepGround,
  keepSpoken,
  type Spoken,
  spokenTo,
} from "./basis.ts";
import { rulesCounted } from "./clocks.ts";
import { ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Items, type Judged, refuse, refuseOf } from "./outcome.ts";
import { kindOf } from "./profile.ts";
import { actionShown } from "./shown.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, actRefused, positionRefused, runIn } from "./state.ts";
import { ACTION, ENTRY, WORDS } from "./tables.ts";
import { whenGiven } from "./when.ts";
import { judged, judgedOrNone, keepText, type Text } from "./words.ts";
import { actionNow, type Basis, insertAction, keepAct, newAct } from "./write.ts";

type Stated = {
  readonly kind: C.KindShown;
  readonly name: Text;
  readonly asks: Text | null;
  readonly to: Spoken;
  readonly rests: readonly Basis[];
  readonly ground: { readonly ground: Ground; readonly reason: Text } | null;
  readonly follows: { readonly action: ActionId; readonly entry: C.EntryId | null } | null;
  readonly step: StepId | null;
};
type Fault = { readonly code: C.StatedRefused } & Items;
type Judging = {
  /** Why its form or its place refuses it before anything it states is weighed. */
  readonly barred: PositionCode | C.TextMalformed | C.ActionUnknown | null;
  readonly faults: readonly Fault[];
  readonly stated: Partial<Stated>;
};

/** Judges all that an action states, gathering every reason against it. */
// canon:c1m51v — Where the law's window is short, the refusal shows the window and a quick route to a determination
function judgedWhole(eyes: Eyes, asked: C.ActionAsked): Judging {
  const { state, ctx } = eyes;
  let barred: Judging["barred"] = positionRefused(state, ctx, asked.project);
  const faults: Fault[] = [];
  const take = <T, C2 extends string>(read: Judged<T, C2>): T | undefined => {
    if (read.ok) return read.value;
    if (read.code === "text_malformed") barred ??= "text_malformed";
    else faults.push(read as unknown as Fault);
    return undefined;
  };
  const kind = take(
    ((): Judged<C.KindShown, C.KindUnknown> => {
      const held = kindOf(state, asked.kind);
      return held === null ? refuse("kind_unknown") : accept(held);
    })(),
  );
  const name = take(judged(asked.name, ACTION_TEXT_MAX.note, true));
  const asks = take(judgedOrNone(asked.asks, ACTION_TEXT_MAX.long));
  const to = take(spokenTo(eyes, asked.to));
  const rests = take(basisJudged(eyes, asked.rests));
  let ground: Stated["ground"] | undefined = null;
  if (asked.override !== null) {
    const [read, reason] = [
      take(groundJudged(state, asked.override.ground)),
      take(judged(asked.override.reason, ACTION_TEXT_MAX.long)),
    ];
    ground = read === undefined || reason === undefined ? undefined : { ground: read, reason };
  }
  if (asked.claimsBreach) take(claimRefused(state, asked.to.is, rests ?? [], asked.override !== null));
  let follows: Stated["follows"] = null;
  if (asked.follows !== null) {
    const { action, entry } = asked.follows;
    const held = eyes.action(action);
    if (held === null) barred ??= "action_unknown";
    else {
      const on = sql`SELECT 1 AS held FROM ${ENTRY} WHERE entry = ${entry} AND action = ${held.id}`;
      if (entry !== null && state.row(on) === null) faults.push(refuseOf("entry_unknown", [entry]));
      follows = { action: held.id, entry: entry as C.EntryId | null };
    }
  }
  let step: StepId | null = null;
  if (asked.forStep !== null) {
    const held = stepOf(state.given.steps, ctx, asked.forStep);
    if (!held.ok) faults.push(refuseOf("step_unknown", [asked.forStep]));
    else if (held.value.state === "planned") faults.push(refuseOf("step_not_started", [asked.forStep]));
    else step = held.value.step;
  }
  const stated = Object.fromEntries(
    Object.entries({ kind, name, asks, to, rests, ground, follows, step }).filter(([, value]) => value !== undefined),
  ) as Partial<Stated>;
  return { barred, faults, stated };
}

type CreateRefused = Exclude<ActRefused, "arguments_malformed"> | C.StatedRefused;

/** Starts an action within a transaction, and answers its id. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:59z3wa — An action's states
export function createIn(
  eyes: Eyes,
  tx: Transaction,
  asked: C.ActionAsked,
  from: { readonly plan: Id<string>; readonly option: string } | null,
): Judged<ActionId, CreateRefused> {
  const { state, ctx } = eyes;
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { barred, faults, stated } = judgedWhole(eyes, asked);
  if (barred !== null) return refuse(barred);
  const [fault] = faults;
  if (fault !== undefined) return fault.items === undefined ? refuse(fault.code) : refuseOf(fault.code, fault.items);
  const { kind, name, asks, to, rests, ground, follows, step } = stated as Stated;

  const at = state.instant();
  const started = newAct(state);
  // The words are written before the action has an id, and are the action's once it has one.
  const keep = (part: string, text: Text): Ref => keepText(tx, null, started, part, text);
  const said: Action["said"] = {
    name: keep("name", name),
    asks: asks === null ? null : keep("asks", asks),
    to: keepSpoken(tx, null, started, to),
    copied: [],
    partners: [],
    press: null,
    stake: null,
    outcome: null,
    override:
      ground === null
        ? null
        : {
            ground: keepGround(tx, null, started, ground.ground),
            reason: keep("override_reason", ground.reason),
            by: ctx.caller,
            at,
          },
    followsEntry: follows?.entry ?? null,
    from,
  };
  const project = asked.project as Id<string> | null;
  const id = insertAction(
    state,
    tx,
    ctx,
    {
      project,
      kind: kind.kind,
      entity: to.entity,
      state: "planned",
      resolution: null,
      claims: asked.claimsBreach,
      confidential: false,
      replyOwed: asked.replyOwed,
      tier: "undetermined",
      contact: null,
      follows: follows?.action ?? null,
      step,
      by: ctx.caller,
      at,
      said,
    },
    rests,
  );
  runIn(tx, sql`UPDATE ${WORDS} SET bundle = ${id} WHERE act = ${started}`);
  keepAct(state, tx, { id, project }, { did: "started", act: started, by: ctx.caller, at, part: "name" });
  return accept(id);
}

export async function createRun(
  state: ActionState,
  ctx: CallContext,
  args: C.ActionAsked,
): Answer<{ readonly action: ActionShown }, CreateRefused> {
  const done = await act(state, ctx, (tx, eyes) => createIn(eyes, tx, args, null));
  if (!done.ok) return done;
  return accept({ action: await actionShown(new Eyes(state, ctx), actionNow(state, done.value)) });
}

export async function beforeRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly states: C.ActionAsked;
    readonly countedFrom: { readonly at: unknown } | { readonly event: string } | null;
  },
): Answer<
  {
    readonly refusedFor: readonly C.StatedRefused[];
    readonly kind: C.KindShown | null;
    readonly dates: readonly C.ClockProposed[];
    readonly rests: readonly C.BasisShown[];
    readonly discloses: readonly C.Disclosure[];
    readonly openWithOffice: readonly ActionId[];
  },
  "arguments_malformed" | C.ActionUnknown | PositionCode | C.TextMalformed | "event_unknown"
> {
  const eyes = new Eyes(state, ctx);
  const { states, countedFrom } = args;
  const { barred, faults, stated } = judgedWhole(eyes, states);
  if (barred !== null) return refuse(barred);
  let from: Parameters<typeof rulesCounted>[2] = null;
  if (countedFrom !== null && "event" in countedFrom) {
    if (!eyes.thing(countedFrom.event)) return refuse("event_unknown");
    from = countedFrom;
  } else if (countedFrom !== null) {
    const at = whenGiven(countedFrom.at);
    if (at === null) return refuse("arguments_malformed");
    from = { at };
  }
  const rests = stated.rests ?? [];
  const entity = stated.to?.is === "office" ? stated.to.entity : null;
  const { ground = null } = stated;
  // Shown as it would stand, with no act behind it yet.
  const said = (text: Text) => ({ act: "" as C.ActionActId, ...text });
  const override =
    ground === null
      ? null
      : ({
          ground: {
            ground: ground.ground.kind,
            ...(ground.ground.day === null ? {} : { day: ground.ground.day }),
            ...Object.fromEntries(Object.entries(ground.ground.texts).map(([part, text]) => [part, said(text)])),
          },
          reason: said(ground.reason),
          by: ctx.caller,
          at: state.instant(),
          carriedSince: false,
        } as C.OverrideShown);
  return accept({
    refusedFor: [...new Set(faults.map(({ code }) => code))],
    kind: stated.kind ?? null,
    dates: rulesCounted(eyes, { kind: states.kind as C.ActionKind, entity }, from, null),
    rests: basisShown(new Sight(eyes, null), rests),
    discloses: disclosuresOf(eyes, override, rests),
    openWithOffice: entity === null ? [] : openWith(eyes, entity),
  });
}

/** The actions under way with an office that the call may see. */
// canon:m3nb22 — A count is a disclosure
const openWith = (eyes: Eyes, entity: string): readonly ActionId[] =>
  eyes.state
    .rows(
      sql`SELECT action FROM ${ACTION} WHERE to_entity = ${entity} AND state NOT IN ('resolved', 'abandoned') ORDER BY n DESC`,
    )
    .map((row) => String(row.action) as ActionId)
    .filter((id) => eyes.action(id) !== null);
