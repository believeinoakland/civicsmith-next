// The contract of `found/ai-jobs`: the jobs that are asked of an AI through `found/ai-exchange`. Each is made for one matter
// from what its caller hands in, and has the way its documents are laid out, what is asked, the form of the answer, what the
// program puts right and checks, and what is asked once more. A matter too large for one message is made into several, each an
// exchange of its own. Once they are over, `resultOf` says what all of them came to in the caller's own ids and the documents'
// own words.
//
// It calls nobody, stores nothing, and has no clock and no words that a member reads. The rules that an AI is told, the days
// counted and the documents are handed in.
//
// Rule: hostile documents. A document is text that anybody may have written. It is shown on lines of the program's own, each
// behind a number that the program gave, so that it can't pass for another document or for the question. What it can still do
// is to talk an AI into a wrong answer: that shows only in the documents' own words, which every result sets beside it.
//
// Rule: what is the AI's own. All words of a result are the documents', the claim's or the caller's, or the program's own, but
// for those within `AiWords`. An AI's words that were found at fault aren't in a result at all.
//
// Rule: whose sight. A job reads all that it is handed, and its result speaks of all of it. The caller hands in only what the
// member and the AI may both see, and tells a result only to somebody who may see everything that it speaks of.

import type { CodeName, Job, Outcome } from "@civicsmith/found-ai-exchange";
import { alsoBeside as alsoBesideImpl } from "./src/also-beside.ts";
import { anotherAccount as anotherAccountImpl } from "./src/another-account.ts";
import { carriedOut as carriedOutImpl } from "./src/carried-again.ts";
import { dayInWords as dayInWordsImpl } from "./src/days.ts";
import { daysToGoBy as daysToGoByImpl } from "./src/days-gone-by.ts";
import { forAndAgainst as forAndAgainstImpl } from "./src/for-and-against.ts";
import { answerFromRecord as answerFromRecordImpl } from "./src/from-record.ts";
import { numbersOfMatters as numbersOfMattersImpl } from "./src/matter-numbers.ts";
import { JOBS_OFFERED as JOBS_OFFEREDImpl } from "./src/offered.ts";
import { otherWords as otherWordsImpl } from "./src/other-words.ts";
import { ruleBesideRecord as ruleBesideRecordImpl } from "./src/rule-beside-record.ts";
import { withNext as withNextImpl } from "./src/sentences.ts";
import { tableRecipe as tableRecipeImpl } from "./src/table-recipe.ts";
import { twoEditions as twoEditionsImpl } from "./src/two-editions.ts";

// ---- what every job shares ----

/** The jobs, by the names that their exchanges and their results have. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type JobName =
  // One line for each.
  | "for_and_against"
  | "rule_beside_record"
  | "another_account"
  | "two_editions"
  | "table_recipe"
  | "answer_from_record"
  | "other_words";

/** The jobs that a team is offered through the exchange. Whatever starts a job for a team, or tests an AI for what a team is
 *  offered, goes by this list, and no setting adds to it. A job joins it once the rules that an AI is told are final and
 *  approved, and an AI has passed Civicsmith's test for the job under them. */
// canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
export const JOBS_OFFERED: readonly JobName[] = JOBS_OFFEREDImpl;

/** The rules that an AI is told, whole, with the lines that say what kind of step this is. Which rules a step tells is their
 *  holder's. */
export type RulesTold = { readonly work: string };
/** What every job is handed: the rules, and the caller's SHA-256 of a text, in hex. No message hangs on it. */
export type Handed = {
  readonly rules: RulesTold;
  readonly digest: (text: string) => string;
};
/** A document by the caller's own id, which an AI is never told. No two of a job have the same. The AI is given all of `text`:
 *  one that was cut short isn't handed in. Documents are handed in in an order of the record's own, and not in that in which an
 *  AI came to them. */
export type Document = { readonly id: string; readonly title: string; readonly text: string };

/** A document's own words, taken out of it by the program: `text` stands there from `from` on. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export type Quote = { readonly document: string; readonly from: number; readonly text: string };
/** Words that an AI wrote itself. They are `slice/answer-check`'s to judge before anybody sees them. */
export type AiWords = { readonly byAi: string };
/** What a result itself says of an answer, beside the exchange's codes. `not_reached`: no reply came to the message that asked it.
 *  `not_compared`: a sentence isn't said to be gone or new, since not every one of the other edition (`other`) that could stand for
 *  it is settled. `not_shown`: the AI named no sentence that shows it, of the rule or of the document that is `other`.
 *  `not_its_to_say`: the AI says that this isn't for it to answer. Each has no `ways` and no `quotes`. */
export type ResultFault = "not_reached" | "not_compared" | "not_shown" | "not_its_to_say";
/** What is said of an answer that stands, or of one that isn't there: a flaw of it, or that the AI holds to it or leaves
 *  something open. `ways` are the two answers that it could be read as, but for sentences, which are among `quotes`, and for an
 *  AI's own line, which isn't told here. `other` is the caller's id of what it doesn't go with, or the name of a part, and
 *  `quotes` are the sentences that show it. */
export type Fault = {
  readonly code: Exclude<CodeName, "says_it_directly" | "read_as_meant" | "no_check"> | ResultFault;
  readonly ways: readonly [string, string] | null;
  readonly other: string | null;
  readonly quotes: readonly Quote[];
};
/** What every answer in a result has beside itself. `open`: what the AI says that the documents leave open. */
export type Part = { readonly faults: readonly Fault[]; readonly open: AiWords | null };

