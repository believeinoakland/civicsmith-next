// Whether a passage of a document shows an act undone, as far as the record can tell: that it can be read, that the document
// is the office's own, and that it is dated after the act. That it says the act was undone is the word of the member who
// links it.
//
// Whose a document is, the record tells in one way: an event is held of it, whose day the document gives, and it states
// directly there that the office wrote, sent or signed it, and the words of it that are cited for that name the office or
// whoever held it then, as far as it can be told. What another paper says of it tells nothing; nor does it that it was had
// from the office's own site, since others' papers stand there too.

import { compare } from "@civicsmith/found-civil-time";
import { daysIn } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cite, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import { type CitedPassage, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { holderOf, officesReadAlike } from "@civicsmith/substrate-organisations";
import {
  type Attestation,
  attestationSeen,
  type DatedFact,
  type DatedFactId,
  type DatedFactKind,
  datedFactOf,
  dateGiven,
  EVENT_ID,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventId,
  eventListed,
  eventsConcerning,
  isDayUnfound,
  knownBy,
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
/** The ids of an event: the one that stands, then each joined into it. */
const idsOf = ({ id, aliases }: Event): readonly string[] => [
  id,
  ...aliases.filter((one) => parseId(EVENT_ID, one).ok),
];
/** Those ids of an event by which an attestation of it came to it: each that one resting on the same documents was held by
 *  before any joining. None of one added since, which is of the event that stands. */
function cameBy(state: State, event: Event, { by }: Attestation): readonly string[] {
  const { time, whole } = state.given;
  const spelled = (documents: readonly string[]): string => canonicalJson([...new Set(documents)].sort());
  const fact = "datedFact" in by ? datedFactOf(time, whole(), by.datedFact) : null;
  const cited = "passage" in by && by.passage !== null ? [by.passage.document] : [];
  const its = spelled([...(fact === null ? [] : [fact.passage.document]), ...cited]);
  return idsOf(event).filter((id) =>
    knownBy(time, whole(), id as Id<string>, null).some((documents) => spelled(documents) === its),
  );
}
/** Whether an attestation of an event, as the whole record reads it, tells a call nothing (`asker`), since it came by an event
 *  that was withdrawn for the call: this one, or one joined to it since. One that the call sees tells it always, as where
 *  somebody read the same in the same paper anew. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isUntold(state: State, asker: CallContext, event: Event, attestation: Attestation): boolean {
  if (attestationSeen(state.given.time, asker, attestation.id)) return false;
  const ids = idsOf(event);
  const withdrawn = new Set(ids.filter((id) => isWithdrawn(state, asker, id)));
  if (withdrawn.size === 0 || withdrawn.size === ids.length) return withdrawn.size > 0;
  const by = cameBy(state, event, attestation);
  return by.length > 0 && by.every((id) => withdrawn.has(id));
}

/** The dates by which a document says when it was made or given out, as `statedOrder` counts them. */
const MADE: ReadonlySet<DatedFactKind> = new Set([
  "adopted",
  "signed",
  "entered",
  "issued",
  "published",
  "edited",
] satisfies readonly DatedFactKind[]);
/** What is open to the whole team. Who held an office is asked by this alone, so that whose a document is reads the same to
 *  everybody, and tells nobody that a paper out of their sight says who held it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const openSight = ({ given }: State): CallContext =>
  ({ ...given.whole(), sight: { projects: [], skeleton: [], administers: false } }) as unknown as CallContext;
/** Whether the words cited were found to name neither an office nor whoever held it on the day that the document was made.
 *  Where who held it isn't known, only words that hold nothing but a day are. */
// canon:8ghvb1 — Undetermined is a first-class answer
function namesNeither(state: State, cited: CitedPassage, { kind, value }: DatedFact, office: string): boolean {
  const { named, entities, organisations, whole } = state.given;
  if (named === undefined) return false;
  const open = openSight(state);
  const alike = officesReadAlike(organisations, office as EntityId);
  const held = MADE.has(kind) ? alike.map((one) => holderOf(organisations, open, one, value)) : [];
  const holders = held.flatMap((one) => (one.ok && one.value.holder !== null ? [one.value.holder] : []));
  const isKnown =
    holders.length > 0 &&
    held.every((one) => one.ok && (one.value.holder !== null || one.value.undetermined === "no_line_covers"));
  const names = [...alike, ...holders].flatMap((id) => {
    const one = entityOf(entities, open, id);
    return one.ok ? [one.value.label, ...one.value.aliases] : [];
  });
  const has = named(whole(), cited, [...new Set(names)]);
  return has === "day_alone" || (has === "none" && isKnown);
}
/** The attestation by which a document states in an event of itself that it is the office's own, to a call (`asker`) where
 *  the whole record is read for it; `undefined` where none does. */
// canon:vehp3e — Each participant cites the attestation that states it
function ownTold(
  state: State,
  ctx: CallContext,
  event: Event,
  document: string,
  office: string,
  asker: CallContext,
): Attestation | undefined {
  const told = new Set(
    event.participants.flatMap(({ role, entity, attestation }) =>
      OWN.has(role) && officeNow(state, entity) === office ? [attestation] : [],
    ),
  );
  return event.attestations.find((one) => {
    const { id, by, directness, stale } = one;
    if (!told.has(id) || directness !== "direct" || stale || !("datedFact" in by)) return false;
    const fact = datedFactOf(state.given.time, ctx, by.datedFact);
    if (fact?.passage.document !== document) return false;
    const cited = by.passage ?? fact.passage;
    // What another paper says of a document isn't what that states itself.
    const isHere = cited.document === document && !isUntold(state, asker, event, one);
    return isHere && !namesNeither(state, cited, fact, office);
  });
}
/** The first day of an event, as a window takes it; `null` where it gives none so exactly. */
const firstDay = (when: When): string | null => when?.value.match(/^\d{4}-\d{2}-\d{2}(?=$|T)/)?.[0] ?? null;
/** An event by which a document is told to be an office's own, as a call sees it; or `null`. Of one that others were joined
 *  into it is the id that what tells it came by, so that it goes by what became of that one for each reader. The office's events are read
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
    for (let from = firstDay(dateHeld(state, act.event)); ; ) {
      const read = eventsConcerning(time, ctx, named, null, EVENTS_CONCERNING_MAX, { from, to: null });
      if (!read.ok) break;
      for (const event of read.value.events) {
        const by = ownTold(state, ctx, event, document, office, asker);
        if (by === undefined) continue;
        const [id = event.id] = idsOf(event).length === 1 ? [] : cameBy(state, event, by);
        return id as EventId;
      }
      const next = firstDay(read.value.events.at(-1)?.when ?? null);
      if (!read.value.truncated || next === null || next === from) break;
      from = next;
    }
  return null;
}

// ---- its day ----

/** Whether the words of a date give it, as one whole day. */
const isGiven = ({ value, inText }: DatedFact): boolean => inText === true && /^\d{4}-\d{2}-\d{2}$/.test(value.value);
/** Whether two days may be one, by what each says. */
const mayBeOne = (one: When, other: When): boolean => !isDayBefore(one, other) && !isDayBefore(other, one);
/** Of the dates that a document states of itself by when it was made or given out, those that no other is before: of one day,
 *  as far as they say. Those whose words give it as a whole day go first, each kind in the order read: a day read from a
 *  wrong line is put right by reading it from the line that gives it. */
export function earliestOf(dates: readonly DatedFact[]): readonly DatedFact[] {
  const made = dates.filter(({ kind, stale, inText }) => MADE.has(kind) && !stale && inText !== false);
  const first = made.filter((one) => !made.some((other) => isDayBefore(other.value, one.value)));
  return first.toSorted((one, other) => Number(isGiven(other)) - Number(isGiven(one)));
}
/** The reading by which a document that is linked now gives its day, `null` for none. Where the words of several give it,
 *  the first whose words give no other day goes before the rest, since a case can show the day by such words alone. */
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
export async function madeOn(state: State, ctx: CallContext, dates: readonly DatedFact[]): Promise<DatedFactId | null> {
  const all = earliestOf(dates);
  const given = all.filter(isGiven);
  if (given.length > 1)
    for (const { id, passage, value } of given) {
      const read = await cite(state.given.contents, ctx, passage.document, passage.extent as JsonValue);
      const days = read.ok ? daysIn(read.value.text.words ?? "", state.given.jurisdiction()) : [];
      if (days.length > 0 && days.every(({ day }) => day === value.value)) return id;
    }
  return all[0]?.id ?? null;
}
/** How a document stands to a day by every date by which it says when it was made or given out: the day of an act counts
 *  there as that of a thing that states none itself. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
function orderTo(state: State, ctx: CallContext, document: string, act: string, on: When) {
  if (on === null) return "undetermined";
  const [paper, day] = [document as DocumentId, act as string as DocumentId];
  return statedOrder(state.given.time, ctx, [paper, day])(paper, { document: day, byMember: on });
}
/** The day an event gives, as a call sees it: none where the words cited for it were found not to give it, since such a day
 *  orders nothing. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export function dateSeen(state: State, ctx: CallContext, event: string): When {
  const { time } = state.given;
  const seen = eventListed(time, ctx, event as Id<string>);
  return seen === null || isDayUnfound(time, ctx, seen) ? null : dateGiven(seen);
}
/** The same by all that is held. */
export const dateHeld = (state: State, event: string): When => dateSeen(state, state.given.whole(), event);
/** Whether a document is dated after an act, whoever asks. */
export const isDatedAfter = (state: State, document: string, { event }: InLine): boolean =>
  orderTo(state, state.given.whole(), document, event, dateHeld(state, event)) === "later";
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
    ownTold(state, whole, known, document, officeNow(state, act.office), ctx) !== undefined &&
    !isWithdrawn(state, ctx, shownIn);
  if (!isOwn && ownBy(state, whole, document, act, ctx) === null) return "not_the_office";
  return isDatedAfter(state, document, act) ? null : "order_untold";
}
/** The reading by which the document that was linked gives its day now: the one kept, while its words give that day, and
 *  else one of the same document on which the event rests that tells whose it is, by the same rule; `null` for none. */
export function datedBy(state: State, { undone, dated, shownIn }: UndoneKept): DatedFact | null {
  const { time, whole } = state.given;
  const read = (id: DatedFactId): DatedFact | null => datedFactOf(time, whole(), id);
  const kept = read(dated);
  const stands = kept !== null && !kept.stale && kept.inText !== false ? kept : null;
  if (stands !== null && isGiven(stands)) return stands;
  const event = eventListed(time, whole(), eventNow(state, shownIn));
  const others = (event?.attestations ?? []).flatMap(({ by }) => {
    const one = "datedFact" in by && by.datedFact !== dated ? read(by.datedFact) : null;
    return one !== null && one.passage.document === undone.document ? [one] : [];
  });
  const all = stands === null ? others : [stands, ...others.filter(({ value }) => mayBeOne(stands.value, value))];
  return earliestOf(all)[0] ?? null;
}
/** The day that the document gives of itself, as it is written, or `null` where that can't be told now. */
export const dayOf = (state: State, by: UndoneKept): string | null => datedBy(state, by)?.value.value ?? null;
