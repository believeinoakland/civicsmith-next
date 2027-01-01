// The words of `slice/case-document`'s codes.

import type * as CaseDocument from "@civicsmith/slice-case-document";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<CaseDocument.CaseDocument, "language">
  | CaseDocument.CaseFormat
  | CaseDocument.ChecksVersion
  | CaseDocument.FindingRole
  | CaseDocument.OpenTells
  | At<CaseDocument.StatementWriter, "from">
  | CaseDocument.StatementKind
  | At<CaseDocument.Sentence, "as">
  | At<CaseDocument.Cite, "to">
  | At<CaseDocument.Cite, "lane">
  | At<CaseDocument.MachineDraft, "then">
  | CaseDocument.DraftablePart
  | CaseDocument.EditionSection
  | At<CaseDocument.CaseDetermination, "cause">
  | At<CaseDocument.DeterminedOn, "from">
  | At<CaseDocument.DeterminedOn, "stake">
  | At<CaseDocument.NormJudged, "inForce.answer">
  | At<CaseDocument.NormJudged, "outcome">
  | At<CaseDocument.AgainstOfficeStated, "criteria.as">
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
  | At<CaseDocument.OpenedThinking, "why.leftOut">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-case/1": "format",
  "civicsmith-checks/1": "format",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-facts": [
    "undetermined",
    "calculation",
    "not_established",
    "in_force",
    "not_read",
    "consent",
    "already_public",
    "project",
    "team",
  ],
} as const satisfies Elsewhere<Met>;

export const caseDocument = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    en: "English",
    had_to_follow: "What the office had to follow",
    compared_with: "What the office is only compared with",
    can_be_read: "A way in which they can be read",
    written_by: "Who wrote the rule",
    did: "What the office did under them",
    office_reads: "How the office reads them",
    gained: "Who gained by what was done",
    bore: "Who bore the cost of it",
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
    this_case: "on a finding of this case",
    published: "on a finding of a published case",
    accepted: "on another team's finding that the team accepted",
    none_declared: "Nobody declared a stake.",
    compliant: "Compliant",
    noncompliant: "Noncompliant",
    unclear: "Unclear",
    success: "What was asked for was done.",
    harm_addressed: "The harm was addressed.",
    cure: "The rule was followed later.",
    undone: "The office undid the act.",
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
    act: "because of something they did that is on record",
    position: "because of a public position they hold",
    tie: "because of a tie the case tells of",
    interest: "because of an interest the case tells of",
    private_party: "as somebody with no public role",
    ruled_out: "What was ruled out",
    hunch_cleared: "A hunch, and what cleared it",
    concluded: "What was concluded",
    taken_back: "What was taken back",
    withheld: "Withheld",
    says_of_a_rule:
      "What was said of it isn't shown: it says whether a rule was followed, or accuses somebody, and a case does neither in its members' words.",
    source: "to protect a source",
    limited_material: "because it is limited to certain projects",
  },
  ELSEWHERE,
);

export const caseDocumentUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