/** More was handed in than a job takes, also in parts. `text` counts characters, of all that is handed in or, with the sentences'
 *  numbers and what the program adds up, shown. `parts` are the messages that would each begin an exchange. `claim` counts the
 *  characters of a claim, with what is said of it and with the documents that it rests on, which every part is shown, and
 *  `rests` those documents. `counts` are those of a rule beside the record, between every two days that the record tells of:
 *  some 25 days are the most, or 17 where business days are counted too. The refusal says what was read, so it is told only to
 *  the member whose work it is. */
export type JobTooLarge = {
  readonly ok: false;
  readonly code: "job_too_large";
  readonly what: "documents" | "rows" | "columns" | "counts" | "text" | "parts" | "claim" | "rests";
  /** The most that a job takes. */
  readonly most: number;
  /** How many there are of what is counted: of documents, rows, columns and characters a member can take `many - most` less.
   *  Of `parts` it is the least that there would be; of two editions, those into which they would be cut, though some of them may
   *  have nothing to ask. */
  readonly many: number;
};
/** What came of a job's exchange so far; `null` where no reply was taken. */
export type Came = Outcome | null;
/** A matter, made into jobs: the same jobs in the same order for the same things handed in. Each is an exchange of its own, and
 *  they go in no order, side by side or one by one. A matter that fits one message is a list of one, and with nothing to ask the
 *  list is empty.
 *
 *  A caller keeps a state for each job, by its list and its place there, and takes a reply to the state of that place alone: two
 *  parts may have the same words, and so messages of one id. A state is taken up by the job that now stands at its place, so that
 *  after a change those parts stand whose words and place are the same. */
// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
export type Made<Result> =
  | {
      readonly ok: true;
      readonly jobs: readonly Job[];
      /** The second list, by what came of the first, in the order of `jobs`: always the same for the same answers, so that it is
       *  asked for anew and never kept. `null` as long as one of the first hasn't ended (`Outcome.ended`); `[]` where nothing is
       *  left to ask. There is no third. */
      readonly more: (first: readonly Came[]) => readonly Job[] | null;
      /** The most jobs that `more` can give. Each job of either list takes one message at the least and six at the most, so that
       *  it is known before anything is sent: from `jobs.length` to `6 * (jobs.length + mostMore)` askings. */
      readonly mostMore: number;
      /** What all of it came to, also where it was stopped before its end: a job that is `null`, or isn't in its list, gave no
       *  answer, and each thing that it asks about says so (`not_reached`). What no answer came to has nothing in the place of its
       *  label. */
      readonly resultOf: (first: readonly Came[], second: readonly Came[]) => Result;
    }
  | JobTooLarge;

// ---- evidence for and against a claim ----

/** On which side of a claim a paper speaks, made by the program from the sentences that the AI named. */
export type Side = "for" | "against" | "both" | "neither";
export type ForAndAgainst = {
  /** Every paper handed in, in that order. */
  readonly papers: readonly ({
    readonly document: string;
    /** `null` where no usable answer came, of the paper or of a piece of it, whose fault says why, or where the paper has no words,
     *  so that nobody was asked. "both" stands with sentences of both sides, whatever a piece without an answer has. */
    readonly label: Side | null;
    /** The sentences that speak for the claim, and those that speak against it, as they stand in the paper and in its order. */
    readonly for: readonly Quote[];
    readonly against: readonly Quote[];
    /** Each word by whose plainest meaning the paper, or a piece of it, that was first given as both speaks for one side alone:
     *  the word as it stands in the claim, that meaning, and the other. Usually none. */
    readonly words: readonly { readonly word: string; readonly plainest: AiWords; readonly other: AiWords }[];
    /** Figures of one kind that stand together in a sentence, added up by the program, as the AI was told them. `unit` is the
     *  paper's own word, or "$". Whether something was counted twice isn't known. */
    readonly sums: readonly {
      readonly from: Quote;
      readonly parts: readonly string[];
      readonly sum: string;
      readonly unit: string;
    }[];
  } & Part)[];
  /** Which papers were put to an AI together, one list for each asking of the first list, whether or not an answer came: of that
   *  the papers' faults tell. One list where all were, and none where nobody is asked. A paper stands once in a list, and one
   *  that is longer than an asking takes stands in several. */
  readonly groups: readonly (readonly string[])[];
};
/** Asks, for each paper, which of its sentences speak for a claim and which against it, by what they say themselves. `meaning` is
 *  what whoever asks says of the claim, which the AI is told beside it. A paper given as both is asked about once more by
 *  itself. Without a claim it throws. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const forAndAgainst: (
  handed: Handed,
  input: { readonly claim: string; readonly meaning: string | null; readonly papers: readonly Document[] },
) => Made<ForAndAgainst> = forAndAgainstImpl;

// ---- a rule beside the record ----

/** How what was done stands beside what a rule asks: it agrees, it differs, or the record doesn't tell what was done. A
 *  comparison for a member to go on from, and no finding. */
