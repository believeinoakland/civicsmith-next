// Whether something not open to all the project tells an event otherwise than the project's own papers do: when it was, or
// that it took place. A case tells of an event by itself on its timeline, and where a leg says that it met a duty or used a
// power; as of an act beside a rule (`rule-apart.ts`), it says then that a record not shown disagrees, and no more.

import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { actToldApart } from "@civicsmith/slice-norm-answers";
import { datedFactOf, dateGiven, type Event, eventListed, isDayUnfound } from "@civicsmith/substrate-time";
import { isAnotherDay } from "./ended.ts";
import { connectionKey } from "./event-keys.ts";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";

const dayOf = (one: Event) => dateGiven(one) as DateTime | null;
const isOff = ({ putOff, status }: Event): boolean => putOff || status === "canceled" || status === "postponed";
/** Whether an event as one sight has it can't be so beside what the project's own papers give: it was off to one of them
 *  alone, or its day lies wholly before or after theirs. A day that no paper was found to give is no paper's that could
 *  disagree, and the case tells none that could be disagreed with. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8ghvb1 — Undetermined is a first-class answer
export function isAnother({ given }: State, own: Event, other: Event): boolean {
  if (isOff(own) !== isOff(other)) return true;
  const isGiven = [own, other].every((one) => !isDayUnfound(given.time, given.whole(), one));
  return isGiven && isAnotherDay(dayOf(own), dayOf(other));
}
/** Whether all that a sight has of an event beside what the project's own papers say stands in documents that the case
 *  carries, as one limited to another project that a finding cites knowingly: then no record that isn't shown disagrees. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function isCarried({ given }: State, sight: CallContext, own: Event, other: Event, carried: ReadonlySet<string>) {
  const mine = new Set(own.attestations.map(({ id }) => id));
  const more = other.attestations.filter(({ id }) => !mine.has(id));
  return (
    more.length > 0 &&
    more.every(({ by }) => {
      const fact = "datedFact" in by ? datedFactOf(given.time, sight, by.datedFact) : null;
      if (fact === null || !("datedFact" in by)) return false;
      return carried.has(fact.passage.document) && (by.passage === null || carried.has(by.passage.document));
    })
  );
}
/** Whether what a call sees does so, by a document that the case doesn't carry (`carried` are those it does): by the
 *  attestation that governs, as a case states an event, or by any that counts, as an act is judged. One less exact, or
 *  within the days that the project's own papers give, tells nothing otherwise. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function isEventApart(
  state: State,
  sight: CallContext,
  project: Id<string>,
  event: string,
  carried: ReadonlySet<string>,
): boolean {
  const { time } = state.given;
  const id = event as Id<string>;
  const [own, other] = [eventListed(time, ownSightOfRules(state, project), id), eventListed(time, sight, id)];
  if (own === null || other === null) return false;
  const isApart = isAnother(state, own, other) && !isCarried(state, sight, own, other, carried);
  return isApart || isActApart(state, sight, project, event, carried);
}
/** The same of the act of a determination, by any attestation that counts, as an act is judged. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isActApart(
  state: State,
  sight: CallContext,
  project: Id<string>,
  event: string,
  carried: ReadonlySet<string>,
): boolean {
  const { time, answers } = state.given;
  const id = event as Id<string>;
  if (!actToldApart(answers, sight, { project, event: id })) return false;
  const [own, other] = [eventListed(time, ownSightOfRules(state, project), id), eventListed(time, sight, id)];
  return own === null || other === null || !isCarried(state, sight, own, other, carried);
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
  // Two that were joined since are one.
  const now = making.eventNow(event);
  if (rests.eventsStood.some((one) => one.finding === question && making.eventNow(one.event) === now)) return;
  const carried = making.carried();
  const apart = isEventApart(state, state.given.whole(), project, event, carried);
  rests.eventsStood.push({ finding: question, event, apart });
  if (!apart) return;
  const key = connectionKey(obligation, event);
  const unseen = !isEventApart(state, ctx, project, event, carried);
  endsApart.push({ question, leg, key, duty: says, unseen, end: { rule: null, at: { leg } } });
}
