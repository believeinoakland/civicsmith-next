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
import { type DeterminationId, determinationLine } from "@civicsmith/slice-determinations";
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
/** Whether a call may be told that an event was withdrawn: it could see something of it that was. */
export const mayTellWithdrawn = ({ given: { time } }: State, ctx: CallContext, event: string): boolean =>
  eventWithdrawn(time, ctx, event, true).length > 0;

/** A determination as its line has it now, by which nothing is asked of how it stands. */
const inLine = (state: State, determination: string) =>
  onceInCall(state.given.ops, state.within, `in line ${determination}`, () =>
    determinationLine(state.given.determinations, determination as Id<string>, state.within ?? undefined).find(
      (one) => one.determination === determination,
    ),
  );
/** The event of a determination's act. */
export const eventOfAct = (state: State, determination: string): string | null =>
  inLine(state, determination)?.event ?? null;
/** How the event of a determination's act counts for a case of a project. */
export const actIs = (state: State, project: Id<string>, determination: string): EventIs => {
  const event = eventOfAct(state, determination);
  return event === null ? "counts" : eventIs(state, project, event);
};

/** Whether the event that a cure goes by was withdrawn so, and by what else the project sees the cure isn't told still. One
 *  by a document that isn't the whole project's goes by the rules for what not everybody sees. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function isCureGone(state: State, project: Id<string>, { cure, event, document }: CureLinked): boolean {
  if (eventIs(state, project, event) !== "withdrawn") return false;
  if (document === null) return true;
  if (!countsIn(state, project, document)) return false;
  const seen = cureOf(state.given.effects, ownSight(state, project), cure);
  return !seen.ok || seen.value.because === "not_the_office";
}
type Norm = { readonly norm: string | null; readonly portion: string | null };
const linkedTo = (state: State, determination: string, { norm, portion }: Norm): readonly CureLinked[] =>
  curesLinked(state.given.effects, determination as DeterminationId).filter(
    (one) => one.norm === norm && one.portion === portion,
  );
/** Whether a case leaves out that a rule was broken, since the event behind what cured that was withdrawn, while nobody ended
 *  the link, and no other cure of it stands: the record may still show what put it right, and a breach stated without that
 *  would be untrue of the office. Ending the link, or bringing the event back, lets the case state it. */
// canon:c3fsvd — Cure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isBreachHeldBack(
  state: State,
  project: Id<string>,
  { determination, ...of }: Norm & { readonly determination: string },
): boolean {
  const linked = linkedTo(state, determination, of);
  const gone = new Set(linked.filter((one) => isCureGone(state, project, one)));
  if (gone.size === 0) return false;
  const read = inLine(state, determination)?.norms.find(
    ({ norm, portion }) => norm === of.norm && portion === of.portion,
  );
  if (read?.reads !== "not_followed") return false;
  const isOther = (one: CureLinked): boolean =>
    !gone.has(one) &&
    eventIs(state, project, one.event) === "counts" &&
    (one.document === null || countsIn(state, project, one.document)) &&
    outcomeStands(state.given.effects, one.cure)?.stands === true;
  return !linked.some(isOther);
}
/** Why a case gives none of a rule of a determination for an event withdrawn: the act's own, or the one behind a cure; `null`
 *  where neither is so. */
export function ruleGone(state: State, project: Id<string>, rule: RuleOf): "event_withdrawn" | "cure_withdrawn" | null {
  if (actIs(state, project, rule.determination) !== "counts") return "event_withdrawn";
  return isBreachHeldBack(state, project, rule) ? "cure_withdrawn" : null;
}

/** The event for which a harm or a cure carried goes into no case, since it was withdrawn: of the breach's act, of the later
 *  one, or the one by which its document is told as the office's own, this cure's or that of another link of the breach;
 *  `null` where none is. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function outcomeGone(state: State, project: Id<string>, { kind, id }: Subject): string | null {
  const { effects, whole } = state.given;
  if (kind === "success") return null;
  const read = kind === "addressed" ? consequenceOf(effects, whole(), id) : cureOf(effects, whole(), id);
  if (!read.ok) return null;
  const { norm, portion } = read.value;
  const breach = "breach" in read.value ? read.value.breach : read.value.determination;
  const act = eventOfAct(state, breach);
  if (act !== null && eventIs(state, project, act) !== "counts") return act;
  const linked = linkedTo(state, breach, { norm, portion });
  const own = linked.find(({ cure }) => cure === id);
  if (own !== undefined && isCureGone(state, project, own)) return own.event;
  if (!isBreachHeldBack(state, project, { determination: breach, norm, portion })) return null;
  return linked.find((one) => isCureGone(state, project, one))?.event ?? null;
}
