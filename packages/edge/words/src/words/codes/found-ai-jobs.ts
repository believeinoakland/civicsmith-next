// The words of `found/ai-jobs`' codes. Those of a fault are in `found-ai-exchange.ts`.

import type * as AiJobs from "@civicsmith/found-ai-jobs";
import { type Codes, vocabulary } from "../../bind.ts";

type Met = Codes<
  | AiJobs.Side
  | AiJobs.JobTooLarge["code"]
  | AiJobs.JobTooLarge["what"]
  // One line for each job.
  | (AiJobs.ColumnHolds | AiJobs.Take | AiJobs.RecipePart | AiJobs.ProposedRecipe["sort" | "order"] | AiJobs.DoneApart)
>;

export const aiJobs = vocabulary<Met>()({
  job_too_large: "There is more here than an AI is asked about at once.",
  // What there is too much of, which stands with the most that is taken.
  documents: "Documents",
  points: "Points to compare",
  rows: "Rows",
  columns: "Columns",
  sentences: "Sentences",
  counts: "Counts of days",
  text: "Characters",
  // Where a document stands on a claim.
  for: "Speaks for it",
  against: "Speaks against it",
  both: "Speaks for it and against it",
  neither: "Shows neither",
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
});
