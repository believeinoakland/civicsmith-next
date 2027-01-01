// What tells somebody that a member chose here from another of their name: asked anew for each reader, and never kept with
// what they were chosen for.

import { askChosen, type Chosen, chosenApart, labelSaid } from "@civicsmith/ui-apart";
import { type Ask, each, look, type Reading, type View } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** Each of those chosen, by the id of the one it is of. */
export type ApartReads = { readonly [chosen: `apart:${string}`]: Chosen };
export type ApartRead = { readonly [K in keyof ApartReads]: Reading<ApartReads[K]> };

/** Asks it of each that is given; `null` in the place of one that nobody chose yet. */
export const askApart = (
  all: readonly ({ readonly id: string } | null)[],
  now: () => number,
): { readonly [K in keyof ApartReads]: Ask<ApartReads[K]> } =>
  Object.fromEntries(all.flatMap((one) => (one === null ? [] : [[`apart:${one.id}`, askChosen(one.id, now)]])));
/** Says it beside the name, in plain words, since a link would leave the form with what was written in it. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const apartHere = (readings: ApartRead, id: string): View | null =>
  chosenApart(readings[`apart:${id}`], labelSaid);

/** The offices that the record suggests for something, each with what tells it from another of its name. */
export type SuggestedApart = { readonly given: Answer<"suggestOffices">; readonly each: readonly Reading<Chosen>[] };
export const askSuggestedApart = (about: string, now: () => number): Ask<SuggestedApart> =>
  each(look(OPS.suggestOffices, { about }), ({ offices }) =>
    offices.map(({ office }) => askChosen(String(office), now)),
  );
/** Says it of the one that stands in this place among them. */
export const suggestedApart = (reading: Reading<SuggestedApart | undefined> | undefined, nth: number): View | null =>
  reading?.is === "read" ? chosenApart(reading.value?.each[nth], labelSaid) : null;
