// What tells somebody that a member chose here from another of their name: asked anew for each reader, and never kept with
// what they were chosen for.

import { askChosen, type Chosen, chosenApart, labelSaid } from "@civicsmith/ui-apart";
import { type Ask, each, look, type Reading, said, type View } from "@civicsmith/ui-shell";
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
/** Whether that says of an office who holds it. */
export function tellsHolder(readings: ApartRead, id: string): boolean {
  const reading = readings[`apart:${id}`];
  const others = reading?.is === "read" ? reading.value.others : null;
  return (
    others?.is === "read" &&
    others.value.shared &&
    others.value.who?.is === "read" &&
    others.value.who.value.given.of === "office"
  );
}
/** Says it of one that the record names and that is still to be chosen: also that it is still being read, so that nobody is
 *  taken for the only one of a name before that is known. */
export const apartOffered = (reading: Reading<Chosen> | undefined): View | null =>
  reading?.is === "waiting" || (reading?.is === "read" && reading.value.others.is === "waiting")
    ? said("screen.subject.who-waiting")
    : chosenApart(reading, labelSaid);

/** The offices that the record suggests for something, each with what tells it from another of its name. */
export type SuggestedApart = { readonly given: Answer<"suggestOffices">; readonly each: readonly Reading<Chosen>[] };
export const askSuggestedApart = (about: string, now: () => number): Ask<SuggestedApart> =>
  each(look(OPS.suggestOffices, { about }), ({ offices }) =>
    offices.map(({ office }) => askChosen(String(office), now)),
  );
/** Says it of the one that stands in this place among them. */
export const suggestedApart = (reading: Reading<SuggestedApart | undefined> | undefined, nth: number): View | null =>
  apartOffered(reading?.is === "read" ? reading.value?.each[nth] : reading);

/** What a project's determinations are offered with where one is chosen: each office that they judge, once, with what tells
 *  it from another of its name. */
export type DeterminedApart = { readonly given: Answer<"determinations">; readonly each: readonly Reading<Chosen>[] };
const officesOf = ({ items }: Answer<"determinations">): readonly string[] => [
  ...new Set(items.map(({ act }) => String(act.office))),
];
/** How many are offered at once, as `determined` of each of these screens has them. */
const OFFERED = 200;
export const askDeterminedApart = (project: string | null, now: () => number): Ask<DeterminedApart> =>
  each(
    look(OPS.determinations, {
      ...{ project, event: null, office: null, norm: null, finding: null, outcome: null },
      ...{ superseded: false, after: null, limit: OFFERED },
    }),
    (found) => officesOf(found).map((office) => askChosen(office, now)),
  );
/** Says it of the office that one of them judges. */
export function determinedApart(
  reading: Reading<DeterminedApart | undefined> | undefined,
  office: string,
): View | null {
  if (reading?.is !== "read") return apartOffered(reading);
  return reading.value === undefined
    ? null
    : apartOffered(reading.value.each[officesOf(reading.value.given).indexOf(office)]);
}
