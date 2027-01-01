// The words of `found/ai-jobs`' codes. Those of most faults are in `found-ai-exchange.ts`.

import type * as AiJobs from "@civicsmith/found-ai-jobs";
import { type Codes, vocabulary } from "../../bind.ts";

type Met = Codes<
  | AiJobs.Side
  | AiJobs.JobTooLarge["code"]
  | AiJobs.JobTooLarge["what"]
  | AiJobs.ResultFault
  | AiJobs.Stands
  | AiJobs.DayKind
  | AiJobs.AccountOutcome
  | AiJobs.WhatWasDone
  | Extract<AiJobs.TwoEditions["first"][number]["otherwise"], string>
  | AiJobs.WordMark
  // One line for each job.
  | (AiJobs.Take | AiJobs.RecipePart | AiJobs.ProposedRecipe["sort" | "order"] | AiJobs.DoneApart | AiJobs.NotCarried)
>;

export const aiJobs = vocabulary<Met>()({
  job_too_large: "There is more here than an AI is asked about at once.",
  // What there is too much of, which stands with the most that is taken.
  documents: "Documents",
  rows: "Rows",
  columns: "Columns",
  counts: "Counts of the days between two days in the record",
  text: "Characters",
  parts: "Groups in which an AI would have to be asked",
  claim: "Characters of the claim and of what it rests on",
  rests: "Documents that the claim rests on",
  // What a result says of an answer, beside what the exchange found.
  not_reached: "No answer came to this.",
  not_compared:
    "Not every sentence of the other edition that could stand for this one is settled. So it isn't said whether this one is gone or new.",
  not_shown: "The AI named no sentence that shows this.",
  not_its_to_say: "The AI says that this isn't for it to answer.",
  // Where a document stands on a claim.
  for: "Speaks for it",
  against: "Speaks against it",
  both: "Speaks for it and against it",
  neither: "Shows neither",
  // How what was done stands beside a rule, by an AI's comparison: no finding, so that none says that a rule was met or broken.
  aligns: "Agrees",
  diverges: "Differs",
  open: "The record doesn't tell",
  // The kind of days that were counted.
  calendar: "Calendar days",
  business: "Business days",
  // Whether something else could account for what a claim rests on.
  answered: "Something was found that could also account for it",
  not_in_record: "Nothing found in what was read",
  // What was done to a sentence between two editions of a text.
  same: "The same",
  moved: "Moved",
  worded: "Worded otherwise",
  gone: "Gone",
  new: "New",
  // What an AI found that a reader would now do or believe otherwise, where that is nothing.
  nothing: "An AI found nothing that a reader would now do or believe otherwise",
  // What the program marks where two sentences differ.
  number: "A number",
  day: "A day or a month",
  not: "“Not” or a word like it",
  may_or_must: "“May”, “shall” or “must”",
  and_or: "“And” or “or”",
  // What a recipe takes of a table's rows.
  sum: "Sum",
  count: "Count",
  first: "The row with the earliest day",
  last: "The row with the latest day",
  list: "Every row",
  names: "Each different name, once",
  // The parts of a recipe.
  group: "How rows are put into groups",
  take: "What is taken",
  of: "The column it is taken from",
  sort: "What the answer is in order of",
  order: "Which way the order goes",
  result: "What was worked out",
  up: "The smallest, the earliest or the letter A at the top",
  down: "The largest or the latest at the top",
  // What a recipe can't say, which the program did besides.
  rows_unnamed: "No column has a cell of its own for each row, so a recipe can't say which rows these are.",
  first_or_last: "The program found the first or last row itself, and a recipe has no step for that.",
  order_by_letters: "The program put the words in order itself, and a recipe has no step for that.",
  names_once: "A recipe has no step for this: each name once.",
  // Why nothing came out of a recipe.
  not_answered: "Not every part of the recipe has an answer.",
  at_fault: "The recipe has a fault.",
  amount_unread: "A cell of the column to be added isn't written as a plain number or an amount in dollars.",
  day_unread: "A cell isn't written as a day that the program reads.",
  order_unread: "The program can't put these cells in order.",
  order_not_of_groups: "Groups can be put in order only by their own cell or by what was worked out.",
  not_calculated: "The program couldn't work it out exactly.",
});
