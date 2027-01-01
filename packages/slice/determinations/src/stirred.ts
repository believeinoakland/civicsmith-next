// What stirred under a determination since a member last looked, which leaves it as it stands; and the stamp of how it read
// then. A thing that moved is told only to a call that may hear of it, and of any other nothing is said.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { answersName, answersStirred, heldFor, readFor } from "./answers.ts";
import { normChanges } from "./changed.ts";
import { pieceKey } from "./evidence.ts";
import { type Eyes, wholeEyes } from "./eyes.ts";
import { figureNow, figurePin } from "./figures.ts";
import { findingNow } from "./findings.ts";
import { flagEvents, flagsTold, isOfTime } from "./flags.ts";
import type { SeenHolds, SeenOf, StirredShown } from "./forms.ts";
import { type DeterminationKept, figuresPinned, latestLook, restsAt, stoodOf } from "./kept.ts";
import { normThenWhole } from "./norms.ts";
import {
  type CausesRead,
  conclusionNow,
  isReopened,
  type QuestionPin,
  type UnderQuestions,
  underQuestions,
} from "./questions.ts";
import { unnoted } from "./removed.ts";
import { goneIn } from "./shown.ts";
import { eventNow, findingKey } from "./spelling.ts";
import { eventReads, pinIn, pinOf, standingOf } from "./standing.ts";
import type { State } from "./state.ts";
import { IN_COPY } from "./tables.ts";

const json = (value: unknown): string => canonicalJson(value as JsonValue);

// ---- one thing at a time, as a call is told it ----

/** The pieces a record names that are gone from the newest copy of their document that a reader sees, each with the
 *  copies by which they are told so (`goneIn`). */
function piecesGone(state: State, about: string, sees: (document: string) => boolean): readonly string[] {
  const compared = state.rows(sql`SELECT DISTINCT document, address FROM ${IN_COPY} WHERE about = ${about}`);
  return compared
    .map(({ document, address }) => pieceKey({ document: String(document), address: String(address) }))
    .map((piece) => ({ piece, copies: goneIn(state, about, piece, sees) }))
    .flatMap(({ piece, copies }) => (copies.length === 0 ? [] : [json([piece, copies])]))
    .sort();
}
const piecesTold = (eyes: Eyes, about: string): readonly string[] =>
  piecesGone(eyes.state, about, (document) => eyes.sees(document));
const piecesShown = (eyes: Eyes, about: string): boolean => piecesTold(eyes, about).length > 0;
/** Whether a figure that a record names moved, as the call sees it. Of one that moved unseen nothing is told. */
const figuresMoved = (eyes: Eyes, about: string): boolean =>
  figuresPinned(eyes.state, about).some(({ from, pin }) => {
    const now = figureNow(eyes, from, pin);
    return now.ok && now.value.moved;
  });

/** Each question of a finding of ours that a determination rests on, as it is pinned. */
const questionsPinned = (state: State, kept: DeterminationKept): ReadonlyMap<string, QuestionPin> =>
  new Map(
    (stoodOf(state, kept.determination)?.pins ?? [])
      .filter(({ what }) => what === "question")
      .map(({ name, pin }) => [name, pinIn<QuestionPin>(pin)]),
  );
/** Those of them whose causes a call is told of. */
export const questionsSeen = (eyes: Eyes, kept: DeterminationKept): readonly string[] =>
  [...questionsPinned(eyes.state, kept).keys()].filter((question) => eyes.sees(question));
/** What a call is told that stands under those, by the causes it was given of them (`causesRead`). */
export const underPins = (eyes: Eyes, kept: DeterminationKept, read: CausesRead): UnderQuestions =>
  underQuestions(eyes, questionsPinned(eyes.state, kept), read);

/** What of the evidence before its norms moved, but of an act whose event the call doesn't see. */
function evidenceMoved(eyes: Eyes, kept: DeterminationKept): readonly C.Stirred[] {
  const { state, ctx } = eyes;
  if (!eyes.sees(eventNow(state, kept.event))) return [];
  const pins = stoodOf(state, kept.determination)?.pins ?? [];
  const norms = kept.norms.filter(({ norm }) => eyes.sees(norm));
  return readFor(state, ctx, kept, norms).flatMap((read, at) => {
    const one = norms[at];
    return one === undefined ? [] : answersStirred(read, pinOf(pins, "answers", answersName(one)));
  });
}

// ---- all of it ----

