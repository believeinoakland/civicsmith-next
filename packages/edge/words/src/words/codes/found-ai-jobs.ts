// The words of `found/ai-jobs`' codes. Those of a fault are in `found-ai-exchange.ts`.

import type * as AiJobs from "@civicsmith/found-ai-jobs";
import { type Codes, vocabulary } from "../../bind.ts";

type Met = Codes<AiJobs.Side | AiJobs.JobTooLarge["code"] | AiJobs.JobTooLarge["what"] | AiJobs.WhatWasDone>;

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
  // What was done to a sentence between two editions of a text.
  same: "The same",
  moved: "Moved",
  reworded: "Said in other words",
  changed: "Changed",
  gone: "Gone",
  new: "New",
});
