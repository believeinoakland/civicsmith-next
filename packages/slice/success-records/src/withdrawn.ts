// Which acts and which cures a case goes by once an event of theirs was withdrawn, as recorded by mistake: by what the whole
// project may see, and so the same for whoever prepares it, whether or not a paper out of some owner's sight still holds
// the event (rule: an event withdrawn). `for-cases.ts`, `why-out.ts` and `moved.ts` ask it here alone.
//
// | The event | Here |
// |---|---|
// | nothing of it was withdrawn, or what the whole project sees attests it still | counts |
// | what the project could see of it was withdrawn | `withdrawn`, which whoever reads the project's cases may be told |
// | only what not all of the project could see was withdrawn, and not all see what is left | `unseen`: it counts no more, and who couldn't see that isn't told why |
//
// It asks no standing of a determination, since a prepared case would be asked in turn.
//
// An event that was withdrawn so stays withdrawn once it is joined to another that the project sees: how `substrate/time`
// tells that turns on which of the two ids stands. Of a determination's act the id kept isn't named here, but what became
// of it is (`ActToCall`), so `actIs` is asked of each such, and never `eventIs` alone.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type CureLinked, consequenceOf, cureOf, curesLinked, outcomeStands } from "@civicsmith/slice-breach-effects";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { type DeterminationId, determinationLine, determinationSight } from "@civicsmith/slice-determinations";
import { eventKnownAs, eventOf, eventWithdrawn, knownBy, knownByEach } from "@civicsmith/substrate-time";
import { countsIn } from "./held.ts";
import type { Subject } from "./outcomes.ts";
import { ownSight } from "./own-acts.ts";
import type { State } from "./state.ts";

export type EventIs = "counts" | "withdrawn" | "unseen";
/** Whether what a project reads by the id of an event is another one, which was joined into it once all that the project knew of
 *  it was withdrawn: it is told nothing then of what was kept by that id before, and something that was withdrawn for it is of
 *  the event that had the id before any joining, as the whole record tells. Not by what counts now, since a file that gave
 *  way takes an attestation from that. */
function isOtherSince({ given: { time, whole } }: State, own: CallContext, event: string): boolean {
  const id = event as Id<string>;
  if (knownBy(time, own, id, null).length > 0) return false;
  const spelled = (documents: readonly string[], at: Instant | null): string => JSON.stringify([documents, at]);
  const its = new Set(knownByEach(time, whole(), id, null).map((one) => spelled(one.documents, one.withdrawn)));
  return eventWithdrawn(time, own, event, true).some(({ documents, at }) => its.has(spelled(documents, at)));
}
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventIs = (state: State, project: Id<string>, event: string): EventIs =>
  onceInCall(state.given.ops, state.within, `event in ${JSON.stringify([project, event])}`, () => {
    const { time, whole } = state.given;
    const own = ownSight(state, project);
    const read = eventOf(time, own, event);
    if (read.ok) return isOtherSince(state, own, event) ? "withdrawn" : "counts";
    if (read.code === "when_stale") return "counts";
    if (eventWithdrawn(time, own, event).length > 0) return "withdrawn";
    // Of one that the project knew, and by no paper any more, nothing is told by what became of a paper out of its sight.
    if (knownBy(time, own, eventKnownAs(time, own, event as Id<string>), null).length > 0) return "counts";
    return eventWithdrawn(time, whole(), event, true).length > 0 ? "unseen" : "counts";
  });
/** How the event counts that a cure goes by. */
export const cureEventIs = (state: State, project: Id<string>, { event, later }: CureLinked): EventIs =>
  later === null ? eventIs(state, project, event) : actIs(state, project, later);
/** How what a cure goes by was withdrawn, as the project may be told it: of a cure judged in another, which not all of this
 *  one may see, nothing. */
export const cureIs = (state: State, project: Id<string>, one: CureLinked): EventIs => {
  const is = cureEventIs(state, project, one);
  return is === "withdrawn" && one.project !== project ? "unseen" : is;
};
/** Whether a call may be told that an event was withdrawn: it could see something of it that was. */
export const mayTellWithdrawn = ({ given: { time } }: State, ctx: CallContext, event: string): boolean =>
  eventWithdrawn(time, ctx, event, true).length > 0;
