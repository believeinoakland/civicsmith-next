// The words of `slice/case-facts`' codes.

import type * as CaseFacts from "@civicsmith/slice-case-facts";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | CaseFacts.RiskTier
  | CaseFacts.SearchLevel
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
  | CaseFacts.WhyNoneStated
  | At<CaseFacts.RuleStated, "none">
  | At<CaseFacts.RuleNamed, "inForce.answer">
  | At<CaseFacts.LeftOutTold, "why">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "basis.origin-kind": ["capture", "address", "person", "standard", "obligation", "event"],
  basis: ["cover"],
} as const satisfies Elsewhere<Met>;

export const caseFacts = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    file_freely: "File freely",
    file_with_caution: "File with caution",
    not_without_counsel: "Do not file without a lawyer",
    undetermined: "Undetermined",
    left_out: "There is an earlier one, left out because it would tell the hour.",
    calculation: "A calculation",
    meaning: "What the record already says",
    content: "The words of documents the team holds",
    documents: "Documents the team holds",
    internet: "The internet",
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
    not_in_force: "Not in force",
    no_list: "Civicsmith has published no list of questions for this rule.",
    other_wording: "The list of questions is for another wording of this rule.",
    other_body: "The list of questions for this rule isn't known to be for this office.",
    other_citation: "The citation given doesn't lead to the list of questions for these words.",
    overridden: "Another rule took the place of this one that day.",
    words_unread: "The rule's words couldn't be read.",
    unread: "A document tied to the act hasn't been read yet.",
    removed: "Something was permanently removed.",
    held_back: "The team holds something it can't publish.",
    another_act: "About another act",
    other_kind: "Of no kind that the question takes",
    says_nothing: "Says nothing of what is asked",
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
    listed_person: "What tells, or could help to tell, who a listed private person is",
    person_fact: "The race, ethnicity, sex, age or the like of a listed person, where it isn't material to the case",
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
  },
  ELSEWHERE,
);

export const caseFactsCalculationOutputIs = vocabulary<
  Codes<At<CaseFacts.CalculationOutput, "is">>,
  Record<never, never>,
  { "case-facts": readonly ["table", "ratio", "comparison", "figure"] }
>()(
  {
    undetermined: "Undetermined",
  },
  { "case-facts": ["table", "ratio", "comparison", "figure"] },
);

export const caseFactsSearchOutcome = vocabulary<
  Codes<CaseFacts.SearchOutcome>,
  Record<never, never>,
  { "case-facts": readonly ["undetermined"] }
>()(
  {
    partial: "Searched in part",
    searched: "Searched",
    never_looked: "Nobody looked",
    no_subjects: "The case names nothing to look for there.",
  },
  { "case-facts": ["undetermined"] },
);

export const caseFactsCaseCalculationRecomputed = vocabulary<
  Codes<At<CaseFacts.CaseCalculation, "recomputed">>,
  Record<never, never>,
  { "case-facts": readonly ["agrees", "differs"] }
>()(
  {
    unbound: "It can't be worked out again from what the case carries.",
  },
  { "case-facts": ["agrees", "differs"] },
);
