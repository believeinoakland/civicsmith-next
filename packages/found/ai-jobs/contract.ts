// The contract of `found/ai-jobs`: the jobs that are asked of an AI through `found/ai-exchange`. Each is made for one matter
// from what its caller hands in, and has the way its documents are laid out, what is asked, the form of the answer, what the
// program puts right and checks, and what is asked once more. Once the exchange is over, `resultOf` says what it came to in
// the caller's own ids and the documents' own words.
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
import { anotherAccount as anotherAccountImpl } from "./src/another-account.ts";
import { forAndAgainst as forAndAgainstImpl } from "./src/for-and-against.ts";
import { JOBS_OFFERED as JOBS_OFFEREDImpl } from "./src/offered.ts";
import { ruleBesideRecord as ruleBesideRecordImpl } from "./src/rule-beside-record.ts";
import { tableRecipe as tableRecipeImpl } from "./src/table-recipe.ts";
import { twoEditions as twoEditionsImpl } from "./src/two-editions.ts";

// ---- what every job shares ----

/** The jobs, by the names that their exchanges and their results have. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type JobName =
  // One line for each.
  "for_and_against" | "rule_beside_record" | "another_account" | "two_editions" | "table_recipe";

/** The jobs that a team is offered through the exchange. Whatever starts a job for a team, or tests an AI for what a team is
 *  offered, goes by this list, and no setting adds to it. A job joins it once the rules that an AI is told are final and
 *  approved, and an AI has passed Civicsmith's test for the job under them. */
// canon:3axwg0 — No team is offered a job through the exchange until the final rules are approved and the job is tested under them
export const JOBS_OFFERED: readonly JobName[] = JOBS_OFFEREDImpl;

/** The rules that an AI is told, whole, with the lines that say what kind of step this is. `short` is for a question on what
 *  came out of an answer, which needs few of them. Which rules a step tells is their holder's. */
export type RulesTold = { readonly work: string; readonly short: string };
/** What every job is handed: the rules, and the caller's SHA-256 of a text, in hex. */
export type Handed = { readonly rules: RulesTold; readonly digest: (text: string) => string };
/** A document by the caller's own id, which an AI is never told. No two of a job have the same. The AI is given all of `text`:
 *  one that was cut short isn't handed in. Documents are handed in in an order of the record's own, and not in that in which an
 *  AI came to them. */
export type Document = { readonly id: string; readonly title: string; readonly text: string };

/** A document's own words, taken out of it by the program: `text` stands there from `from` on. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export type Quote = { readonly document: string; readonly from: number; readonly text: string };
/** Words that an AI wrote itself. They are `slice/answer-check`'s to judge before anybody sees them. */
export type AiWords = { readonly byAi: string };
/** What is said of an answer that stands: a flaw of it, or that the AI holds to it or leaves something open. `ways` are the two
 *  answers that it could be read as, but for sentences, which are among `quotes`, `other` is the caller's id of what it doesn't go with, or the name of a part, and `quotes`
 *  are the sentences that show it. */
export type Fault = {
  readonly code: Exclude<CodeName, "says_it_directly" | "read_as_meant" | "no_check">;
  readonly ways: readonly [string, string] | null;
  readonly other: string | null;
  readonly quotes: readonly Quote[];
};
/** What every answer in a result has beside itself. `open`: what the AI says that the documents leave open. */
export type Part = { readonly faults: readonly Fault[]; readonly open: AiWords | null };

/** More was handed in than a job takes. `text` counts characters, of all that is handed in or, with the sentences' numbers
 *  and what the program adds up, shown. `counts` are those of a rule beside the record, between every two days that the record
 *  tells of: some 25 days are the most, or 17 where business days are counted too. The refusal says what was read, so it is told only to the member whose work it is. */
export type JobTooLarge = {
  readonly ok: false;
  readonly code: "job_too_large";
  readonly what: "documents" | "points" | "rows" | "columns" | "sentences" | "counts" | "text";
  /** The most that a job takes. */
  readonly most: number;
};
/** A job, made for one matter: the same for the same things handed in. `resultOf` reads what its own exchange came to, also
 *  where that was stopped before its end; what no answer came to has nothing in the place of its label. */
// canon:0cznyk — `found/ai-jobs`: the jobs asked of an AI through the exchange, each with its layout, form and checks
export type Made<Result> =
  { readonly ok: true; readonly job: Job; readonly resultOf: (outcome: Outcome) => Result } | JobTooLarge;

// ---- evidence for and against a claim ----

