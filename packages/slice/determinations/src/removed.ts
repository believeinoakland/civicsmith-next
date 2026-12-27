// What a call is told went of what an answer here stands on: something read in a letter's old file, a passage of the letter
// having been removed. Who is told, and the day, were judged by the package beneath that gives each note; here notes are
// joined, handed on with the answer they came with, and left out of whatever is kept, sealed or compared, since a note is
// one call's.
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { eventOf } from "@civicsmith/substrate-time";
import type { Eyes } from "./eyes.ts";

/** The notes of several answers as those of one: one for each letter, by its id, with the last day. */
// canon:tnxf4b — The removal of cited material is never silent
export function notesOf(...each: readonly (readonly RemovedNote[] | undefined)[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of each.flatMap((notes) => notes ?? [])) {
    const held = last.get(note.document);
    if (held === undefined || held.on < note.on) last.set(note.document, note);
  }
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}
/** An answer as it is sealed or compared: without what went. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function unnoted<T extends { readonly removed?: unknown }>({ removed: _, ...answer }: T): Omit<T, "removed"> {
  return answer;
}
/** The notes as a reader is told them: whoever a published case alone let in hears of no letter that would tell of a
 *  source the case withholds. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const toldTo = (eyes: Pick<Eyes, "tellsOfSource">, notes: readonly RemovedNote[]): readonly RemovedNote[] =>
  notes.filter(({ document }) => !eyes.tellsOfSource(document));
/** The same of an answer that has notes; one that has none stays as it is. */
export const answerTo = <T extends { readonly removed?: readonly RemovedNote[] }>(
  eyes: Pick<Eyes, "tellsOfSource">,
  answer: T | null,
): T | null =>
  answer === null || (answer.removed ?? []).length === 0
    ? answer
    : { ...answer, removed: toldTo(eyes, answer.removed ?? []) };
/** What the call is told went of when an act happened and who took part in it. */
// canon:tnxf4b — The removal of cited material is never silent
export function eventGone(eyes: Eyes, event: string): readonly RemovedNote[] {
  const read = eventOf(eyes.state.given.time, eyes.ctx, event);
  return read.ok ? toldTo(eyes, notesOf(read.value.removed, read.value.participantsRemoved)) : [];
}
