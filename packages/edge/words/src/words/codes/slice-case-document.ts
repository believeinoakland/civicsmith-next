// The words of `slice/case-document`'s codes.

import type * as CaseDocument from "@civicsmith/slice-case-document";
import type * as CaseFacts from "@civicsmith/slice-case-facts";
import type * as CaseJudging from "@civicsmith/slice-case-judging";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<CaseDocument.CaseDocument, "language">
  | CaseDocument.CaseFormat
  | CaseDocument.ChecksVersion
  | CaseFacts.RiskTier
  | At<CaseDocument.PreviousEdition, "deletedBy.ground">
  | CaseDocument.FindingRole
  | At<CaseDocument.StatementWriter, "from">
  | CaseDocument.StatementKind
  | At<CaseDocument.Sentence, "as">
  | At<CaseDocument.Cite, "to">
  | At<CaseDocument.Cite, "lane">
  | CaseFacts.SearchLevel
  | At<CaseDocument.MachineDraft, "then">
  | CaseDocument.DraftablePart
  | CaseDocument.EditionSection
  | At<CaseFacts.AgainstOffice, "cause">
  | CaseFacts.CitedVersion
  | At<CaseFacts.AcceptedWork, "recreated">
  | CaseFacts.StandardAccess
  | At<CaseFacts.StandardBinding, "answer">
  | At<CaseFacts.CaseIndependence, "shared.through">
  | CaseFacts.ConcludedUnder
  | At<CaseFacts.DividedFrom, "parent">
  | At<CaseFacts.Material, "is">
  | At<CaseFacts.Travels, "as">
  | CaseFacts.HomeDetail
  | At<CaseFacts.RegisterExtract, "standing.standing">
  | At<CaseFacts.RegisterFile, "origin.came">
  | At<CaseFacts.RegisterFile, "of">
  | At<CaseFacts.CustodyHop, "who">
  | At<CaseFacts.NamedSource, "basis">
  | At<CaseFacts.Attestation, "by">
  | At<CaseFacts.MemberAttestation, "by">
  | At<CaseFacts.MemberAttestation, "credit.level">
  | At<CaseFacts.ReleasedFromHold, "found.is">
  | At<CaseFacts.ReleasedFromHold, "how">
  | At<CaseFacts.ShownGenuine, "by">
  | CaseFacts.EarlierTimestamp
  | CaseFacts.CalculationKind
  | At<CaseFacts.CalculationInput, "is">
  | At<CaseFacts.CalculationOutput, "stands">
  | At<CaseFacts.CalculationStep, "output.is">
  | At<CaseFacts.CalculationStep, "apart.side">
  | At<CaseFacts.WorkbookRecompute, "outcome">
  | At<CaseFacts.WorkbookRecompute, "why">
  | At<CaseFacts.WorkbookCheck, "outcome">
  | At<CaseFacts.TimelineItem, "source">
  | At<CaseFacts.OutwardAct, "is">
  | At<CaseDocument.CaseDetermination, "cause">
  | At<CaseDocument.DeterminedOn, "from">
  | At<CaseDocument.DeterminedOn, "stake">
  | At<CaseDocument.NormJudged, "inForce.answer">
  | At<CaseDocument.NormJudged, "outcome">
  | At<CaseDocument.CaseOutcome, "is">
  | At<CaseDocument.CaseOutcome, "how">
  | At<CaseDocument.BiasManifest, "sets.scope">
  | At<CaseDocument.BiasManifest, "pinsNotAdopted.scope">
  | At<CaseDocument.BiasManifest, "pinsNotAdopted.state">
  | At<CaseDocument.LensStatement, "kind">
  | At<CaseDocument.DisclosedContradiction, "standing">
  | CaseDocument.ContradictionStanding
  | At<CaseDocument.NamedPerson, "basis">
  | At<CaseDocument.OpenedThinking, "is">
  | At<CaseDocument.OpenedThinking, "for">
  | CaseJudging.DocumentCheck
  | CaseJudging.SentenceUnsupported
  | CaseJudging.SentenceFactNotCited
  | CaseJudging.SentenceContradicted
  | CaseJudging.RecordCheck
  | At<CaseJudging.CheckFault, "part">
  | CaseJudging.HourToldBy
  | At<CaseJudging.CaseFileEntry, "is">
  | CaseJudging.PassageTextNotCarried
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-case/1": "format",
  "civicsmith-checks/1": "format",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "basis.origin-kind": ["capture", "address", "person", "standard", "obligation", "event"],
  basis: ["cover"],
} as const satisfies Elsewhere<Met>;

