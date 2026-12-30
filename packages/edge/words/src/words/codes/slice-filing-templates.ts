// The words of the codes of `slice/filing-templates`, those of what a text is for among them, which `slice/filings` passes on.

import type * as FilingTemplates from "@civicsmith/slice-filing-templates";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** What the contract has no code of: which part of what was given a refusal is about, told as a fact; and the label of a
 *  template that isn't Civicsmith's own and began as one of its starter templates, which its answer tells as
 *  `needsReview`. */
type Told = "words" | "title" | "notes" | "reason" | "named" | "of" | "credential" | "looked" | "says" | "needs_review";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | FilingTemplates.TemplateUse
  | FilingTemplates.TemplateOrigin
  | At<FilingTemplates.TemplateReview, "found">
  | At<FilingTemplates.TemplateWritten, "gone">
  | At<FilingTemplates.TextPurpose, "for">
  | At<FilingTemplates.TextPurpose, "audience">
>;

export const filingTemplates = vocabulary<Met>()({
  send: "Words to send or file",
  brief: "A briefing for a lawyer",
  starter:
    "One of Civicsmith's starter templates. It needs competent review before filing, until a lawyer has reviewed it.",
  team: "Your team's own",
  needs_review:
    "It began as one of Civicsmith's starter templates. It needs competent review before filing, until a lawyer has reviewed it.",
  no_concerns: "No concerns",
  concerns: "Concerns",
  changes_asked: "Asks for changes",
  comment: "A comment",
  expunged: "Words were removed for good.",
  action: "For an action",
  account: "An account of what was found",
  chance_to_fix: "A chance to put it right",
  the_office: "The office",
  members: "Members",
  oversight: "An oversight body",
  public: "The public",
  anyone: "Anyone",

  words: "Words",
  title: "Title",
  notes: "Notes",
  reason: "Reason",
  named: "Who made the review",
  of: "Their organization",
  credential: "Their credential",
  looked: "What was looked at",
  says: "What the review says",
});
