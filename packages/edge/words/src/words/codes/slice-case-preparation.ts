// The words of `slice/case-preparation`'s codes.

import type * as CasePreparation from "@civicsmith/slice-case-preparation";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of what was sent is at fault. The contract has no type of it. */
type Told = "reason" | "objection";

/** The codes a person meets in this package's answers. */
type Met = Codes<Told | At<CasePreparation.HeldState, "is"> | CasePreparation.VoidCause>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-evidence": ["reason"],
  "case-checks.cause": [
    "preparer_changed",
    "counsel_matter",
    "finding_moved",
    "source_lapsed",
    "acceptance_lapsed",
    "copy_lapsed",
    "material_removed",
    "credit_changed",
    "bar_changed",
    "lens_changed",
    "stake_changed",
    "conflict_moved",
    "calculation_changed",
    "standard_changed",
    "register_changed",
    "actions_changed",
    "determination_changed",
    "left_out_changed",
    "edition_overtaken",
    "material_deleted",
    "check_fails",
  ],
} as const satisfies Elsewhere<Met>;

export const casePreparation = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    held: "Checked and held, ready to be signed",
    void: "The check no longer holds",
    published: "Published",
    undetermined: "Whether the check still holds can't be told",
    replaced: "The case was prepared again.",
    ended: "An owner ended it.",
    objection: "What you object to",
    put_back: "Your team's copy was put back since, so its text is gone and what changed can't be told.",
  },
  ELSEWHERE,
);

/** Where an owner stands to a prepared case that all owners have to agree to. */
export const casePreparationOwner = vocabulary<Codes<CasePreparation.OwnerStands["stands"]>>()({
  agreed: "Agrees",
  objects: "Doesn't agree",
  asked: "Hasn't agreed yet",
});
