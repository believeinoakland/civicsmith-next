// The contract of `found/query`: the query language, from what a member typed to a parsed query. One grammar reads the
// text into a tree of words, fields and arms, each name resolved against the vocabulary the caller gives, with a
// warning for each part it could not read as typed. `slice/find` compiles the tree into the searches it runs; a
// dimension is asked in the parsed words and conditions, through `kernel/dimension`. Pure: it holds no record, no
// clock and no words a person reads, and searches nothing.

import {
  conditionFits as conditionFitsImpl,
  NEAR_DEFAULT as NEAR_DEFAULTImpl,
  NEAR_MAX as NEAR_MAXImpl,
  NESTING_MAX as NESTING_MAXImpl,
  wordsFit as wordsFitImpl,
} from "./src/grammar.ts";
import { wordsMatch as wordsMatchImpl } from "./src/match.ts";
import { parseQuery as parseQueryImpl } from "./src/parse.ts";
import { createVocabulary as createVocabularyImpl } from "./src/vocabulary.ts";

// ---- what a query may name ----

/** What a field holds, a closed list, which decides what may be asked of it. `text`: free text, matched by words.
 *  `date`: a calendar day or an instant. `number`: a number. `grade`: a letter, A to D, or undetermined. `id`: an id
 *  or a key, matched whole and exactly. `closed`: one of a list of words. */
export type FieldHolds = "text" | "date" | "number" | "grade" | "id" | "closed";

/** A field a query may name: its name, lower-case words of `[a-z0-9]` joined by underscores, or by a point where the
 *  caller puts an owner's name before it (`money.kind`); what it holds; for a closed field, and only for one, its
 *  words; and whether an answer may be ordered by it. */
export type QueryField = {
  readonly name: string;
  readonly holds: FieldHolds;
  readonly values?: readonly string[];
  readonly sortable: boolean;
};

/** An arm a query may name: a selector on one kind of thing, such as passages or a finding's legs, asked by its parts
 *  (`leg:role=supports`). `bare` names the part a value with no part named is asked of, unless the value is a word
 *  that belongs to another part alone. */
// canon:vsw90h — Arm
export type QueryArm = {
  readonly name: string;
  readonly parts: readonly QueryField[];
  readonly bare: string;
};

declare const vocabularyBrand: unique symbol;

/** The fields and arms a query is read against, as the caller's registries give them, and what it publishes to a
 *  member. Made only by `createVocabulary`. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export type Vocabulary = {
  readonly fields: readonly QueryField[];
  readonly arms: readonly QueryArm[];
  readonly [vocabularyBrand]: true;
};

/** Why a vocabulary is refused. */
export type VocabularyFault =
  /** A field's, an arm's or a part's name is not of the form `QueryField` states. */
  | "name_malformed"
  /** A field's or an arm's name is one the grammar keeps for itself: `has`, `sort`, `text` or `relevance`. A part, always
   *  named after its arm, may have one. */
  | "name_reserved"
  /** Two fields, two arms, a field and an arm, or two parts of one arm share a name. */
  | "name_taken"
  /** What the field holds is not on the list; or a closed field has no words, a blank one, or two that differ only in
   *  case; or a field of another holding lists words. */
  | "values_malformed"
  /** An arm's `bare` is not one of its parts. */
  | "bare_unknown";

/** Takes the fields and arms a caller's registries hold and returns a frozen copy as a vocabulary, or refuses it,
 *  naming the field, arm or part at fault. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const createVocabulary: (entries: {
  readonly fields: readonly QueryField[];
  readonly arms: readonly QueryArm[];
}) =>
  | { readonly ok: true; readonly vocabulary: Vocabulary }
  | { readonly ok: false; readonly code: VocabularyFault; readonly name: string } = createVocabularyImpl;

// ---- words ----

/** One term: its text as typed, a word or a phrase, and whether it is a prefix. A text of several words matches them
 *  next to each other and in order; a prefix matches a word that begins with its last word. It always holds a letter or
 *  a digit. */
export type Term = { readonly op: "term"; readonly text: string; readonly prefix: boolean };

/** Terms near each other, two or more: every one within `within` words of the others, in any order. */
export type Near = { readonly op: "near"; readonly terms: readonly Term[]; readonly within: number };

/** What words match: a term, or terms near each other. */
export type Match = Term | Near;

/** Leaves joined by and, or and not. An `and` or `or` the grammar makes joins two parts or more. */
export type Tree<L> =
  | L
  | { readonly op: "and"; readonly of: readonly Tree<L>[] }
  | { readonly op: "or"; readonly of: readonly Tree<L>[] }
  | { readonly op: "not"; readonly of: Tree<L> };

