// What stirred under a determination since a member last looked, which changes no outcome; and the stamp of how it read
// then. A thing that moved is told only to a call that sees it. To any other it is told that something is withheld where
// the record names that thing; of what it may not see beside, nothing is, so that nothing hidden changes an answer.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { flagOn } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { causesOn } from "@civicsmith/slice-reevaluation";
import type * as C from "../contract.ts";
import { type EventPin, eventMovedSeen, eventToldNow, readDay } from "./event.ts";
import { pieceKey } from "./evidence.ts";
import type { Eyes, Showing } from "./eyes.ts";
import { figureNow, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import type { SeenHolds, SeenOf, StirredShown } from "./forms.ts";
import { type ConsequenceKept, copiesKnown, type DeterminationKept, latestLook, restsAt, stoodOf } from "./kept.ts";
import { daysTaken, since } from "./moves.ts";
import { actDay, idsIn, normTold } from "./norms.ts";
import { eventNow, findingKey, normKey } from "./spelling.ts";
import {
  conclusionNow,
  harmReadUnder,
  type NormPin,
  normMovedSince,
  normThenWhole,
  pinIn,
  pinOf,
  type QuestionPin,
  standingOf,
} from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";

const json = (value: unknown): string => canonicalJson(value as JsonValue);
const same = (one: unknown, other: unknown): boolean => json(one) === json(other);

// ---- one thing at a time, as a call is told it ----

/** Whether the record's flag on a bundle is told: where the call sees something that set it, but for the act's own event
 *  where it saw nothing of that move (`isUnseen`). */
// canon:cqpe2q — A cascade flags every direct dependent
export function flagShown(
  showing: Showing,
  bundle: string,
  isUnseen: (source: string) => boolean = () => false,
): boolean {
  return flagEvents(showing.eyes.state, bundle).some(({ source }) => showing.eyes.sees(source) && !isUnseen(source));
}
function flagEvents(state: State, bundle: string): readonly { readonly source: string; readonly at: string }[] {
  const { record, whole } = state.given;
  const read = flagOn(record, whole(), idOf(bundle));
  if (!read.ok || read.value === null) return [];
  const { event, setAt, later } = read.value;
  return [{ event, at: setAt }, ...later].map((one) => ({ source: one.event.source, at: one.at }));
}
/** The pieces a record names that no longer stand in the newest copy of their document, of those that the reader sees, as
 *  the consumer found: of each, the document. A copy that was known at the last look tells nothing any more, and one
 *  that can't be compared yet nothing so far. */
function piecesGone(
  state: State,
  about: string,
  sees: (copy: string) => boolean,
): readonly { document: string; piece: string }[] {
  const latest = new Map<string, { document: string; piece: string; isGone: boolean }>();
  for (const row of state.rows(sql`SELECT * FROM ${IN_COPY} WHERE about = ${about} ORDER BY at, rowid`)) {
    if (!sees(String(row.copy))) continue;
    const document = String(row.document);
    const copy = String(row.copy);
    const piece = pieceKey({ document, address: String(row.address) });
    const isGone = row.stands === 0 && !(copiesKnown(state, about, piece) ?? []).includes(copy);
    latest.set(piece, { document, piece: json([piece, copy]), isGone });
  }
  return [...latest.values()].filter(({ isGone }) => isGone);
}
/** Of a copy that the call may not see nothing is told, since to it there is none. */
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
export function piecesShown(showing: Showing, about: string): boolean {
  const gone = piecesGone(showing.eyes.state, about, (copy) => showing.eyes.sees(copy));
  const told = gone.filter(({ document }) => showing.eyes.sees(document));
  if (told.length < gone.length) showing.leaveOut();
  return told.length > 0;
}
/** The figures that a record names, each with what stood of it at the latest look. */
export const figuresOf = (state: State, about: string) =>
  (stoodOf(state, about)?.pins ?? [])
    .filter(({ what }) => what === "figure")
    .map(({ name, pin }) => ({
      from: (name.startsWith("CALC-") ? { calculation: name } : { fact: name }) as C.FigureFrom,
      pin: pin as C.FigurePin,
    }));
/** Whether a figure that a record names moved, as the call sees it. Of one that moved unseen nothing is told. */
export const figuresMoved = (eyes: Eyes, about: string): boolean =>
  figuresOf(eyes.state, about).some(({ from, pin }) => {
    const now = figureNow(eyes, from, pin);
    return now.ok && now.value.moved;
  });

/** Whether a finding of ours is no longer concluded as it was, or something under it moved. What moved is asked in the
 *  reader's own call: they may see the question, and not the thing under it. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
async function questionMoved(showing: Showing, question: string, stood: QuestionPin): Promise<boolean> {
  const { state, ctx } = showing.eyes;
  const isReopened = stood.concluded !== null && conclusionNow(state, question) !== stood.concluded;
  const hasMoved = since(state, "questions", stood.mark).of(new Set([question])).length > 0;
  if (!isReopened && !hasMoved) return false;
  if (!showing.eyes.sees(question)) {
    showing.leaveOut();
    return false;
  }
  if (isReopened) return true;
  const read = await causesOn(state.given.reevaluating, ctx, idOf(question), null);
  return read.ok && read.value.causes.length > 0;
}

/** Whether a call sees everything that an answer of a norm's owners named. Of one that it doesn't, as of one for a day
 *  that it couldn't read, it never read that answer, and nothing moved for it. */
const seesNamed = (eyes: Eyes, answer: unknown): boolean =>
  ["STD", "NRF", "NBF", "EVT"].every((prefix) => [...idsIn(answer, prefix)].every((one) => eyes.sees(one)));

// ---- all of it ----

const ORDER: readonly C.Stirred[] = Object.freeze([
  "finding_reopened",
  "newer_edition",
  "norm_reads_otherwise",
  "event_moved",
  "piece_moved",
  "figure_moved",
  "flagged",
]);
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const stirredShown: StirredShown = async (showing, kept) => {
  const { state, ctx } = showing.eyes;
  const look = latestLook(state, kept.determination);
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const told = new Set<C.Stirred>();
  for (const { pin } of restsAt(state, look.act)) {
    const { named, newerEdition } = findingNow(state, pin);
    if (!newerEdition) continue;
    if (showing.eyes.sees(named.finding)) told.add("newer_edition");
    else showing.leaveOut();
  }
  for (const { name, pin } of pins.filter(({ what }) => what === "question"))
    if (await questionMoved(showing, name, pinIn<QuestionPin>(pin))) told.add("finding_reopened");
  // Nothing below waits, so all of it is told as it stands at one moment.
  const seesEvent = showing.eyes.sees(eventNow(state, kept.event));
  const pinned = pinOf(pins, "event", kept.event);
  const eventThen = pinned === null ? null : pinIn<EventPin>(pinned);
  const readThen = eventThen !== null && readDay(state, ctx, eventThen);
  for (const norm of kept.norms) {
    const stood = pinOf(pins, "norm", normKey(norm.norm, norm.portion));
    if (stood === null) continue;
    const { then } = pinIn<NormPin>(stood);
    const now = normTold(state, ctx, norm, kept);
    for (const which of ["inForce", "binds"] as const) {
      if (same(then?.[which] ?? null, now.so[which])) continue;
      if (!seesEvent || !showing.eyes.sees(norm.norm) || now.told[which] === null) showing.leaveOut();
      else if (readThen && now.isSo[which] && seesNamed(showing.eyes, then?.[which])) told.add("norm_reads_otherwise");
    }
  }
  // One look pins the event and every norm, so what is marked with a norm is the event's mark too.
  const pinnedNorm = pins.find(({ what }) => what === "norm");
  const taken = pinnedNorm === undefined ? [] : daysTaken(state, kept.event, pinIn<NormPin>(pinnedNorm.pin).mark);
  const moved = eventThen === null ? null : eventMovedSeen(state, ctx, kept.event, eventThen, taken);
  if (!seesEvent) showing.leaveOut();
  else if (moved === "moved") told.add("event_moved");
  const isUnseen = (source: string) => moved === null && eventNow(state, source) === eventNow(state, kept.event);
  const harm = harmReadUnder(state, kept).map(({ consequence }) => consequence as string);
  if (piecesShown(showing, kept.determination)) told.add("piece_moved");
  for (const about of [kept.determination, ...harm]) {
    if (figuresMoved(showing.eyes, about)) told.add("figure_moved");
    if (flagShown(showing, about, isUnseen)) told.add("flagged");
  }
  return ORDER.filter((one) => told.has(one));
};

// ---- how it read, as a stamp ----

/** Of its own: the last look, how it stands and by what, and every fact that a look pins as it is now. */
function ownNow(state: State, kept: DeterminationKept): readonly unknown[] {
  const look = latestLook(state, kept.determination);
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const day = actDay(state, kept.event);
  const standing = standingOf(state, kept);
  return [
    look.act,
    standing.is === "undetermined"
      ? standing.causes.map((cause) => [cause.because, "norm" in cause ? cause.norm.place : findingKey(cause.finding)])
      : standing,
    restsAt(state, look.act).map(({ pin }) => {
      const { named, newerEdition } = findingNow(state, pin);
      return [findingKey(named), newerEdition];
    }),
    kept.norms.map((norm) => {
      const stood = pinOf(pins, "norm", normKey(norm.norm, norm.portion));
      const then = normThenWhole(state, kept, norm, day);
      return [then, stood === null ? [] : normMovedSince(state, kept, norm, pinIn<NormPin>(stood), then)];
    }),
    eventToldNow(state, kept.event),
    pins
      .filter(({ what }) => what === "question")
      .map(({ name, pin }) => {
        const { mark } = pinIn<QuestionPin>(pin);
        return [conclusionNow(state, name), since(state, "questions", mark).of(new Set([name]))];
      }),
    figuresOf(state, kept.determination).map(({ from }) => figurePin(state, from)),
    piecesGone(state, kept.determination, () => true).map(({ piece }) => piece),
    flagEvents(state, kept.determination),
  ];
}
/** Of one part of its harm: only that it is flagged, or that its figure is not what it was. A part recorded or revised
 *  thus changes nothing. */
function partNow(state: State, { consequence }: ConsequenceKept): readonly unknown[] {
  const moved = figuresOf(state, consequence).flatMap(({ from, pin }) => {
    const now = figurePin(state, from);
    return now === pin ? [] : [["figure", consequence, now]];
  });
  const flags = flagEvents(state, consequence);
  return [...moved, ...(flags.length === 0 ? [] : [["flag", consequence, flags]])];
}
const SHORT = 24;
// canon:343836 — A write over a stale base is never silently applied
export const seenOf: SeenOf = (state, kept) => {
  const stamp = (what: unknown): string => state.sealed(kept.determination, json(what)).slice(0, SHORT);
  const harm = harmReadUnder(state, kept).flatMap((part) => partNow(state, part));
  return [stamp(ownNow(state, kept)), ...harm.map(stamp).sort()].join(".") as C.DeterminationSeen;
};
/** A stamp holds where its own part reads the same and nothing stands of the harm now that didn't then. So a part that
 *  was revised since moves nothing, though what had moved under it was in the stamp. */
export const seenHolds: SeenHolds = (state, kept, seen) => {
  const [own, ...harm] = seenOf(state, kept).split(".");
  const [ownThen, ...harmThen] = seen.split(".");
  return own === ownThen && harm.every((one) => harmThen.includes(one));
};
