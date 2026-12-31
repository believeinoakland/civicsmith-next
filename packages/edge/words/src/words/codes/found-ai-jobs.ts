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
  | AiJobs.WhatWasDone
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
  for_a_member: "Only a member can answer this",
  for_the_evidence: "The evidence decides this",
  // What was done to a sentence between two editions of a text.
  same: "The same",
  moved: "Moved",
  reworded: "Said in other words",
  changed: "Changed",
  gone: "Gone",
  new: "New",
});