/** The same of the event of a determination's act, which that one may name by an id that it had before a joining. */
export const mayTellActWithdrawn = (state: State, ctx: CallContext, determination: string): boolean => {
  if (typeof determinationSight(state.given.determinations, ctx, determination)?.act === "object") return true;
  const event = eventOfAct(state, determination);
  return event !== null && mayTellWithdrawn(state, ctx, event);
};
export const mayTellCureWithdrawn = (state: State, ctx: CallContext, { event, later }: CureLinked): boolean =>
  later === null ? mayTellWithdrawn(state, ctx, event) : mayTellActWithdrawn(state, ctx, later);

/** A determination as its line has it now, by which nothing is asked of how it stands. */
export const inLine = (state: State, determination: string) =>
  onceInCall(state.given.ops, state.within, `in line ${determination}`, () =>
    determinationLine(state.given.determinations, determination as Id<string>, state.within ?? undefined).find(
      (one) => one.determination === determination,
    ),
  );
/** The event of a determination's act. */
export const eventOfAct = (state: State, determination: string): string | null =>
  inLine(state, determination)?.event ?? null;
/** Whether a case of a project has nothing of the event of a determination's act: nothing that all of the project sees attests
 *  it any more, or ever did. It is as `heldFor` has it, and asks nothing of how the determination stands. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isActLost = (state: State, project: Id<string>, determination: string): boolean =>
  onceInCall(state.given.ops, state.within, `act lost ${JSON.stringify([project, determination])}`, () => {
    const own = ownSight(state, project);
    const act = determinationSight(state.given.determinations, own, determination)?.act ?? "unknown";
    if (act !== "unknown") return act !== "seen";
    const event = eventOfAct(state, determination);
    const read = event === null ? null : eventOf(state.given.time, own, event);
    return read?.ok === false && read.code !== "when_stale";
  });
/** Whether a call never knew the act of a determination by the event named there: then it is told that something is out of its
 *  sight, always, and so not when that was removed. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isActUnknown = ({ given: { determinations } }: State, ctx: CallContext, determination: string): boolean =>
  (determinationSight(determinations, ctx, determination)?.act ?? "unknown") === "unknown";
/** The line of a determination as all of a project are told it: without those made since the papers went by which it knew the
 *  act, which only who sees another paper can have made. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function lineIn(state: State, project: Id<string>, determination: string): readonly string[] {
  const { determinations } = state.given;
  const line = determinationLine(determinations, determination as Id<string>, state.within ?? undefined).map(
    (one) => one.determination,
  );
  const told = determinationSight(determinations, ownSight(state, project), line[0])?.line;
  return told === undefined ? line : line.filter((one) => told.includes(one));
}
/** How the act of a determination that a published edition states is told to one call, and the one place where that is
 *  judged, by what the project and the call may see and by nothing else (`ActToCall`), so that whatever a paper out of the
 *  call's sight holds of it, or held, the call reads the same at the same time: that it was `withdrawn`, where the project
 *  goes by it no more and the call could see what was, and when, as far as that is told here; `gone`, once every paper by
 *  which it knew it was removed for good; else `as_read`, as its rules read to it, or that this is withheld. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
export type ActFor = "gone" | "as_read" | { readonly withdrawn: Instant | null };
export function actFor(state: State, ctx: CallContext, project: Id<string>, determination: string): ActFor {
  const act = determinationSight(state.given.determinations, ctx, determination)?.act ?? "unknown";
  if (act === "unknown") return "as_read";
  if (act !== "seen") return act;
  // It sees the event still, if only by a paper that not every owner sees.
  const event = eventOfAct(state, determination);
  const isOver =
    event !== null &&
    actIs(state, project, determination) !== "counts" &&
    mayTellActWithdrawn(state, ctx, determination);
  return isOver ? { withdrawn: actWithdrawnAt(state, ctx, project, determination, event) } : "as_read";
}
/** When the event of a determination's act was withdrawn: by the event that it was made of, where the project knew that, and not
 *  by what was withdrawn of another that this one was joined to since. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function actWithdrawnAt(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  determination: string,
  event: string,
): Instant | null {
  const act = determinationSight(state.given.determinations, ownSight(state, project), determination)?.act;
  return typeof act === "object" ? act.withdrawn : withdrawnSince(state, ctx, project, event);
}
/** When an event was last withdrawn, as the whole project could see it, or else the call. */
export function withdrawnSince(state: State, ctx: CallContext, project: Id<string>, event: string): Instant | null {
  const { time } = state.given;
  const ofAll = eventWithdrawn(time, ownSight(state, project), event, true);
  const all = ofAll.length > 0 ? ofAll : eventWithdrawn(time, ctx, event, true);
  return all.reduce<Instant | null>(
    (last, { at }) => (last === null || compareInstants(at, last) > 0 ? at : last),
    null,
  );
}
/** Whether the later act by which a cure goes is gone so for a call, by any determination of its line that it knew it by. */
export function isLaterGone(state: State, ctx: CallContext, project: Id<string>, cure: string): boolean {
  const { effects, determinations, whole } = state.given;
  const read = cureOf(effects, whole(), cure);
  if (!read.ok || !("followed" in read.value.by)) return false;
  return determinationLine(determinations, read.value.by.followed, state.within ?? undefined).some(
    (one) => actFor(state, ctx, project, one.determination) === "gone",
  );
}
/** When the last that a project could see of the event was withdrawn by which a cure goes, `null` where it goes by none such. */
export function cureWithdrawnAt(state: State, project: Id<string>, one: CureLinked): Instant | null {
  if (cureEventIs(state, project, one) !== "withdrawn") return null;
  const own = ownSight(state, project);
  return one.later === null
    ? withdrawnSince(state, own, project, one.event)
    : actWithdrawnAt(state, own, project, one.later, one.event);
}
/** How the event of a determination's act counts for a case of a project. */
export const actIs = (state: State, project: Id<string>, determination: string): EventIs => {
  const event = eventOfAct(state, determination);
  if (event === null) return "counts";
  const act = determinationSight(state.given.determinations, ownSight(state, project), determination)?.act ?? "unknown";
  // Of one whose papers are gone it isn't asked by the id that stands, which may be another's that was withdrawn.
  if (act === "seen" || act === "gone") return "counts";
  return typeof act === "object" ? "withdrawn" : eventIs(state, project, event);
};