export const caseDocument = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    en: "English",
    file_freely: "File freely",
    file_with_caution: "File with caution",
    not_without_counsel: "Do not file without a lawyer",
    undetermined: "Undetermined",
    court_order: "A court ordered it",
    unlawful_to_hold: "It is unlawful to hold",
    relied_on: "The case rests on it",
    supporting: "Shown beside what the case rests on",
    draft: "written in the draft",
    publishing: "written when the case was published",
    says: "What this case says",
    why_this_subject: "Why this subject",
    scope: "What it covers",
    left_out: "What it leaves out",
    acknowledgment: "What bias it was made under, as its publisher states",
    what_changed: "What has changed",
    fact: "Fact",
    opinion: "Opinion",
    question: "Question",
    own_reason: "The team's own reason",
    finding: "A finding",
    leg: "Something a finding rests on",
    material: "A document or other material",
    calculation: "A calculation",
    timeline: "The timeline",
    action: "An action",
    determination: "A determination",
    outcome: "An outcome",
    level: "A level of searching",
    look: "A search",
    exclusion: "Something left out",
    lens: "The declared bias",
    contradiction: "A contradiction",
    previous_edition: "The previous edition",
    they_did: "What they did",
    we_did: "What we did",
    meaning: "What the record already says",
    content: "The words of documents the team holds",
    documents: "Documents the team holds",
    internet: "The internet",
    revised: "A machine draft, changed by a member",
    adopted: "A machine draft, taken up as it was",
    title: "The title",
    addressed: "Whom it is addressed to",
    area: "What it is about",
    exclusions: "What was left out",
    claims: "What it says",
    account: "The account",
    about: "About this case",
    stakes: "What the team has at stake",
    findings: "Findings",
    accepted_work: "Work of other teams",
    determinations: "Determinations",
    outcomes: "Outcomes",
    materials: "Documents and other materials",
    calculations: "Calculations",
    actions: "Actions",
    searched: "What was searched",
    contradictions: "Contradictions",
    people: "People named",
    ties: "Ties",
    strength: "How strong the evidence is",
    thinking: "How the team thought",
    comments: "Comments",
    related_work: "Related work",
    method: "How it was made",
    how_to_check: "How to check it",
    not_established: "because it has not been established",
    recreated: "Worked out again",
    recreated_in_part: "Worked out again in part",
    free: "Free to read",
    reading_room: "Reading room only",
    paywalled: "Behind a paywall",
    binds: "Binds this body",
    benchmark: "Benchmark · not binding on {body}",
    not_stated: "not stated",
    in_force: "In force",
    another: "Another version than the one in force now",
    not_published: "not published",
    document: "Document",
    photo: "Photo",
    member_document: "Document that a member supplied",
    observation: "A member's own account",
    whole: "The whole document",
    photo_copy: "A copy of the photo with parts covered",
    cleaned_copy: "A copy cleaned of hidden details",
    covered_copy: "A copy with something covered",
    home_address: "Where a person lives",
    phone_number: "A person's telephone number",
    fingerprint: "Its fingerprint alone",
    passages_only: "The passages relied on alone",
    register_extract: "The rows relied on alone",
    stands: "Still in the register",
    gone: "No longer in the register",
    not_found: "Not found in the register",
    not_read: "Not read",
    served: "sent by the register itself",
    given: "given by a person",
    file: "a file",
    file_in_archive: "a file in an archive",
    answer: "the register's answer to a question",
    unrecorded: "not recorded",
    published_it: "because they published it themselves",
    consent: "because they agreed",
    already_public: "because it is already public",
    timestamp: "A timestamp",
    archive: "A web archive",
    project: "The project",
    team: "The team",
    member: "A member",
    name: "by name",
    found: "A threat was found.",
    warned: "There was a warning.",
    members: "Released by two members",
    second_engine: "Released by a second scanner",
    issuer: "by whoever issued it",
    public_copy: "by a public copy that is the same",
    other: "in another way",
    none: "None",
    agrees: "Worked out again, with the same result",
    differs: "Worked out again, with another result",
    count: "Count",
    total: "Total",
    share: "Share",
    ratio: "Ratio",
    difference: "Difference",
    comparison: "Comparison",
    span: "Time between",
    unit_cost: "Cost for each",
    budget_against_actuals: "Budget against actual spending",
    ranking: "List in order",
    estimate: "Estimate",
    target: "Against a target",
    outcome_share: "Share of each outcome",
    consistency: "How alike the decisions are",
    before_after: "Before and after",
    reasons_missing: "Decisions with no reason given",
    reasons_repeated: "Decisions that repeat one reason",
    waiver_share: "Share of waivers",
    table: "A table",
    figure: "A figure",
    lower: "Lower",
    equal: "The same",
    higher: "Higher",
    rows: "Rows",
    left: "the first table",
    right: "the second table",
    partial: "In part",
    not_recomputed_here: "Not worked out again here",
    no_worker: "because the team's Civicsmith has no program that works out workbooks",
    worker_refused: "because the program that works out workbooks could not take it",
    over_bound: "because it is too large",
    disagrees: "Disagrees",
    could_not_check: "Could not check",
    team_record: "From the team's record",
    act: "What the team did",
    escalation: "What the team asked for next",
    evidence_seeking: "What the team did to find evidence",
    stopped_pursuing: "The team stopped pursuing this.",
    this_case: "on a finding of this case",
    published: "on a finding of a published case",
    accepted: "on another team's finding that the team accepted",
    none_declared: "Nobody declared a stake.",
    compliant: "Compliant",
    noncompliant: "Noncompliant",
    unclear: "Unclear",
    success: "What was asked for was done.",
    harm_addressed: "The harm was addressed.",
    cure: "The breach was put right.",
    remedied: "Remedied",
    mitigated: "Made less",
    compensated: "Compensated",
    acknowledged: "Acknowledged",
    cannot_be_undone: "It can't be undone.",
    proposed: "Proposed",
    retired: "Retired",
    scrutiny: "Asks more of a source",
    inference: "Allows or blocks a conclusion",
    pattern: "States a pattern",
    not_shown: "There is a contradiction whose other side this case can't show.",
    in_tension: "Not settled",
    explained: "Explained",
    held_irreconcilable: "Both stand, and the team could not bring them together.",
    position: "because of a public position they hold",
    tie: "because of a tie the case tells of",
    interest: "because of an interest the case tells of",
    private_party: "as somebody with no public role",
    ruled_out: "What was ruled out",
    hunch_cleared: "A hunch, and what cleared it",
    concluded: "What was concluded",
    taken_back: "What was taken back",
    withheld: "Withheld",
    source: "to protect a source",
    limited_material: "because it is limited to certain projects",
    no_relied_on_finding: "The case rests on no finding.",
    finding_below_bar: "A finding falls short of the project's bar.",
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
    cover_unexplained: "It isn't said what a copy covers, or why something is left visible.",
    extract_differs: "Rows from a register, or the file they come from, are not stated as they must be.",
    standard_text_carried: "The case carries the text of a standard that must be paid for.",
    standard_passage_unrelied: "The case quotes a standard where nothing rests on it.",
    benchmark_called_violation: "The case says that a rule was broken when the rule does not bind.",
    office_finding_unsupported: "A finding about an office does not show enough for what it says.",
    calculation_incomplete: "A calculation can't be followed from the case alone.",
    custody_incomplete: "It isn't said how a document reached the team.",
    withheld_source_unexplained: "A source is not named, and the case doesn't say so.",
    self_attested_undisclosed: "A member vouched for their own work, and the case doesn't say so.",
    capture_grade_differs: "A document's grade, worked out again, is not the one the case gives.",
    acceptance_incomplete: "Another team's work is used, and it isn't said on what it was accepted.",
    determination_unsupported: "A determination rests on nothing the case shows.",
    determination_overstated: "A determination says more than its findings show.",
    outcome_unsupported: "An outcome is told with nothing that shows it.",
    hour_told: "The case tells at what hour an unnamed source gave something.",
    calculation_undisclosed: "A figure is given, and it isn't said how it was worked out.",
    searched_inconsistent: "What the case says was searched does not fit together.",
    lens_inconsistent: "What the case says of its declared bias does not fit together.",
    machine_drafts_inconsistent: "What the case says of machine drafts does not fit its text.",
    reference_unlisted: "The case points to something it does not list.",
    metadata_missing: "Something every case must state is missing.",
    previous_edition_missing: "The case is a new edition and doesn't name the one before.",
    statement_missing: "One of the statements every case makes about itself is missing.",
    tie_unattested: "A tie is told that nobody vouched for.",
    sentence_framed: "A sentence is framed by the declared bias.",
    sentence_unsupported: "A sentence states a fact and cites nothing that shows it.",
    sentence_fact_not_cited: "A quotation, date, figure or name in a sentence is in nothing it cites.",
    sentence_contradicted: "A sentence says something other than what the record holds.",
    counsel_matter: "The project is a counsel matter, so nothing of it is published.",
    finding_moved: "A finding has changed since the case was prepared.",
    contradiction_undisclosed: "A finding has a contradiction the case doesn't tell of.",
    material_not_in_use: "A document is being held back.",
    source_not_consented: "A source is named who has not agreed to it.",
    withheld_source_misstated: "What the case says of an unnamed source is not what the record holds.",
    self_attested_misstated: "What the case says of who vouched for a document is not what the record holds.",
    withdrawal_waiting: "A source has taken back their agreement, and nobody has dealt with it.",
    person_without_basis: "A person is named with no reason that allows it.",
    acceptance_lapsed: "Another team's work is no longer accepted.",
    statement_repeated: "A statement is the same as in the edition before, word for word.",
    copy_outdated:
      "A copy with something covered or cleaned is not the newest, or the case gives away the fingerprint of its original.",
    home_details_unchecked:
      "No member has looked through a document for where a person lives or their telephone number.",
    home_detail_told: "The case tells elsewhere what is covered in one of its documents.",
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
    outcome_misstated: "What the case says of an outcome is not what the record holds.",
    lens_misstated: "What the case says of its declared bias is not what the record holds.",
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
    passage_text_not_carried: "The case does not carry the text this passage stands in.",
  },
  ELSEWHERE,
);

export const caseDocumentCalculationOutputIs = vocabulary<
  Codes<At<CaseFacts.CalculationOutput, "is">>,
  Record<never, never>,
  { "case-document": readonly ["table", "ratio", "comparison", "figure"] }
>()(
  {
    undetermined: "Undetermined",
  },
  { "case-document": ["table", "ratio", "comparison", "figure"] },
);

export const caseDocumentSearchOutcome = vocabulary<
  Codes<CaseFacts.SearchOutcome>,
  Record<never, never>,
  { "case-document": readonly ["undetermined"] }
>()(
  {
    partial: "Searched in part",
    searched: "Searched",
    never_looked: "Nobody looked",
    no_subjects: "The case names nothing to look for there.",
  },
  { "case-document": ["undetermined"] },
);

export const caseDocumentCaseCalculationRecomputed = vocabulary<
  Codes<At<CaseFacts.CaseCalculation, "recomputed">>,
  Record<never, never>,
  { "case-document": readonly ["agrees", "differs"] }
>()(
  {
    unbound: "It can't be worked out again from what the case carries.",
  },
  { "case-document": ["agrees", "differs"] },
);

export const caseDocumentUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
