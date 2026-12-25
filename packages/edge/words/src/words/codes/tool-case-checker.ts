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
    photo_bytes_differ: "The photo is a copy with parts covered, so it differs from the original.",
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
  },
  ELSEWHERE,
);

export const caseCheckerUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
