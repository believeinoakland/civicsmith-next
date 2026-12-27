// The versions this checker holds.
import { methodVersions } from "@civicsmith/found-calc";
import { LIST_FORMS, OUTCOME_METHODS } from "@civicsmith/found-rule-questions";
import { GRADING_VERSIONS } from "@civicsmith/slice-basis";
import { CASE_FORMAT, CHECKS_VERSION } from "@civicsmith/slice-case-document";
import type { CheckerVersions } from "../contract.ts";

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:pmnrez — An older case document is read in the form it was signed in
export const CHECKER_VERSIONS: CheckerVersions = Object.freeze({
  checker: "civicsmith-checker/1",
  formats: [CASE_FORMAT],
  gradings: GRADING_VERSIONS,
  checks: [CHECKS_VERSION],
  calculations: methodVersions,
  outcomes: OUTCOME_METHODS,
  lists: LIST_FORMS,
});
