// The contract of `edge/words`: every word Civicsmith says to a person, each under a key that never changes. Other
// packages answer codes; here each code a person can meet is bound to its words, so that one with none fails to compile
// or fails a test. A screen asks for a code's key and says it; a team's translations sit on the keys.
//
// It holds data and plain functions over it: no storage, no clock, no platform. Only the edge imports it.
//
// What a published case says in its own voice is no word of this list: it is a quote, kept by the package that writes
// the case (`fixedWords` of `slice/case-words`).
//
// Rule: what a page is sent. Everywhere but in a browser every word is here from the start. A program bundled for a
// browser (with the bundler's condition `browser`) begins with the words that somebody outside the team can meet on the
// pages open to them, and `bringWords` brings the rest, as a file of its own where the bundler writes several. What is
// asked for before then and may be among the rest is noted, and never passed over: what draws a page asks within
// `withWords`, which tells it to bring the rest and ask again. The words of the programs built apart (`CHECKER_WORDS`,
// `TEAM_COPY_WORDS`, `FEED_WORDS`, `BROWSER_TOOL_WORDS`, `LAWYERS_PAGE_WORDS`) are for whoever builds them: in a browser,
// reading one of the five throws.

import type { RecipePart, TableRecipe } from "@civicsmith/found-ai-jobs";
import type { LawyersPageWords } from "@civicsmith/found-lawyer-file";
import type { Branded } from "@civicsmith/kernel-grammar";
import type { ItemKindDescription } from "@civicsmith/kernel-notice";
import type { OpDescription, OutsideBound, RefusalFact } from "@civicsmith/kernel-ops";
import type { FeedWords } from "@civicsmith/slice-public-read";
import type { ToolWords } from "@civicsmith/tool-browser-capture";
import type { CheckerWords } from "@civicsmith/tool-case-checker";
import type { TeamCopyWords } from "@civicsmith/tool-team-copy";
import { BROWSER_TOOL, CHECKER, FEED, LAWYERS_PAGE, TEAM_COPY } from "#programs";
import type { Vocabulary } from "./src/bind.ts";
import {
  actWords as actWordsImpl,
  codeWord as codeWordImpl,
  foreignCodeWord as foreignCodeWordImpl,
  itemKindWords as itemKindWordsImpl,
  refusalWords as refusalWordsImpl,
} from "./src/keys.ts";
import {
  bringWords as bringWordsImpl,
  placeholdersOf as placeholdersOfImpl,
  withWords as withWordsImpl,
} from "./src/list.ts";
import { recipeWords as recipeWordsImpl } from "./src/recipe-words.ts";
import { removesForGood as removesForGoodImpl } from "./src/removes.ts";
import { findWord as findWordImpl, say as sayImpl, words as wordsImpl } from "./src/say.ts";
import type { VOCABULARIES } from "./src/words/codes/index.ts";
import type { MARKS } from "./src/words/marks.ts";
import type { REFUSALS } from "./src/words/refusals.ts";
import type { SCREEN_WORDS } from "./src/words/screens.ts";

// ---- a word ----

/** The key of a mark's name or meaning: `mark.gap.undetermined.name`. */
export type MarkKey = `mark.${keyof typeof MARKS}.${"name" | "means"}`;
/** The key of a sentence a screen draws that is no package's code: `screen.<id>.<part>`. */
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders
export type ScreenWordKey = keyof typeof SCREEN_WORDS;

/** A word's key: dotted, naming where the word belongs. A mark's and a screen's are written as they are; any other is
 *  answered by a function below. The forms: `weight.<rung>.name` and `.means`; `mark.<mark>.name` and `.means`;
 *  `<vocabulary>.<code>`; `refusal.<code>.says` and `.next`, or `refusal.<package>.<code>.…` where a package means
 *  something else by the code; `refusal.fact.<name>` for what a fact that a refusal tells is called; `act.<op's
 *  name>.label`, `.does` and, for its own recommendation, `.refused.<code>`; `item.<kind>.name` and
 *  `item.<kind>.says.<code>`; `checker.`, `team-copy.`, `feed.`, `browser-tool.` and `lawyers-page.` before a program's
 *  own key; and `screen.<id>.<part>`.
 *
 *  A key stays when its English changes, and when a package is changed or renames a type; a word that comes to mean
 *  something else takes a new key. */
// canon:cjpnjg — Word key
// canon:1jnh0h — A word keeps its key when its English changes, and a new word takes a new key
export type WordKey = MarkKey | ScreenWordKey | Branded<string, "WordKey">;

/** A word: its key; its English, `{name}` in it a placeholder; for a fixed term, a note on what it means, for whoever
 *  translates it, else `null`; and whether it is protected, so that a translation changed from the assistant's draft is
 *  recorded as changed. */
// canon:99egr2 — Each fixed term carries a note on what it means, and renaming words within a language is not offered
// canon:3t497w — A protected word changed from the assistant's draft is recorded as changed and waits on nobody
// canon:pegcmp — Placeholder
export type Word = {
  readonly key: WordKey;
  readonly en: string;
  readonly note: string | null;
  readonly protected: boolean;
};

