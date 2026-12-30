// The contract of `found/query`: the query language, from what a member typed to a parsed query. One grammar reads the
// text into a tree of words, fields and arms, each name resolved against the vocabulary the caller gives, with a
// warning for each part it could not read as typed. `slice/find` compiles the tree into the searches it runs; a
// dimension is asked in the parsed words and conditions, through `kernel/dimension`, and judges its own records by the
// one judge here: conditions, order, pages and counts. Pure: it holds no record, no clock and no words a person reads,
// and searches nothing of its own accord.

import type { Validity, When } from "@civicsmith/found-civil-time";
import {
  conditionFits as conditionFitsImpl,
  NEAR_DEFAULT as NEAR_DEFAULTImpl,
  NEAR_MAX as NEAR_MAXImpl,
  NESTING_MAX as NESTING_MAXImpl,
  wordsFit as wordsFitImpl,
} from "./src/grammar.ts";
import { wordsMatch as wordsMatchImpl } from "./src/match.ts";
import { parseQuery as parseQueryImpl } from "./src/parse.ts";
import {
  bearsOn as bearsOnImpl,
  conditionStands as conditionStandsImpl,
  dateHeld as dateHeldImpl,
  instantHeld as instantHeldImpl,
  keysHeld as keysHeldImpl,
  numberHeld as numberHeldImpl,
  searchCount as searchCountImpl,
  searchPage as searchPageImpl,
  validDuring as validDuringImpl,
} from "./src/search.ts";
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

/** How a value is compared. A date typed as a day is compared by whole local days. A grade is compared by its
 *  strength, so `>=B` asks for A or B, and `<=B` for B and weaker; undetermined is matched only when asked by name, and
 *  never by a comparison. */
// canon:0ych53 — A search for a grade and above returns that grade and stronger ones
export type Comparison = ">" | ">=" | "<" | "<=";

/** What is asked of one field: that it holds any value; that its text matches; that it is a value; that it compares to
 *  one; or that it lies between two, both included. A value is a number for a number field and a text for every other:
 *  a day (`YYYY-MM-DD`) or an instant (`YYYY-MM-DDTHH:MM:SSZ`) for a date, `A` to `D` or `undetermined` for a grade, one
 *  of its words as listed for a closed field. `or` gives further ids that count as the value, for a field that holds
 *  ids and is held to equal one: the grammar gives none, and a caller that knows of some adds them. */
export type FieldCondition =
  | { readonly field: string; readonly is: "present" }
  | { readonly field: string; readonly is: "matching"; readonly match: Match }
  | { readonly field: string; readonly is: "="; readonly value: string | number; readonly or?: readonly string[] }
  | { readonly field: string; readonly is: Comparison; readonly value: string | number }
  | {
      readonly field: string;
      readonly is: "between";
      readonly from: string | number;
      readonly to: string | number;
    };

/** Takes a field and a condition, and returns whether the condition asks of that field, by its name, something it can
 *  answer, with values in the form `FieldCondition` states and a range that does not end before it starts. Every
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

// ---- judging records by what is asked ----

/** Whether something asked holds of a record. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Stands = boolean | "undetermined";

/** What a record holds in a field, for judging a condition on it and for ordering by it. `text`: texts, matched by
 *  words, ordered by the first unless `order` gives another. `keys`: words of a list or ids, ordered by the first.
 *  `grade`: a letter, `null` where undetermined. `number`: how it stands to a number asked, so that an exact figure is
 *  never compared as a rounded one, and a number for ordering alone. `date`: the instants it covers in milliseconds,
 *  its end excluded, an open end `null`; ordered by its start unless `order` gives another instant, minus infinity
 *  putting an open start first. `days`: whole days, both included, in no zone, one not known `null`; ordered by the
 *  first known. `undetermined`: a value the record does not settle, `present` saying whether one is there where that
 *  much is told. What a record holds nothing of is `null`, no holding. */
export type Holding =
  | { readonly holds: "text"; readonly texts: readonly string[]; readonly order?: string }
  | { readonly holds: "keys"; readonly keys: readonly string[] }
  | { readonly holds: "grade"; readonly letter: string | null }
  | {
      readonly holds: "number";
      readonly stands: (asked: number) => "lower" | "equal" | "higher" | "undetermined";
      readonly order: number;
    }
  | { readonly holds: "date"; readonly from: number | null; readonly to: number | null; readonly order?: number }
  | { readonly holds: "days"; readonly first: string | null; readonly last: string | null }
  | { readonly holds: "undetermined"; readonly present?: boolean };

/** Takes a date or an instant, or `null` for one undetermined, and returns the instants it covers, an open start
 *  ordered first. An instant covers its second, or its millisecond where it is written with one. */
export const dateHeld: (when: When | null) => Holding = dateHeldImpl;
/** Takes the instant something was recorded at, and returns the one millisecond it names. */
export const instantHeld: (instant: string) => Holding = instantHeldImpl;
/** Takes words or ids, and returns those that are there, or `null` where none is. */
export const keysHeld: (...values: readonly (string | null | undefined)[]) => Holding | null = keysHeldImpl;
/** Takes a number held exactly, and returns it. */
export const numberHeld: (held: number) => Holding = numberHeldImpl;

