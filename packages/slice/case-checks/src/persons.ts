// Whom a case names. A person the record knows is found by any name it holds of them, wherever the team's own words
// stand; what a document says in words quoted from it is that document's.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { nameFinder } from "@civicsmith/slice-case-drafts";
import { isMembersText } from "@civicsmith/slice-case-judging";
import { type Entity, entitiesNamed } from "@civicsmith/substrate-entities";
import type { Account } from "./observed.ts";
import type { State } from "./state.ts";
import { type TextAt, textsOf, type Where } from "./texts.ts";
import type { Telling } from "./told-as.ts";

type Ctx = Parameters<typeof entitiesNamed>[1];
/** How many words a name has at most; and how many signs, in a script that sets no space between words. */
const NAME = { words: 12, signs: 12 } as const;
/** How many names the registry is asked of at once. */
const ASKED = 1_000;
/** The fields of a case in which it doesn't name somebody by its own words: a member credited as they chose, those
 *  named with their basis, what is quoted from a document, and a side of a conflict among it. A claim that is such a side
 *  stands in the chain too, and is looked through there. */
const NOT_ITS_WORDS: ReadonlySet<string> = new Set([
  "people",
  "passages",
  "sides",
  "publisher",
  "statementWriter",
  "acknowledgments",
  "by",
  "acceptedBy",
]);
/** By which fields a member's signed account of a document is reached. */
const SIGNED_ACCOUNT = "attestations.signed.statement";
/** What the team itself says of a document: why it relies on one that nothing confirms, how a source it withholds knows,
 *  what shows a document genuine, why members released a file, and what a member signed of its capture. The rest is the
 *  document's own, or the record's. */
const SAID_OF_A_DOCUMENT: ReadonlySet<string> = new Set([
  "selfAttested.reason",
  "source.knows.words",
  "source.genuine.who",
  "source.genuine.how",
  "releases.reasons",
  SIGNED_ACCOUNT,
]);
/** Whether a text is the case's own words: not one of those fields, nor what a team is called, nor what is quoted of a
 *  standard. What the team has at stake it says itself. */
// canon:jvqnp3 — "Never name an individual except in official role" binds only Civicsmith's own voice and published surfaces
const isItsWords = (path: readonly string[]): boolean =>
  path[0] === "materials"
    ? SAID_OF_A_DOCUMENT.has(path.slice(1).join("."))
    : // Of a person named, the title they are told by, and why they are named beside their race or the like, are the owners'.
      path[0] === "people"
      ? path[1] === "beside" || path[1] === "title"
      : !path.some((field) => NOT_ITS_WORDS.has(field)) &&
        (path[0] === "stakes" || !path.includes("team")) &&
        !(path.at(-1) === "text" && path.includes("standard"));

/** The case's own words that no law, list or document says. Of a document, a standard and a rule they are what the one table
 *  over the type of a case calls a member's (`isMembersText`), which a new field doesn't compile without. Everywhere else
 *  they are all but what is named above as another's, so that a new field is read there. */
export const itsWords = (path: readonly string[]): boolean => {
  const [part, within] = path;
  if (isMembersText(path)) return true;
  if (part === "people") return within === "name" || within === "title";
  const isOfRecord =
    ["materials", "leftOut"].includes(part ?? "") ||
    // What the paper of a number is called, which stands there only where a title may.
    path.includes("numbersFrom") ||
    path.includes("standard") ||
    (part === "determinations" && (within === "rules" || within === "norms")) ||
    // What a document says to show an act undone.
    (part === "outcomes" && (within === "shows" || within === "dated"));
  return !isOfRecord && isItsWords(path);
};

/** Whether a text is a member's signed account of a document: their own words, which no owner can write otherwise. */
export const isSignedAccount = (path: readonly string[]): boolean => path.join(".") === `materials.${SIGNED_ACCOUNT}`;

