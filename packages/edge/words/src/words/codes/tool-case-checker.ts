// The words of `tool/case-checker`'s codes.

import type * as CaseChecker from "@civicsmith/tool-case-checker";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<CaseChecker.Missing, "code">
  | At<CaseChecker.Missing, "why">
  | CaseChecker.FileMissing
  | CaseChecker.FileUnreadable
  | At<CaseChecker.SignedThing, "signs">
  | At<CaseChecker.Unconfirmed, "code">
  | At<CaseChecker.Unconfirmed, "why">
  | At<CaseChecker.CalculationParts, "on">
  | CaseChecker.CheckerVersion
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-checker/1": "format",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "formats-container": [
    "source-unreadable",
    "over-limit",
    "directory",
    "member-encrypted",
    "inflate-failed",
    "crc-mismatch",
    "size-mismatch",
    "symlink",
    "member-method-unsupported",
    "member-ambiguous",
    "over-declared-size",
    "stream-end-mismatch",
  ],
  "case-judging": ["passage_text_not_carried"],
} as const satisfies Elsewhere<Met>;

export const caseChecker = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    not_included: "It is not in the file.",
    not_checked_here: "It can't be checked here.",
    signature_not_checked: "The signature could not be checked.",
    key_not_published: "The team has not published the key it was signed with.",
    file_too_large: "The file is too large.",
    picture_not_decoded: "The picture could not be opened.",
    passages_too_many: "There are too many passages to look for.",
    file_missing:
      "The case names this file, and it is not among those you gave. The case's docket says whether it has been destroyed since.",
    file_unreadable: "This file is damaged, or can't be opened here.",
    case_document: "The case",
    finding: "A finding",
    material: "A document or other material",
    attestation: "What somebody vouched for",
    text_not_compared: "Its text was not compared with the document.",
    register_file_not_compared: "The rows were not compared with the register's file.",
    stated_not_compared: "What is said about it was not compared with anything.",
    input_not_compared: "A figure the calculation uses was not compared with its source.",
    container_not_opened: "The archive it came in was not opened.",
    photo_bytes_differ:
      "The photo's file is not the one the case lists: it was saved again since. Its picture is checked by itself.",
    key_not_compared: "The key was not compared with the one the team publishes.",
    key_revoked: "The key it was signed with has been revoked.",
    edition_not_checked: "The other edition it rests on was not checked.",
    determined_edition_not_checked: "The edition that decides this was not checked.",
    calculation_not_recomputed: "The calculation was not worked out again.",
    binding_not_compared: "How the table's columns were matched was not compared.",
    calculation_differs_as_stated: "The calculation comes to another result, as the case itself says.",
    timestamp_authority_not_checked: "It was not checked who gave the timestamp.",
    earlier_timestamp_left_out: "The case says that an earlier timestamp was left out.",
    archive_not_visited: "The copy in the web archive was not visited.",
    input_not_carried: "because the case does not carry a figure it uses",
    workbook: "because it is a workbook",
    work_over_bound: "because it is too large to work out here",
    input: "A figure it uses",
    engine: "How it was worked out",
    result_key: "What its result is called",
    results: "Its result",
    binding: "How the table's columns were matched",
    rule_list_not_known: "The questions the rule was worked out by are not any that this checker has.",
    rule_not_worked_out: "The rule could not be worked out again here.",
    rule_calendar_differs: "By this checker's own calendar the rule comes out otherwise.",
    list_not_read: "because its questions can't be read here",
    place_not_read: "because its calendar can't be read here",
    answer_text_not_searched: "The document was not searched for what else it says.",
    not_carried: "because the case does not carry its text",
    in_part: "because part of its text is covered",
  },
  ELSEWHERE,
);

export const caseCheckerUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;

/** What is not as the case says it is. */
export const caseCheckerDifference = vocabulary<Codes<At<CaseChecker.Difference, "code">>>()({
  file_altered: "A file is not the one the case lists.",
  manifest_departs: "The case file's list of contents does not fit the case.",
  signature_fails: "A signature does not hold.",
  key_not_published: "The key that signed it is not among those the team publishes.",
  key_signs_nothing: "The case file lists a key that signs nothing in it.",
  check_fails: "A check of the case fails.",
  stated_fails: "What the case says of a rule, or a member's words in it, does not hold.",
  passage_differs: "A quoted passage is not as the case says.",
  picture_differs: "A picture is not as the case says.",
  timestamp_differs: "A timestamp does not hold.",
  calculation_differs: "A calculation does not come out as the case says.",
  act_words_differ: "What the case calls an act isn't what the details it gives of it make.",
  complete_edition_differs: "The complete edition in the file is not the one the signed case gives.",
});

/** Why it is not. */
export const caseCheckerDifferenceWhy = vocabulary<
  Codes<
    | At<CaseChecker.Difference, "why">
    | At<Extract<CaseChecker.Difference, { code: "signature_fails" }>, "fault">
    | At<Extract<CaseChecker.Difference, { code: "manifest_departs" }>, "fault.code">
    | At<Extract<CaseChecker.Difference, { code: "calculation_differs" }>, "why.on">
  >,
  Record<never, never>,
  { "case-checker": readonly ["input", "engine", "result_key", "results", "binding"] }
>()(
  {
    passage_address_differs: "The place given is not the one its document has.",
    passage_not_found: "Its words are not at that place in the text.",
    extracted_text_malformed: "The text it stands in can't be read.",
    other_pixels: "It shows something else than the case states.",
    not_a_picture: "It can't be read as a picture.",
    malformed: "It can't be read.",
    other_bytes: "It belongs to another file.",
    other_time: "It gives another time than the case states.",
    tells_hour: "It tells at what hour an unnamed source gave something.",
    other_purpose: "It was made for another purpose.",
    other_key: "It was made with another key than the case itself.",
    key_not_in_file: "The key that made it is not in the case file.",
    does_not_verify: "It does not fit what it is said to sign.",
    manifest_other_case: "It is the list of another case.",
    path_refused: "It names a file by a path that is not allowed.",
    part_differs: "Its parts are not as it says.",
    file_missing: "It leaves out a file the case needs.",
    file_differs: "It says something else of a file than the case does.",
    file_unexplained: "It lists a file the case says nothing of.",
    original_listed: "It lists an original that the case says is not carried.",
    stated_otherwise: "It comes to the same result, and the case says that it does not.",
  },
  { "case-checker": ["input", "engine", "result_key", "results", "binding"] },
);

/** How a signature of a case came out, and how its key stands to those the team publishes. */
export const caseCheckerSignatureCheck = vocabulary<
  Codes<
    | At<CaseChecker.SignatureCheck, "state">
    | At<CaseChecker.SignatureCheck, "published">
    | At<Extract<CaseChecker.SignatureCheck, { state: "not_checked" }>, "why">
  >
>()({
  holds: "The signature holds.",
  fails: "The signature does not hold.",
  not_checked: "The signature was not checked.",
  published: "Its key is among those the team publishes.",
  revoked: "The team has revoked its key. The file can't show whether it signed before that.",
  not_published: "Its key is not among those the team publishes.",
  not_asked: "Its key was not compared with the team's.",
  signatures_not_available: "Signatures can't be checked here.",
  file_not_held: "What it signs was not given as the case lists it.",
});