/** Returns every word, in an order that changes only as words are added: what a translation page lists. Those that have
 *  come, in a page that has not all (rule: what a page is sent). */
// canon:hhvaht — The interface's words live in one place, each with a stable key
// canon:0f6gbg — Members granted a language get a page of every interface word beside the team's language, with gaps marked
export const words: () => readonly Word[] = wordsImpl;

/** Takes a key from outside, and returns its word, or `null` where the list has none (rule: what a page is sent). */
export const findWord: (key: string) => Word | null = findWordImpl;

/** Takes a text and returns the names of its placeholders, each once, in the order they stand. */
// canon:pegcmp — Placeholder
export const placeholdersOf: (text: string) => readonly string[] = placeholdersOfImpl;

// ---- saying it ----

/** The values a word's placeholders take, by name. One may itself be something said, as the reason in "Undetermined,
 *  because {reason}": it is said in the same language. `null` is no value, for a caller that passes on an item's. */
export type WordValues = { readonly [name: string]: string | number | boolean | null | Said };
/** A word to say, and its values. */
export type Said = { readonly key: WordKey; readonly values?: WordValues };
/** A language's words, as the member chose it: takes a key and returns its translation, or `null` where there is none. */
export type Translated = (key: WordKey) => string | null;

/** Takes a word to say and the language's words (none for English), and returns the sentence, every placeholder filled.
 *  A word with no translation, a blank one, or one that names a placeholder the English has not, is said in English:
 *  a sentence is never blank and never has a gap. A value is put in as it is given, a placeholder in it left alone;
 *  whoever draws the sentence escapes it. A key the list has not, or a placeholder with no value, is a defect, and
 *  throws, as a word does that has not come (rule: what a page is sent). Values beyond the placeholders are ignored. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
export const say: (said: WordKey | Said, translated?: Translated | null) => string = sayImpl;

// ---- the words a page has ----

/** Brings the words that have not come (rule: what a page is sent), and ends once every one is here: at once where they
 *  are. Fails where the browser can't get them, and may then be asked again. */
export const bringWords: () => Promise<void> = bringWordsImpl;

/** Takes what asks for words, such as the drawing of a page, runs it, and returns what it returned; or `null` where it
 *  asked for something that has not come (rule: what a page is sent), whatever it made of that: `bringWords`, and run it
 *  again. Where every word is here it is only run. For what is drawn while the rest can't be had, `refusalsByCode` lets a
 *  refusal whose words have not come be said by its code, as one is that has none (`refusalWords`). */
export const withWords: <T>(read: () => T, refusalsByCode?: boolean) => { readonly read: T } | null = withWordsImpl;

// ---- the words of codes ----

/** The name of a vocabulary: the words of the codes a person meets in one package's answers, by the package's folder
 *  name (`standing`); or of one type of it, where a code means something else there (`looks.frontier-channel`). */
export type VocabularyName = keyof typeof VOCABULARIES;
/** The codes a vocabulary has words for. */
export type CodeIn<V extends VocabularyName> =
  (typeof VOCABULARIES)[V] extends Vocabulary<infer Own, infer There> ? Own | There[keyof There][number] : never;

/** Takes a vocabulary and one of its codes, and returns the key of the code's words; for a fixed term, such as
 *  "Undetermined" or "Withheld", that of its mark. A code of a package that has none does not compile, and a screen that
 *  is given a value of a type with such a code finds out as it is written. A reason reads after "Undetermined, " or by
 *  itself: it begins with "because". A word may ask for a value (`placeholdersOf`), as "not binding on {body}" does.
 *  Asked before the word has come (rule: what a page is sent), it returns a key that leads to the word once it has. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const codeWord: <V extends VocabularyName>(vocabulary: V, code: CodeIn<V>) => WordKey = codeWordImpl;

/** Takes a package's name and a code its contract carries as text, such as the reason a document is held out of use
 *  (`heldFor`) or what a look met, and returns the key of its words in the package's own vocabulary, else that of the
 *  refusal so called; or `null` where the list has none (rule: what a page is sent). */
export const foreignCodeWord: (owner: OpDescription["owner"], code: string) => WordKey | null = foreignCodeWordImpl;

// ---- a refusal ----

/** Every code that an op, admission, the door or the public door of a package with code can refuse with. */
export type RefusalCode = keyof typeof REFUSALS;

/** A refusal, or one item's, as a screen has it: its code; the op that was refused, as its description names it and its
 *  owner, or `null` where none was found; and why, as `RefusedWhy` of `kernel/ops` has it, where it says so: the code a
 *  document is held out of use for, what a cited passage lies outside, what is wrong with the team's browser, and the
 *  facts it tells. The instant from which the same may be asked again is the screen's to show. */
export type Refused = {
  readonly code: string;
  readonly op?: Pick<OpDescription, "name" | "owner"> | null;
  readonly heldFor?: string | undefined;
  readonly outside?: OutsideBound | undefined;
  readonly browser?: string | undefined;
  readonly facts?: readonly RefusalFact[] | undefined;
};