/** The words in which a case may not give the name of somebody it tells of by title alone: the case's own, and nothing that
 *  a document, a list or a rule says, whatever part of the case that stands in, nor a member's signed account. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const mayNotName = (path: readonly string[]): boolean =>
  !isSignedAccount(path) && (isMembersText(path) || (isItsWords(path) && itsWords(path)));

// ---- how a name is written ----

/** A word by its letters alone, so that a possessive's ending, a hyphen and an apostrophe end one. */
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const UNSPACED =
  /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+$/u;
const isCapital = (word: string): boolean => /^[\p{Lu}\p{Lt}]/u.test(word);
/** Whether a word begins as a name does: with a capital, or in a script that has none, or, as Georgian, has them for
 *  headings alone. */
const isNamely = (word: string): boolean =>
  isCapital(word) ||
  /^\p{Script=Georgian}/u.test(word) ||
  (/\p{L}/u.test(word) && word.toLowerCase() === word.toUpperCase());
const wordsOf = (text: string): readonly string[] => text.match(WORD) ?? [];
/** A name's letters alone, by which two spellings of it are known for one, as the registry knows them: without case,
 *  spacing and punctuation. An accent tells two names apart, as it does there. */
const folded = (text: string): string =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

/** Whether a run of words is written as the registry writes a name: each word that begins there with a capital does here
 *  too. A spelling all in capitals, as a payroll has, says nothing of that, so its last word must. */
function isWrittenAs(run: string, name: string): boolean {
  const [words, its] = [wordsOf(run), wordsOf(name)];
  const isShouted = its.some(isCapital) && name === name.toUpperCase();
  if (isShouted || words.length !== its.length) return isNamely(words.at(-1) ?? "");
  return its.every((word, at) => !isCapital(word) || isCapital(words[at] ?? ""));
}

/** One run of words that may be somebody's name, where it stands in its text, and whether it can be a name as written. */
type Run = { readonly name: string; readonly from: number; readonly to: number; readonly counts: boolean };
/** Every run of words in a text that may be somebody's name, at each place the longest first: those that count, with a
 *  capital among them or in a script that has none; and, with `small`, every other of two words or more. One word alone
 *  may be anything's, so it is one only where it begins as a name does. */
// canon:0pq0q9 — The check covers every place a case names someone
function* runsIn(text: string, small: boolean): Generator<Run> {
  const words = [...text.matchAll(WORD)].map(({ 0: word, index }) => ({ word, at: index, isNamely: isNamely(word) }));
  for (const [place, first] of words.entries()) {
    const from = first.at;
    for (let many = NAME.words; many > 1; many--) {
      const last = words[place + many - 1];
      if (last === undefined) continue;
      const counts = words.slice(place, place + many).some((one) => one.isNamely);
      if (!small && !counts) continue;
      const to = last.at + last.word.length;
      const name = text.slice(from, to).replace(/\s+/g, " ");
      yield { name, from, to, counts };
      if (text[to] === ".") yield { name: `${name}.`, from, to, counts };
    }
    if (first.isNamely) yield { name: first.word, from, to: from + first.word.length, counts: true };
    if (UNSPACED.test(first.word)) {
      const signs = [...first.word];
      const starts = [from];
      for (const sign of signs) starts.push((starts.at(-1) ?? from) + sign.length);
      for (let begin = 0; begin < signs.length; begin++)
        for (let many = Math.min(NAME.signs, signs.length - begin); many > 1; many--)
          yield {
            name: signs.slice(begin, begin + many).join(""),
            from: starts[begin] ?? from,
            to: starts[begin + many] ?? from,
            counts: true,
          };
    }
  }
}

// ---- whom the registry knows by it ----

const personsNamed = (state: State, ctx: Ctx, names: readonly string[]): readonly Entity[] =>
  entitiesNamed(state.given.entities, ctx, names).filter(({ kind }) => kind === "person");
/** One person whom a run may mean, and whether it is written as the registry writes them. */
type Meant = { readonly id: string; readonly isWritten: boolean };
/** The runs among these that name a person the registry knows, each with whom it may mean. It is asked a page at a time,
 *  and nothing is kept of a run that names nobody. */
