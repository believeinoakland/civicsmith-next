// Whether something not open to all the project tells an event otherwise than the project's own papers do: when it was, or
// that it took place. A case tells of an event by itself on its timeline, and where a leg says that it met a duty or used a
// power; as of an act beside a rule (`rule-apart.ts`), it says then that a record not shown disagrees, and no more.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RuleUnshown } from "@civicsmith/slice-case-check-forms";
import { actToldApart } from "@civicsmith/slice-norm-answers";
import { dateGiven, type Event, eventListed } from "@civicsmith/substrate-time";
import { isAnotherDay } from "./ended.ts";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";

const dayOf = (one: Event) => dateGiven(one) as DateTime | null;
const isOff = ({ putOff, status }: Event): boolean => putOff || status === "canceled" || status === "postponed";
/** Whether an event as one sight has it can't be so beside what the project's own papers give: it was off to one of them
 *  alone, or its day lies wholly before or after theirs. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const isAnother = (own: Event, other: Event): boolean =>
  isOff(own) !== isOff(other) || isAnotherDay(dayOf(own), dayOf(other));
/** Whether what a call sees does so: by the attestation that governs, as a case states an event, or by any that counts, as
 *  an act is judged. One less exact, or within the days that the project's own papers give, tells nothing otherwise. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function isEventApart(state: State, sight: CallContext, project: Id<string>, event: string): boolean {
  const { time, answers } = state.given;
  const id = event as Id<string>;
  const [own, other] = [eventListed(time, ownSightOfRules(state, project), id), eventListed(time, sight, id)];
  if (own === null || other === null) return false;
  return isAnother(own, other) || actToldApart(answers, sight, { project, event: id });
}

/** Keeps whether that is so of the event of a connection that a finding of the case cites, as its leg calls it (`says`),
 *  and, where it is, what is stated of it with the conflicts of that finding, once (`conflicts.ts`). A case discloses no
 *  conflict of a finding beneath its own. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:g2hjvc — The disclosure reaches one level, and says so
export function eventApartKept(
  making: Making,
  at: At,
  { obligation, event }: { readonly obligation: string; readonly event: string },
  says: string,
): void {
  const { state, project, ctx, reach, rests, endsApart } = making;
  const { question, leg } = at;
  if (!reach.findings.some((one) => one.question === question && one.entry !== null)) return;
  if (rests.eventsStood.some((one) => one.finding === question && one.event === event)) return;
  const apart = isEventApart(state, state.given.whole(), project, event);
  rests.eventsStood.push({ finding: question, event, apart });
  if (!apart) return;
  const key = `${obligation} ${event}` as RuleUnshown;
  const unseen = !isEventApart(state, ctx, project, event);
  endsApart.push({ question, leg, key, duty: says, unseen, end: { rule: null, at: { leg } } });
}
