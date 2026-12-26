// What stirred under a determination since a member last looked, which changes no outcome; and the stamp of how it read
// then. A thing that moved is told only to a call that may hear of it, and of any other nothing is said.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { causesOn } from "@civicsmith/slice-reevaluation";
import type * as C from "../contract.ts";
import { normChanges } from "./changed.ts";
import { pieceKey } from "./evidence.ts";
import { type Eyes, wholeEyes } from "./eyes.ts";
import { figureNow, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import { flagEvents, flagsTold, isOfTime } from "./flags.ts";
import type { SeenHolds, SeenOf, StirredShown } from "./forms.ts";
import { type ConsequenceKept, copiesKnown, type DeterminationKept, latestLook, restsAt, stoodOf } from "./kept.ts";
import { since } from "./moves.ts";
import { actDay } from "./norms.ts";
import { findingKey } from "./spelling.ts";
import {
  conclusionNow,
  eventPinNow,
  harmReadUnder,
  normThenWhole,
  pinIn,
  type QuestionPin,
  standingOf,
} from "./standing.ts";
import { idOf, type State } from "./state.ts";
import { IN_COPY } from "./tables.ts";

const json = (value: unknown): string => canonicalJson(value as JsonValue);

// ---- one thing at a time, as a call is told it ----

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
export function piecesShown(eyes: Eyes, about: string): boolean {
  const gone = piecesGone(eyes.state, about, (copy) => eyes.sees(copy));
  return gone.some(({ document }) => eyes.sees(document));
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
async function questionMoved(eyes: Eyes, question: string, stood: QuestionPin): Promise<boolean> {
  const { state, ctx } = eyes;
  const isReopened = stood.concluded !== null && conclusionNow(state, question) !== stood.concluded;
  const hasMoved = since(state, "questions", stood.mark).of(new Set([question])).length > 0;
  if ((!isReopened && !hasMoved) || !eyes.sees(question)) return false;
  if (isReopened) return true;
  const read = await causesOn(state.given.reevaluating, ctx, idOf(question), null);
  return read.ok && read.value.causes.length > 0;
}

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
/** Each is told by the sight of what moved, and nothing says that another may have: what is withheld is said of what the
 *  determination names, whether or not that moved. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const stirredShown: StirredShown = async (eyes, kept) => {
  const { state } = eyes;
  const look = latestLook(state, kept.determination);
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const told = new Set<C.Stirred>();
  for (const { name, pin } of pins.filter(({ what }) => what === "question"))
    if (await questionMoved(eyes, name, pinIn<QuestionPin>(pin))) told.add("finding_reopened");
  // Nothing below waits, so all of it is told as it stands at one moment.
  for (const { pin } of restsAt(state, look.act)) {
    const { named, newerEdition } = findingNow(state, pin);
    if (newerEdition && eyes.sees(named.finding)) told.add("newer_edition");
  }
  if (normChanges(eyes, kept).size > 0) told.add("norm_reads_otherwise");
  if (piecesShown(eyes, kept.determination)) told.add("piece_moved");
  if (figuresMoved(eyes, kept.determination)) told.add("figure_moved");
  // The one event that a determination cites is the act's own.
  for (const one of flagsTold(eyes, kept.determination)) told.add(isOfTime(one) ? "event_moved" : "flagged");
  for (const { consequence } of harmReadUnder(state, kept)) {
    if (figuresMoved(eyes, consequence)) told.add("figure_moved");
    if (flagsTold(eyes, consequence).length > 0) told.add("flagged");
  }
  return ORDER.filter((one) => told.has(one));
};

// ---- how it read, as a stamp ----

const namesOf = (events: readonly { readonly name: string }[]): readonly string[] => events.map(({ name }) => name);
/** Of its own: the last look, how it stands and by what, every fact that a look pins as it is now, and all that was
 *  changed or flagged since, by name; and which of that these eyes are told of. */
function ownNow(eyes: Eyes, kept: DeterminationKept): readonly unknown[] {
  const { state } = eyes;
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
    kept.norms.map((norm) => normThenWhole(state, kept, norm, day)),
    [...normChanges(wholeEyes(state, kept.project), kept).values()],
    [...normChanges(eyes, kept).values()],
    eventPinNow(state, kept.event),
    pins
      .filter(({ what }) => what === "question")
      .map(({ name, pin }) => {
        const { mark } = pinIn<QuestionPin>(pin);
        return [conclusionNow(state, name), since(state, "questions", mark).of(new Set([name]))];
      }),
    figuresOf(state, kept.determination).map(({ from }) => figurePin(state, from)),
    piecesGone(state, kept.determination, () => true).map(({ piece }) => piece),
    namesOf(flagEvents(state, kept.determination)),
    namesOf(flagsTold(eyes, kept.determination)),
  ];
}
/** Of one part of its harm: only that it is flagged, or that its figure is not what it was. A part recorded or revised
 *  thus changes nothing. */
function partNow(eyes: Eyes, { consequence }: ConsequenceKept): readonly unknown[] {
  const { state } = eyes;
  const moved = figuresOf(state, consequence).flatMap(({ from, pin }) => {
    const now = figurePin(state, from);
    return now === pin ? [] : [["figure", consequence, now]];
  });
  const flags = namesOf(flagEvents(state, consequence));
  const told = namesOf(flagsTold(eyes, consequence));
  return [...moved, ...(flags.length === 0 ? [] : [["flag", consequence, flags, told]])];
}
const SHORT = 24;
// canon:343836 — A write over a stale base is never silently applied
export const seenOf: SeenOf = (eyes, kept) => {
  const { state } = eyes;
  const stamp = (what: unknown): string => state.sealed(kept.determination, json(what)).slice(0, SHORT);
  const harm = harmReadUnder(state, kept).flatMap((part) => partNow(eyes, part));
  return [stamp(ownNow(eyes, kept)), ...harm.map(stamp).sort()].join(".") as C.DeterminationSeen;
};
/** A stamp holds where its own part reads the same and nothing stands of the harm now that didn't then. So a part that
 *  was revised since moves nothing, though what had moved under it was in the stamp. */
export const seenHolds: SeenHolds = (eyes, kept, seen) => {
  const [own, ...harm] = seenOf(eyes, kept).split(".");
  const [ownThen, ...harmThen] = seen.split(".");
  return own === ownThen && harm.every((one) => harmThen.includes(one));
};