/** Whether the event that a cure goes by was withdrawn so, and by what else the project sees the cure isn't told still. One
 *  by a document that isn't the whole project's goes by the rules for what not everybody sees. A later act's that not all
 *  could see is one too: the case leaves that act out, so it would state the breach and nothing of what cured it. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function isCureGone(state: State, project: Id<string>, one: CureLinked): boolean {
  const { document } = one;
  const is = cureEventIs(state, project, one);
  if (document === null) return is !== "counts";
  return is === "withdrawn" && countsIn(state, project, document.id) && !document.isOwnStill;
}
/** Whether a cure goes by a later act of which a case of a project has nothing (`isActLost`), whatever a paper out of some
 *  owner's sight attests. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isLaterLost(state: State, project: Id<string>, cure: string): boolean {
  const read = cureOf(state.given.effects, state.given.whole(), cure);
  return read.ok && "followed" in read.value.by && isActLost(state, project, read.value.by.followed);
}
type Norm = { readonly norm: string | null; readonly portion: string | null };
export const linkedTo = (
  state: State,
  project: Id<string>,
  determination: string,
  { norm, portion }: Norm,
): readonly CureLinked[] =>
  curesLinked(state.given.effects, ownSight(state, project), determination as DeterminationId).filter(
    (one) => one.norm === norm && one.portion === portion,
  );
/** The cures for which a case leaves out that a rule was broken, since the event behind what cured that was withdrawn, while nobody ended
 *  the link, and no other cure of it stands: the record may still show what put it right, and a breach stated without that
 *  would be untrue of the office. Ending the link, or bringing the event back, lets the case state it. None where it isn't
 *  left out so. */
// canon:c3fsvd — Cure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function holdingBack(
  state: State,
  project: Id<string>,
  { determination, ...of }: Norm & { readonly determination: string },
): readonly CureLinked[] {
  const linked = linkedTo(state, project, determination, of);
  const gone = new Set(linked.filter((one) => isCureGone(state, project, one)));
  if (gone.size === 0) return [];
  const read = inLine(state, determination)?.norms.find(
    ({ norm, portion }) => norm === of.norm && portion === of.portion,
  );
  if (read?.reads !== "not_followed") return [];
  const isOther = (one: CureLinked): boolean =>
    !gone.has(one) &&
    cureEventIs(state, project, one) === "counts" &&
    (one.document === null || countsIn(state, project, one.document.id)) &&
    outcomeStands(state.given.effects, one.cure)?.stands === true &&
    // Asked last: of one that rests on a held finding it would ask the case in turn.
    !isLaterLost(state, project, one.cure);
  return linked.some(isOther) ? [] : [...gone];
}
export const isBreachHeldBack = (...asked: Parameters<typeof holdingBack>): boolean => holdingBack(...asked).length > 0;
/** Whether a breach is left out so, and whether the whole project may be told why; `counts` where it isn't. */
export function breachIs(...[state, project, of]: Parameters<typeof holdingBack>): EventIs {
  const gone = holdingBack(state, project, of);
  if (gone.length === 0) return "counts";
  return gone.some((one) => cureIs(state, project, one) === "withdrawn") ? "withdrawn" : "unseen";
}
/** Whether a call may be told that a breach is left out so: it sees one of these cures, and could see what was withdrawn. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function mayTellCure(...[state, ctx, project, of]: [State, CallContext, Id<string>, RuleOf]): boolean {
  return holdingBack(state, project, of).some(
    (one) => mayTellCureWithdrawn(state, ctx, one) && cureOf(state.given.effects, ctx, one.cure).ok,
  );
}
/** Why a case gives none of a rule of a determination for an event withdrawn: the act's own, or the one behind a cure; `null`
 *  where neither is so. */