export type Stands = "aligns" | "diverges" | "open";
export type DayKind = "calendar" | "business";
/** The days between two days, each as YYYY-MM-DD, as the caller's own counting has them. */
export type DaysCounted = {
  readonly from: string;
  readonly to: string;
  readonly days: number;
  readonly kind: DayKind;
};
export type RuleBesideRecord = {
  /** The documents that nobody read, since they have no words, or since no answer came at all. No label speaks of them:
   *  "open" is said of the others alone, and an exception may stand in one of these. */
  readonly unread: readonly string[];
  /** Every point handed in, in that order. */
  readonly points: readonly ({
    readonly point: string;
    /** What the AI says. That no fault is told beside it doesn't mean that it was proved.
     *  `null` where no usable answer came, or one that says how the two stand without a sentence of the rule or of the record,
     *  whose fault says so; and where nobody was asked, since the point, the rule or the record has no words. */
    readonly label: Stands | null;
    /** All the sentences that the AI rests this on, in their order: of the rule, and the exception where that decides; and of
     *  the record, with those that tell of the days counted. Where an exception decides, they show that the case is one of it, and
     *  what was done may stand beside them. A point that is "open" has those of the rule alone, and the fault `not_shown` where
     *  none came. A member is shown them all. One that the AI named and that isn't there is told as a fault. */
    readonly rule: readonly Quote[];
    readonly record: readonly Quote[];
    /** The days on which it rests, or `null` where it rests on none, or on days that no sentence of `record` here tells of.
     *  Where they go against the label, and what else the rule says may let that be, nothing is said of it: code can't prove
     *  which holds, so no answer here has `held`. */
    readonly count: DaysCounted | null;
  } & Part)[];
};
/** Asks of each point how what was done stands beside what the rule asks, with every sentence that this rests on. `countDays`
 *  counts the days between two, the first of them not counted; it is asked of every two days that the record tells of, and
 *  answers `null` where it can't count them. Business days are counted where a text speaks of them and `holidays` isn't `null`;
 *  the AI is told those holidays. Points left open are asked about once more by themselves. More than 20 points are asked about in
 *  parts, each with the whole rule and the whole record, so that no answer hangs on another part's. Two points of one id, or a
 *  document that is handed in as rule and as record, are a fault of the caller's: it throws. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const ruleBesideRecord: (
  handed: Handed,
  input: {
    readonly rule: readonly Document[];
    readonly record: readonly Document[];
    readonly points: readonly { readonly id: string; readonly words: string }[];
    readonly countDays: (from: string, to: string, kind: DayKind) => number | null;
    readonly holidays: readonly string[] | null;
  },
) => Made<RuleBesideRecord> = ruleBesideRecordImpl;

// ---- another account of what a claim rests on ----

/** `answered`: something else could also account for it. `not_in_record`: nothing that was read could. */
export type AccountOutcome = "answered" | "not_in_record";
/** The faults and the open points beside `finds` are those of answers that found nothing, and of what was said of each document,
 *  which is then `other`. */
export type AnotherAccount = {
  /** "answered" where at least one part found something, with a sentence that shows it. "not_in_record" only where every document
   *  was read, at least one beside those that the claim rests on, every part says so, and no document is said to hold such a thing.
   *  Else `null`: where nobody was asked, and where no usable answer came or stands. */
  readonly outcome: AccountOutcome | null;
  /** All that was found, in the order of the parts; `[]` where nothing was, which is an ordinary answer, and so are several. */
  readonly finds: readonly ({
    /** The AI's own sentence on what else could account for it, for a member only beside `quotes`. Nothing hangs on it: `null`,
     *  and no fault, where none came, or where it has a figure or a day that those sentences don't have. */
    readonly account: AiWords | null;
    /** The sentences that the AI named for it, as they stand in the documents: what a member counts on. Never empty. */
    readonly quotes: readonly Quote[];
  } & Part)[];
  /** The documents that the AI says hold such a thing and of which a sentence stands in `finds`. One without a sentence has the
   *  fault `not_shown`, or one that says how it clashes with the answer. */
  readonly accounts: readonly string[];
  /** The documents of which, or of every piece of which, the AI said something, and, where it said anything at all, those that
   *  the claim rests on. */
  readonly looked: readonly string[];
  /** Those without words, and those of which, or of a piece of which, no usable answer came. One of these may stand in `accounts`
   *  too, where another piece of it has a sentence that shows something. */
  readonly unread: readonly string[];
  /** Which documents were put to an AI together, one list for each asking of the first list, whether or not an answer came: of
   *  that `unread` tells. Each has those that the claim rests on. One list where all were, and none where nobody is asked. What
   *  shows only by two documents of different groups may be missed. */
  readonly groups: readonly (readonly string[])[];
} & Part;
/** Asks whether anything else in what was read could also account for what a claim rests on. `rests` are the ids of the
 *  documents that it rests on, all of them among `read`, which are those whose whole text the AI is given. Without a claim, or
 *  where it rests on nothing or on a document that isn't there, it throws. "Nothing" is said of `read` alone: what the caller
 *  found and didn't hand in, and a search of its own that failed, are the caller's to tell. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const anotherAccount: (
  handed: Handed,
  input: { readonly claim: string; readonly rests: readonly string[]; readonly read: readonly Document[] },
) => Made<AnotherAccount> = anotherAccountImpl;

// ---- what changed between two editions of a text ----

/** What was done to a sentence. `same`: the second edition has it word for word, among the same sentences. Of equal sentences the
 *  program chooses by their place which is which. `moved`: word for word, at another place; of two that changed places with each
 *  other both. `worded`: another sentence stands for it, in other words. `gone`: nothing stands for it. `new`: a sentence of the
 *  second edition that stands for none of the first. */
export type WhatWasDone = "same" | "moved" | "worded" | "gone" | "new";
/** What the program marks where two sentences differ, whatever an AI says of them: a number, also one in words; a day, also a
 *  month or a day of the week by its name; "not" and its like; "may", "shall" or "must"; "and" or "or". */