const ORDER: readonly C.Stirred[] = Object.freeze([
  "finding_reopened",
  "newer_edition_same",
  "newer_edition_otherwise",
  "newer_edition_without",
  "norm_reads_otherwise",
  "event_moved",
  "piece_moved",
  "figure_moved",
  "flagged",
  "outcome_moved",
  "list_corrected",
  "held_unread",
]);
/** Each is told by the sight of what moved, and nothing says that another may have: what is withheld is said of what the
 *  determination names, whether or not that moved. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const stirredShown: StirredShown = (eyes, kept, under) => {
  const { state } = eyes;
  const look = latestLook(state, kept.determination);
  const told = new Set<C.Stirred>();
  for (const [question, pin] of questionsPinned(state, kept))
    if (isReopened(eyes, question, pin) || (under.get(question) ?? []).length > 0) told.add("finding_reopened");
  for (const { pin } of restsAt(state, look.act)) {
    const { named, newer } = findingNow(state, pin);
    if (newer !== null && eyes.sees(named.finding)) told.add(newer);
  }
  if (normChanges(eyes, kept).size > 0) told.add("norm_reads_otherwise");
  for (const one of evidenceMoved(eyes, kept)) told.add(one);
  if (piecesShown(eyes, kept.determination)) told.add("piece_moved");
  if (figuresMoved(eyes, kept.determination)) told.add("figure_moved");
  // The one event that a determination cites is the act's own.
  for (const one of flagsTold(eyes, kept.determination)) told.add(isOfTime(one) ? "event_moved" : "flagged");
  for (const one of state.effects?.stirred(eyes.ctx, kept.determination) ?? []) told.add(one);
  return ORDER.filter((one) => told.has(one));
};

// ---- how it read, as a stamp ----

const namesOf = (events: readonly { readonly name: string }[]): readonly string[] => events.map(({ name }) => name);
/** Of its own: the last look, how it stands and by what, every fact that a look pins as it is now, and all that was
 *  changed or flagged since, by name; and which of that these eyes are told of. */
function ownNow(eyes: Eyes, kept: DeterminationKept): readonly unknown[] {
  const { state } = eyes;
  const look = latestLook(state, kept.determination);
  const standing = standingOf(state, kept);
  return [
    look.act,
    standing.is === "undetermined"
      ? standing.causes.map((cause) => [cause.because, findingKey(cause.finding)])
      : standing,
    restsAt(state, look.act).map(({ pin }) => {
      const { named, newer } = findingNow(state, pin);
      return [findingKey(named), newer];
    }),
    kept.norms.map((norm) => {
      const then = normThenWhole(state, eyes.ctx, kept, norm);
      return then === null ? null : { inForce: unnoted(then.inForce), binds: unnoted(then.binds) };
    }),
    heldFor(state, kept, kept.norms, eyes.ctx).map((one) => one?.mark ?? null),
    [...normChanges(wholeEyes(state, kept.project), kept).values()],
    [...normChanges(eyes, kept).values()],
    eventReads(state, kept.event),
    [...questionsPinned(state, kept).keys()].map((question) => conclusionNow(state, question)),
    figuresPinned(state, kept.determination).map(({ from }) => figurePin(state, from)),
    piecesGone(state, kept.determination, () => true),
    piecesTold(eyes, kept.determination),
    namesOf(flagEvents(state, kept.determination)),
    namesOf(flagsTold(eyes, kept.determination)),
  ];
}
const SHORT = 24;
// canon:343836 — A write over a stale base is never silently applied
export const seenOf: SeenOf = (eyes, kept, under) => {
  const { state } = eyes;
  const sealed = (what: string): string => state.sealed(kept.determination, what).slice(0, SHORT);
  const stamp = (what: unknown): string => sealed(json(what));
  const harm = state.effects?.moved(eyes.ctx, kept.determination) ?? [];
  const told = [...under].map(([question, causes]) => [question, [...causes].sort()]).sort();
  return [stamp(ownNow(eyes, kept)), stamp(told), ...harm.map(sealed).sort()].join(".") as C.DeterminationSeen;
};
/** A stamp holds where its own part reads the same and nothing stands of the harm now that didn't then. So a part that
 *  was revised since moves nothing, though what had moved under it was in the stamp. */
export const seenHolds: SeenHolds = (eyes, kept, seen, under) => {
  const [own, told, ...harm] = seenOf(eyes, kept, under ?? new Map()).split(".");
  const [ownThen, toldThen, ...harmThen] = seen.split(".");
  return own === ownThen && (under === null || told === toldThen) && harm.every((one) => harmThen.includes(one));
};
