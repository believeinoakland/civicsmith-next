// Which words are protected: a change to their translation from the assistant's draft is recorded as changed. The marks,
// the acts' names, and what a signed, final, irreversible or outward act does are protected by where they stand in the
// list; here are the others, that warn before an act or say who can see something.

import type { VocabularyName } from "./words/codes/index.ts";

/** Whole vocabularies of warnings, or of who can see what. */
// canon:3t497w — A protected word changed from the assistant's draft is recorded as changed and waits on nobody
export const PROTECTED_VOCABULARIES: readonly VocabularyName[] = ["withholding.opening-tells"];

/** Single words of a vocabulary, by key. */
export const PROTECTED_KEYS: readonly string[] = [
  "authority.discoverable",
  "authority.hidden",
  "browser.readable-by-changed-civicsmith",
  "browser.replaceable-by-hosting-account",
  "browser.written-by-civicsmith",
  "review-copies.may_be_published_by_name",
  "review-copies.what_leaves_cannot_be_revoked",
  "docket-inbox.contact_stays",
  "docket-inbox.home_details",
  "docket-inbox.listed_whole",
  "docket-inbox.photo_details",
  "docket-inbox.private_person",
  "docket-inbox.sold_standard",
  "docket-inbox.stays_listed",
  "docket-inbox.subject_is_listed",
  "docket-inbox.tell_us_to_take_back",
  "docket-inbox.withdrawal_is_told",
  "counsel-packets.no_legal_advice",
  "counsel-packets.not_for_filing",
  "filing-templates.needs_review",
  "filing-templates.starter",
  "filings.needs_review",
  "guides.legal_information_not_legal_advice",
  "instance.members",
  "instance.public",
  "keyholder.replaceable-by-hosting-account",
  "keyholder.written-by-civicsmith",
  "member-sign-ins.record_names_you",
  "member-sign-ins.source_sees_your_address",
  "member-sign-ins.source_sees_your_sign_in",
  "withholding.not_limited",
];

/** Words of a vocabulary that are spelled as a fixed term is and mean something else, by key, so that each has a key of
 *  its own. Every other word so spelled is the term. */
// canon:mmg9wy — Fixed term
export const OTHER_MEANINGS: ReadonlySet<string> = new Set([
  // How well a provider or a part of Civicsmith works, not where a thing stands on the path to publication.
  "ai-accounts.answering",
  "instance.healthy",
  // A wait that has come to its day, not a due date.
  "inquiry.due",
  // What a date in a document is the date of, not a mark on the document.
  "time.published",
  "time.signed",
]);