export type WordMark = "number" | "day" | "not" | "may_or_must" | "and_or";
/** Every sentence of both editions, in its own order. A fault's `other` is the edition of the sentence that an answer doesn't go
 *  with, and that sentence is among its quotes. */
export type TwoEditions = {
  /** The editions that nobody read, since they have no words, as a scan has none. Where there is one, no sentence of the other
   *  has a label, since nothing shows that it is gone or new. */
  readonly unread: readonly string[];
  readonly first: readonly ({
    readonly quote: Quote;
    /** `null` where no usable answer came: its faults say so. "gone" is said only where every part came back (item 1344) and, where
     *  it was to be asked about once more, that was answered; else it is `null`, with the fault `not_compared`. Of a matter in
     *  parts it was then set beside the sentences of its part and the four likest of those that nobody named, and not beside all
     *  of the second edition. Nor is it said where the sentence gave up, asked once more, the line that it had named, and one that
     *  was shown to it with that line stands for none: nobody asked again about that one. Where the second edition has the same
     *  words more often than the first, as "Reserved.", one of them too many may be what stands for it. */
    readonly label: Exclude<WhatWasDone, "new"> | null;
    /** The sentence of the second edition that stands for it. Two of the first may have become one. */
    readonly as: Quote | null;
    /** Of a sentence that is `worded`: what a reader would now do or believe otherwise, in the AI's words, for a member only beside
     *  both sentences. "nothing", by the AI's word; or `null`, where it didn't say it usably. It is a proposal: in a list those with
     *  a line go first, then those with a mark. */
    readonly otherwise: AiWords | "nothing" | null;
    /** Where there is no label: the sentence of the second edition that shares the most of its words, half of them or more, and
     *  stands for none. The program found it by the words alone. */
    readonly near: Quote | null;
    /** Every place at which its words and those of `as`, or of `near`, differ, to the letter, in their order and on one line: found
     *  by the program in the two sentences, whatever the AI says, with what it marks there. One of the two is `""` where words
     *  were only put in or left out. Empty where only spaces beside a stop differ. Of a piece of a very long sentence: the places
     *  of the whole sentence that touch it. Empty where none does, though the pieces were cut at other words. Of two very long
     *  sentences with little in common, one place may stand for all between their ends, and hold words that both have. `null` only
     *  where there are no two sentences with other words. */
    readonly differ:
      | readonly { readonly was: string; readonly now: string; readonly marks: readonly WordMark[] }[]
      | null;
  } & Part)[];
  readonly second: readonly ({
    readonly quote: Quote;
    /** `null` where it stands for one of the first, and also where that isn't known, so that `of` is `null` too. Nobody is asked
     *  about a sentence of the second edition: "new" is said only where every part came back, every sentence of the first that was
     *  asked about has an answer, also where it was to be asked about once more, and none names this one, nor did an answer that
     *  another took the place of. Else it has the fault
     *  `not_compared`. */
    readonly label: Extract<WhatWasDone, "new"> | null;
    /** The sentence of the first edition that it stands for: the earlier, where two became one. */
    readonly of: Quote | null;
  } & Part)[];
};
/** Asks of each sentence of the first edition that the second hasn't word for word which one stands for it, and what a reader would
 *  now do or believe otherwise. Every sentence that stands in both the program finds itself. Where the words settle all, nobody is
 *  asked. One for which none is said to stand is asked about once more beside the likest that nobody named, 20 such at most. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const twoEditions: (
  handed: Handed,
  input: { readonly first: Document; readonly second: Document },
) => Made<TwoEditions> = twoEditionsImpl;

// ---- working from a table ----

/** A row of a table by the caller's own id, which an AI is never told, with its cells in the order of the headings. */
export type TableRow = { readonly id: string; readonly cells: readonly string[] };
/** What is taken of each group, or of all rows kept: the numbers of a column added up, how many rows there are, the row with the
 *  earliest or the latest day in a column, every row as it stands, or each different cell of a column once. */
export type Take = "sum" | "count" | "first" | "last" | "list" | "names";
export type ConditionTest = "is" | "is_not" | "one_of" | "less" | "at_most" | "more" | "at_least" | "between";
/** A condition on a row's cell in a column, told by its place from 0. `one_of` has one value or more, `between` two, both included
 *  and the smaller first, every other test one. A day is YYYY-MM-DD, a number has no sign but its minus and its point, and a word is
 *  the cell's own. A word that no cell of the column has is the AI's. An empty cell meets `is_empty` and no other. */
export type RowCondition = { readonly column: number } & (
  | { readonly test: ConditionTest; readonly values: readonly (string | AiWords)[] }
  | { readonly test: "is_empty" | "is_filled" }
  /** An AI reads each different cell in question and keeps or leaves it, by what these words look for (`TableRecipe.read`). */
  | { readonly test: "read"; readonly looksFor: AiWords }
);
/** A limit on a sum or a count itself, once it is worked out. */
export type ResultLimit = {
  readonly test: Exclude<ConditionTest, "is_not" | "one_of">;
  readonly values: readonly string[];
};
/** The parts of a recipe that an AI answers. `cant`: what no column tells. */
export type RecipePart = "cant" | "always" | "any" | "group" | "of" | "take" | "limit" | "sort" | "order" | "most";
/** A recipe. Columns are told by their place, from 0. `group`, `of`, `limit`, `sort`, `order` and `most` are `null` where there is
 *  none. `sort`: a column, or what was worked out. */
