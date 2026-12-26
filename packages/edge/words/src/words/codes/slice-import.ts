// The words of `slice/import`'s codes. What it passes on from `slice/import-keeping` has its words there.

import type * as Import from "@civicsmith/slice-import";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text it is about. The contract has no type of it. */
type Told = "reason" | "checked" | "says" | "issue";
/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Import.EditionShown, "limit"> | At<Import.ImportedFinding, "role">>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "import-keeping": ["beneath"],
  "case-document": ["relied_on", "supporting"],
} as const satisfies Elsewhere<Met | Told>;

export const imported = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    recreating_is_not_endorsing:
      "Recreating a finding shows that the case holds together. It never shows that the finding is true.",
    reason: "The reason",
    checked: "What was checked",
    says: "What follows from a gap",
    issue: "The issue",
  },
  ELSEWHERE,
);

export const importedAcceptance = vocabulary<Codes<At<Import.Acceptance, "stands.is">>>()({
  in_force: "In force",
  suspended: "Suspended, because it did not recreate in a later check",
  withdrawn: "The acceptance was withdrawn",
});

export const importedAcceptanceGiven = vocabulary<
  Codes<keyof Import.AcceptanceGiven["counts"] | Import.LeftOut>,
  Record<never, never>,
  { refusal: readonly ["did_not_recreate", "gaps_unstated", "only_beneath"] }
>()(
  {
    accepted: "Accepted by our team",
    accepted_already: "It was accepted already.",
    not_asked: "You did not choose it.",
  },
  { refusal: ["did_not_recreate", "gaps_unstated", "only_beneath"] },
);

export const importedImportActDid = vocabulary<Codes<At<Import.ImportAct, "did">>>()({
  brought_in: "Brought in",
  files_added: "Files were added.",
  document_added: "A document was added.",
  asked_to_check_again: "A member asked for a new check.",
  checked: "Checked",
  accepted: "Accepted by our team",
  acceptance_withdrawn: "An acceptance was withdrawn.",
  acceptance_kept: "An acceptance was kept.",
  documents_filed: "Its documents were added to your team's.",
  flagged: "Flagged",
  flag_cleared: "A flag was cleared.",
  watch_set: "A member began to watch its docket.",
  watch_ended: "A member stopped watching its docket.",
  publisher_moved: "Its publisher changed something.",
  expunged: "Something was removed for good.",
});

export const importedExpungedPlaceAt = vocabulary<
  Codes<At<Import.ExpungedPlace, "at"> | At<Import.ImportAct, "what">>
>()({
  edition: "The whole edition",
  document: "One document or observation of the case",
  acceptance: "The words of an acceptance",
  flag: "The words of a flag",
  docket_entry: "An entry of the publisher's docket",
  publisher_says: "What the publisher says of itself",
});