function namesKnown(state: State, ctx: Ctx, runs: Iterable<string>): ReadonlyMap<string, readonly Meant[]> {
  const known = new Map<string, readonly Meant[]>();
  const ask = (page: readonly string[]): void => {
    for (const { id, label, aliases } of page.length === 0 ? [] : personsNamed(state, ctx, page)) {
      const names = [label, ...aliases];
      for (const [run, its] of theirs(state, ctx, page, id, names)) {
        const isWritten = its.some((name) => isWrittenAs(run, name));
        known.set(run, [...(known.get(run) ?? []), { id, isWritten }]);
      }
    }
  };
  let page = new Set<string>();
  for (const run of runs) {
    if (known.has(run)) continue;
    page.add(run);
    if (page.size < ASKED) continue;
    ask([...page]);
    page = new Set();
  }
  ask([...page]);
  return known;
}

/** Which runs of a page are a person's, each with the names it spells. The registry says whom it holds and not by which
 *  text; where no spelling of theirs tells, each run is asked for by itself, so that nobody it found is passed over. */
function theirs(state: State, ctx: Ctx, page: readonly string[], id: string, names: readonly string[]) {
  const spelled = names.map((name) => ({ name, as: folded(name) }));
  const found = page.flatMap((run): (readonly [string, readonly string[]])[] => {
    const as = folded(run);
    const its = spelled.flatMap((one) => (one.as === as ? [one.name] : []));
    return its.length === 0 ? [] : [[run, its]];
  });
  if (found.length > 0) return found;
  return page
    .filter((run) => personsNamed(state, ctx, [run]).some((one) => one.id === id))
    .map((run) => [run, names] as const);
}

type Named = { readonly name: string; readonly at: Partial<Where> };
type Text = Pick<TextAt, "text" | "at">;
const observedTexts = (accounts: readonly Account[]): readonly Text[] =>
  accounts.flatMap(({ stated, words }) => (words === null ? [] : [{ text: words, at: { material: stated } }]));
/** Each person whom the case names in its own words, or a member in an observation it carries (`accounts`), once, where
 *  first, and not among those it gives a basis for: those whose name is written as the registry writes it, and, with
 *  `small`, those of whom it is written in no place so. A name that may mean several people is borne out where one of them
 *  is; and one within a longer name of somebody's is a part of that. */
function named(
  state: State,
  ctx: Ctx,
  document: CaseDocument,
  telling: Telling,
  accounts: readonly Account[],
  small: boolean,
) {
  const texts: readonly Text[] = [
    ...textsOf(document).filter(({ path }) => isItsWords(path)),
    ...observedTexts(accounts),
  ];
  const known = namesKnown(state, ctx, eachRun(texts, small));
  const based = new Set(basedIn(state, ctx, document));
  // Whom the draft tells of by title alone is looked for by itself (`toldInside`), by more spellings than the registry's.
  const titled = telling.titled();
  const written = new Map<string, Named>();
  const otherwise = new Map<string, Named>();
  if (known.size === 0) return { written, otherwise };
  for (const { text, at } of texts) {
    // The longest name so far: whatever begins within it and ends no later is a part of it.
    let whole = { from: -1, to: -1 };
    for (const { name, from, to, counts } of runsIn(text, small)) {
      const all = (known.get(name) ?? []).filter(({ id }) => !titled.has(id));
      const meant = all.map((one) => ({ ...one, isWritten: counts && one.isWritten }));
      const isPart = to < whole.to || (to === whole.to && from > whole.from);
      if (meant.length === 0 || isPart) continue;
      const isWritten = meant.some((one) => one.isWritten);
      if (isWritten && to > whole.to) whole = { from, to };
      if (meant.some(({ id }) => based.has(id))) continue;
      for (const { id, isWritten: is } of meant) {
        const found = is ? written : otherwise;
        if ((is || !isWritten) && !found.has(id)) found.set(id, { name, at });
      }
    }
  }
  return { written, otherwise };
}
function* eachRun(texts: readonly { readonly text: string }[], small: boolean): Generator<string> {
  for (const { text } of texts) for (const { name } of runsIn(text, small)) yield name;
}
/** Everyone the names may mean that the case gives a basis for. */
function basedIn(state: State, ctx: Ctx, { people }: CaseDocument): readonly string[] {
  const names = people.flatMap(({ name }) => name ?? []);
  const pages = Array.from({ length: Math.ceil(names.length / ASKED) }, (_, at) =>
    names.slice(at * ASKED, (at + 1) * ASKED),
  );
  return pages.flatMap((page) => personsNamed(state, ctx, page).map(({ id }) => id));
}