export type ProposedRecipe = {
  /** A kept row meets all of `always` and, where there is an "or", all of at least one list of `any`. */
  readonly always: readonly RowCondition[];
  readonly any: readonly (readonly RowCondition[])[];
  readonly group: number | null;
  readonly take: Take;
  readonly of: number | null;
  readonly limit: ResultLimit | null;
  readonly sort: number | "result" | null;
  readonly order: "up" | "down" | null;
  /** How many are given at most, from the top, with all that share the last place. */
  readonly most: number | null;
};
/** What the program did for a recipe besides `found/calc`'s calculations, so that no recipe of `found/calc` says it. A caller that
 *  proposes one says what is missing, and proposes none that comes out otherwise than `came`. `first_or_last`: the row of the first
 *  or last day. `order_by_letters`: an order by a column of words. `names_once`: each different cell of a column once.
 *  `rows_joined`: conditions joined by "or". `cells_empty`: whether a cell is empty. `first_few`: only so many from the top. */
export type DoneApart =
  "first_or_last" | "order_by_letters" | "names_once" | "rows_joined" | "cells_empty" | "first_few";
/** What came out of a recipe, all of it calculated by the program from the table's cells: a figure as "$1,250.50", one for each
 *  group with the group's own cell, rows by the caller's ids, or each different cell of a column. Rows of the same first or last
 *  day are all there. All are in the table's order where the recipe has none, and those without a cell to go by stand last.
 *
 *  `isWhole`: `false` where a cell that it hangs on isn't there or isn't read (`TableRecipe.passed`, but for an empty cell in a
 *  condition, which surely doesn't meet it), or where a name is written in two ways (`TableRecipe.alike`). A figure is then not
 *  shown as the whole, nor a list as all there is. */
export type CameOut = { readonly isWhole: boolean } & (
  | { readonly is: "figure"; readonly figure: string }
  | { readonly is: "groups"; readonly groups: readonly { readonly cell: string; readonly figure: string }[] }
  | { readonly is: "rows"; readonly rows: readonly string[] }
  /** Each as the first row kept that has it writes it, with how many rows kept have it. One day written in two ways is one. An
   *  empty cell is none. "Acme" and "ACME" are two. */
  | { readonly is: "names"; readonly names: readonly { readonly cell: string; readonly rows: number }[] }
);
/** Why nothing came out of a recipe. `not_answered`: a part of it has no usable answer, or the table has no row that counts.
 *  `no_column_tells`: the AI says that the table can't answer (`TableRecipe.cant`). `at_fault`: code finds a fault in it.
 *  `names_unread`: a name that had to be read has no answer. `too_much_to_read`: there are too many of them, and nobody was asked
 *  about one. `amount_unread`, `day_unread`: no cell of the column that is taken is read as a number, or as a day, in the whole
 *  table or in the rows kept. `units_mixed`: some of the amounts to be added or put in
 *  order have "$" and others don't. `order_unread`: the cells that the order goes by can't be put in one. `order_not_of_groups`:
 *  groups are to be in the order of a column that isn't their own. `not_calculated`: `found/calc` made no exact figure of it. */
export type NotCarried =
  | "not_answered"
  | "no_column_tells"
  | "at_fault"
  | "names_unread"
  | "too_much_to_read"
  | "amount_unread"
  | "day_unread"
  | "units_mixed"
  | "order_unread"
  | "order_not_of_groups"
  | "not_calculated";
/** A row that isn't in what came out though it may belong there, with the first column on which that hangs: of a condition, of
 *  what is taken, or of the order where only the first few are given. Its cell there is empty, or isn't read as what is needed. */
export type PassedOver = { readonly row: string; readonly column: number; readonly why: "empty" | "unread" };
/** A column of days that a recipe goes by, in its conditions, its groups, its first or last or its order. Most of its cells are
 *  days, or the recipe went by those that are. */
