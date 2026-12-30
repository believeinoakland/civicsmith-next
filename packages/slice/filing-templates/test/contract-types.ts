// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type {
  retireTemplate,
  reviewTemplate,
  TemplateUse,
  TemplateVersion,
  useTemplate,
  writeTemplate,
} from "../contract.ts";

/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;

/** At the highest risk a template is a briefing. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const briefing: [TemplateUse, Refuses<typeof writeTemplate>] = ["brief", "counsel_only"];

/** A starter template is refused by a code of its own, since the library lists it. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export const starter: Refuses<typeof useTemplate> & Refuses<typeof retireTemplate> & Refuses<typeof writeTemplate> =
  "template_starter";

/** A starter version nobody has reviewed is told with its label. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const unreviewed: Pick<TemplateVersion, "reviews" | "approvedBy" | "needsReview"> = {
  reviews: [],
  approvedBy: null,
  needsReview: true,
};
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error whoever records a review says whether it was made as a lawyer
export const unsaidLawyer: Takes<typeof reviewTemplate> = {} as Omit<Takes<typeof reviewTemplate>, "asLawyer">;
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error whoever records a review says whether it was of the whole version
export const unsaidWhole: Takes<typeof reviewTemplate> = {} as Omit<Takes<typeof reviewTemplate>, "whole">;