/** Each person whom the case names in its own words, or a member in an account that it carries, and not among those it
 *  gives a basis for, once, where first. Whoever is told of by title has one: an account that names them stands as it is,
 *  since no owner can write it otherwise, and its name is told in a notice (`smallNames`). */
// canon:0pq0q9 — The check covers every place a case names someone
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namedWithoutBasis = (
  state: State,
  ctx: Ctx,
  document: CaseDocument,
  telling: Telling,
  accounts: readonly Account[],
): readonly Named[] => [
  ...named(state, ctx, document, telling, accounts, false).written.values(),
  ...toldInside(document, telling),
];
/** Whether one of these texts has a name, or a word of one by itself, of whom the draft tells of by title alone. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function hasNameInside(telling: Telling, texts: readonly string[]): boolean {
  const finder = nameFinder(telling.names(), telling.given());
  return texts.some((text) => finder(text).length > 0);
}
/** Each person whom the draft tells of by title alone, once, where first the case's own words have a name of theirs, however
 *  it is written there and whether or not the record holds anybody by it. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
function toldInside(document: CaseDocument, telling: Telling): readonly Named[] {
  const anyOf = nameFinder(telling.names(), telling.given());
  const texts = textsOf(document).filter(
    ({ text, path }) => mayNotName(path) && anyOf(text).some(({ whole }) => whole),
  );
  if (texts.length === 0) return [];
  const found = telling.persons().flatMap((names) => {
    const finder = nameFinder(names, telling.given());
    for (const { text, at } of texts) {
      const first = finder(text).find(({ whole }) => whole);
      if (first !== undefined) return [{ name: text.slice(first.from, first.to), at }];
    }
    return [];
  });
  return [...new Map(found.map((one) => [JSON.stringify(one), one])).values()];
}
/** Each person whom the case may name in words that don't count as their name, as in small letters, and whom it names
 *  nowhere else: whether it does, a reader judges. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
export function smallNames(
  state: State,
  ctx: Ctx,
  document: CaseDocument,
  telling: Telling,
  accounts: readonly Account[],
): readonly Named[] {
  const { written, otherwise } = named(state, ctx, document, telling, accounts, true);
  return [
    ...[...otherwise].flatMap(([id, one]) => (written.has(id) ? [] : [one])),
    ...namesToJudge(document, telling, accounts),
  ];
}
/** Each word by itself, of a name of whom the case tells of by title alone, in every text of the case's own that has it, the
 *  title among them: it may be theirs, another's or no name, which only its owners can tell. In a member's account, signed
 *  or observed, the whole name too, which holds no case back there. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
function namesToJudge(document: CaseDocument, telling: Telling, accounts: readonly Account[]): readonly Named[] {
  const finder = nameFinder(telling.names(), telling.given());
  const namesIn = ({ text, at }: Text, isAccount: boolean): readonly Named[] => {
    const words = finder(text).flatMap(({ from, to, whole }) => (whole && !isAccount ? [] : [text.slice(from, to)]));
    return [...new Set(words)].map((name) => ({ name, at }));
  };
  const texts = textsOf(document);
  return [
    ...texts.filter(({ path }) => mayNotName(path)).flatMap((one) => namesIn(one, false)),
    ...texts.filter(({ path }) => isSignedAccount(path)).flatMap((one) => namesIn(one, true)),
    ...observedTexts(accounts).flatMap((one) => namesIn(one, true)),
  ];
}