/** What a member reads of a refusal: the standard sentence for its condition; in `facts` why, one to say for each thing
 *  told, as "Limit: 1000000": first why a document is held, what a passage lies outside, with the place given as a person
 *  counts it and the figure it is past, and what is wrong with the browser, then each fact in its order; what to do next or instead; and, for an act, that nothing was changed. The items a
 *  refusal names are shown with it, by whoever may see them. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
export type RefusalWords = {
  readonly says: Said;
  readonly facts: readonly Said[];
  readonly next: Said;
  readonly nothingWritten: WordKey;
};

/** Takes a refusal and returns its words: the sentence of its condition, or the owner's own where it means something else
 *  by the code than others do; and the act's own recommendation where it has one, else the condition's. One with no
 *  words, as a package newer than this list may answer, is said to be that, by its code, never hidden (rule: what a page
 *  is sent). A fact's name has the same words whatever op tells it; its code has those of the package the fact names as
 *  its owner, else of the op's: from that package's vocabulary of what the fact is called, where it has one
 *  (`case-checks.want`), else as `foreignCodeWord` gives them; its value is said as it is given. A name with no words is
 *  itself said, and so is a code with none, or whose words ask for a value, since a fact carries none beside its code. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const refusalWords: (refused: Refused) => RefusalWords = refusalWordsImpl;

// ---- an act, and an item ----

/** An act's words: its name, for a button or a list; and what it does, the warning before it where it is signed, final,
 *  irreversible or outward. */
export type ActWords = { readonly label: WordKey; readonly does: WordKey };

/** Takes an op's description and returns its words, or `null` for one that only reads, or that the list has none for
 *  (rule: what a page is sent). */
// canon:a7gkpc — What an act does is protected where the act is signed, terminal, irreversible or outward, since it is the warning before the act
export const actWords: (op: Pick<OpDescription, "name">) => ActWords | null = actWordsImpl;

/** Takes an op's description, and returns whether it removes something for good, and may leave a locked copy of it: then a
 *  screen asks whoever takes it whether that tells who a source is, whether or not a litigation hold stands. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removesForGood: (op: Pick<OpDescription, "name">) => boolean = removesForGoodImpl;

/** A kind of item's words: the kind's name, and the key of each code its items say, `null` for one with no words. The
 *  values an item gives with a code fill the sentence (`say`). */
export type ItemKindKeys = { readonly name: WordKey; readonly says: (code: string) => WordKey | null };

/** Takes a kind of item and returns its words, or `null` where the list has none (rule: what a page is sent). */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const itemKindWords: (kind: Pick<ItemKindDescription, "name" | "says">) => ItemKindKeys | null =
  itemKindWordsImpl;

// ---- a table's recipe ----

/** A sentence on what was done with a table. `about`: the part of the recipe that it says, so that a column of it
 *  (`DaysSaid` of `found/ai-jobs`) is found in the sentence on that part: that on `always` says `any` too, that on `take`
 *  the column taken and that of the groups. `null` for what the program says of the table and of what came out. */
export type RecipeSaid = { readonly about: RecipePart | null; readonly says: Said };

/** Takes what came of a question about a table, with the table's headings in their order, and returns what the program did, a
 *  sentence for each thing, for the member who asked: which rows were kept, what an AI read for that, what was taken of them, in
 *  which order and how many; by which day it goes; and what may be missing or counted twice. Where nothing came out it is one
 *  sentence that says why. No word of an AI stands in it: a screen sets those beside it, as the AI's. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export const recipeWords: (made: TableRecipe, headings: readonly string[]) => readonly RecipeSaid[] = recipeWordsImpl;

// ---- the programs' words ----

/** The words of the program a stranger checks a case with, for the edge that builds it. In the list, under
 *  `checker.` (rule: what a page is sent). */
export const CHECKER_WORDS: CheckerWords = CHECKER;
/** The words of the program that takes a team's copy, checks it and puts it back, for the edge that builds it. In the
 *  list, under `team-copy.` (rule: what a page is sent). */
export const TEAM_COPY_WORDS: TeamCopyWords = TEAM_COPY;
/** The words a case's feed prints, for whoever serves the public door. In the list, under `feed.` (rule: what
 *  a page is sent). */
export const FEED_WORDS: FeedWords = FEED;
/** The words of the browser tool's own page and manifest, for the edge that builds it. In the list, under
 *  `browser-tool.`. In them `{team}` is the name a page states of itself, `{origin}` its origin, and `{size}` the most
 *  a copy may hold (rule: what a page is sent). */
export const BROWSER_TOOL_WORDS: ToolWords = BROWSER_TOOL;
/** The words of the page by which a lawyer opens a locked file, for the edge that builds it. In the list, under
 *  `lawyers-page.` (rule: what a page is sent). */
export const LAWYERS_PAGE_WORDS: LawyersPageWords = LAWYERS_PAGE;
