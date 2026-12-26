// Whom a case names. A person the record knows is found by any name it holds of them, wherever the case's own words
// stand; what a document says in words quoted from it is that document's.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type { State } from "./state.ts";
import { textsOf, type Where } from "./texts.ts";

type Ctx = Parameters<typeof entitiesNamed>[1];
/** How many words a name has at most, and at least: a single word may be anything's. */
const NAME_WORDS = { most: 5, least: 2 } as const;
/** How many names the registry is asked of at once. */
const ASKED = 1_000;
/** The fields of a case in which it doesn't name somebody by its own words: a member credited as they chose, those
 *  named with their basis, what is quoted from a document, a side of a conflict among it, and what a document says of
 *  itself. A claim that is such a side stands in the chain too, and is looked through there. */
const NOT_ITS_WORDS: ReadonlySet<string> = new Set([
  "people",
  "materials",
  "passages",
  "sides",
  "publisher",
  "statementWriter",
  "acknowledgments",
  "by",
  "acceptedBy",
  "team",
]);
/** Whether a text is the case's own words: not one of those fields, nor what is quoted of a standard. */
// canon:jvqnp3 — "Never name an individual except in official role" binds only Civicsmith's own voice and published surfaces
const isItsWords = (path: readonly string[]): boolean =>
  !path.some((field) => NOT_ITS_WORDS.has(field)) && !(path.at(-1) === "text" && path.includes("standard"));
const WORD = /[\p{L}\p{M}][\p{L}\p{M}'’-]*\.?/gu;
const isCapital = (word: string): boolean => /^\p{Lu}/u.test(word);

/** Every run of words in a text that may be somebody's name: it begins and ends with a capital letter's word. */
function namesIn(text: string): readonly string[] {
  const words = [...text.matchAll(WORD)].map((found) => ({ word: found[0], at: found.index }));
  return words.flatMap(({ word: first, at }, place) => {
    if (!isCapital(first)) return [];
    return words.slice(place + NAME_WORDS.least - 1, place + NAME_WORDS.most).flatMap(({ word: last, at: end }) => {
      const run = text.slice(at, end + last.length).replace(/\s+/g, " ");
      if (!isCapital(last)) return [];
      return last.endsWith(".") ? [run, run.slice(0, -1)] : [run];
    });
  });
}
const personsNamed = (state: State, ctx: Ctx, names: readonly string[]) =>
  Array.from({ length: Math.ceil(names.length / ASKED) }, (_, page) =>
    entitiesNamed(state.given.entities, ctx, names.slice(page * ASKED, (page + 1) * ASKED)),
  )
    .flat()
    .filter(({ kind }) => kind === "person");

/** Each person whom the case names in its own words and not among those it gives a basis for, once, where first. */
// canon:0pq0q9 — The check covers every place a case names someone
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
export function namedWithoutBasis(
  state: State,
  ctx: Ctx,
  document: CaseDocument,
): readonly { readonly name: string; readonly at: Partial<Where> }[] {
  const places = new Map<string, Partial<Where>>();
  for (const { text, at, path } of textsOf(document)) {
    if (!isItsWords(path)) continue;
    for (const name of namesIn(text)) if (!places.has(name)) places.set(name, at);
  }
  const based = new Set(
    personsNamed(
      state,
      ctx,
      document.people.map(({ name }) => name),
    ).map(({ id }) => id),
  );
  const wanting = new Set(
    personsNamed(state, ctx, [...places.keys()]).flatMap(({ id }) => (based.has(id) ? [] : [id])),
  );
  const found: { readonly name: string; readonly at: Partial<Where> }[] = [];
  for (const [name, at] of places) {
    if (wanting.size === 0) break;
    for (const { id } of personsNamed(state, ctx, [name])) if (wanting.delete(id)) found.push({ name, at });
  }
  return found;
}
