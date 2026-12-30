// The words of `slice/case-signing`'s codes.

import type * as CaseSigning from "@civicsmith/slice-case-signing";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers. */
type Met = Codes<At<CaseSigning.SigningStands, "is"> | At<CaseSigning.ThinkingJudged, "stands">>;

export const caseSigning = vocabulary<Met>()({
  publishing: "Being published",
  published: "Published",
  stopped: "Not published",
  tells_of_none: "Tells of no source that a case withholds",
  tells: "Would tell of a source",
  not_judged: "Not judged yet, so it is kept back",
});

/** Why a case that was signed was not published. */
export const caseSigningStoppedBy = vocabulary<Codes<CaseSigning.StoppedBy>>()({
  not_held: "Something the case was checked against changed, the check was ended, or the case was prepared again.",
  case_not_ready: "One of the checks of the case no longer passes, or something it needs is missing.",
  case_format_unknown: "This version of Civicsmith no longer reads the form it was written in.",
  case_too_large: "It is longer than a case may be.",
  case_method_unknown: "This version of Civicsmith no longer has the method it was graded by.",
  case_malformed: "Its text can't be read as a case.",
  case_page_differs: "What its page would show is not what its text says.",
  team_differs: "It names another team than yours, or your team's name has not been recorded.",
  case_checks_failed: "Its text no longer passes the checks a stranger can make of it.",
  rule_files_outdated:
    "Civicsmith has corrected the questions or the calendar by which it says what the evidence shows of a rule.",
  owners_not_agreed: "Not every owner of the project agrees to it now.",
  thinking_judged_since:
    "It opens the project's thinking to everybody, and what may be shown of that has changed since it was prepared.",
  finding_unsigned: "One of its findings has no signature.",
  evidence_unsigned: "One of its documents has no signature.",
  signature_refused: "A signature does not match what was to be signed.",
  key_not_accepted: "The key it was signed with is no longer accepted.",
  not_an_owner: "Whoever signed it is no longer an owner of the project, or no longer active.",
  file_absent: "A file it carries is gone, or has changed since it was prepared.",
  gave_up: "It was not finished within 24 hours of being signed.",
  bytes_unknown: "Your team no longer holds the original of a document it would publish.",
  case_not_drawn: "The case has a number that your team's Civicsmith never gave out.",
  case_other_project: "The earlier editions of this case belong to another project.",
  edition_held: "An edition with this number is already published.",
  edition_stale: "Another edition of this case was published since it was prepared.",
  finding_edition_differs: "Another case has published a version of one of its findings since it was prepared.",
  question_unworded:
    "The words of one of its questions were removed for good. Reopen that question if it has an answer, give it words of your own, then prepare the case again.",
  material_unlawful: "It would show a document that your team deleted because it may not be held.",
  numbers_unsure: "This copy of your team's Civicsmith was put back, and the case's numbers are not settled yet.",
  signing_misdated: "The date it was signed doesn't fit when it was prepared or when the edition before was published.",
});
