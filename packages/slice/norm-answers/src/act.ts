// The day of the act, for the outcome: the first and the last day that the event's attestations by documents give, of those
// that count in the project. Which attestation governs is a member's choice and moves nothing here.
import { bounds, localDay } from "@civicsmith/found-civil-time";
import type { Passage } from "@civicsmith/found-passages";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Attestation, type Event, eventOffs, offReadBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { allCount } from "./counts.ts";
import { textAt } from "./found.ts";
import { datedFactHeld, eventHeld, gradeHeld, putOffHeld } from "./recorded.ts";
import { idOf, type State } from "./state.ts";

export type Days = { readonly first: string; readonly last: string };
/** The act's days for the outcome, `null` where no document that counts gives one; whether it is `off`, canceled or put off
 *  to a day not known, by what counts here alone; the passages that give the days; and each document that attests the
 *  event and counts here. */
export type ActHeld = {
  readonly days: Days | null;
  readonly off: boolean;
  readonly shownBy: readonly WordsRead<Id<string>>[];
  readonly documents: readonly string[];
  /** There where no day is known since nobody has read or checked a passage that gives one. */
  readonly unread?: true;
};
type Dated = Days & { readonly shown: WordsRead<Id<string>> | null; readonly unread: boolean };

type Ends = { readonly first: string | null; readonly last: string | null };
/** Both ends of a when, as days of a zone, each `null` where it is open. */
function endsOf(when: Parameters<typeof bounds>[0], zone: string): Ends {
  const { earliest, latest } = { earliest: null, latest: null, ...bounds(when) };
  const dayAt = (instant: string): string | null => {
    const day = localDay(instant, zone);
    return typeof day === "string" ? day : null;
  };
  // `latest` is the first instant after it, so the last day is that of the second before.
  const before = latest === null ? null : `${new Date(Date.parse(latest) - 1000).toISOString().slice(0, 19)}Z`;
  return { first: earliest === null ? null : dayAt(earliest), last: before === null ? null : dayAt(before) };
}
/** A day some days after another, or before it. */
export const dayBeside = (day: string, days: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const isBounded = (ends: Ends | null): ends is Days => ends !== null && ends.first !== null && ends.last !== null;
/** The first and the last day of a when in a zone. Whatever tells an act's day outside this package asks it too. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export const daysGiven: typeof C.daysGiven = (when, zone) => {
  const ends = endsOf(when, zone);
  return isBounded(ends) ? ends : null;
};

/** What one attestation rests on, and the day it gives, none where its passage was found not to; `null` for one that rests
 *  on no document held. */
function restingOn(state: State, { by }: Attestation, zone: string) {
  if (!("datedFact" in by)) return null;
  const fact = datedFactHeld(state, by.datedFact);
  if (fact === null) return null;
  const documents = [fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])].map(String);
  const letter = gradeHeld(state, idOf(fact.passage.document));
  // A member's own account of the day, and a copy without a letter, are evidence of nothing.
  const isEvidence = letter.ok && letter.value.letter !== null;
  // A day that the passage was found not to give is a member's reading, and shows of no act when it was.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const isTold = isEvidence && !fact.stale && fact.inText !== false;
  const ends = !isTold ? null : endsOf(fact.value as Parameters<typeof bounds>[0], zone);
  return { documents, ends, fact, isEvidence };
}
/** Of the days given, those that say something of their own: one less exact, within which a more exact one lies, adds
 *  nothing. */
const exactOf = (dated: readonly Dated[]): readonly Dated[] =>
  dated.filter(
    (one) =>
      !dated.some(
        (other) =>
          other.first >= one.first && other.last <= one.last && (other.first > one.first || other.last < one.last),
      ),
  );

/** Whether the event is canceled, or put off to a day not known, by the attestations that count here alone. */
function isOff(state: State, event: Event, counts: ReadonlySet<string>): boolean {
  const offs = eventOffs(state.given.time, state.given.whole(), event.id, true);
  return offs === null || offReadBy(offs, (by) => counts.has(by));
}

