// What an action states as it is started: the one judge of it, and starting it by that judgment, by a member's own act or
// within the transaction of a package above.
import type { ArgumentsMalformed, CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, WouldRefuse } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { type ActionOpening, actionsHeld, entryOf, kindNow, openAction } from "@civicsmith/slice-action-keeping";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import { stepOf } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { addresseeOf } from "./addressees.ts";
import { asWould, claimRefused, groundOf, isCarried, keptBasis, restsOf, statesOf, withStated } from "./basis.ts";
import { kindOffered } from "./kinds.ts";
import { ACTION_PARSE } from "./parsing.ts";
import { actionSeen, actRefused, projectRefused, type State, UNDER_WAY } from "./state.ts";
import { accept, atField, MAX, type Refusal, refuse, TEXT_MAX, wordingOf, wordingOrNull } from "./values.ts";

type Refused = readonly WouldRefuse<C.StatedRefused>[];
type JudgedOutright = C.ActionUnknown | PositionCode | C.TextMalformed;
type Judged = {
  readonly refusedFor: Refused;
  readonly kind: C.KindOffered | null;
  readonly rests: readonly C.BasisShown[];
  readonly determinations: readonly DeterminationHeld[];
  readonly states: readonly C.StatementKept[];
  readonly override: ActionOpening["says"]["override"];
  /** The action as it would be kept, `null` where anything refuses it. */
  readonly opening: ActionOpening | null;
};

/** What an action follows: an action that the call sees by more than a published case, whoever takes part in its project;
 *  and a reply of it that stands, where one is named. */
// canon:vrby7r — Reconsideration is a stage on the request; mediation, an ethics complaint and a court petition are new linked actions
function followed(
  state: State,
  ctx: CallContext,
  follows: C.ActionAsked["follows"],
): Outcome<ActionOpening["follows"], C.ActionUnknown | PositionCode | C.EntryUnknown, OffendingItems> {
  if (follows === null) return accept(null);
  const action = actionSeen(state, ctx, follows.action);
  if (!action.ok) return action;
  if (follows.entry === null) return accept({ action: action.value.action, entry: null });
  const entry = entryOf(state.handle, ctx, follows.entry);
  const isReply =
    entry.ok && entry.value.action === action.value.action && entry.value.stands && entry.value.is === "received";
  return isReply
    ? accept({ action: action.value.action, entry: entry.value.entry })
    : refuse("entry_unknown", atField("follows", follows.entry));
}
/** The step an action is started for, which somebody has started. */
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
function stepFor(
  state: State,
  ctx: CallContext,
  asked: string | null,
): Outcome<ActionOpening["step"], "step_unknown" | "step_not_started", OffendingItems> {
  if (asked === null) return accept(null);
  const step = stepOf(state.given.steps, ctx, asked);
  if (!step.ok) return refuse(step.code, { items: [asked as never] });
  // One set aside before anybody started it has nobody who did it.
  return step.value.state === "planned" || step.value.doer === null
    ? refuse("step_not_started", { items: [step.value.step] })
    : accept(step.value.step);
}

/** Judges what an action states. A project or an action that the call may not work with, and a text that can't be kept,
 *  refuse it outright, since nothing more can be told of it; everything else is gathered. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export function judged(
  state: State,
  ctx: CallContext,
  states: C.ActionAsked,
  from: ActionOpening["from"],
): Outcome<Judged, JudgedOutright, OffendingItems> {
  const position = projectRefused(state, ctx, states.project);
  if (position !== null) return position;
  const refusedFor: WouldRefuse<C.StatedRefused>[] = [];
  /** Keeps why a part is refused, or gives the part. What refuses outright was answered before it is asked. */
  const gathered = <T>(one: Outcome<T, C.StatedRefused | JudgedOutright, OffendingItems>): T | null => {
    if (one.ok) return one.value;
    refusedFor.push(asWould(one as Refusal<C.StatedRefused>));
    return null;
  };

  const name = wordingOf(states.name, "name", TEXT_MAX.note);
  if (!name.ok) return name;
  const asks = wordingOrNull(states.asks, "asks", TEXT_MAX.long);
  if (!asks.ok) return asks;

  const kind = kindNow(state.handle, states.kind);
  if (kind === null) refusedFor.push({ code: "kind_unknown", ...atField("kind") });

  const addressed = addresseeOf(state, ctx, states.to);
  if (!addressed.ok && addressed.code === "text_malformed") return addressed as Refusal<C.TextMalformed>;
  const to = gathered(addressed);

  const named = restsOf(state, ctx, states.rests, MAX.rests);
  const stated = statesOf(state, ctx, states.states ?? [], states.project, MAX.states);
  refusedFor.push(...named.refused, ...stated.refused);
  const { shown, determinations } = withStated(state, ctx, named, stated);

  let override: Judged["override"] = null;
  if (states.claimsBreach && states.override !== null) {
    const reason = wordingOf(states.override.reason, "reason", TEXT_MAX.long);
    if (!reason.ok) return reason;
    const ground = groundOf(state, states.override.ground);
    if (!ground.ok && ground.code === "text_malformed") return ground as Refusal<C.TextMalformed>;
    const kept = gathered(ground);
    if (kept !== null) override = { ground: kept, reason: reason.value };
  }
  refusedFor.push(
    ...claimRefused({
      claims: states.claimsBreach,
      tells: stated.kept.some(({ gave }) => gave === "not_followed"),
      carried: states.override !== null || isCarried(shown),
      toOffice: states.to.is === "office",
    }),
  );

  const following = followed(state, ctx, states.follows);
  if (!following.ok && following.code !== "entry_unknown") return following as Refusal<C.ActionUnknown | PositionCode>;
  const follows = gathered(following);
  const step = gathered(stepFor(state, ctx, states.forStep));

  const stands = refusedFor.length === 0 && kind !== null && to !== null;
  return accept({
    ...{ refusedFor, rests: shown, determinations, states: stated.kept, override },
    kind: kindOffered(state, ctx, states.kind, {
      office: to?.is === "office" ? to.office : null,
      follows: follows?.action ?? null,
    }),
    opening: !stands
      ? null
      : {
          ...{ project: states.project as ActionOpening["project"], kind: kind.kind, follows, step, from },
          says: {
            ...{ name: name.value, asks: asks.value, to, rests: named.shown.map(keptBasis), states: stated.kept },
            ...{ claimsBreach: states.claimsBreach, override, replyOwed: states.replyOwed },
            // What a member states later, by an act of its own.
            ...{ copied: [], partners: [], contact: null, press: null, laws: [], seeks: [], stake: null },
            ...{ tier: "undetermined", confidential: false },
          },
        },
  });
}