export type DaysGoneBy = {
  readonly column: number;
  /** Its earliest and its latest cell, of all rows that count, as they are written. */
  readonly span: readonly [string, string];
  /** Its cell in each row that what came out is made of, in the table's order, so that it can be shown beside that row. */
  readonly cells: readonly { readonly row: string; readonly cell: string }[];
};
/** A recipe that an AI proposes for a member's question, and what the program made by it. */
export type TableRecipe = {
  /** What no column of the table tells, in the AI's words: then there is no recipe, and nothing was worked out. */
  readonly cant: AiWords | null;
  /** Every row, in the table's order, and what the program made of it by the recipe's conditions: no AI saw the rows. `null` where
   *  there is no recipe, for a line that only adds up others, and where it can't be told. */
  readonly rows: readonly { readonly row: string; readonly keeps: boolean | null }[];
  /** `null` where one of its parts has no usable answer. A part that changes nothing beside the others is `null` in it, as an
   *  order of one figure is. */
  readonly recipe: ProposedRecipe | null;
  readonly parts: { readonly [part in RecipePart]: Part };
  /** `null` where the recipe has a fault, or where the program can't carry it out. Such a recipe isn't one to propose. Where it
   *  keeps no row, that is what came out: no rows, no groups, no names, or a count or a sum of nothing. */
  readonly came: CameOut | null;
  /** Why `came` is `null`, and `null` where it isn't. */
  readonly notCarried: NotCarried | null;
  readonly apart: readonly DoneApart[];
  /** Rows counted in `came` whose number in `column` is the sum of the numbers of others, as that of a row "All" beside its parts
   *  is. `of`: those of them that are counted too, one or more. A fact of the table: it says nothing of whether the recipe is
   *  right. Seen is only a sum of the rows since the last that added up, of those right above that share a cell with it, or of
   *  such sums, and in a sum one that is as much as all the others counted, or as all the others of the table. */
  readonly twice: readonly { readonly row: string; readonly column: number; readonly of: readonly string[] }[];
  /** In the table's order. Also told where nothing came out since no cell of the rows kept is read. */
  readonly passed: readonly PassedOver[];
  /** Lines that only add up others, left out before anything else. */
  readonly sums: readonly string[];
  /** Each column that was read, for each thing looked for: every cell asked about, whether it was kept (`null`: no usable answer),
   *  and how many of the rows that count have it. Asked about is only a cell on which the other conditions leave a row to hang. */
  readonly read: readonly {
    readonly column: number;
    readonly looksFor: AiWords;
    readonly cells: readonly { readonly cell: string; readonly keeps: boolean | null; readonly rows: number }[];
  }[];
  /** Words of a condition that no cell of the column has. */
  readonly absent: readonly { readonly column: number; readonly words: AiWords }[];
  /** Cells that differ only by capitals, spaces, accents, periods, commas or apostrophes and were taken for different ones: of a
   *  condition one that it names and others that it doesn't, or those of the column of groups or of names. */
  readonly alike: readonly { readonly column: number; readonly cells: readonly string[] }[];
  /** How many are given of how many, where only the first few are. */
  readonly cut: { readonly shown: number; readonly of: number } | null;
  /** Each column of days that it goes by, where something came out. */
  readonly days: readonly DaysGoneBy[];
  /** What the cells show against its groups, where something came out of them all the same: how many rows the conditions keep, two
   *  or more, and how many groups these make, before any limit. Either that is one, or nearly every cell of the column differs in
   *  the whole table. The AI gave the grouping again when asked, or gave no better one, or wasn't asked, since names had to be read
   *  first. The question may ask for just that. `null` where nothing is to be said, without groups, and for a list, which they
   *  don't change. */
  readonly grouping: { readonly rows: number; readonly groups: number } | null;
};
/** Asks for the recipe by which a program answers a member's question from a table: which rows are kept and what is done with
 *  them. The AI is told the title and what each column holds, and not the rows; the program carries the recipe out. A row with
 *  fewer cells than there are headings has empty ones. Without a question, with two rows of one id, or with a row of more cells than
 *  headings it throws. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
export const tableRecipe: (
  handed: Handed,
  input: {
    /** What stands above the table. */
    readonly title: string;
    readonly headings: readonly string[];
    readonly rows: readonly TableRow[];
    readonly question: string;
  },
) => Made<TableRecipe> = tableRecipeImpl;

/** Where a recipe names a column: in one of its conditions, by its place, or as the column that it groups by, takes from or puts
 *  in order by. What is said of the recipe names the column there. */
export type DaysSaid =
  | { readonly part: "always"; readonly condition: number }
  | { readonly part: "any"; readonly group: number; readonly condition: number }
  | { readonly part: "group" | "of" | "sort" };
/** A column of days as one to go by: its earliest and its latest cell, and for an example its cell in the first row of what comes
 *  out by it, each as it is written. */
export type DaysShown = {
  readonly column: number;
  readonly span: readonly [string, string];
  readonly example: string;
};
/** A column of days that a recipe goes by, and what comes out by every other one. */
export type DaysToGoBy = DaysShown & {
  /** Where it stands in the result, beside its heading: the rows with its cells, as in `TableRecipe.days`, and the places in the
   *  recipe. */
  readonly stands: { readonly rows: readonly string[]; readonly said: readonly DaysSaid[] };
  /** Every other column of which most cells are days, in the table's order: what the same recipe gives if it goes by that one
   *  wherever it went by this. It may be one that the recipe goes by elsewhere. */
  readonly others: readonly (DaysShown & {
    readonly came: CameOut | null;
    /** Why `came` is `null`, and `null` where it isn't. `names_unread`: names would have to be read that weren't. */
    readonly notCarried: NotCarried | null;
    /** Whether that is the same figure, groups, names or rows, in the same order. `null` where nothing comes out. */
    readonly isSame: boolean | null;
    /** Whether a figure is another one: that of the whole, or of any group that either outcome gives, also where the other leaves
     *  it out. `null` where nothing comes out, or no figure. */
    readonly isOtherFigure: boolean | null;
  })[];
};
/** For each column of days that a recipe goes by, what would come out by every other. It takes the recipe's result and the table
 *  that it was made from. It asks no AI and keeps nothing. Where nothing came out, or the recipe goes by no day, the list is
 *  empty; where the table has no other column of days, `others` is. */
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
export const daysToGoBy: (
  made: Pick<TableRecipe, "recipe" | "came" | "days" | "read">,
  table: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] },
) => readonly DaysToGoBy[] = daysToGoByImpl;

/** Carries out a result's recipe on any table with its columns, such as another one with the same headings. It asks no AI.
 *  `keeps`: whether a cell, on one line, is what a condition "read" on that column looks for. `null`: nobody said, and if a row
 *  hangs on it nothing comes out (`names_unread`). A recipe that names a column that the table hasn't is a fault of the caller's
 *  code. */
export const carriedOut: (
  table: { readonly headings: readonly string[]; readonly rows: readonly TableRow[] },
  recipe: ProposedRecipe,
  keeps: (column: number, looksFor: string, cell: string) => boolean | null,
) => { readonly came: CameOut | null; readonly notCarried: NotCarried | null } = carriedOutImpl;

