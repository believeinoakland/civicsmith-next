// Those whom one event names, on its own page: what tells each from another of the same name; and, of whoever took part,
// whether the words cited for it have one of their names. Neither says who is meant: the words stand there to be read.

import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { Attestation, Event, EventPutRight } from "@civicsmith/substrate-time";
import { askChosen, type Chosen, chosenApart } from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  layout,
  type Reading,
  said,
  taken,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Whom } from "./choosing.ts";
import {
  askWordsOf,
  atTimes,
  entitiesOf,
  entityNamed,
  gapless,
  isOnePlace,
  type Named,
  note,
  type Words,
  wordsSaid,
} from "./parts.ts";
import { nameDoubt } from "./person-same.ts";
import type { TimelineView } from "./timeline-page.ts";

/** What is asked beside an event because of whom it names: what tells each apart, and the words of the passages cited. */
export type Told = { readonly apart: Chosen } | { readonly words: Words };
/** An answer with what came of each, in the order asked; not there where nothing was asked. */
export type WithTold<T> = Named<T> & { readonly beside?: readonly Reading<Told>[] };

/** The most of those an event names who are told apart at once. */
export const NAMED_MOST = 20;
/** Everybody whom a member put right in who took part: who was named, and who is now. */
export const correctedIn = ({ participants }: Pick<EventPutRight, "participants">): readonly string[] => [
  ...new Set(
    participants.flatMap(({ was, now }) => [String(was.entity), ...(now === null ? [] : [String(now.entity)])]),
  ),
];
/** The passages that sources cite, each with its source; the whole of a document has no words of its own here. */
const citedBy = (attestations: readonly Attestation[]) =>
  attestations.flatMap(({ id, by }): readonly (readonly [string, CitedPassage])[] =>
    "passage" in by && by.passage !== null && by.passage.extent.kind !== "document" ? [[id, by.passage]] : [],
  );
/** The sources by which somebody took part. */
const ofPart = ({ attestations, participants }: Event): readonly Attestation[] =>
  attestations.filter(({ id }) => participants.some(({ attestation }) => attestation === id));

// canon:b2hfhj — There is one entity per person across every role and every source
export const askApartOf = (ids: readonly string[], now: () => number): readonly Ask<Told>[] =>
  ids.slice(0, NAMED_MOST).map((id) => taken(askChosen(id, now), (apart): Told => ({ apart })));
export const askWordsBehind = (attestations: readonly Attestation[]): readonly Ask<Told>[] =>
  citedBy(attestations).map(([, passage]) => taken(askWordsOf(passage), (words): Told => ({ words })));
export const askOfEvent = (event: Event, now: () => number): readonly Ask<Told>[] => [
  ...askApartOf(entitiesOf(event), now),
  ...askWordsBehind(ofPart(event)),
];

/** What came of one of them, by its place among what was asked; `undefined` where it wasn't. */
const apartAt = ({ beside }: WithTold<unknown>, ids: readonly string[], id: string): Reading<Chosen> | undefined => {
  const nth = ids.slice(0, NAMED_MOST).indexOf(id);
  const reading = nth === -1 ? undefined : beside?.[nth];
  if (reading?.is !== "read") return reading;
  return "apart" in reading.value ? { is: "read", value: reading.value.apart } : undefined;
};
const wordsAt = (
  { beside }: WithTold<unknown>,
  before: number,
  attestations: readonly Attestation[],
  id: string,
): Reading<Words> | undefined => {
  const nth = citedBy(attestations).findIndex(([source]) => source === id);
  const reading = nth === -1 ? undefined : beside?.[before + nth];
  if (reading?.is !== "read") return reading;
  return "words" in reading.value ? { is: "read", value: reading.value.words } : undefined;
};

// ---- whether the words cited have a name ----

const PLAIN: Readonly<Record<string, string>> = {
  ...{ ß: "ss", æ: "ae", œ: "oe", ø: "o", đ: "d", ð: "d", ł: "l", þ: "th", ı: "i" },
};
const AS_TWO: Readonly<Record<string, string>> = { ä: "ae", ö: "oe", ü: "ue", ø: "oe", å: "aa" };
const unmarked = (words: string): string =>
  words
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/[ßæœøđðłþı]/gu, (letter) => PLAIN[letter] ?? letter);
/** The ways in which one paper or another writes a word: "Müller" as "Muller" or as "Mueller". */
const WAYS = [
  unmarked,
  (words: string): string =>
    unmarked(
      words
        .normalize("NFC")
        .toLowerCase()
        .replace(/[äöüøå]/gu, (letter) => AS_TWO[letter] ?? letter),
    ),
];
const LATIN = /\p{Script=Latin}/u;
const OTHER = /(?=\p{L})[^\p{Script=Latin}\p{Script=Common}]/u;
const isOtherScript = (text: string, name: string): boolean =>
  (LATIN.test(name) && OTHER.test(text)) || (OTHER.test(name) && LATIN.test(text));

/** Words of a name that name nobody, in whatever letters they are written: what joins others, a title, what tells a son
 *  from his father, and the form of a company. */
const NOBODYS: ReadonlySet<string> = new Set(
  "of the and for de mr mrs ms miss mx dr prof rev jr sr ii iii iv inc llc ltd corp plc gmbh".split(" "),
);
/** The words of a name that may tell whose it is: none of those, and no short one in small letters beside capitals, as
 *  "van" in "Ludwig van Beethoven". */
