// What moves a document's work from outside: it came into use or went out of it, its bytes were altered, or it turned out
// to be a register's file. Two feeds tell it, each read by a position of its own; a change is done, and then marked.
import { type CaptureFeedPosition, factsChanged } from "@civicsmith/intake-capture";
import {
  type SafetyFeedPosition,
  soundSince,
  type UseChange,
  useChangesAfter,
  useOf,
} from "@civicsmith/intake-file-safety";
import { voidKind } from "@civicsmith/intake-interpretation";
import {
  type ReadingId,
  type TextHeld,
  type TextUntold,
  tellIndex,
  textsHeld,
  voidText,
} from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { settleRests } from "./calibrations.ts";
import { forgetLacks } from "./lacking.ts";
import { done, keep, type State } from "./state.ts";
import { logStopped, stopWork } from "./stopping.ts";
import { ordered } from "./values.ts";
import { beginAnew, comeBack, waitFirst, waitOut, workOn } from "./work.ts";

const USE = "use of files";
const FACTS = "facts of documents";
const BATCH = 50;
/** So many batches are taken at once, that a long feed does not keep the readings waiting. */
const BATCHES = 20;

export type HowHeld = TextHeld["stands"] | TextUntold;
/** How a document's text is held, `null` for a document that is not. */
export function howHeld(state: State, ctx: CallContext, document: Id<string>): HowHeld | null {
  const [held] = textsHeld(state.given.text, ctx, [document]);
  if (held === undefined || held === null) return null;
  return typeof held === "string" ? held : held.stands;
}
function readingTold(state: State, ctx: CallContext, document: Id<string>): ReadingId | null {
  const [held] = textsHeld(state.given.text, ctx, [document]);
  return typeof held === "object" && held !== null ? held.reading.reading : null;
}
export function isInUse(state: State, ctx: CallContext, document: Id<string>): boolean {
  const use = useOf(state.given.safety, ctx, document, null);
  return use.ok && use.value.use === "released";
}

function clear(state: State, tx: Transaction, document: Id<string>): void {
  voidText(state.given.landing, tx, document);
  voidKind(state.given.kinds, tx, document);
  settleRests(tx, document, null);
  forgetLacks(tx, document);
}
/** Clears the text of a document that is a register's file, and ends its work: nothing of it is read. */
// canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
export function clearRegister(state: State, tx: Transaction, ctx: CallContext, document: Id<string>): void {
  clear(state, tx, document);
  stopWork(state, tx, ctx, document);
}
/** Clears what was read of a document whose bytes were altered: nobody can tell which bytes that was read of. What was
 *  asked of all of it, or of its pages, goes on as one for the whole once the document is in use; what was asked of its
 *  pictures or of a model stopped short. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function clearAltered(state: State, tx: Transaction, ctx: CallContext, document: Id<string>): void {
  clear(state, tx, document);
  const work = workOn(state, document);
  if (work?.what === "whole" || work?.what === "pages") {
    logStopped(state, tx, ctx, work);
    beginAnew(state, tx, document, "whole");
  } else stopWork(state, tx, ctx, document);
  // Back in use by now, it has no change to come that would say so.
  if (isInUse(state, ctx, document)) {
    waitFirst(state, tx, document, state.now());
    comeBack(state, tx, document);
  } else waitOut(tx, document);
}
/** Whether what was read of a document that answers as one of which nothing is read may be of other bytes than those it
 *  has now: all of it, but where a reading was begun since they were found sound, or a first one waits, which waits
 *  only where nothing was read or it was cleared. */
export function isOfOtherBytes(state: State, document: Id<string>): boolean {
  const sound = soundSince(state.given.safety, document, null);
  if (sound === null) return false;
  const work = workOn(state, document);
  if (work === null) return true;
  if (work.began === null) return work.what !== "first";
  return Date.parse(work.began) <= Date.parse(sound);
}

function cameBack(state: State, tx: Transaction, ctx: CallContext, document: Id<string>, change: UseChange): void {
  const held = howHeld(state, ctx, document);
  if (held === null || held === "no_capture") return;
  if (held === "register_rows") return clearRegister(state, tx, ctx, document);
  // In a copy put back the first change of a document finds what a reading that was lost rested on.
  const work = workOn(state, document);
  if (work === null || work.what === "left") settleRests(tx, document, readingTold(state, ctx, document));
  // Altered while something else already held it out, it had no change of its own.
  if (held === "waiting" && isOfOtherBytes(state, document)) return clearAltered(state, tx, ctx, document);
  if (held === "waiting") waitFirst(state, tx, document, ordered(change.at));
  comeBack(state, tx, document);
}

function followUse(state: State, ctx: CallContext, change: UseChange): void {
  state.transact(ctx, (tx) => {
    if (change.own) {
      const { document } = change;
      if (change.use === "withdrawn" && change.why === "file_altered") clearAltered(state, tx, ctx, document);
      else if (!isInUse(state, ctx, document)) waitOut(tx, document);
      else cameBack(state, tx, ctx, document, change);
      tellIndex(state.given.landing, tx, ctx, document);
    }
    keep(tx, USE, change.position);
    return done;
  });
}
function followFacts(state: State, ctx: CallContext, document: Id<string>, position: CaptureFeedPosition): void {
  state.transact(ctx, (tx) => {
    if (howHeld(state, ctx, document) === "register_rows") clearRegister(state, tx, ctx, document);
    keep(tx, FACTS, position);
    return done;
  });
}

const useAfter = (state: State): SafetyFeedPosition | null => {
  const held = state.kept(USE);
  return held === null ? null : (Number(held) as SafetyFeedPosition);
};
const factsAfter = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FACTS);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
export const hasNews = (state: State): boolean =>
  useChangesAfter(state.given.safety, useAfter(state), 1).changes.length > 0 ||
  factsChanged(state.given.capturing, factsAfter(state), 1).changed.length > 0;

export function follow(state: State, ctx: CallContext): void {
  for (let n = 0; n < BATCHES; n += 1) {
    const { changes } = useChangesAfter(state.given.safety, useAfter(state), BATCH);
    for (const change of changes) followUse(state, ctx, change);
    const { changed } = factsChanged(state.given.capturing, factsAfter(state), BATCH);
    for (const { document, position } of changed) followFacts(state, ctx, document, position);
    if (changes.length + changed.length === 0) return;
  }
}