/** On which side of a claim a paper speaks, made by the program from the sentences that the AI named. */
export type Side = "for" | "against" | "both" | "neither";
export type ForAndAgainst = {
  /** Every paper handed in, in that order. */
  readonly papers: readonly ({
    readonly document: string;
    /** `null` where no usable answer came, whose fault says why, or where the paper has no words, so that nobody was asked. */
    readonly label: Side | null;
    /** The sentences that speak for the claim, and those that speak against it, as they stand in the paper. */
    readonly for: readonly Quote[];
    readonly against: readonly Quote[];
    /** A paper that was first given as both, and speaks for one side alone by the plainest meaning of a word: the word as it
     *  stands in the claim, that meaning, and the other. */
    readonly word: { readonly word: string; readonly plainest: AiWords; readonly other: AiWords } | null;
    /** Figures of one kind that stand together in a sentence, added up by the program, as the AI was told them. `unit` is the
     *  paper's own word, or "$". Whether something was counted twice isn't known. */
    readonly sums: readonly {
      readonly from: Quote;
      readonly parts: readonly string[];
      readonly sum: string;
      readonly unit: string;
    }[];
  } & Part)[];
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
  /** The documents that nobody read, since they have no words, or since nobody was asked at all. No label speaks of them:
   *  "open" is said of the others alone, and an exception may stand in one of these. */
  readonly unread: readonly string[];
  /** Every point handed in, in that order. */
  readonly points: readonly ({
    readonly point: string;
    /** What the AI says. That no fault is told beside it doesn't mean that it was proved.
     *  `null` where no usable answer came, or one without a sentence of the rule or of the record, whose fault says so; and
     *  where nobody was asked, since the point, the rule or the record has no words. */
    readonly label: Stands | null;
    /** All the sentences that the AI rests this on, in their order: of the rule, and the exception where that decides; and of
     *  the record, with those that tell of the days counted. A member is shown them all. One that the AI named and that isn't
     *  there is told as a fault. */
    readonly rule: readonly Quote[];
    readonly record: readonly Quote[];
    /** The days on which it rests, or `null` where it rests on none, or on days that no sentence of `record` here tells of.
     *  Where they go against the label, and what else the rule says may let that be, the faults have `held`, with `other`
     *  "count". */
    readonly count: DaysCounted | null;
  } & Part)[];
};
/** Asks of each point how what was done stands beside what the rule asks, with every sentence that this rests on. `countDays`
 *  counts the days between two, the first of them not counted; it is asked of every two days that the record tells of, and
 *  answers `null` where it can't count them. Business days are counted where a text speaks of them and `holidays` isn't `null`;
 *  the AI is told those holidays. Points left open are asked about once more by themselves. Two points of one id, or a document
 *  that is handed in as rule and as record, are a fault of the caller's: it throws. */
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

/** `answered`: something else could also account for it. `not_in_record`: nothing that was read could. The other two: only a
 *  member may write it, or only the evidence may settle it. */