export function ruleGone(state: State, project: Id<string>, rule: RuleOf): "event_withdrawn" | "cure_withdrawn" | null {
  if (actIs(state, project, rule.determination) !== "counts") return "event_withdrawn";
  return isBreachHeldBack(state, project, rule) ? "cure_withdrawn" : null;
}

/** The event for which a harm or a cure carried goes into no case, since it was withdrawn: of the breach's act, of the later
 *  one, or the one by which its document is told as the office's own, this cure's or that of another link of the breach,
 *  `by`; and how that is told to the project. `null` where none is. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function outcomeGone(state: State, project: Id<string>, { kind, id }: Subject): OutcomeGone | null {
  const { effects, whole } = state.given;
  if (kind === "success") return null;
  const read = kind === "addressed" ? consequenceOf(effects, whole(), id) : cureOf(effects, whole(), id);
  if (!read.ok) return null;
  const { norm, portion } = read.value;
  const breach = "breach" in read.value ? read.value.breach : read.value.determination;
  const act = eventOfAct(state, breach);
  const ofAct = actIs(state, project, breach);
  if (act !== null && ofAct !== "counts") return { event: act, is: ofAct, act: breach, by: null };
  const linked = linkedTo(state, project, breach, { norm, portion });
  const own = linked.find(({ cure }) => cure === id);
  const isOwnGone = own !== undefined && isCureGone(state, project, own);
  const [one] = isOwnGone ? [own] : holdingBack(state, project, { determination: breach, norm, portion });
  if (one === undefined) return null;
  return { event: one.event, is: cureIs(state, project, one), act: null, by: one };
}
/** Of which act of a harm or a cure carried a case of a project has nothing (`isActLost`), the breach's or the later one's;
 *  `null` for neither, and where an event was withdrawn, which is told first. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function outcomeLost(state: State, project: Id<string>, of: Subject): "breach" | "later" | null {
  const { effects, whole } = state.given;
  if (of.kind === "success" || outcomeGone(state, project, of) !== null) return null;
  const read = of.kind === "addressed" ? consequenceOf(effects, whole(), of.id) : cureOf(effects, whole(), of.id);
  if (!read.ok) return null;
  const breach = "breach" in read.value ? read.value.breach : read.value.determination;
  if (isActLost(state, project, breach)) return "breach";
  return of.kind === "cure" && isLaterLost(state, project, of.id) ? "later" : null;
}
/** The same of a cure's own event alone, whatever became of the act's. */
export function cureGone(
  state: State,
  project: Id<string>,
  cure: string,
): (OutcomeGone & { readonly by: CureLinked }) | null {
  const read = cureOf(state.given.effects, state.given.whole(), cure);
  const linked = read.ok ? linkedTo(state, project, read.value.breach, read.value) : [];
  const own = linked.find((one) => one.cure === cure);
  return own === undefined || !isCureGone(state, project, own)
    ? null
    : { event: own.event, is: cureIs(state, project, own), act: null, by: own };
}
export type OutcomeGone = {
  readonly event: string;
  readonly is: EventIs;
  /** The determination of the breach, where the event is its act's. */
  readonly act: string | null;
  readonly by: CureLinked | null;
};
/** Whether a call may be told that an outcome is left out for that: it could see what was withdrawn, and sees the cure that
 *  goes by it. */
export const mayTellGone = (state: State, ctx: CallContext, { event, act, by }: OutcomeGone): boolean => {
  if (by !== null) return mayTellCureWithdrawn(state, ctx, by) && cureOf(state.given.effects, ctx, by.cure).ok;
  return act === null ? mayTellWithdrawn(state, ctx, event) : mayTellActWithdrawn(state, ctx, act);
};