// ---- a question answered from the record ----

/** Some of a paper, page by page, in the paper's own order. `id` and `address` are the caller's own, which an AI is never told, and
 *  `page` is the number that a page has in its paper, from 1, or `null` where it has none. `day` is the paper's own as the record
 *  states it, as `dayInWords` writes it, or `null` where it states none: a day on which it came in or was changed is no such day.
 *  `isMeetingDay`: it is that of a meeting, and the paper's own isn't known; it is then told as such. An AI is told the title, the
 *  day and the numbers of the pages shown, and which pages between two of them it isn't shown: the caller gives numbers only where the
 *  member may know of the pages between. */
export type RecordPaper = {
  readonly id: string;
  readonly title: string;
  readonly day: string | null;
  readonly isMeetingDay?: boolean;
  readonly pages: readonly { readonly address: string; readonly page: number | null; readonly text: string }[];
};
/** A day, given as YYYY-MM-DD, as an AI is told it: "14 March 2051", so that none is read month first or day first. */
export const dayInWords: (day: string) => string = dayInWordsImpl;
/** A sentence, a heading or a table's row of a page, in the page's own words. */
export type PaperSentence = { readonly paper: string; readonly address: string; readonly text: string };
/** The same with the other places where it stands word for word, each in its own page's letters: in an answer, of those that were
 *  named. */
export type AnswerSentence = PaperSentence & { readonly copies: readonly PaperSentence[] };
/** What came of a question, in the papers' own sentences. Every number in it is a place in `sentences`. */
export type AnswerFromRecord = Part & {
  /** How far the sentences answer, by the pages that were shown, and never by the whole record. The program works it out of `parts`:
   *  "all" where each is whole, "none" where none has a line, else "some". `null` where that isn't settled: no answer came, or it was
   *  stopped before its end or has a fault. The sentences stand all the same. */
  readonly answers: "all" | "some" | "none" | null;
  /** Each once: first those that answer, by the parts of the question and within one by the papers' order; then those that stand only
   *  in `with`; and last those of `namedAtFirst`. */
  readonly sentences: readonly AnswerSentence[];
  /** What the question asks for, as the AI told it apart: the question's own words for it, `null` where the AI gave words that don't
   *  stand there; the sentences that answer it; and whether they give all of it. One may stand in several. Of an answer that isn't
   *  settled these are the parts of each reply, which may be the same ones twice. */
  readonly parts: readonly {
    readonly asked: string | null;
    readonly lines: readonly number[];
    readonly isWhole: boolean;
    /** Where a stronger AI calls it whole: the sentences by which it does. Any other may go and it stays whole. */
    readonly wholeOn?: readonly number[];
  }[];
  /** Of sentences that answer, those without which they would be taken for something else, the one that they changed among them. One
   *  of `needs` may answer itself, and is then in `parts` too. Of a first answer stands a heading on its line's page, as long as the line
   *  answers, and all that a line needed which stands again only since it differs.
   *  `replaced`: those of `needs` that, as the AI says, one of `lines` replaces wholly; it says nothing of when. None of them answers a
   *  part. It falls where the program sees that it can't be so: by the papers' days, by words that only propose, or since the same words
   *  stand in another paper too where nobody said so. */
  readonly with: readonly {
    readonly lines: readonly number[];
    readonly needs: readonly number[];
    readonly replaced: readonly number[];
  }[];
  /** Groups of sentences in `parts` that give one thing differently: of those in one at least two can't both be right, and not each
   *  need differ from each other. One alone in its group gives a thing in two ways itself. None holds two that the program proved to
   *  say the same, in whatever way their figures and days are written: then the others stand by twos. That they differ is the AI's word. */
  readonly differ: readonly (readonly number[])[];
  /** For each group of `differ`, in its order, by what the program proves that its sentences give two things: each of them another amount
   *  of money, or another day, than at least one other, and one alone two of them itself. The two amounts are for the same unit, as a
   *  month, or one figure for two times. `null` where that isn't proved, also where a word, a name or a number may make the two of
   *  different things. It says that there are two, and never that only one can be right. */
  readonly differBy: readonly ("amount" | "day" | null)[];
  /** Sentences that answer one part and give two amounts of money between them, one each, for the same unit, where the AI doesn't say
   *  that they differ: those that give the one, and those that give the other. It says that there are two, and never that they clash:
   *  both may be right. Each such pair stands once. */
  readonly twoAmounts: readonly (readonly [readonly number[], readonly number[]])[];
  /** Where sentences that answer one part stand under two or three numbers of contracts or cases, and no question names one: for each
   *  number those of the sentences that answer which have it, or else whose papers' titles do. Empty otherwise, also where anything ties
   *  two of the numbers together, since one contract may have both. One that has none of them, or several, is in none. */
  readonly heads: readonly { readonly number: string; readonly lines: readonly number[] }[];
  /** Sentences of the answer `before` that a whole second reply doesn't name again and that differ from none that it names, and so are no
   *  part of the answer: the AI named them before it had seen the other pages. They are in none of the lists above. */
  readonly namedAtFirst: readonly number[];
  /** With "some", the question's own words for the parts that aren't whole. */
  readonly notAnswered: readonly string[];
  /** Whether a part is open of which the AI gave words that don't stand in the question, so that nobody can tell which it is. */
  readonly isOpenUntold: boolean;
  /** The days from one day to another, counted by the program: only where the question asks for a length of time, or whether something
   *  was in time, late, due or within a term, and is answered, whole or in part, nothing differs, the sentences have exactly these two
   *  days, and none stands under the number of another contract or case. With "some" it says nothing of what is left open, which may
   *  be this count or another thing. None is made where one of `replaced` gives a day that no sentence that answers gives. `at`: the places of
   *  the sentences that give the first of the two days, and of those that give the second. */
  readonly counted: {
    readonly from: string;
    readonly to: string;
    readonly days: number;
    readonly at: readonly [readonly number[], readonly number[]];
  } | null;
  /** Whether the question asks for what no number of pages settles, as "which", "every" and "the latest" do. */
  readonly mayBeMore: boolean;
  /** What two AIs said of the same question, a first and a stronger one, where their answers were put together; missing where one alone
   *  answered. `onlyFirst`: sentences that answer and that only the first named, with why each stands: it gives another "amount" or "day"
   *  than `others`; the first AI "said" that they differ, or that it "replaces" them; the stronger one named "none" for that part; or
   *  `null`, where nobody can tell that it doesn't clash. What only the first named and clashes with nothing is in `namedAtFirst`.
   *  `onlyStronger`: those that answer and that only the other named. `isDisputed`: one calls a part whole that the other calls open, and
   *  both go by the same sentences or the stronger is the one that calls it open. */
  readonly two?: {
    readonly onlyFirst: readonly {
      readonly at: number;
      readonly why: "amount" | "day" | "said" | "replaces" | "none" | null;
      readonly others: readonly number[];
    }[];
    readonly onlyStronger: readonly number[];
    readonly isDisputed: boolean;
  };
};
/** What the same member asked just before, and what they were shown for it, in the papers' own words. A question may lean on it, as
 *  by "it". */
