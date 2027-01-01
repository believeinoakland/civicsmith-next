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
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type CureLinked, consequenceOf, cureOf, curesLinked, outcomeStands } from "@civicsmith/slice-breach-effects";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { type DeterminationId, determinationLine, determinationSight } from "@civicsmith/slice-determinations";
import { eventOf, eventWithdrawn } from "@civicsmith/substrate-time";
import { countsIn } from "./held.ts";
import type { Subject } from "./outcomes.ts";
import { ownSight } from "./own-acts.ts";
import type { State } from "./state.ts";

export type EventIs = "counts" | "withdrawn" | "unseen";
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const eventIs = (state: State, project: Id<string>, event: string): EventIs =>
  onceInCall(state.given.ops, state.within, `event in ${JSON.stringify([project, event])}`, () => {
    const { time, whole } = state.given;
    const own = ownSight(state, project);
    const read = eventOf(time, own, event);
    if (read.ok || read.code === "when_stale") return "counts";
    if (eventWithdrawn(time, own, event).length > 0) return "withdrawn";
    return eventWithdrawn(time, whole(), event, true).length > 0 ? "unseen" : "counts";
  });
/** How what a cure goes by was withdrawn, as the project may be told it: of a cure judged in another, which not all of this
 *  one may see, nothing. */
export const cureIs = (state: State, project: Id<string>, one: CureLinked): EventIs => {
  const is = eventIs(state, project, one.event);
  return is === "withdrawn" && one.project !== project ? "unseen" : is;
};
/** Whether a call may be told that an event was withdrawn: it could see something of it that was. */
export const mayTellWithdrawn = ({ given: { time } }: State, ctx: CallContext, event: string): boolean =>
  eventWithdrawn(time, ctx, event, true).length > 0;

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
/** Whether nobody can be told of the event of a determination's act any more, though nothing of it was withdrawn: whatever
 *  attested it was removed for good. */
// canon:tnxf4b — The removal of cited material is never silent
export function isEventGone(state: State, determination: string): boolean {
  const { time, whole } = state.given;
  const event = eventOfAct(state, determination);
  const read = event === null ? null : eventOf(time, whole(), event);
  if (event === null || read?.ok !== false || read.code !== "event_unknown") return false;
  return eventWithdrawn(time, whole(), event, true).length === 0;
}
/** Whether a call knew that event when the determination was made, by the id that it was named by then, and sees it no
 *  more, while nothing of it was withdrawn: every paper by which it did was removed for good, or the file that it was read
 *  in, since one limited since is none that the call knew it by. Whether a paper that the call may not see attests it still
 *  is told by nothing. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:tnxf4b — The removal of cited material is never silent
export function isEventGoneFor(state: State, ctx: CallContext, determination: string): boolean {
  const { determinations, time, whole } = state.given;
  const event = eventOfAct(state, determination);
  const read = event === null ? null : eventOf(time, ctx, event);
  if (event === null || read?.ok !== false || read.code !== "event_unknown") return false;
  if (eventWithdrawn(time, whole(), event, true).length > 0) return false;
  return determinationSight(determinations, ctx, determination)?.knewAct === true;
}
/** How the event of a determination's act counts for a case of a project. */
export const actIs = (state: State, project: Id<string>, determination: string): EventIs => {
  const event = eventOfAct(state, determination);
  return event === null ? "counts" : eventIs(state, project, event);
};

/** Whether the event that a cure goes by was withdrawn so, and by what else the project sees the cure isn't told still. One
 *  by a document that isn't the whole project's goes by the rules for what not everybody sees. A later act's that not all
 *  could see is one too: the case leaves that act out, so it would state the breach and nothing of what cured it. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function isCureGone(state: State, project: Id<string>, { event, document }: CureLinked): boolean {
  const is = eventIs(state, project, event);
  if (document === null) return is !== "counts";
  return is === "withdrawn" && countsIn(state, project, document.id) && !document.isOwnStill;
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
    eventIs(state, project, one.event) === "counts" &&
    (one.document === null || countsIn(state, project, one.document.id)) &&
    outcomeStands(state.given.effects, one.cure)?.stands === true;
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
    ({ cure, event }) => mayTellWithdrawn(state, ctx, event) && cureOf(state.given.effects, ctx, cure).ok,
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
  const ofAct = act === null ? "counts" : eventIs(state, project, act);
  if (act !== null && ofAct !== "counts") return { event: act, is: ofAct, by: null };
  const linked = linkedTo(state, project, breach, { norm, portion });
  const own = linked.find(({ cure }) => cure === id);
  const isOwnGone = own !== undefined && isCureGone(state, project, own);
  const [one] = isOwnGone ? [own] : holdingBack(state, project, { determination: breach, norm, portion });
  if (one === undefined) return null;
  return { event: one.event, is: cureIs(state, project, one), by: one };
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
    : { event: own.event, is: cureIs(state, project, own), by: own };
}
export type OutcomeGone = {
  readonly event: string;
  readonly is: EventIs;
  readonly by: CureLinked | null;
};
/** Whether a call may be told that an outcome is left out for that: it could see what was withdrawn, and sees the cure that
 *  goes by it. */
export const mayTellGone = (state: State, ctx: CallContext, { event, by }: OutcomeGone): boolean =>
  mayTellWithdrawn(state, ctx, event) && (by === null || cureOf(state.given.effects, ctx, by.cure).ok);