export type AccountOutcome = "answered" | "not_in_record" | "for_a_member" | "for_the_evidence";
/** Its faults are those of the answer, and then of what was said of each document, which has that document as `other`. */
export type AnotherAccount = {
  /** `null` where nobody was asked, or where no usable answer came or stands: "answered" has a sentence that shows it, and
   *  "not_in_record" is told only where every document was read, at least one beside those that the claim rests on, and none is
   *  said to hold such a thing. */
  readonly outcome: AccountOutcome | null;
  /** The AI's own sentence on what else could account for it, for a member only beside `quotes`. Nothing hangs on it: `null`, and no
   *  fault, where none came, or where it has a figure or a day that those sentences don't have. */
  readonly account: AiWords | null;
  /** The sentences that the AI named for its answer, as they stand in the documents: what a member counts on. */
  readonly quotes: readonly Quote[];
  /** The documents that the AI says hold such a thing. `account` may tell of one alone. */
  readonly accounts: readonly string[];
  /** The documents of which the AI said something, and, where it said anything at all, those that the claim rests on. */
  readonly looked: readonly string[];
  /** The others, those without words among them. */
  readonly unread: readonly string[];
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

/** What was done to a sentence. `same`: the second edition has it word for word, among the same sentences. `moved`: word for
 *  word, at another place. `reworded`: a reader learns the same from other words. `changed`: something else is said in its
 *  place. `gone`: nothing stands for it. `new`: a sentence of the second edition that stands for none of the first. */
export type WhatWasDone = "same" | "moved" | "reworded" | "changed" | "gone" | "new";
/** Every sentence of both editions, in its own order. A fault's `other` is the edition of the sentence that an answer doesn't go
 *  with, and that sentence is among its quotes. */
export type TwoEditions = {
  /** The editions that nobody read, since they have no words, as a scan has none. Where there is one, no sentence of the other
   *  has a label, since nothing shows that it is gone or new. */
  readonly unread: readonly string[];
  readonly first: readonly ({
    readonly quote: Quote;
    /** `null` where no usable answer came, or where the two texts refute the one that did: its faults say so. */
    readonly label: Exclude<WhatWasDone, "new"> | null;
    /** The sentence of the second edition that stands for it. */
    readonly as: Quote | null;
    /** Every place at which its words and those of `as` differ, to the letter, in their order and on one line: found by the
     *  program in the two sentences, whatever the AI says. So a sentence that is said to be only reworded has them too. One of
     *  the two is `""` where words were only put in or left out. Empty where only spaces beside a stop differ. `null` where
     *  there are no two sentences with other words, and for a piece of a very long sentence that was cut at another word in the
     *  other edition. */
    readonly differ: readonly { readonly was: string; readonly now: string }[] | null;
  } & Part)[];
  readonly second: readonly ({
    readonly quote: Quote;
    /** `null` where it stands for one of the first, and also where that isn't known, so that `of` is `null` too. */
    readonly label: Extract<WhatWasDone, "new"> | null;
    /** The sentence of the first edition that it stands for. */
    readonly of: Quote | null;
  } & Part)[];
};
/** Asks what was done to each sentence between two editions of one text. Every sentence that stands word for word in both the
 *  program finds itself, and its own label holds whatever the AI says. Where the words settle all, nobody is asked. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export const twoEditions: (
  handed: Handed,
  input: { readonly first: Document; readonly second: Document },
) => Made<TwoEditions> = twoEditionsImpl;

// ---- working from a table ----

/** A row of a table by the caller's own id, which an AI is never told, with its cells in the order of the headings. */
export type TableRow = { readonly id: string; readonly cells: readonly string[] };
/** What a column holds, whatever its heading says: a number or code that names a row's thing; a kind, state or place that many
 *  rows share; somebody from outside; dollars; how many of something; a day; free words. */
export type ColumnHolds = "identifier" | "category" | "party" | "money" | "count" | "date" | "note";
/** What is taken of each group, or of all rows kept: the numbers of a column added up, how many rows there are, the row with the
 *  earliest or the latest day in a column, or every row as it stands. */
export type Take = "sum" | "count" | "first" | "last" | "list";
/** What the program did for a recipe besides `found/calc`'s calculations, so that no recipe of `found/calc` says it. A caller that
 *  proposes one says what is missing, and proposes none that comes out otherwise than `came`. `rows_unnamed`: no column has a
 *  cell of its own for each row, by which a recipe could keep the same rows. `first_or_last`: the row of the first or last day.
 *  `order_by_letters`: an order by a column of words. */
export type DoneApart = "rows_unnamed" | "first_or_last" | "order_by_letters";
/** The five parts of a recipe, beside its rows. */
export type RecipePart = "group" | "take" | "of" | "sort" | "order";
/** A recipe but for its rows. Columns are told by their place, from 0. `group`, `of`, `sort` and `order` are `null` where there
 *  is none. `sort`: a column, or what was worked out. */
export type ProposedRecipe = {
  readonly group: number | null;
  readonly take: Take;
  readonly of: number | null;
  readonly sort: number | "result" | null;
  readonly order: "up" | "down" | null;
};
/** What came out of a recipe, all of it calculated by the program from the table's cells: a figure as "$1,250.50", one for each
 *  group with the group's own cell, or rows by the caller's ids. Rows of the same first or last day are all there. All are in
 *  the table's order where the recipe has none. */
export type CameOut =
  | { readonly is: "figure"; readonly figure: string }
  | { readonly is: "groups"; readonly groups: readonly { readonly cell: string; readonly figure: string }[] }
  | { readonly is: "rows"; readonly rows: readonly string[] };
/** A recipe that an AI proposes for a member's question, and what the program made by it. */
export type TableRecipe = {
  /** Every column, in the order of the headings. `null` where no usable answer came. */
  readonly columns: readonly ({ readonly holds: ColumnHolds | null } & Part)[];
  /** Every row, in the table's order, and whether the recipe keeps it. */
  readonly rows: readonly ({ readonly row: string; readonly keeps: boolean | null } & Part)[];
  /** `null` where one of its parts has no usable answer. */
  readonly recipe: ProposedRecipe | null;
  readonly parts: { readonly [part in RecipePart]: Part };
  /** `null` where the recipe has a fault, or where the program can't carry it out, as where a cell to be added isn't written as a
   *  plain number or an amount in dollars. Such a recipe isn't one to propose. Where it keeps no row, that is what came out:
   *  no rows, no groups, or a count or a sum of nothing. */
  readonly came: CameOut | null;
  readonly apart: readonly DoneApart[];
  /** What the AI, shown what came out, said of whether it answers the question. `false`: it said no, and gave no change that can
   *  be read and carried out whole, so that `came` is what it said no to. `null` where it wasn't shown or didn't say, and where it changed the
   *  recipe, for what came out then it isn't shown. */
  readonly stands: boolean | null;
  /** Rows that may be counted twice in `came`, as a line "Total" kept with what it sums up is: each is kept, and its number is as
   *  much as `of`, of which some are kept too. It may also be chance. A sum of rows that don't stand right above it isn't seen,
   *  unless it is as much as all the others kept. A member is shown these rows beside the figure. */
  readonly twice: readonly { readonly row: string; readonly of: readonly string[] }[];
  /** Rows, kept or not, whose cell in the column that is taken may be a number or a day and is written in a form that the program
   *  doesn't read, as "€5" and "(500)" are. Where one isn't kept, a member is told that `came` is without it. */
  readonly unread: readonly string[];
};
/** Asks for the recipe by which a program answers a member's question from a table: what each column holds, which rows are kept
 *  and what is done with them. The program carries it out and shows the AI once what came out, beside the question; it then
 *  keeps its recipe or changes it. A row with fewer cells than there are headings has empty ones. Without a question, with two
 *  rows of one id, or with a row of more cells than headings it throws. */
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