/** Whether an event has the day that the whole record gives it, or none as there, by the attestations alone that rest on
 *  these documents or on none: its owners go by the whole record's, and that may be another paper's. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function isDayBy(state: State, event: string, documents: ReadonlySet<string>): boolean {
  const read = eventHeld(state, event);
  if (!read.ok) return false;
  const held = read.value;
  const own = held.attestations.flatMap(({ id, governs, by }) => {
    if (!("datedFact" in by)) return [{ id, governs, when: null }];
    const fact = datedFactHeld(state, by.datedFact);
    if (fact === null) return [];
    const rests = [fact.passage.document, ...(by.passage === null ? [] : [by.passage.document])].map(String);
    const when = fact.stale === undefined ? canonicalJson(fact.value) : null;
    return rests.every((one) => documents.has(one)) ? [{ id, governs, when }] : [];
  });
  // By none of these papers anything tells of it any more, whatever another one leaves undated.
  if (own.length === 0) return false;
  const isOffThere = held.putOff || held.status === "canceled";
  if (isOff(state, held, new Set(own.map(({ id }) => id))) !== isOffThere) return false;
  if (own.some(({ governs }) => governs)) return true;
  const days = new Set(own.flatMap(({ when }) => when ?? []));
  return held.when === null ? days.size === 0 : days.size === 1 && days.has(canonicalJson(held.when));
}

/** The act's days in a project, read in `zone`, that of the list's place; or by other documents than those that count
 *  there, where `counts` says which. A day that a machine read and nobody checked is not known, and so the act's days
 *  aren't; but where they are known already (`known`), one that lies among them makes them no less so, nor does a document
 *  that gives none any more. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function actHeld(
  state: State,
  within: CallContext | null,
  { project, event }: { readonly project: string; readonly event: string },
  zone: string,
  counts = (documents: readonly string[]): boolean => allCount(state, within, project, documents),
  known: Days | null = null,
): ActHeld {
  const read = eventHeld(state, event);
  if (!read.ok) return { days: null, off: false, shownBy: [], documents: [] };
  const each = read.value.attestations.flatMap((attestation) => {
    const rests = restingOn(state, attestation, zone);
    return rests !== null && counts(rests.documents) ? [{ attestation, ...rests }] : [];
  });
  const documents = [...new Set(each.flatMap((one) => one.documents))].sort();
  if (isOff(state, read.value, new Set(each.map(({ attestation }) => attestation.id))))
    return { days: null, off: true, shownBy: [], documents };
  // Read as the whole team sees it, since the owner doesn't say by which document a day was put off: one limited to this
  // project leaves both days, and so the act's day not known, rather than have a document hidden from it take one away.
  const past = new Set(dayTexts(putOffHeld(state, read.value.id, zone)));
  // Of a document whose text was read anew and no longer gives the day, the day isn't known until it attests the act anew,
  // which it does after that one.
  const isRead = (document: string, after: number) =>
    each.some(({ fact }, n) => n > after && !fact.stale && fact.passage.document === document);
  const isLost = each.some(({ fact, isEvidence }, n) => isEvidence && fact.stale && !isRead(fact.passage.document, n));
  if (known === null && isLost) return { days: null, off: false, shownBy: [], documents };
  const dated = each.flatMap(({ ends, fact }): Dated[] => {
    if (!isBounded(ends) || (ends.first === ends.last && past.has(ends.first))) return [];
    const shown = textAt(state, fact.passage as Passage<Id<string>>);
    const isKnown = known !== null && known.first <= ends.first && ends.last <= known.last;
    return [{ ...ends, shown, unread: !isKnown && (shown === null || shown.text === "machine") }];
  });
  const exact = exactOf(dated);
  if (exact.length === 0) return { days: null, off: false, shownBy: [], documents };
  if (exact.some(({ unread }) => unread)) return { days: null, off: false, shownBy: [], documents, unread: true };
  const first = exact.map((one) => one.first).sort()[0] as string;
  const last = exact
    .map((one) => one.last)
    .sort()
    .at(-1) as string;
  // One with an open end, as "after 10 March", gives no day, and may say that it wasn't this one.
  const isDenied = each.some(
    ({ ends }) => ends !== null && !isBounded(ends) && ((ends.first ?? first) > first || (ends.last ?? last) < last),
  );
  if (isDenied) return { days: null, off: false, shownBy: [], documents };
  return { days: { first, last }, off: false, shownBy: exact.flatMap(({ shown }) => shown ?? []), documents };
}
/** Every day written in an answer. */
const dayTexts = (value: unknown): readonly string[] =>
  typeof value === "string"
    ? /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? [value]
      : []
    : typeof value === "object" && value !== null
      ? Object.values(value).flatMap(dayTexts)
      : [];