/** Takes what a record holds in a field, a condition on that field, and the zone in which the days asked are read
 *  (`null` where none is held), and returns whether the condition holds. A field holding nothing meets none; one
 *  undetermined meets the asking for it by name alone, and any other condition is undetermined of it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export const conditionStands: (held: Holding | null, condition: FieldCondition, zone: string | null) => Stands =
  conditionStandsImpl;

/** Takes a validity (`null` for none, which holds on no day), inclusive local days and their zone, and returns whether
 *  it holds on some day of them, each judged by the one "valid at" read; undetermined with no zone. */
// canon:zxbwkb — Validity is read only through the engine's one "valid at" read
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export const validDuring: (
  valid: Validity | null,
  on: { readonly from: string; readonly to: string },
  zone: string | null,
) => Stands = validDuringImpl;

/** What is asked of an owner's records, as `kernel/dimension`'s `CountAsk` states it. */
export type SearchAsk = {
  readonly types: readonly string[] | null;
  readonly terms: Words | null;
  readonly entities: readonly string[] | null;
  readonly documents: readonly string[] | null;
  readonly fields: readonly FieldCondition[];
  readonly on: { readonly from: string; readonly to: string } | null;
};

/** What is asked for a page: beside `SearchAsk`, the order (`null` for the source's own), the position to read after
 *  (`null` for the start), and the most records to answer. */
export type PageAsk<Cursor extends string> = SearchAsk & {
  readonly order: { readonly field: string; readonly descending: boolean } | null;
  readonly after: Cursor | null;
  readonly limit: number;
};

/** A record's place in its source's own order; and `id`, the record's id, or a text of the source's holding it, by
 *  which records equal in another order are put. */
export type PagePlace = { readonly at: string; readonly id: string };

/** A record the caller may see, as a search looks at it: its place, its type, the entities it concerns and the
 *  passages it rests on as far as the caller sees them, the texts it shows, what it holds in a field of its owner's
 *  (`null` for nothing), whether it holds or happened on some of the inclusive local days asked, and what it is
 *  answered as. What is costly is read only when it is asked for. */
export type Searched<Item> = {
  readonly place: PagePlace;
  readonly type: string;
  readonly concerns: () => readonly string[];
  readonly cites: () => readonly { readonly document: string }[];
  readonly texts: () => readonly string[];
  readonly field: (name: string) => Holding | null;
  readonly during: (on: { readonly from: string; readonly to: string }, zone: string | null) => Stands;
  readonly item: () => Item;
};

/** Records in their source's own order after a place, or from the start: each one the caller may see, and none twice.
 *  The source applies the caller's sight, which nothing here can. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export type SearchSource<Item> = (after: PagePlace | null) => Iterable<Searched<Item>>;

/** How a look is made: the zone its days are read in, or `null`; the most records it goes through; the form of `at` in
 *  the source's places, by which a position it did not make is refused; and the fields that may be asked. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export type Look = {
  readonly zone: string | null;
  readonly most: number;
  readonly places: RegExp;
  readonly fields: readonly QueryField[];
};

/** Takes a record and what is asked, and returns whether it is of a type asked, concerns an entity asked and rests on a
 *  document asked. A source that chooses rows by a link the caller may not see leaves out those that fail this: gone
 *  through in a look, they would tell of the link by its bound. */
// canon:m3nb22 — A count is a disclosure
export const bearsOn: <Item>(record: Searched<Item>, ask: SearchAsk) => boolean = bearsOnImpl;

/** What of the ask is undetermined for a record answered: the days asked, and which of the fields. */
export type Marked = { readonly undeterminedAt: boolean; readonly undetermined: readonly string[] };

/** One page: its records; the position to read the next after, or `null`; and whether the bound cut the look. */
export type SearchPage<Item, Cursor extends string> = {
  readonly items: readonly (Item & Marked)[];
  readonly next: Cursor | null;
  readonly scanned: "whole" | "bounded";
};

/** Takes a source, what is asked and how to look, and returns a page of the records of which nothing asked fails, each
 *  marked with what is undetermined. In the source's own order a look takes up where the last ended, so a bounded page
 *  is followed by the rest. In a field's, one look's records are ordered, those with no value there last whichever way
 *  it runs, and what lies past the bound is on no page, which each page says. Refuses a position not made by this read
 *  in the order asked. */
// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const searchPage: <Item, Cursor extends string>(
  source: SearchSource<Item>,
  ask: PageAsk<Cursor>,
  look: Look,
) =>
  | { readonly ok: true; readonly value: SearchPage<Item, Cursor> }
  | { readonly ok: false; readonly code: "position_malformed" } = searchPageImpl;

/** How many records match; apart from them, those undetermined in what was asked; and whether the bound cut it. */
export type SearchCount = { readonly n: number; readonly undetermined: number; readonly bounded: boolean };

/** Takes a source, what is asked and how to look, and returns how many of the records one look goes through match. */
// canon:13fwm1 — The tally is bounded and publishes its bound
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export const searchCount: <Item>(
  source: SearchSource<Item>,
  ask: SearchAsk,
  look: Pick<Look, "zone" | "most">,
) => SearchCount = searchCountImpl;
