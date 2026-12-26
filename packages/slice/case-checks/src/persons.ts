// Whom a case names. A person the record knows is found by any name it holds of them, wherever the case's own words
// stand; what a document says in words quoted from it is that document's.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import type { State } from "./state.ts";
import { textsOf, type Where } from "./texts.ts";

type Ctx = Parameters<typeof entitiesNamed>[1];
/** How many words a name has at most: in whatever case it is written, and where its first and last begin as a name does;
 *  and how many signs, in a script that sets no space between words. */
const NAME = { anyCase: 5, words: 12, signs: 12 } as const;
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
]);
/** Whether a text is the case's own words: not one of those fields, nor what a team is called, nor what is quoted of a
 *  standard. What the team has at stake it says itself. */
// canon:jvqnp3 — "Never name an individual except in official role" binds only Civicsmith's own voice and published surfaces
const isItsWords = (path: readonly string[]): boolean =>
  !path.some((field) => NOT_ITS_WORDS.has(field)) &&
  (path[0] === "stakes" || !path.includes("team")) &&
  !(path.at(-1) === "text" && path.includes("standard"));
/** A word by its letters alone, so that a possessive's ending, a hyphen and an apostrophe end one. */
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const UNSPACED =
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+$/u;
/** Whether a word begins as a name does: with a capital, or in a script that has none. */
const isNamely = (word: string): boolean =>
  /^\p{Lu}/u.test(word) || (/\p{L}/u.test(word) && word.toLowerCase() === word.toUpperCase());

/** Every run of words in a text that may be somebody's name, at each place the longest first. One word alone may be
 *  anything's, so it is one only where it begins as a name does. */
// canon:0pq0q9 — The check covers every place a case names someone
function* namesIn(text: string): Generator<string> {
  const words = [...text.matchAll(WORD)].map((found) => ({ word: found[0], at: found.index }));
  for (const [place, { word: first, at }] of words.entries()) {
    for (let many = NAME.words; many > 1; many--) {
      const last = words[place + many - 1];
      if (last === undefined || (many > NAME.anyCase && !(isNamely(first) && isNamely(last.word)))) continue;
      const end = last.at + last.word.length;
      const run = text.slice(at, end).replace(/\s+/g, " ");
      yield run;
      if (text[end] === ".") yield `${run}.`;
    }
    if (isNamely(first)) yield first;
    if (UNSPACED.test(first)) {
      const signs = [...first];
      for (let from = 0; from < signs.length; from++)
        for (let many = Math.min(NAME.signs, signs.length - from); many > 1; many--)
          yield signs.slice(from, from + many).join("");
    }
  }
}
const personsNamed = (state: State, ctx: Ctx, names: readonly string[]): readonly string[] =>
  entitiesNamed(state.given.entities, ctx, names).flatMap(({ id, kind }) => (kind === "person" ? [id] : []));
/** Each person the record holds under one of these names, with the first of the names that is theirs. */
function firstNamed(state: State, ctx: Ctx, names: readonly string[]): ReadonlyMap<string, string> {
  const named = new Map<string, string>();
  for (let from = 0; from < names.length; from += ASKED) {
    const page = names.slice(from, from + ASKED);
    for (const id of personsNamed(state, ctx, page)) {
      if (named.has(id)) continue;
      // The registry says whom it holds and not by which text, so the page is halved until one is left.
      let [low, high] = [0, page.length];
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (personsNamed(state, ctx, page.slice(low, middle)).includes(id)) high = middle;
        else low = middle;
      }
      named.set(id, page[low] ?? "");
    }
  }
  return named;
}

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
  const based = firstNamed(
    state,
    ctx,
    document.people.map(({ name }) => name),
  );
  return [...firstNamed(state, ctx, [...places.keys()])].flatMap(([id, name]) =>
    based.has(id) ? [] : [{ name, at: places.get(name) ?? {} }],
  );
}