const tellingIn = (name: string): readonly string[] =>
  name
    .normalize("NFC")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word.length > 1 && !NOBODYS.has(word.toLowerCase()))
    .filter((word) => !(/\p{Lu}/u.test(name) && /^\p{Ll}{1,3}$/u.test(word)));
const SHORT = /^[\p{Script=Latin}\p{N}]{1,3}$/u;
const NUMBER = /^\p{N}+$/u;
/** Whether a word of a name stands in a text, one way of writing both. A short one within a longer, as "Ann" in "planned",
 *  and a number, which may be a day's, can't be told. */
function standsIn(text: string, word: string): boolean | null {
  if (!text.replace(/[^\p{L}\p{N}]+/gu, "").includes(word)) return false;
  if (NUMBER.test(word)) return null;
  return !SHORT.test(word) || text.split(/[^\p{L}\p{N}]+/u).includes(word) ? true : null;
}

/** Whether the words at a passage have any of somebody's names. `false` only where none of the words that tell whose a name
 *  is is there, and the passage was read whole, by no machine, in the script of each name; `null` where that can't be
 *  told. One such word is enough for `true`, since it may be them. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasAName({ items: [unit] }: Words, { extent }: CitedPassage, names: readonly string[]): boolean | null {
  if (unit === undefined) return null;
  const words = `${unit.lead} ${unit.text}`;
  const found = names.flatMap((name): readonly (boolean | null)[] => {
    const telling = tellingIn(name);
    return [
      ...(telling.length === 0 || isOtherScript(words, name) ? [null] : []),
      ...WAYS.flatMap((way) => telling.map((word) => standsIn(way(words), way(word)))),
    ];
  });
  if (found.includes(true)) return true;
  const isWhole = isOnePlace(unit.place, extent) && !unit.machineRead;
  return !isWhole || found.length === 0 || found.includes(null) ? null : false;
}

/** The same of a source, by the words that came: `undefined` where nothing is to be said, since it cites no words or not
 *  everything has come yet; `names` are `null` where they could not be read. */
function namedBy(
  { by }: Attestation,
  words: Reading<Words> | undefined,
  names: readonly string[] | null | undefined,
): boolean | null | undefined {
  if (names === undefined || !("passage" in by)) return undefined;
  if (by.passage === null || by.passage.extent.kind === "document") return null;
  if (words === undefined || words.is === "waiting") return undefined;
  return words.is !== "read" || names === null ? null : hasAName(words.value, by.passage, names);
}

// ---- as it is shown ----

/** That more are named than are told apart, where they are. */
export const moreNamed = (ids: readonly string[]): ViewPart =>
  ids.length > NAMED_MOST ? note({ key: "screen.timeline.named-some", values: { count: String(NAMED_MOST) } }) : null;

/** What tells one named in what was put right from another of the name. */
export const apartOfCorrected = (right: WithTold<EventPutRight>, id: string): ViewPart =>
  small(chosenApart(apartAt(right, correctedIn(right.given), id)));
const small = (said: View | null): ViewPart => (said === null ? null : layout("small", said));

/** What is said beneath whoever took part: what tells them from another of the name; and, where the words cited have none
 *  of their names, those words and that, or that it can't be told. */
// canon:5hv5q1 — Add who took part and in what role: decided, signed, voted
export function toldOfPart(
  own: WithTold<Event>,
  { entity, attestation }: Event["participants"][number],
): readonly ViewPart[] {
  const ids = entitiesOf(own.given);
  const chosen = apartAt(own, ids, entity);
  const names =
    chosen === undefined || chosen.is === "waiting"
      ? undefined
      : chosen.is === "read"
        ? [chosen.value.entity.label, ...chosen.value.entity.aliases]
        : null;
  const source = own.given.attestations.find(({ id }) => id === attestation);
  const words = wordsAt(own, Math.min(ids.length, NAMED_MOST), ofPart(own.given), attestation);
  const has = source === undefined ? undefined : namedBy(source, words, names);
  return [
    small(chosenApart(chosen)),
    has === false && source !== undefined && "passage" in source.by && source.by.passage !== null
      ? wordsSaid(source.by.passage, words)
      : null,
    has === undefined ? null : nameDoubt(has),
  ];
}

/** What a form says of a source of an event, to choose from: its words, and, once somebody is chosen, whether they have one
 *  of their names. */
export function toldOfSource(behind: WithTold<Event>, source: Attestation, whom: Whom | null): readonly ViewPart[] {
  const words = wordsAt(behind, 0, behind.given.attestations, source.id);
  const has =
    whom === null
      ? undefined
      : namedBy(source, words, whom.aliases === undefined ? null : [whom.label, ...whom.aliases]);
  return [
    behind.beside !== undefined && "passage" in source.by && source.by.passage !== null
      ? wordsSaid(source.by.passage, words)
      : null,
    has === undefined ? null : nameDoubt(has),
  ];
}

/** Under the heading of an event's own page, a line for each one it concerned who shares a name, since the title tells them by
 *  the name alone; and that more are named than are told apart. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function concernedApart({ readings }: TimelineView): readonly ViewPart[] {
  const reading = atTimes(readings.own);
  if (reading?.is !== "read") return [];
  const own = reading.value;
  const ids = entitiesOf(own.given);
  const lines = [...new Set(own.given.concerns.map(String))].map((id): ViewPart => {
    const apart = chosenApart(apartAt(own, ids, id));
    return apart === null
      ? null
      : layout(
          "small",
          together(said("screen.matter.concerning"), gapless, entityNamed(own.names, id), called(": "), apart),
        );
  });
  return [...lines, moreNamed(ids)];
}
