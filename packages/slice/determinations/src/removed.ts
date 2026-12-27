// What a call is told went of what an answer here stands on: something read in a letter's old file, a passage of the letter
// having been removed. Who is told, and the day, were judged by the package beneath that gives each note; here notes are
// joined, handed on with the answer they came with, and left out of whatever is kept, sealed or compared, since a note is
// one call's.
import type { RemovedNote } from "@civicsmith/kernel-passages";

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
