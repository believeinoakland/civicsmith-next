// The words of `substrate/analysis-proposals`' codes: which text a refusal of it calls wrong.

import type * as AnalysisProposals from "@civicsmith/substrate-analysis-proposals";
import { type Codes, vocabulary } from "../../bind.ts";

export const analysisProposals = vocabulary<Codes<AnalysisProposals.ProposalPart>>()({
  reason: "Your reason",
  note: "Your note",
  words: "The source's own words",
  question: "Your question",
});