/** Words joined by and, or and not, with nothing else: what a holder of records is asked to match against the texts it
 *  shows. */
export type Words = Tree<Match>;

/** Takes words and returns whether they are in the form their types state: every join of at least one part, every term
 *  with a letter or a digit, every proximity of two terms or more within 0 to `NEAR_MAX`. All words the grammar makes
 *  are; others would match nothing, or everything, whatever a record holds. */
export const wordsFit: (words: Words) => boolean = wordsFitImpl;

// ---- conditions ----

/** How a value is compared. A date typed as a day is compared by whole local days. A grade is compared by its letter,
 *  A first, so `<=B` asks for A or B; undetermined is matched only when asked by name, and never by a comparison. */
export type Comparison = ">" | ">=" | "<" | "<=";

/** What is asked of one field: that it holds any value; that its text matches; that it is a value; that it compares to
 *  one; or that it lies between two, both included. A value is a number for a number field and a text for every other:
 *  a day (`YYYY-MM-DD`) or an instant (`YYYY-MM-DDTHH:MM:SSZ`) for a date, `A` to `D` or `undetermined` for a grade, one
 *  of its words as listed for a closed field. */
export type FieldCondition =
  | { readonly field: string; readonly is: "present" }
  | { readonly field: string; readonly is: "matching"; readonly match: Match }
  | { readonly field: string; readonly is: "=" | Comparison; readonly value: string | number }
  | {
      readonly field: string;
      readonly is: "between";
      readonly from: string | number;
      readonly to: string | number;
    };

/** Takes a field and a condition, and returns whether the condition asks of that field, by its name, something it can
 *  answer, with a value in the form `FieldCondition` states and a range that does not end before it starts. Every
 *  condition the grammar makes fits its field. A range from a day to an instant, or from an instant to a day, is not
 *  judged for its order, which needs a time zone. */
export const conditionFits: (field: QueryField, condition: FieldCondition) => boolean = conditionFitsImpl;

// ---- the parsed query ----

/** A leaf of a parsed query. `words`: free text, asked of anything a search reads (`any`, a word typed bare) or of the
 *  team's own text alone (`text`, typed after `text:`). `field`: a condition on a field. `arm`: a condition on one of an
 *  arm's parts, or, with none (`null`), that the arm selects anything at all. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export type QueryLeaf =
  | { readonly op: "words"; readonly of: "any" | "text"; readonly match: Match }
  | { readonly op: "field"; readonly on: FieldCondition }
  | { readonly op: "arm"; readonly arm: string; readonly on: FieldCondition | null };

/** The order a query asks for: by relevance, or by a sortable field. */
export type QuerySort =
  { readonly by: "relevance" } | { readonly by: "field"; readonly field: string; readonly descending: boolean };

/** What was wrong with a part of a query whose field, if any, is not at fault. */
export type QueryFault =
  /** A term or a group has no letter or digit in it to match. */
  | "word_missing"
  /** An `AND`, `OR` or `NOT` has nothing to join. */
  | "operator_unused"
  /** A parenthesis is not closed; the group is read to the end. */
  | "parenthesis_unclosed"
  /** A closing parenthesis closes nothing. */
  | "parenthesis_unopened"
  /** A parenthesis is nested deeper than `NESTING_MAX`; what it holds is read as if it were not there. */
  | "nesting_deep"
  /** A proximity is not closed; its terms are read as all wanted. */
  | "near_unclosed"
  /** A proximity has fewer than two terms; it is read as the one it has, or dropped with none. */
  | "near_too_few"
  /** What follows a proximity's last comma is not a whole number; its terms are read as all wanted, and what follows the
   *  comma among them unless it is a number. */
  | "near_distance_malformed";

/** What was wrong with a part of a query that names a field or an arm, or would. */
export type QueryFieldFault =
  /** No field or arm has the name; the whole is read as a phrase of free text. */
  | "field_unknown"
  /** `has:` names no field or arm. */
  | "has_unknown"
  /** `sort:` names no field. */
  | "sort_unknown"
  /** `sort:` names a field no answer is ordered by, or an arm. */
  | "sort_unsortable"
  /** What `sort:` gives as the direction is not `asc` or `desc`, or goes against a leading `-`, and the order is read as
   *  descending; or relevance is given a direction, and the order is read without it. */
  | "sort_direction_unread"
  /** A comparison or a quoted value holds no value. */
  | "value_missing"
  /** The value is not a day or an instant, a number, or a grade, as the field holds; or it is a number of more digits
   *  than can be held exactly. */
  | "value_unreadable"
  /** A comparison is asked of a field that has no order: a text, an id or one of a list of words. */
  | "comparison_unsupported"
  /** A range ends before it starts. */
  | "range_inverted";

