// Changing what an action says, and moving it. What a change comes to is worked out from what the member gave and from how
// the action stands, by one function for the changes that need no reason and one for those that do, each within a
// transaction, so that a package above makes a change in its own by the same judgment.
//
// A member who changes a list restates what they see of it. What the action names that they may not see is kept with it,
// since they were told only that something is withheld, and dropping it would be nobody's act.
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { parseActor, type Transaction } from "@civicsmith/kernel-store";
import {
  type ActionField,
  type ActionSays,
  type ActionSeen,
  actionOf,
  kindNow,
} from "@civicsmith/slice-action-keeping";
import { type ProgressionUnknown, readProgression, type StageUnknown } from "@civicsmith/substrate-calendar";
import { type EntityUnknown, entityOf } from "@civicsmith/substrate-entities";
import { type NormUnknown, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { addresseeOf, copiedOf, copiesAddressee, partnersOf } from "./addressees.ts";
import { claimRefused, dayOf, groundOf, isCarried, keptBasis, restsOf } from "./basis.ts";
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
/** An action as the member sees it, and as it is, with what they may not see. */
type Standing = { readonly seen: C.ActionHeld; readonly whole: C.ActionHeld };
function standing(state: State, seen: C.ActionHeld): Standing {
  if (!seen.withheld) return { seen, whole: seen };
  const whole = actionOf(state.handle, state.given.whole(), seen.action);
  if (!whole.ok) throw new TypeError("action: an action that a member sees is not there");
  return { seen, whole: whole.value };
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

/** Why an action that claims a breach may not stand so, as it would be with what is given in place of what stands. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
function unclaimable(
  { whole }: Standing,
  now: { readonly rests?: readonly C.BasisShown[]; readonly to?: ActionSays["to"]; readonly claims?: boolean },
  ground = whole.override !== null,
): Refusal<C.BreachUngrounded | C.BreachNeedsOffice> | null {
  const [first] = claimRefused({
    claims: now.claims ?? whole.claimsBreach,
    carried: ground || isCarried(now.rests ?? whole.rests),
    toOffice: (now.to ?? whole.to).is === "office",
  });
  return first === undefined ? null : ({ ok: false, ...first } as Refusal<typeof first.code>);
}

// ---- without a reason ----

/** The flows a change names, each with the keys of its stages, or `null` for none such. */
export type Flows = ReadonlyMap<string, readonly string[] | null>;
/** Reads the flows a change names, before the transaction in which it is made, since a definition has to be waited for. */
export async function flowsOf(state: State, ctx: CallContext, change: C.ActionChange): Promise<Flows> {
  const flows = new Map<string, readonly string[] | null>();
  if (change.set !== "seeks" || change.seeks.length > MAX.seeks) return flows;
  for (const { progression } of change.seeks) {
    if (flows.has(progression)) continue;
    const read = await call(state.given.ops, ctx, readProgression, { key: progression, version: null });
    flows.set(progression, read.ok ? read.value.stages.map((stage) => stage.key) : null);
  }
  return flows;
}

type ChangeRefused =
  | C.TextMalformed
  | C.NotForThisKind
  | C.ContactUnknown
  | EntityUnknown
  | C.AddresseeRefused
  | C.BasisRefused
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
  flows: Flows,
): Outcome<ActionSays["seeks"], EntityUnknown | ProgressionUnknown | StageUnknown | C.TooMany, OffendingItems> {
  const over = listRefused("seeks", asked.map(spelled), MAX.seeks);
  if (over !== null) return over;
  const seeks: ActionSays["seeks"][number][] = [];
  for (const { progression, of, stage } of asked) {
    const stages = flows.get(progression) ?? null;
    if (stages === null) return refuse("progression_unknown", atField("seeks"));
    if (!stages.includes(stage)) return refuse("stage_unknown", atField("stage"));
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
function changed(
  state: State,
  ctx: CallContext,
  at: Standing,
  change: C.ActionChange,
  flows: Flows,
): Judged<ChangeRefused> {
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
      const seeks = seeksOf(state, ctx, change.seeks, flows);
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
      const hidden = unseen(at, (held) => held.rests, basisKey);
      const rests = beside(shown, hidden, ({ on }) => basisKey({ on, as: "rests_on" }));
      return unclaimable(at, { rests }) ?? accept({ rests: rests.map(keptBasis) });
    }
  }
}

type ActRefused = NotASession | CapabilityMissing | C.ActionUnknown | PositionCode;
type Changing = { readonly action: string; readonly seen: string };
const saying = (set: ActionField, says: Says, seen: string, why: C.Wording | null) =>
  ({ write: "says", set, says, seen: seen as ActionSeen, why }) as const;

/** Makes a change that needs no reason, in the transaction given. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function writeChange(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { action, seen, change }: Changing & { readonly change: C.ActionChange },
  flows: Flows,
): Outcome<C.ActionHeld, ActRefused | ChangeRefused | C.ActionMoved | C.AddresseeFixed, OffendingItems> {
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const says = changed(state, ctx, standing(state, held.value), change, flows);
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
  const flows = await flowsOf(state, ctx, args.change);
  return state.transact(ctx, (tx) => answered(writeChange(state, tx, ctx, args, flows)));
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
  reason: C.Wording,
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
  { action, seen, change, reason }: Changing & { readonly change: C.ReasonedChange; readonly reason: C.Wording },
): Outcome<C.ActionHeld, ActRefused | ReasonedRefused | C.ActionMoved | C.NothingChanged, OffendingItems> {
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const why = wordingOf(reason, "reason", TEXT_MAX.long);
  if (!why.ok) return why;
  const says = changedFor(state, ctx, standing(state, held.value), change, why.value);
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
  args: Changing & { readonly change: C.ReasonedChange; readonly reason: C.Wording },
) {
  return state.transact(ctx, (tx) => answered(writeReasoned(state, tx, ctx, args)));
}

// ---- within another package's transaction ----

/** No flow can be read here: a definition has to be waited for, and a transaction waits for nothing. Until
 *  `substrate/calendar` answers one at once, a change that names a flow is refused, `progression_unknown`. */
const NO_FLOW: Flows = new Map();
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
  if (change.set !== "layout") return writeChange(state, tx, ctx, { action, seen, change }, NO_FLOW);
  const held = acting(state, ctx, action);
  if (!held.ok) return held;
  const laid = writeLayout(state, tx, ctx, { entry: change.entry, seen, claims: change.claims }, held.value.action);
  return laid.ok ? accept(laid.value.held) : laid;
}

// ---- moving it ----

// canon:59z3wa — An action's states
// canon:mqv3vn — What the team chose changes only by a member's act
export async function moveActionRun(
  state: State,
  ctx: CallContext,
  { action, seen, move, reason }: Changing & { readonly move: C.MoveAsked; readonly reason: C.Wording },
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
