// Changing what an action says, and moving it. What a change comes to is worked out from what the member gave and from how
// the action stands, by one function for the changes that need no reason and one for those that do, each within a
// transaction, so that a package above makes a change in its own by the same judgment.
//
// A member who changes a list restates what they see of it. What the action names that they may not see is kept with it,
// since they were told only that something is withheld, and dropping it would be nobody's act.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parseActor, type Transaction } from "@civicsmith/kernel-store";
import {
  type ActionField,
  type ActionSays,
  type ActionSeen,
  actionOf,
  kindNow,
  statementsCarried,
} from "@civicsmith/slice-action-keeping";
import type { DeterminationUnknown } from "@civicsmith/slice-determinations";
import { type ProgressionUnknown, progressionOf, type StageUnknown } from "@civicsmith/substrate-calendar";
import { type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
import { type NormUnknown, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { addresseeOf, copiedOf, copiesAddressee, partnersOf } from "./addressees.ts";
import { claimRefused, dayOf, groundOf, isCarried, keptBasis, restsOf, statementKey, statesOf } from "./basis.ts";
import { isLevel, JOINING_PARSE } from "./parsing.ts";
import { writeLayout } from "./replies.ts";
import { acting, type State, writes } from "./state.ts";
import {
  accept,
  atField,
  idsOf,
  listRefused,
  MAX,
  type Refusal,
  refuse,
  spelled,
  TEXT_MAX,
  told,
  wordingOf,
  wordingOrNull,
} from "./values.ts";

type Says = Partial<ActionSays>;
type Judged<K extends string> = Outcome<Says, K, OffendingItems>;
/** An action as the member sees it, and as it is, with what they may not see; and the statements it carries as they are
 *  kept, since what one gave is withheld from every read once the act itself was purged. */
type Standing = {
  readonly seen: C.ActionHeld;
  readonly whole: C.ActionHeld;
  readonly states: readonly C.StatementKept[];
};
function standing(state: State, ctx: CallContext, seen: C.ActionHeld): Standing {
  const states = statementsCarried(state.handle, seen.action, ctx).map(({ stands: _, ...kept }) => kept);
  if (!seen.withheld) return { seen, whole: seen, states };
  const whole = actionOf(state.handle, state.given.whole(), seen.action);
  if (!whole.ok) throw new TypeError("action: an action that a member sees is not there");
  return { seen, whole: whole.value, states };
}
/** What an action has in one of its lists that the member may not see; `keyOf` tells what one names, whatever part of
 *  what is said of it is withheld from the member. */
function unseen<T>(at: Standing, listIn: (held: C.ActionHeld) => readonly T[], keyOf: (one: T) => string) {
  const shown = new Set(listIn(at.seen).map(keyOf));
  return listIn(at.whole).filter((one) => !shown.has(keyOf(one)));
}
const basisKey = (one: C.BasisShown): string => spelled(keptBasis(one));
/** The things given, with those kept beside them that they don't name already. */
const beside = <T>(given: readonly T[], kept: readonly T[], keyOf: (one: T) => string): readonly T[] => {
  const named = new Set(given.map(keyOf));
  return [...given, ...kept.filter((one) => !named.has(keyOf(one)))];
};

/** Whether a claim that stands may go on, by what the action rests on: where the member may not be told whether it is
 *  carried, their change of something else is not refused for it, since that would tell them. */
const mayStand = (rests: readonly C.BasisShown[]): boolean =>
  isCarried(rests) || rests.some(({ on, as }) => as === "rests_on" && "determination" in on && on.breach === null);
/** Something the action rests on that the member may not see, as they are told of it. */
const untold = ({ on, as }: C.BasisShown): C.BasisShown =>
  "determination" in on ? { on: { ...on, breach: null, removed: [] }, as } : { on, as };
/** Why an action that claims a breach may not stand so, as it would be with what is given in place of what stands, judged by
 *  what the member is told; nor be to anyone but an office, once it carries Civicsmith's statement of one. Where what a
 *  statement gave is withheld from the member an action to an office stays with one, whatever that gave, so that a refusal
 *  never tells them. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function unclaimable(
  at: Standing,
  now: {
    readonly rests?: readonly C.BasisShown[];
    readonly to?: ActionSays["to"];
    readonly claims?: boolean;
    readonly states?: readonly C.StatementKept[];
  },
  ground = at.whole.override !== null,
): Refusal<C.BreachUngrounded | C.BreachNeedsOffice> | null {
  const { seen, whole } = at;
  const isUntold = seen.states.some(({ gave }) => gave === null) || seen.states.length < at.states.length;
  const isKept = whole.to.is === "office" && isUntold;
  const rests = [...seen.rests, ...unseen(at, (held) => held.rests, basisKey).map(untold)];
  const [first] = claimRefused({
    claims: now.claims ?? whole.claimsBreach,
    tells: isKept || (now.states ?? seen.states).some(({ gave }) => gave === "not_followed"),
    carried: ground || (now.claims === undefined ? mayStand(now.rests ?? rests) : isCarried(rests)),
    toOffice: (now.to ?? whole.to).is === "office",
  });
  return first === undefined ? null : ({ ok: false, ...first } as Refusal<typeof first.code>);
}

// ---- without a reason ----

type ChangeRefused =
  | C.TextMalformed
  | C.NotForThisKind
  | C.ContactUnknown
  | EntityUnknown
  | C.AddresseeRefused
  | C.BasisRefused
  | C.StatementRefused
  | C.BreachUngrounded
  | C.BreachNeedsOffice
  | ProgressionUnknown
  | StageUnknown
  | C.DayMalformed
  | C.TooMany;
/** What a records request seeks, each at a stage of a flow that has it. */
function seeksOf(
  state: State,
  ctx: CallContext,
  asked: readonly C.SeeksAsked[],
): Outcome<ActionSays["seeks"], EntityUnknown | ProgressionUnknown | StageUnknown | C.TooMany, OffendingItems> {
  const over = listRefused("seeks", asked.map(spelled), MAX.seeks);
  if (over !== null) return over;
  const seeks: ActionSays["seeks"][number][] = [];
  for (const { progression, of, stage } of asked) {
    const flow = progressionOf(state.given.calendar, progression);
    if (!flow.ok) return refuse("progression_unknown", atField("seeks"));
    if (!flow.value.stages.some(({ key }) => key === stage)) return refuse("stage_unknown", atField("stage"));
    const entity = entityOf(state.given.entities, ctx, of);
    if (!entity.ok) return refuse("entity_unknown", atField("seeks", of));
    seeks.push({ progression, of: entity.value.id, stage } as ActionSays["seeks"][number]);
  }
  return accept(seeks);
}
// canon:0zcpjb — Press terms are noted on each press action
function pressOf(terms: C.PressTerms | null): Outcome<C.PressTerms | null, C.DayMalformed, OffendingItems> {
  if (terms === null) return accept(null);
  for (const [field, day] of [
    ["embargo_until", terms.embargoUntil],
    ["release_at", terms.releaseAt],
  ] as const) {
    const given = day === null ? null : dayOf(day, field);
    if (given !== null && !given.ok) return given;
  }
  return accept(terms);
}
/** The statements an action is to carry from now, each giving what it gives now, in the order given. One that stands and of
 *  whose norm the member may not see the answers stays as it is where they name it, and one they are not shown stays
 *  whether they do or not. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
function statesChanged(
  state: State,
  ctx: CallContext,
  at: Standing,
  asked: readonly C.StatesAsked[],
): Judged<DeterminationUnknown | C.StatementRefused | C.BreachUngrounded | C.BreachNeedsOffice | C.TooMany> {
  const { seen, whole } = at;
  const isUntold = new Set(seen.states.flatMap((one) => (one.gave === null ? [statementKey(one)] : [])));
  const standing = new Map(at.states.map((one) => [statementKey(one), one]));
  const over = listRefused("states", asked.map(statementKey), MAX.states);
  if (over !== null) return over;
  const anew = asked.filter((one) => !isUntold.has(statementKey(one)));
  const { refused, kept } = statesOf(state, ctx, anew, whole.project, MAX.states);
  const [first] = refused;
  if (first !== undefined) return { ok: false, ...first };
  const given = new Map(kept.map((one) => [statementKey(one), one]));
  const named = asked.flatMap((one) => given.get(statementKey(one)) ?? standing.get(statementKey(one)) ?? []);
  const shown = new Set(seen.states.map(statementKey));
  const states = beside(
    named,
    at.states.filter((one) => !shown.has(statementKey(one))),
    statementKey,
  );
  const refusedNow = unclaimable(at, { states: kept });
  if (refusedNow !== null) return refusedNow;
  // What carries a member's claim stays under it, though it was named by a statement alone that is taken off.
  return accept(whole.claimsBreach ? { states, rests: whole.rests.map(keptBasis) } : { states });
}
function changed(state: State, ctx: CallContext, at: Standing, change: C.ActionChange): Judged<ChangeRefused> {
  const { whole } = at;
  switch (change.set) {
    case "name": {
      const name = wordingOf(change.name, "name", TEXT_MAX.note);
      return name.ok ? accept({ name: name.value }) : name;
    }
    case "asks": {
      const asks = wordingOrNull(change.asks, "asks", TEXT_MAX.long);
      return asks.ok ? accept({ asks: asks.value }) : asks;
    }
    // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
    case "stake": {
      const stake = wordingOrNull(change.stake, "stake", TEXT_MAX.long);
      return stake.ok ? accept({ stake: stake.value }) : stake;
    }
    // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
    case "to": {
      const to = addresseeOf(state, ctx, change.to);
      if (!to.ok) return to;
      const refused = unclaimable(at, { to: to.value }) ?? copiesAddressee(state, to.value, at.seen.copied);
      if (refused !== null) return refused;
      // The terms are agreed with one press office, and stand on no action to anybody else.
      const isPressStill = to.value.is === "press" || whole.press === null;
      return accept(isPressStill ? { to: to.value } : { to: to.value, press: null });
    }
    case "copied": {
      const copied = copiedOf(state, ctx, change.copied, MAX.copied);
      if (!copied.ok) return copied;
      const refused = whole.to.is === "office" ? copiesAddressee(state, whole.to, copied.value) : null;
      return (
        refused ??
        accept({
          copied: beside(
            copied.value,
            unseen(at, (held) => held.copied, String),
            String,
          ),
        })
      );
    }
    case "partners": {
      const partners = partnersOf(state, ctx, change.partners, MAX.partners);
      if (!partners.ok) return partners;
      // A role left as it stands is kept though its words were removed for good.
      const kept = unseen(
        at,
        (held) => held.partners,
        ({ of }) => of,
      ).map(({ of }) => ({ role: null, of }));
      return accept({ partners: beside(partners.value, kept, ({ of }) => of) });
    }
    // canon:63yjks — No member is named spokesperson
    case "contact": {
      if (change.contact === null) return accept({ contact: null });
      const contact = parseActor(change.contact);
      return contact.ok && state.given.activeMember(contact.value)
        ? accept({ contact: contact.value })
        : refuse("contact_unknown", atField("contact"));
    }
    case "press": {
      if (change.terms !== null && whole.to.is !== "press") return refuse("not_for_this_kind", atField("press"));
      const press = pressOf(change.terms);
      return press.ok ? accept({ press: press.value }) : press;
    }
    case "seeks": {
      const isRequest = kindNow(state.handle, whole.kind)?.own === "records_request";
      if (change.seeks.length > 0 && !isRequest) return refuse("not_for_this_kind", atField("seeks"));
      const seeks = seeksOf(state, ctx, change.seeks);
      return seeks.ok
        ? accept({
            seeks: beside(
              seeks.value,
              unseen(at, (held) => held.seeks, spelled),
              spelled,
            ),
          })
        : seeks;
    }
    // canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
    case "rests": {
      const { refused, shown } = restsOf(state, ctx, change.rests, MAX.rests);
      const [first] = refused;
      if (first !== undefined) return { ok: false, ...first };
      // One that it rests on by a statement alone stays by that.
      const carried = new Set<string>(at.states.map(({ determination }) => determination));
      const hidden = unseen(at, (held) => held.rests, basisKey)
        .filter(({ on }) => !("determination" in on && carried.has(on.determination)))
        .map(untold);
      const rests = beside(shown, hidden, ({ on }) => basisKey({ on, as: "rests_on" }));
      const stated = at.seen.rests.filter(({ on }) => "determination" in on && carried.has(on.determination));
      return unclaimable(at, { rests: [...rests, ...stated] }) ?? accept({ rests: rests.map(keptBasis) });
    }
    case "states":
      return statesChanged(state, ctx, at, change.states);
  }
}

type ActRefused = NotASession | CapabilityMissing | C.ActionUnknown | PositionCode;
type Changing = { readonly action: string; readonly seen: string };
const saying = (set: ActionField, says: Says, seen: string, why: C.Reason | null) =>
  ({ write: "says", set, says, seen: seen as ActionSeen, why }) as const;

/** Makes a change that needs no reason, in the transaction given. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function writeChange(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { action, seen, change }: Changing & { readonly change: C.ActionChange },
): Outcome<C.ActionHeld, ActRefused | ChangeRefused | C.ActionMoved | C.AddresseeFixed, OffendingItems> {
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const says = changed(state, ctx, standing(state, ctx, held.value), change);
  if (!says.ok) return says;
  const done = writes(state, tx, ctx, held.value.action, saying(change.set, says.value, seen, null), [
    "action_moved",
    "addressee_fixed",
  ]);
  return done.ok ? accept(done.value.action) : done;
}
export async function changeActionRun(
  state: State,
  ctx: CallContext,
  args: Changing & { readonly change: C.ActionChange },
) {
  return state.transact(ctx, (tx) => answered(writeChange(state, tx, ctx, args)));
}
const answered = <K extends string>(
  done: Outcome<C.ActionHeld, K, OffendingItems>,
): Outcome<{ readonly action: C.ActionHeld }, K, OffendingItems> => (done.ok ? accept({ action: done.value }) : done);

// ---- with a reason ----

type ReasonedRefused =
  | C.TextMalformed
  | C.LevelUnknown
  | NormUnknown
  | C.LawCited
  | C.ActionMoved
  | C.BreachUngrounded
  | C.BreachNeedsOffice
  | C.DayMalformed
  | C.TooMany;
/** The whole list of laws, as it is to stand. A law of the same level and citation as one on the list is that law, under
 *  its key, by which dates cite it, and so is one named by its key; one left out goes, unless a date cites it or nobody
 *  can tell. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
function lawsOf(
  state: State,
  ctx: CallContext,
  { seen, whole }: Standing,
  asked: readonly (C.LawAsked | C.LawKept)[],
): Judged<C.TextMalformed | C.LevelUnknown | NormUnknown | C.LawCited | C.TooMany | C.ActionMoved> {
  const laws: ActionSays["laws"][number][] = [];
  const over = asked.length > MAX.laws ? listRefused("laws", asked.map(spelled), MAX.laws) : null;
  if (over !== null) return over;
  for (const one of asked) {
    if ("law" in one) {
      const stands = whole.laws.find(({ law }) => law === one.law);
      if (stands === undefined)
        return refuse("action_moved", { items: idsOf(whole.action), facts: [told("state", whole.state)] });
      laws.push({ law: stands.law, level: stands.level, citation: null, norm: stands.norm });
      continue;
    }
    const { level, citation: given, norm } = one;
    if (!isLevel(level)) return refuse("level_unknown", atField("level"));
    const citation = wordingOf(given, "citation", TEXT_MAX.name);
    if (!citation.ok) return citation;
    if (norm !== null && !normOf(state.given.norms, ctx, norm as never).ok)
      return refuse("norm_unknown", atField("laws", norm));
    const stands = whole.laws.find((one) => one.level === level && one.citation.words === citation.value.words);
    const shown = seen.laws.find((one) => one.law === stands?.law);
    // A norm that the member may not see stands: they left out what they were not told of.
    const isHidden = stands !== undefined && shown?.norm === null && stands.norm !== null;
    laws.push({
      ...{ law: stands?.law ?? null, level },
      citation: stands === undefined ? citation.value : null,
      norm: (norm === null && isHidden ? stands.norm : norm) as C.LawShown["norm"],
    });
  }
  const twice = listRefused(
    "laws",
    laws.map(({ law, level, citation }) => law ?? spelled([level, citation?.words ?? null])),
    MAX.laws,
  );
  if (twice !== null) return twice;
  const kept = new Set(laws.map((one) => one.law));
  for (const { law } of whole.laws) {
    if (kept.has(law)) continue;
    const dates = state.lawCites === null ? null : state.lawCites(whole.action, law);
    if (dates === null || dates.length > 0) return refuse("law_cited", { items: idsOf(...(dates ?? [])) });
  }
  return accept({ laws });
}
function changedFor(
  state: State,
  ctx: CallContext,
  at: Standing,
  change: C.ReasonedChange,
  reason: C.Reason,
): Judged<ReasonedRefused> {
  switch (change.set) {
    // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
    case "tier":
      return accept({ tier: change.tier });
    case "laws":
      return lawsOf(state, ctx, at, change.laws);
    // canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
    case "claims_breach": {
      const { claims } = change;
      const ground = change.ground === null ? null : groundOf(state, change.ground);
      if (ground !== null && !ground.ok) return ground;
      const refused = unclaimable(at, { claims }, ground !== null || at.whole.override !== null);
      if (refused !== null) return refused;
      // With no ground given, one that stands stays, and is disclosed for as long as the claim is made.
      return accept(
        ground === null
          ? { claimsBreach: claims }
          : { claimsBreach: claims, override: { ground: ground.value, reason } },
      );
    }
    // canon:4fg23w — Three scopes of confidentiality, each set and removed by a member's act with a reason, never retroactive
    case "confidential":
      return accept({ confidential: change.confidential });
    // canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
    case "reply_owed":
      return accept({ replyOwed: change.owed });
  }
}
/** Makes a change that needs the member's reason, in the transaction given. */
export function writeReasoned(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { action, seen, change, reason }: Changing & { readonly change: C.ReasonedChange; readonly reason: C.Reason },
): Outcome<C.ActionHeld, ActRefused | ReasonedRefused | C.ActionMoved | C.NothingChanged, OffendingItems> {
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const why = wordingOf(reason, "reason", TEXT_MAX.long);
  if (!why.ok) return why;
  const says = changedFor(state, ctx, standing(state, ctx, held.value), change, why.value);
  if (!says.ok) return says;
  const done = writes(state, tx, ctx, held.value.action, saying(change.set, says.value, seen, why.value), [
    "action_moved",
    "nothing_changed",
  ]);
  return done.ok ? accept(done.value.action) : done;
}
export async function changeWithReasonRun(
  state: State,
  ctx: CallContext,
  args: Changing & { readonly change: C.ReasonedChange; readonly reason: C.Reason },
) {
  return state.transact(ctx, (tx) => answered(writeReasoned(state, tx, ctx, args)));
}

// ---- within another package's transaction ----

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function changeIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  asked: Parameters<typeof C.changeIn>[3],
): ReturnType<typeof C.changeIn> {
  const args = JOINING_PARSE.changeIn(asked);
  if (!args.ok) return args;
  const { action, seen, change, reason } = args.value;
  switch (change.set) {
    case "tier":
    case "laws":
    case "claims_breach":
    case "confidential":
    case "reply_owed":
      return reason === null
        ? refuse("text_malformed", atField("reason"))
        : writeReasoned(state, tx, ctx, { action, seen, change, reason });
  }
  // A reason that would be kept nowhere is not taken.
  if (reason !== null) return refuse("arguments_malformed");
  if (change.set !== "layout") return writeChange(state, tx, ctx, { action, seen, change });
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const laid = writeLayout(state, tx, ctx, { entry: change.entry, seen, claims: change.claims }, held.value.action);
  return laid.ok ? accept(laid.value.held) : laid;
}

// ---- moving it ----

// canon:59z3wa — An action's states
// canon:mqv3vn — What the team chose changes only by a member's act
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export async function moveActionRun(
  state: State,
  ctx: CallContext,
  { action, seen, move, reason }: Changing & { readonly move: C.MoveAsked; readonly reason: C.Reason },
): Promise<
  Outcome<
    { readonly action: C.ActionHeld },
    ActRefused | C.TextMalformed | C.ActionMoved | C.MoveIllegal,
    OffendingItems
  >
> {
  return state.transact(ctx, (tx) => {
    const held = acting(state, ctx, action);
    if (!held.ok) return held;
    const why = wordingOf(reason, "reason", TEXT_MAX.long);
    if (!why.ok) return why;
    const outcome = move.to === "resolved" ? wordingOrNull(move.outcome, "outcome", TEXT_MAX.long) : accept(null);
    if (!outcome.ok) return outcome;
    const as = move.to === "resolved" ? move.as : null;
    const write = { write: "move", to: move.to, as, outcome: outcome.value, seen: seen as ActionSeen } as const;
    const done = writes(state, tx, ctx, held.value.action, { ...write, why: why.value }, [
      "action_moved",
      "move_illegal",
    ]);
    return done.ok ? accept({ action: done.value.action }) : done;
  });
}
