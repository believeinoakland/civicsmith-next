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
import { forAndAgainst as forAndAgainstImpl } from "./src/for-and-against.ts";
import { JOBS_OFFERED as JOBS_OFFEREDImpl } from "./src/offered.ts";
import { tableRecipe as tableRecipeImpl } from "./src/table-recipe.ts";

// ---- what every job shares ----

/** The jobs, by the names that their exchanges and their results have. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type JobName =
  // One line for each.
  "for_and_against" | "table_recipe";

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
 *  and what the program adds up, shown. The refusal says what was read, so it is told only to the member whose work it is. */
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
  /** `null` where the recipe has a fault or keeps no row, or where the program can't carry it out, as where a cell to be added
   *  isn't written as a plain number or an amount in dollars. Such a recipe isn't one to propose. */
  readonly came: CameOut | null;
  readonly apart: readonly DoneApart[];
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
