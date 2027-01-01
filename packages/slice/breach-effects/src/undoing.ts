// Whether a passage of a document shows an act undone, as far as the record can tell: that it can be read, that the document
// is the office's own, and that it is dated after the act. That it says the act was undone is the word of the member who
// links it.
//
// Whose a document is, the record tells in one way: an event is held of it, whose day the document gives, and it states
// directly there that the office wrote, sent or signed it. That it was had from the office's own site tells nothing: others'
// papers stand there too.

import { compare } from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import { contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type DatedFact,
  type DatedFactId,
  type DatedFactKind,
  datedFactOf,
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventId,
  eventDateHeld,
  eventListed,
  eventsConcerning,
  type Role,
  statedOrder,
} from "@civicsmith/substrate-time";
import type { UndoneKept } from "./kept.ts";
import { eventNow, type InLine, isWithdrawn, officeNow } from "./line.ts";
import type { State } from "./state.ts";
import { NOWHERE } from "./went.ts";

type DocumentId = Parameters<typeof statedOrder>[2][number];
type When = Event["when"];
/** Whether a day is before another by what the two say: where they overlap, or either is unknown, they don't say. */
export const isDayBefore = (one: When, other: When): boolean =>
  one !== null && other !== null && compare(one, other) === "before";

// ---- the passage ----

/** Whether the words of a piece can be read: held, not taken back, and in the document still as it reads now. */
export function canBeRead(state: State, piece: PieceNamed): boolean {
  if (String(piece.address) === NOWHERE) return false;
  const [held = null] = contentNamed(state.given.contents, state.given.whole(), [piece]);
  return held !== null && !held.withdrawn && held.text.words !== null && (!held.stale || held.current);
}

// ---- whose document it is ----

/** The roles by which a document that states them of an office is that office's own. */
const OWN: ReadonlySet<Role> = new Set(["author", "sender", "signatory"] satisfies readonly Role[]);
/** Whether an event is one by which a document states of itself that it is the office's own. */
// canon:vehp3e — Each participant cites the attestation that states it
function tellsOwn(state: State, ctx: CallContext, event: Event, document: string, office: string): boolean {
  const isOf = (id: string): boolean => {
    const attestation = event.attestations.find((one) => one.id === id);
    if (attestation === undefined || attestation.directness !== "direct" || attestation.stale) return false;
    const { by } = attestation;
    return "datedFact" in by && datedFactOf(state.given.time, ctx, by.datedFact)?.passage.document === document;
  };
  return event.participants.some(
    ({ role, entity, attestation }) => OWN.has(role) && officeNow(state, entity) === office && isOf(attestation),
  );
}
/** The first day of an event, as a window takes it; `null` where it gives none so exactly. */
const firstDay = (when: When): string | null => when?.value.match(/^\d{4}-\d{2}-\d{2}(?=$|T)/)?.[0] ?? null;
/** An event by which a document is told to be an office's own, as a call sees it; or `null`. The office's events are read
 *  from the day of the act on, since a document that shows it undone is dated after it. Where the whole record is read
 *  for another call (`asker`), one that was withdrawn for that call tells it nothing. */
export function ownBy(
  state: State,
  ctx: CallContext,
  document: string,
  act: InLine,
  asker: CallContext = ctx,
): EventId | null {
  const { time } = state.given;
  const office = officeNow(state, act.office);
  for (const named of new Set([office, act.office]))
    for (let from = firstDay(eventDateHeld(time, act.event)); ; ) {
      const read = eventsConcerning(time, ctx, named, null, EVENTS_CONCERNING_MAX, { from, to: null });
      if (!read.ok) break;
      const found = read.value.events.find(
        (event) => tellsOwn(state, ctx, event, document, office) && !isWithdrawn(state, asker, event.id),
      );
      if (found !== undefined) return found.id;
      const next = firstDay(read.value.events.at(-1)?.when ?? null);
      if (!read.value.truncated || next === null || next === from) break;
      from = next;
    }
  return null;
}

// ---- its day ----

/** The dates by which a document says when it was made or given out, as `statedOrder` counts them. */
const MADE: ReadonlySet<DatedFactKind> = new Set([
  "adopted",
  "signed",
  "entered",
  "issued",
  "published",
  "edited",
] satisfies readonly DatedFactKind[]);
/** Of the dates that a document states of itself, the earliest by which it says when it was made or given out. */
export function madeOn(dates: readonly DatedFact[]): DatedFactId | null {
  const made = dates.filter(({ kind, stale, inText }) => MADE.has(kind) && !stale && inText !== false);
  const [first] = made.toSorted((one, other) =>
    isDayBefore(one.value, other.value) ? -1 : isDayBefore(other.value, one.value) ? 1 : 0,
  );
  return first?.id ?? null;
}
/** How a document stands to a day by every date by which it says when it was made or given out: the day of an act counts
 *  there as that of a thing that states none itself. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function orderTo(state: State, ctx: CallContext, document: string, act: string, on: When) {
  if (on === null) return "undetermined";
  const [paper, day] = [document as DocumentId, act as string as DocumentId];
  return statedOrder(state.given.time, ctx, [paper, day])(paper, { document: day, byMember: on });
}
/** Whether a document is dated after an act, whoever asks. */
export const isDatedAfter = (state: State, document: string, { event }: InLine): boolean =>
  orderTo(state, state.given.whole(), document, event, eventDateHeld(state.given.time, event)) === "later";
/** The day an event gives, as a call sees it. */
export function dateSeen(state: State, ctx: CallContext, event: string): When {
  const seen = eventListed(state.given.time, ctx, eventNow(state, event));
  return seen === null ? null : dateGiven(seen);
}
/** The same as a call sees both dates. */
export const orderSeen = (state: State, ctx: CallContext, document: string, { event }: InLine) =>
  orderTo(state, ctx, document, event, dateSeen(state, ctx, event));

// ---- both together ----

/** Why an act isn't shown undone any more, to a call, by what was linked, or `null` while it is. */
export function undoneNot(
  state: State,
  ctx: CallContext,
  { undone, shownIn }: UndoneKept,
  act: InLine,
): "document_gone" | "not_the_office" | "order_untold" | null {
  if (!canBeRead(state, undone)) return "document_gone";
  const [whole, { document }] = [state.given.whole(), undone];
  const known = eventListed(state.given.time, whole, eventNow(state, shownIn));
  const isOwn =
    known !== null &&
    tellsOwn(state, whole, known, document, officeNow(state, act.office)) &&
    !isWithdrawn(state, ctx, shownIn);
  if (!isOwn && ownBy(state, whole, document, act, ctx) === null) return "not_the_office";
  return isDatedAfter(state, document, act) ? null : "order_untold";
}
/** The day that the document gives of itself, as it is written, or `null` where that can't be told now. */
export function dayOf(state: State, { dated }: UndoneKept): string | null {
  const fact = datedFactOf(state.given.time, state.given.whole(), dated);
  return fact === null || fact.stale || fact.inText === false ? null : fact.value.value;
}