// ---- before starting one ----

/** What everything prepared from an action so stated would disclose, as `slice/action-keeping` says it of one that is
 *  held. The words of a ground given now are of no act yet, so they name none. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function wouldDisclose(state: State, ctx: CallContext, one: Judged): readonly C.DisclosureHeld[] {
  const { override, determinations, rests } = one;
  const checked = determinations.flatMap((it) =>
    it.rests.flatMap((finding) => (finding.from === "held" ? [finding.checkedAt] : [])),
  );
  return [
    ...(override === null
      ? []
      : [
          {
            discloses: "override",
            ground: asWritten(override.ground) as C.OverrideGround,
            reason: asWritten(override.reason) as C.Written,
            by: ctx.caller,
            at: state.instant(),
            carriedSince: isCarried(rests),
          } as const,
        ]),
    ...[...new Set(checked)].sort().map((checkedAt) => ({ discloses: "checked_not_published", checkedAt }) as const),
    ...determinations
      .filter((it) => it.rests.some((finding) => finding.from === "accepted"))
      .map(({ determination }) => ({ discloses: "another_team", determination }) as const),
  ];
}
function asWritten(value: object): unknown {
  if ("words" in value) return { act: "", ...value };
  return Object.fromEntries(
    Object.entries(value).map(([key, one]) => [key, typeof one === "object" ? asWritten(one) : one]),
  );
}
/** The actions to an office that have not ended, of those the call may see, the newest first. */
function openWith(state: State, ctx: CallContext, office: string): readonly C.ActionId[] {
  const found: C.ActionBrief[] = [];
  for (const stands of UNDER_WAY) {
    const by = { project: null, kind: null, state: stands, move: null, to: office, restsOn: null, basisMoved: false };
    let after: string | null = null;
    do {
      const page = actionsHeld(state.handle, ctx, by, after, 200);
      if (!page.ok) throw new TypeError(`action: a page of the actions was refused (${page.code})`);
      found.push(...page.value.items);
      after = page.value.next;
    } while (after !== null);
  }
  return found.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).map(({ action }) => action);
}
export function judgeStated(state: State, ctx: CallContext, states: C.ActionAsked): ReturnType<typeof C.judgeStated> {
  const one = judged(state, ctx, states, null);
  if (!one.ok) return one;
  const { refusedFor, kind, rests, states: carried } = one.value;
  const office = states.to.is === "office" && addresseeOf(state, ctx, states.to).ok ? states.to.office : null;
  return accept({
    states: carried.map((stated) => ({ ...stated, stands: "stands" }) as const),
    ...{ refusedFor, kind, rests, discloses: wouldDisclose(state, ctx, one.value) },
    openWithOffice: office === null ? [] : openWith(state, ctx, office),
  });
}

// ---- starting one ----

type StartRefused = NotASession | CapabilityMissing | JudgedOutright | C.StatedRefused;
/** Judges what is stated and starts it, in the transaction given: refused by the first of its codes, having written
 *  nothing. */
// canon:6yerxn — A member takes every act that commits the team
// canon:mydh7q — Action
function start(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  states: C.ActionAsked,
  from: ActionOpening["from"],
): Outcome<C.ActionHeld, StartRefused, OffendingItems> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const one = judged(state, ctx, states, from);
  if (!one.ok) return one;
  const { opening, refusedFor } = one.value;
  const [first] = refusedFor;
  if (first !== undefined) return { ok: false, ...first };
  if (opening === null) throw new TypeError("action: what refuses an action wasn't told");
  return accept(openAction(state.given.writing, tx, ctx, opening));
}
export async function createActionRun(
  state: State,
  ctx: CallContext,
  states: C.ActionAsked,
): Promise<Outcome<{ readonly action: C.ActionHeld }, StartRefused, OffendingItems>> {
  return state.transact(ctx, (tx) => {
    const made = start(state, tx, ctx, states, null);
    return made.ok ? accept({ action: made.value }) : made;
  });
}
// canon:99rc80 — How the parts of Action connect
export function createFor(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  given: C.ActionAsked,
  from: NonNullable<ActionOpening["from"]>,
): Outcome<C.ActionId, ArgumentsMalformed | StartRefused, OffendingItems> {
  const states = ACTION_PARSE.createAction(given);
  if (!states.ok) return states;
  const made = start(state, tx, ctx, states.value, from);
  return made.ok ? accept(made.value.action) : made;
}
