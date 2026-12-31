// The words of `found/ai-jobs`' codes. Those of a fault are in `found-ai-exchange.ts`.

import type * as AiJobs from "@civicsmith/found-ai-jobs";
import { type Codes, vocabulary } from "../../bind.ts";

type Met = Codes<
  | AiJobs.Side
  | AiJobs.JobTooLarge["code"]
  | AiJobs.JobTooLarge["what"]
  | AiJobs.Stands
  | AiJobs.DayKind
  | AiJobs.AccountOutcome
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
  // How what was done stands beside a rule, by an AI's comparison.
  aligns: "What was done agrees with what the rule asks",
  diverges: "What was done differs from what the rule asks",
  open: "The record doesn't tell what was done",
  // The kind of days that were counted.
  calendar: "Calendar days",
  business: "Business days",
  // Whether something else could account for what a claim rests on.
  answered: "Something else could account for it",
  not_in_record: "Nothing else that was read could account for it",
  for_a_member: "Only a member can answer this",
  for_the_evidence: "The evidence decides this",
});
