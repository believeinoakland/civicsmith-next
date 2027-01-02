// The words of `slice/case-judging`'s codes.

import type * as CaseJudging from "@civicsmith/slice-case-judging";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | CaseJudging.DocumentCheck
  | CaseJudging.SentenceUnsupported
  | CaseJudging.SentenceFactNotCited
  | CaseJudging.SentenceContradicted
  | CaseJudging.RecordCheck
  | CaseJudging.StatedCheck
  | At<CaseJudging.CheckFault, "part">
  | CaseJudging.HourToldBy
  | At<CaseJudging.CaseFileEntry, "is">
  | CaseJudging.PassageTextNotCarried
  | CaseJudging.MarkedAs
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-document": [
    "account",
    "says",
    "why_this_subject",
    "scope",
    "left_out",
    "acknowledgment",
    "what_changed",
    "finding",
    "fact",
    "opinion",
    "question",
    "own_reason",
  ],
  "case-facts": ["timestamp"],
} as const satisfies Elsewhere<Met>;

export const caseJudging = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    no_relied_on_finding: "The case rests on no finding.",
    finding_below_bar: "A finding falls short of the project's bar.",
    finding_unsupported:
      "A finding has nothing for it that counts. Compare the text of a passage that supports it with its page, and say that it matches; or add other evidence for it, or leave it out. Text that nobody has compared doesn't count.",
    strength_differs: "A finding's strength, worked out again, is not the one the case gives.",
    chain_incomplete: "Something a finding rests on is missing from the case.",
    evidence_unreached: "The case holds evidence that no finding rests on.",
    grounds_malformed: "A finding's sets of reasons don't fit together.",
    finding_text_differs: "A finding's words are not those it was concluded with.",
    hunch_uncleared: "A finding rests on a hunch nobody cleared.",
    anonymous_uncorroborated: "A finding rests on an unnamed source alone.",
    independence_overstated: "The case says that things come from different places when that is not shown.",
    material_unlisted: "A document cited is not in the list of materials.",
    passage_misstated: "A passage is not what the document says at that place.",
    material_not_presentable: "A document can't be shown as the case says.",
    original_carried: "The case carries an original where it should carry a copy.",
    original_fingerprint_told:
      "The case gives an original's own fingerprint where it carries a copy, or leaves it out where it carries the original.",
    cover_unexplained: "It isn't said what a copy covers.",
    private_list_told:
      "More is told of a list of private persons that wasn't public than that it supports a finding, or a finding rests on it alone.",
    extract_differs: "Rows from a register, or the file they come from, are not stated as they must be.",
    standard_text_carried: "The case carries the text of a standard that must be paid for.",
    standard_passage_unrelied: "The case quotes a standard where nothing rests on it.",
    benchmark_called_violation: "The case says that a rule was broken, and nothing in it shows that the rule binds.",
    office_finding_unsupported:
      "A finding about an office does not show enough for what it says, or gives as its duty a rule held only as a benchmark for it. Conclude it again and name what shows each part. A policy or standard that your team holds only as a benchmark for the office can't be what it had to do. If it does bind the office, first record what makes it so, such as that the office adopted it. If no rule or duty applied, conclude only what happened, as a fact against nobody, and say that it isn't a finding against an office.",
    calculation_incomplete: "A calculation can't be followed from the case alone.",
    custody_incomplete: "It isn't said how a document reached the team.",
    withheld_source_unexplained: "A source is not named, and the case doesn't say so.",
    self_attested_undisclosed: "A member vouched for their own work, and the case doesn't say so.",
    capture_grade_differs: "A document's grade, worked out again, is not the one the case gives.",
    acceptance_incomplete: "Another team's work is used, and it isn't said on what it was accepted.",
    left_out_inconsistent:
      "What the case says was left out or set aside doesn't fit the rest of it: a finding isn't in the case or rests on that very thing, an event stands in the timeline too, or nothing shows that an obligation's law ended.",
    determination_unsupported: "A determination rests on nothing the case shows.",
    determination_overstated: "A determination says more than its findings show.",
    outcome_unsupported: "An outcome is told with nothing that shows it.",
    hour_told: "The case tells at what hour an unnamed source gave something.",
    calculation_not_borne_out:
      "A calculation gives another result than the case says, or uses numbers tied to no source. Correct it, tie it to its source, or leave it out: saying so in the case isn't enough.",
    searched_inconsistent: "What the case says was searched does not fit together.",
    lens_inconsistent: "What the case says of its declared bias does not fit together.",
    machine_drafts_inconsistent: "What the case says of machine drafts does not fit its text.",
    reference_unlisted: "The case points to something it does not list.",
    person_fact_not_quoted:
      "Somebody is named beside their race, sex, age or the like, and no document's own words are cited for them. Cite the passage of a finding that states it.",
    metadata_missing: "Something every case must state is missing.",
    previous_edition_missing: "The case is a new edition and doesn't name the one before.",
    statement_missing: "One of the statements every case makes about itself is missing.",
    tie_unattested: "A tie is told that nobody vouched for.",
    sentence_framed: "A sentence is framed by the declared bias.",
    claim_not_shown:
      "A finding gives a quotation, date, figure or name that none of its evidence has. Change the claim, or add evidence that shows it. If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it. Read that figure in again from a passage that has it, or have it worked out from one.",
    words_not_shown:
      "The title, or what the team says of a contradiction or a calculation, gives a quotation, date, figure or name that the evidence for it doesn't have. Change those words, or add evidence that shows it. If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it. Read that figure in again from a passage that has it, or have it worked out from one.",
    sentence_unsupported:
      "A sentence states a fact and cites nothing that shows it: nothing at all, something that isn't there, or only what a member wrote or a question asks. A question that a determination leaves open shows nothing that happened: cite what answers it. If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it.",
    sentence_fact_not_cited:
      "A quotation, date, figure or name in a sentence is in nothing it cites. Change the sentence, or cite what shows it. A question that a determination leaves open shows nothing that happened, whatever it says: cite what answers it, ask it again as a question, or say that your team asked whether it is so. What a search looked for shows only that it was looked for, or that nothing was found on it: say that your team looked for it or found no record of it, and not that there is none. Say what your team asked, looked for or did not find in a sentence that says nothing else. If it is an amount that wasn't found in the words cited for it, read the amount in again from a passage that has it. If it comes from a calculation, open that: it says where a figure it rests on wasn't found in the words cited for it.",
    sentence_contradicted: "A sentence says something other than what the record holds.",
    counsel_matter: "The project is a counsel matter, so nothing of it is published.",
    finding_moved: "A finding has changed since the case was prepared.",
    contradiction_undisclosed: "A finding has a contradiction the case doesn't tell of.",
    material_not_in_use: "A document is being held back.",
    source_not_consented: "A source is named who has not agreed to it.",
    withheld_source_misstated: "What the case says of an unnamed source is not what the record holds.",
    self_attested_misstated: "What the case says of who vouched for a document is not what the record holds.",
    withdrawal_waiting: "A source has taken back their agreement, and nobody has dealt with it.",
    person_without_basis:
      "A person is named with no reason that allows it, or is told of by title and named all the same; or one title is said of two people who share a name.",
    acceptance_lapsed: "Another team's work is no longer accepted.",
    statement_unconfirmed:
      "What was left out, or what the declared bias means here, was written before the last edition came out, and nobody confirmed it for this one.",
    copy_outdated:
      "A copy with something covered or cleaned is not the newest, or the case gives away the fingerprint of its original.",
    home_details_unchecked:
      "No member has looked through a document for where a person lives or their telephone number.",
    home_detail_told: "The case gives an address, a telephone number or an email address that it may not give.",
    person_fact_unsaid:
      "Something in the case may give somebody's race, sex, age or the like without saying why that matters to it.",
    unpublished_reference: "The case points to something that is not published.",
    independence_misstated:
      "What the case says of whether things come from different places is not what the record holds.",
    edition_misstated: "What the case says of another edition is not so.",
    tie_undisclosed: "A member has a tie the case doesn't tell of.",
    standard_misstated: "What the case says of a standard is not what the record holds.",
    stake_misstated: "What the case says of the team's stakes is not what members declared.",
    extract_misstated: "What the case says of a register is not what the record holds.",
    calculation_misstated: "What the case says of a calculation is not what the record holds.",
    actions_misstated: "What the case says of the team's actions is not what the record holds.",
    determination_misstated: "What the case says of a determination is not what the record holds.",
    left_out_misstated:
      "What the case says was left out, or suggested and set aside, is not what the record holds. Prepare it again.",
    conclusion_contradicted:
      "A finding's conclusion contradicts evidence that the case leaves out. Bring that evidence in as speaking against it, word the conclusion anew, leave the finding out, or resolve the contradiction.",
    outcome_misstated: "What the case says of an outcome is not what the record holds.",
    lens_misstated: "What the case says of its declared bias is not what the record holds.",
    marking_unconfirmed:
      "Whoever prepares the case hasn't confirmed how each part of it is marked, as a fact or as an opinion.",
    searched_misstated: "What the case says was searched is not what the record holds.",
    machine_drafts_misstated: "What the case says of machine drafts is not what the record holds.",
    framing_carried: "A sentence is still framed by a bias statement.",
    archived_copy: "A copy in a web archive",
    signed_account: "The hour in a signed account",
    older_id: "A document's older reference",
    no_day: "No day is given at all",
    receipt_id: "The reference of a receipt",
    instant: "An exact time",
    order: "The order in which things stand",
    draft_words: "The words of the draft",
    record_words: "The words of the record",
    case_document: "The case",
    case_signature: "The signature of the case",
    complete_edition: "The complete edition",
    finding_signature: "The signature of a finding",
    original: "An original",
    extracted_text: "The text read from a document",
    copy: "A copy",
    material_signature: "The signature of a material",
    attestation: "What somebody vouched for",
    container: "An archive a file came in",
    calculation_input: "A figure a calculation uses",
    workbook: "A workbook",
    rule_list: "The questions a rule was worked out by",
    place_profile: "The calendar and language of a place",
    rule_words_differ:
      "The rule's words are not those its questions are about, or not where the case says, or words said to be open don't stand in the rule.",
    answer_words_differ:
      "A document doesn't say what the case quotes, or says something else that the case leaves out.",
    list_not_ours: "The questions the rule was worked out by are not any that Civicsmith published.",
    words_accuse:
      "A member's own words, or a reviewer's, say whether somebody followed or broke a rule, or call somebody a liar, guilty or the like. Write what was done and what shows it instead, or quote the document that says so.",
    passage_text_not_carried: "The case does not carry the text this passage stands in.",
    comment: "A reviewer's comment",
  },
  ELSEWHERE,
);

/** Why a text of a case seems to be marked as what it isn't. */
export const caseJudgingSeems = vocabulary<Codes<CaseJudging.SeemsWhy>>()({
  states: "It gives a figure, a day, a quotation or the name of a person in the case.",
  says_a_finding: "It says what a finding claims, or denies it.",
  cause_or_motive: "It says why something happened, or what somebody knew, wanted or hid.",
  reads_as_fact: "A sentence of it says something as a fact is said: it doesn't judge, wish, propose or ask anything.",
  reads_as_view: "It judges, believes or asks something in its own words, so it reads as an opinion or a question.",
});
