// Changing what an action says, with a reason where one is owed, and moving it.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { call } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import { readProgression } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ActionActId, ActionShown } from "../contract.ts";
import { type ActRefused, actOn, type Barred, hasMoved } from "./acting.ts";
import type { Action } from "./action.ts";
import {
  basisHeld,
  basisJudged,
  claimRefused,
  groundJudged,
  keepGround,
  keepSpoken,
  partyJudged,
  spokenTo,
} from "./basis.ts";
import { MOVES } from "./ids.ts";
import { lawsJudged, writeLaws } from "./laws.ts";
import { ACTION_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { RECORDS_REQUEST } from "./profile.ts";
import { actionShown } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { type ActionState, runIn } from "./state.ts";
import { ENTRY, SEEKS } from "./tables.ts";
import { figureOf, UNDATED } from "./when.ts";
import { judged, judgedOrNone, keepText, nameOf, own } from "./words.ts";
import { actionNow, type Drafted, keepAct, moveOn, newAct, reviseAction } from "./write.ts";

export const answerShown = async (
  state: ActionState,
  ctx: CallContext,
  id: string,
): Promise<{ readonly action: ActionShown }> => ({
  action: await actionShown(new Eyes(state, ctx), actionNow(state, id)),
});

/** Whether something of the team's was sent by an action, and not taken back. */
export const wasSent = (state: ActionState, action: string): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${ENTRY} WHERE action = ${action} AND is_what = 'sent' AND taken_at IS NULL LIMIT 1`,
  ) !== null;

// ---- what needs no reason ----

type ChangeRefused =
  | C.TextMalformed
  | C.NotForThisKind
  | C.ContactUnknown
  | "entity_unknown"
  | C.AddresseeRefused
  | C.AddresseeFixed
  | C.BasisRefused
  | C.BreachUngrounded
  | C.BreachNeedsOffice
  | C.DayMalformed
  | C.TooMany;

type Changed = {
  readonly change: Partial<Drafted>;
  readonly rests?: Parameters<typeof reviseAction>[5];
  readonly part: string | null;
  readonly was: object | null;
};

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
function changed(
  eyes: Eyes,
  tx: Transaction,
  action: Action,
  act: ActionActId,
  change: Exclude<C.ActionChange, { readonly set: "seeks" }>,
): Judged<Changed, ChangeRefused> {
  const { state } = eyes;
  const { said, id } = action;
  const saying = (part: Partial<Action["said"]>, named: string | null, was: object | null): Judged<Changed, never> =>
    accept({ change: { said: { ...said, ...part } }, part: named, was });
  switch (change.set) {
    case "name": {
      const name = judged(change.name, ACTION_TEXT_MAX.note, true);
      return name.ok ? saying({ name: keepText(tx, id, act, "name", name.value) }, "name", { name: said.name }) : name;
    }
    case "asks":
    case "stake": {
      const [set, given] =
        change.set === "asks" ? (["asks", change.asks] as const) : (["stake", change.stake] as const);
      const text = judgedOrNone(given, ACTION_TEXT_MAX.long);
      if (!text.ok) return text;
      const kept = text.value === null ? null : keepText(tx, id, act, set, text.value);
      return saying({ [set]: kept }, kept === null ? null : set, { [set]: said[set] });
    }
    case "to": {
      // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
      if (said.to.is !== "undetermined" && wasSent(state, id)) return refuse("addressee_fixed");
      const to = spokenTo(eyes, change.to);
      if (!to.ok) return to;
      if (to.value.entity !== null && said.copied.includes(to.value.entity))
        return refuseOf("addressee_refused", [to.value.entity]);
      if (action.claims) {
        const claim = claimRefused(state, to.value.is, basisHeld(state, id), said.override !== null);
        if (!claim.ok) return claim;
      }
      if (to.value.is !== "press" && said.press !== null) return refuse("not_for_this_kind");
      const kept = keepSpoken(tx, id, act, to.value);
      const [part = null] = Object.keys(to.value.texts);
      return accept({
        change: { entity: to.value.entity, said: { ...said, to: kept } },
        part: part === null ? null : `to_${part}`,
        was: { to: said.to, entity: action.entity },
      });
    }
    case "copied": {
      if (change.copied.length > ACTION_MAX.copied) return refuseOf("too_many", ["copied"]);
      const copied: EntityId[] = [];
      for (const office of change.copied) {
        const read = partyJudged(eyes, office, true);
        if (!read.ok) return read;
        if (read.value === action.entity) return refuseOf("addressee_refused", [office]);
        if (copied.includes(read.value)) return refuseOf("too_many", [office]);
        copied.push(read.value);
      }
      return saying({ copied }, null, { copied: said.copied });
    }
    case "partners": {
      // canon:gp7765 — Partners on a joint action are organizations by role
      if (change.partners.length > ACTION_MAX.partners) return refuseOf("too_many", ["partners"]);
      const partners: Action["said"]["partners"][number][] = [];
      for (const [place, { role, of }] of change.partners.entries()) {
        const read = partyJudged(eyes, of, false);
        if (!read.ok) return read;
        const words = nameOf(state, role, ACTION_TEXT_MAX.name);
        if (words === null) return refuse("text_malformed");
        partners.push({ role: keepText(tx, id, act, `partner${place}`, own(words)), of: read.value });
      }
      return saying({ partners }, partners.length === 0 ? null : "partner0", { partners: said.partners });
    }
    case "contact": {
      // canon:63yjks — No member is named spokesperson
      const contact = change.contact as Actor | null;
      const { activeMember, joined } = state.given;
      if (contact !== null && !activeMember(contact)) return refuse("contact_unknown");
      if (contact !== null && action.project !== null && !joined(action.project, contact))
        return refuse("contact_unknown");
      return accept({ change: { contact }, part: null, was: { contact: action.contact } });
    }
    case "press": {
      // canon:0zcpjb — Press terms are noted on each press action
      const { terms } = change;
      if (said.to.is !== "press" && terms !== null) return refuse("not_for_this_kind");
      if ([terms?.embargoUntil, terms?.releaseAt].some((day) => day != null && !isMoment(day)))
        return refuse("day_malformed");
      return saying({ press: terms }, null, { press: said.press });
    }
    case "rests": {
      const rests = basisJudged(eyes, change.rests);
      if (!rests.ok) return rests;
      if (action.claims) {
        const claim = claimRefused(state, said.to.is, rests.value, said.override !== null);
        if (!claim.ok) return claim;
      }
      return accept({ change: {}, rests: rests.value, part: null, was: { rests: basisHeld(state, id) } });
    }
  }
}
/** A day, or a moment written with its time. */
const isMoment = (value: string): boolean => isCalendarDate(value) || figureOf(value) !== UNDATED;

/** Whether each stage sought is one of a flow the call may read. */
export async function seeksRefused(
  { state, ctx }: Eyes,
  seeks: readonly C.SeeksAsked[],
): Promise<Judged<true, "progression_unknown" | "stage_unknown" | "entity_unknown" | C.TooMany>> {
  if (seeks.length > ACTION_MAX.seeks) return refuseOf("too_many", ["seeks"]);
  const told = new Set<string>();
  for (const { progression, of, stage } of seeks) {
    const read = await call(state.given.ops, ctx, readProgression, { key: progression, version: null });
    if (!read.ok) return refuse("progression_unknown");
    if (!read.value.stages.some((one) => one.key === stage)) return refuse("stage_unknown");
    const party = partyKnown(state, ctx, of);
    if (!party) return refuseOf("entity_unknown", [of]);
    const key = JSON.stringify([progression, of, stage]);
    if (told.has(key)) return refuseOf("too_many", ["seeks"]);
    told.add(key);
  }
  return accept(true);
}
const partyKnown = (state: ActionState, ctx: CallContext, id: string): boolean =>
  partyJudged(new Eyes(state, ctx), id, false).ok || partyJudged(new Eyes(state, ctx), id, true).ok;

export function writeSeeks(
  tx: Transaction,
  action: Action,
  seeks: readonly C.SeeksAsked[],
): Judged<true, C.NotForThisKind> {
  if (action.kind !== RECORDS_REQUEST) return refuse("not_for_this_kind");
  runIn(tx, sql`DELETE FROM ${SEEKS} WHERE action = ${action.id}`);
  for (const { progression, of, stage } of seeks)
    runIn(
      tx,
      sql`INSERT INTO ${SEEKS} (action, progression, of_entity, stage) VALUES (${action.id}, ${progression}, ${of}, ${stage})`,
    );
  moveOn(tx, action.id);
  return accept(true);
}

export async function changeRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly seen: string; readonly change: C.ActionChange },
): Answer<
  { readonly action: ActionShown },
  ActRefused | C.ActionMoved | ChangeRefused | "progression_unknown" | "stage_unknown"
> {
  const { change } = args;
  // What a flow holds can't be read inside a transaction, and its stages change by a new version alone.
  const sought = change.set === "seeks" ? await seeksRefused(new Eyes(state, ctx), change.seeks) : null;
  const done = await actOn(
    state,
    ctx,
    args.action,
    (tx, action, eyes): Judged<string, C.ActionMoved | ChangeRefused | "progression_unknown" | "stage_unknown"> => {
      const moved = hasMoved(state, action, args.seen);
      if (moved !== null) return refuse(moved);
      const kept = newAct(state);
      if (change.set === "seeks") {
        if (action.kind !== RECORDS_REQUEST) return refuse("not_for_this_kind");
        if (sought?.ok === false) return sought;
        const was = state.rows(sql`SELECT progression, of_entity, stage FROM ${SEEKS} WHERE action = ${action.id}`);
        const written = writeSeeks(tx, action, change.seeks);
        if (!written.ok) return written;
        keepAct(state, tx, action, { did: "changed", act: kept, by: ctx.caller, what: "seeks", was: { seeks: was } });
        return accept(action.id);
      }
      const made = changed(eyes, tx, action, kept, change);
      if (!made.ok) return made;
      const { change: draft, rests = null, part, was } = made.value;
      reviseAction(state, tx, ctx, action, draft, rests);
      keepAct(state, tx, action, { did: "changed", act: kept, by: ctx.caller, what: change.set, part, was });
      return accept(action.id);
    },
  );
  return done.ok ? accept(await answerShown(state, ctx, done.value)) : done;
}

// ---- what needs one ----

type ReasonedRefused =
  | C.TextMalformed
  | C.NothingChanged
  | C.LevelUnknown
  | "norm_unknown"
  | C.LawCited
  | C.BreachUngrounded
  | C.BreachNeedsOffice
  | C.DayMalformed
  | C.TooMany;

/** Makes a change that needs the member's reason, within a transaction. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
export function changeReasoned(
  eyes: Eyes,
  tx: Transaction,
  action: Action,
  change: C.ReasonedChange,
  reason: C.Wording,
): Judged<ActionActId, ReasonedRefused> {
  const { state, ctx } = eyes;
  const { id, said } = action;
  const why = judged(reason, ACTION_TEXT_MAX.long);
  if (!why.ok) return why;
  const kept = newAct(state);
  const revise = (draft: Partial<Drafted>, was: object): Judged<object, never> => {
    reviseAction(state, tx, ctx, action, draft);
    return accept(was);
  };
  const made = ((): Judged<object, ReasonedRefused> => {
    switch (change.set) {
      case "tier":
        if (change.tier === action.tier) return refuse("nothing_changed");
        return revise({ tier: change.tier }, { tier: action.tier });
      case "confidential":
        if (change.confidential === action.confidential) return refuse("nothing_changed");
        return revise({ confidential: change.confidential }, { confidential: action.confidential });
      case "reply_owed":
        if (change.owed === action.replyOwed) return refuse("nothing_changed");
        return revise({ replyOwed: change.owed }, { replyOwed: action.replyOwed });
      case "laws": {
        const laws = lawsJudged(eyes, change.laws);
        if (!laws.ok) return laws;
        const written = writeLaws(eyes, tx, action, kept, laws.value);
        if (!written.ok) return written;
        if (!written.value) return refuse("nothing_changed");
        moveOn(tx, id);
        return accept({});
      }
      case "claims_breach": {
        const { claims, ground: given } = change;
        const ground = given === null ? null : groundJudged(state, given);
        if (ground?.ok === false) return ground;
        if (claims === action.claims && ground === null) return refuse("nothing_changed");
        if (claims) {
          const claim = claimRefused(
            state,
            said.to.is,
            basisHeld(state, id),
            ground !== null || said.override !== null,
          );
          if (!claim.ok) return claim;
        }
        // One given before stays in the history when another takes its place, and with the claim it was given for.
        const override =
          ground === null
            ? said.override
            : {
                ground: keepGround(tx, id, kept, ground.value),
                reason: [kept, "reason"] as const,
                by: ctx.caller,
                at: state.instant(),
              };
        return revise(
          { claims, said: { ...said, override: claims ? override : null } },
          { claims: action.claims, override: said.override },
        );
      }
    }
  })();
  if (!made.ok) return made;
  keepText(tx, id, kept, "reason", why.value);
  keepAct(state, tx, action, {
    did: "changed",
    act: kept,
    by: ctx.caller,
    what: change.set,
    part: "reason",
    was: made.value,
  });
  return accept(kept);
}

export async function changeReasonedRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly action: string;
    readonly seen: string;
    readonly change: C.ReasonedChange;
    readonly reason: C.Wording;
  },
): Answer<{ readonly action: ActionShown }, ActRefused | C.ActionMoved | ReasonedRefused> {
  const done = await actOn(
    state,
    ctx,
    args.action,
    (tx, action, eyes): Judged<string, C.ActionMoved | ReasonedRefused> => {
      const moved = hasMoved(state, action, args.seen);
      if (moved !== null) return refuse(moved);
      const made = changeReasoned(eyes, tx, action, args.change, args.reason);
      return made.ok ? accept(action.id) : made;
    },
  );
  return done.ok ? accept(await answerShown(state, ctx, done.value)) : done;
}

// ---- moving it ----

const canMove = (from: string, to: string): boolean => MOVES.some((one) => one.from === from && one.to === to);

/** Moves an action between the states in which it is under way, as what was sent or came back has it. */
// canon:59z3wa — An action's states
export function moveBy(
  state: ActionState,
  tx: Transaction,
  ctx: CallContext,
  action: Action,
  to: C.ActionState,
): Action {
  if (action.state === to) return action;
  const moved = reviseAction(state, tx, ctx, action, { state: to });
  keepAct(state, tx, action, { did: "moved", by: ctx.caller, what: to, was: { state: action.state } });
  return moved;
}

// canon:mqv3vn — What the team chose changes only by a member's act
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export async function moveRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly seen: string; readonly move: C.MoveAsked; readonly reason: C.Wording },
): Answer<{ readonly action: ActionShown }, Barred | C.TextMalformed | C.ActionMoved | C.MoveIllegal> {
  type Codes = C.TextMalformed | C.ActionMoved | C.MoveIllegal;
  const done = await actOn(state, ctx, args.action, (tx, action): Judged<string, Codes> => {
    const moved = hasMoved(state, action, args.seen);
    if (moved !== null) return refuse(moved);
    const { move } = args;
    if (!canMove(action.state, move.to)) return refuse("move_illegal");
    const why = judged(args.reason, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    const outcome = judgedOrNone(move.to === "resolved" ? move.outcome : null, ACTION_TEXT_MAX.long);
    if (!outcome.ok) return outcome;
    const kept = newAct(state);
    keepText(tx, action.id, kept, "reason", why.value);
    const said = {
      ...action.said,
      outcome: outcome.value === null ? null : keepText(tx, action.id, kept, "outcome", outcome.value),
    };
    const resolution = move.to === "resolved" ? move.as : null;
    reviseAction(state, tx, ctx, action, { state: move.to, resolution, said });
    keepAct(state, tx, action, {
      did: "moved",
      act: kept,
      by: ctx.caller,
      what: move.to,
      part: "reason",
      was: { state: action.state, resolution: action.resolution, outcome: action.said.outcome },
    });
    return accept(action.id);
  });
  return done.ok ? accept(await answerShown(state, ctx, done.value)) : done;
}