/** Something typed that could not be read as typed: the part of the text it is about; its code, with the field, arm or
 *  part it is about where there is one; and whether the part was dropped or was read otherwise. With a part dropped the
 *  query asks what is left: wider than what was typed where the part was one of several wanted, and narrower where it
 *  was a side of an `OR` or one of several in an excluded group. */
export type QueryWarning = { readonly typed: string; readonly dropped: boolean } & (
  | { readonly code: QueryFault }
  /** A proximity's distance is outside 0 to `NEAR_MAX`; it is read as the nearer of the two, given here. */
  | { readonly code: "near_distance_bounded"; readonly read: number }
  | { readonly code: QueryFieldFault; readonly field: string }
  /** The value is not one of the field's words, which are given. */
  | { readonly code: "value_unlisted"; readonly field: string; readonly listed: readonly string[] }
  /** The arm has no part of the name; its parts are given. */
  | { readonly code: "part_unknown"; readonly field: string; readonly parts: readonly string[] }
  /** The word belongs to more than one of the arm's parts, which are given, so one must be named. */
  | { readonly code: "word_ambiguous"; readonly field: string; readonly parts: readonly string[] }
);

/** A query as read: its tree, or `null` when nothing in it selects; the order it asks for, or `null` when it asks for
 *  none; whether a wider reading exists, which `parseQuery` gives when asked to join by any (two parts or more, besides
 *  what is excluded, stand side by side with no operator between them, those an `AND` joins counting as one part, and
 *  no `OR` joins anything to them); and the warnings. */
// canon:pbn3q9 — A bare string of several words means all of them
// canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
export type ParsedQuery = {
  readonly tree: Tree<QueryLeaf> | null;
  readonly sort: QuerySort | null;
  readonly widenable: boolean;
  readonly warnings: readonly QueryWarning[];
};

/** How far apart a proximity's terms may be when it states no distance. */
export const NEAR_DEFAULT: 10 = NEAR_DEFAULTImpl;
/** The greatest distance a proximity may state. */
export const NEAR_MAX: 100 = NEAR_MAXImpl;
/** How deep parentheses may nest. */
export const NESTING_MAX: 32 = NESTING_MAXImpl;

/** Takes what a member typed, the vocabulary, and how parts side by side are joined (`all`, the default, or `any`, the
 *  wider reading), and returns the query as read. It never throws and never refuses: a part it cannot read is dropped
 *  or read otherwise, with a warning.
 *
 *  The grammar. Words side by side are all wanted; `AND`, `OR` and `NOT` are operators only in capitals, `OR` binding
 *  loosest; a leading `-` excludes; parentheses group. `"a b"` is a phrase, `term*` a prefix, and `NEAR(a b, n)` a
 *  proximity, of words, phrases or prefixes, commas between them or not, `n` being `NEAR_DEFAULT` when absent. `text:` limits a term or a proximity
 *  to the team's own text. `field:value` asks a field, its name in any case, a value holding spaces in quotes;
 *  `field:>value`, `>=`, `<` and `<=` compare; `field:a..b` is a range of dates or numbers; `field:` and `field:*` ask
 *  that it holds any value, as `has:field` does. `arm:value` asks an arm's bare part, or the part whose word the value
 *  is; `arm:part=value` and `arm:part>value` ask a part; `arm:`, `arm:*` and `has:arm` ask that the arm selects
 *  anything. `sort:field`, `sort:-field` and `sort:field:desc` order by a field, descending, and `sort:field:asc`
 *  ascending; the last one stands.
 *
 *  Joined by `any`, parts side by side are any of them wanted, except that what is excluded stays excluded, as it was and
 *  no more, and what an `AND` joins is wanted together: `a b AND c` is `a`, or `b` and `c`. */
// canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
// canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
// canon:pbn3q9 — A bare string of several words means all of them
export const parseQuery: (typed: string, vocabulary: Vocabulary, join?: "all" | "any") => ParsedQuery = parseQueryImpl;

// ---- matching ----

/** Takes parsed words and the texts a record shows, and returns whether the texts match: each term or proximity within
 *  one of the texts, the joins across all of them. A word is a run of letters and digits; case and accents are set
 *  aside. Every holder that reads its own records for a search matches with this, so one word typed means the same in
 *  each. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const wordsMatch: (words: Words, texts: readonly string[]) => boolean = wordsMatchImpl;
