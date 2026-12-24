// The contract of `slice/review-copies`: the copy of a draft that its readers are given. The evidence drawn into it and
// what is missing; the copy as members see it, and its file; who outside the team may read it, and by which link; what
// readers say, and who has read the statement of what was left out; removing what may not be held; and the slot by
// which a case is composed from a draft.
//
// The draft itself, its words, who wrote them, its versions and its proposals are `slice/case-drafts`'. For now this
// contract only passes items on from `slice/case-drafts`: each is declared, explained, bound and started in that
// package, and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { CaseDrafts as ReviewCopies } from "@civicsmith/slice-case-drafts";

// ---- a grant's id, and what the composition root gives ----

export type { CoverReader, DemandKindReader, GrantId } from "@civicsmith/slice-case-drafts";
export { GRANT_ID } from "@civicsmith/slice-case-drafts";

// ---- drawing the evidence again ----

export { drawCopy } from "@civicsmith/slice-case-drafts";

// ---- what is missing, and the evidence drawn into a copy ----

export type {
  CopyContradiction,
  CopyEvidence,
  CopyMaterial,
  Drawn,
  EvidencePart,
  Missing,
  MissingCheck,
  MissingShown,
  MissingToldTo,
} from "@civicsmith/slice-case-drafts";

// ---- the review copy ----

export type {
  CopyNotDrawn,
  CopySentence,
  CopyWords,
  CounselMatter,
  CoverAbsent,
  CreditNotYours,
  Leaves,
  ReviewCopy,
  ReviewCopyFile,
  ReviewCopyFormat,
  StatementShown,
} from "@civicsmith/slice-case-drafts";
export { exportReviewCopy, readReviewCopy } from "@civicsmith/slice-case-drafts";

// ---- grants ----

export type { DayMalformed, GrantEnded, GrantShown, GrantUnknown, ReviewSecret } from "@civicsmith/slice-case-drafts";
export { grantReview, grants, revokeReview } from "@civicsmith/slice-case-drafts";

// ---- the reader's door ----

export type {
  CopyForReader,
  LinkPresented,
  LinkUnknown,
  MayBePublished,
  ReaderHasJoined,
  ReadingSent,
  ReadingsFull,
  StatementMissing,
} from "@civicsmith/slice-case-drafts";
export { openReviewCopy, READING_BOUNDS, sendReading } from "@civicsmith/slice-case-drafts";

// ---- comments and acknowledgments ----

export type {
  CommentShown,
  OwnStatement,
  ReadingGone,
  ReadingUnknown,
  StatementReadings,
} from "@civicsmith/slice-case-drafts";
export { acknowledgeStatement, commentOnDraft, commentsOnDraft, recordReading } from "@civicsmith/slice-case-drafts";

// ---- removing what may not be held ----

export type { ChangedFirst, DemandKindUnlisted, ExpungedPlace, NothingThere } from "@civicsmith/slice-case-drafts";
export { draftsExpungedUnderHold, expungeFromDraft } from "@civicsmith/slice-case-drafts";

// ---- what members are told ----

export type { CopyEvidenceCode, ReadingWaitsCode } from "@civicsmith/slice-case-drafts";
export { CASE_DRAFTS_ITEMS } from "@civicsmith/slice-case-drafts";

// ---- the slot: composing a case from a draft ----

export type {
  Composed,
  ComposeRefused,
  ComposerRegistered,
  DraftComposer,
  DraftWhole,
} from "@civicsmith/slice-case-drafts";
export { registerDraftComposer } from "@civicsmith/slice-case-drafts";

// ---- for the packages that prepare and sign ----

export type { StatementAsked, StatementFacts } from "@civicsmith/slice-case-drafts";
export { draftFor, statementFacts } from "@civicsmith/slice-case-drafts";
