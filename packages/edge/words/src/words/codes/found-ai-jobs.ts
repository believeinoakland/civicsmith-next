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
  // One line for each job.
  | (
      | AiJobs.ColumnHolds
      | AiJobs.Take
      | AiJobs.RecipePart
      | AiJobs.ProposedRecipe["sort" | "order"]
      | AiJobs.DoneApart
      | AiJobs.NotCarried
    )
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
    "Some sentences of the other edition weren't set beside this one, or have no sure answer. So it isn't said whether this one is gone or new.",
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
  reworded: "Said in other words",
  changed: "Changed",
  gone: "Gone",
  new: "New",
  // What a column of a table holds. "Count" is also what is taken of rows.
  identifier: "A number or code",
  category: "A kind, state or place",
  party: "Somebody from outside",
  money: "Dollars",
  count: "Count",
  date: "Day",
  note: "Free words",
  // What a recipe takes of a table's rows.
  sum: "Sum",
  first: "The row with the earliest day",
  last: "The row with the latest day",
  list: "Every row",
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
  // Why nothing came out of a recipe.
  not_answered: "Not every part of the recipe has an answer.",
  at_fault: "The recipe has a fault.",
  amount_unread: "A cell of the column to be added isn't written as a plain number or an amount in dollars.",
  day_unread: "A cell isn't written as a day that the program reads.",
  order_unread: "The program can't put these cells in order.",
  order_not_of_groups: "Groups can be put in order only by their own cell or by what was worked out.",
  not_calculated: "The program couldn't work it out exactly.",
});
