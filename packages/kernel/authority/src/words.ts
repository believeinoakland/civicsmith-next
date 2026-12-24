// The names of the words members wrote beside their acts, by which they are expunged: where they stand, and the entry.
import type { WordsExpunged, WordsId } from "../contract.ts";

/** Where words stand: an entry of a project's history, one of its marks, a request to join or its answer, or a
 *  request to leave. */
export type Place = "history" | "mark" | "request" | "answer" | "leave";

const NAME = /^(history|mark|request|answer|leave):(.+)$/;

/** What a reader is told of the words of an entry: their name while they are held, that they were expunged, or `null`
 *  where none were written. `gone` is not null once they were expunged. */
export const wordsIn = (place: Place, entry: string, held: unknown, gone: unknown): WordsId | WordsExpunged | null => {
  if ((held ?? null) !== null) return `${place}:${entry}` as WordsId;
  return (gone ?? null) === null ? null : "expunged";
};

/** The reason a carried vote is recorded with: the first still held, or that of the vote that carried it. An expunged one
 *  is empty or `null`. */
// canon:nf5aww — Ownership changes are recorded with the deciders and a reason
export const reasonHeld = (votes: readonly { readonly reason?: unknown }[], carrying: string): string =>
  votes.map((vote) => vote.reason).find((reason): reason is string => typeof reason === "string" && reason !== "") ??
  carrying;

/** Where the words a name stands for are, or `null` for a text that is no such name. */
export function placeOf(words: string): { readonly place: Place; readonly entry: string } | null {
  const [, place, entry] = NAME.exec(words) ?? [];
  return place === undefined || entry === undefined ? null : { place: place as Place, entry };
}