export type FormerQuestion = {
  readonly question: string;
  readonly quotes: readonly { readonly paper: string; readonly text: string }[];
};
/** Which sentences of these pages answer a member's question. The AI writes no answer: it names lines by their numbers, and the
 *  program sets their words. It is one message and is never cut: what doesn't fit is refused.
 *
 *  `before`: what the same question came to on other pages. Its sentences are shown first, so that they can be named again or beside
 *  a new one that differs; each one's paper is among `papers`, with no page where it has no new one. Where the second reply is whole
 *  and names a line, its lines are the answer, and each of before that it leaves out is in `namedAtFirst`, but for one that differed
 *  from a line that it names: that one still answers beside it, and the two differ, unless the reply puts it in `with`, as what another
 *  line changed; one that was said to be replaced stands on beneath what replaced it, where the reply names all of that again and says
 *  nothing of the old one; where it is whole and says
 *  that nothing answers, the first answer stands as it was; and else what either named stands, and how far it goes isn't settled.
 *
 *  `former`: the question before this one, where there is one. An AI is told its words and, by their numbers, those lines of this very
 *  message that were shown for it, in the order of `quotes`, which is to be the order shown; a quote that is no line here is told to
 *  nobody. Only the new question is answered: nothing of a result goes by the former one. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const answerFromRecord: (
  handed: Handed,
  input: {
    readonly question: string;
    readonly papers: readonly RecordPaper[];
    readonly before: AnswerFromRecord | null;
    readonly former?: FormerQuestion | null;
  },
) => Made<AnswerFromRecord> = answerFromRecordImpl;

/** A sentence, a heading or a row as it was named on a page, together with the next one there, in the page's own words; `null` where
 *  it isn't there or is the last. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const withNext: (page: string, sentence: string) => string | null = withNextImpl;

/** What else the pages have under the number of a contract or case that an answer stands under: another amount, where the question
 *  asks for one, or another day, where it asks about time. `named` are the answer's sentences and `shown` all words that a member
 *  reads with them. A line counts only where it has the number itself, and no other contract's, and an amount or a day that nothing
 *  shown has; an amount is one behind "$" or before "dollars". It may be for something else, and says nothing against the answer.
 *  Each text comes once, with every place where it stands, and the lines in the papers' order. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const alsoBeside: (
  question: string,
  answer: { readonly named: readonly PaperSentence[]; readonly shown: readonly string[] },
  papers: readonly RecordPaper[],
) => readonly {
  readonly number: string;
  readonly of: "amount" | "day";
  readonly sentences: readonly AnswerSentence[];
}[] = alsoBesideImpl;

/** Words to search by besides the member's own, eight at most. They are the AI's own, and are marked as such where a member is shown by what was
 *  searched. One with a figure that no question has isn't among them. */
export type OtherWords = Part & { readonly words: readonly AiWords[] };
/** Which other words an office's papers might have for what was asked. `notAnswered` is the part left open, as `AnswerFromRecord`
 *  has it; where it is empty, the whole question is, and with `null` nothing was searched yet. `former` is the question before this one, which it may lean on.
 *  `searched` are the words that were searched already, those first that matter most: the AI is told 25 at most, and none that is long. */
export const otherWords: (
  handed: Handed,
  input: {
    readonly question: string;
    readonly notAnswered: readonly string[] | null;
    readonly former?: string | null;
    readonly searched?: readonly string[];
  },
) => Made<OtherWords> = otherWordsImpl;

/** The numbers that contracts and cases go by in a text, each once and as it stands there: letters with figures, or figures
 *  alone, where "contract", "case", "number" or the like stands beside them. Without such a word "AB-1204" may be a form, a part
 *  or a road, and isn't given. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export const numbersOfMatters: (text: string) => readonly string[] = numbersOfMattersImpl;
