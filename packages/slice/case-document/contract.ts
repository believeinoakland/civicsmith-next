// The contract of `slice/case-document`: the one typed document of a published case, the text an owner signs. It is
// written from facts and read back; the text each finding is signed over; what a grade is worked out from, and what each
// cite holds; the complete edition, one page anyone opens with nothing installed; and the format's own fixed words. A
// case's words are values it holds, as a quote is, and not the interface's words for a code: they are inside the bytes
// that are signed, so they are versioned with the format, and never change with the interface's. Pure: no storage, no
// clock, no network.
//
// What a finding rests on is stated in the types of `slice/case-facts`. The checks named here are
// `slice/case-judging`'s, with `checkSentences`.
//
// For now what `slice/case-judging` passes on is still declared here: the check of a sentence, the records a case names,
// the publication checks, a passage in a text, and the case file. Whoever needs one of these takes it from there.

import type { Recipe, TableField, UndeterminedCode } from "@civicsmith/found-calc";
import type { DateTime, Weekday } from "@civicsmith/found-civil-time";
import type { EnvelopeItem, Extent } from "@civicsmith/found-passages";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  AppliedStatement,
  Axis,
  Bar,
  BoundKind,
  ChainFacts,
  CreditLevel,
  FrozenStrength,
  GradingVersion,
  Independence,
  InertWhy,
  LegRole,
  LegTarget,
  OriginKind,
  UndeterminedWhy,
} from "@civicsmith/slice-basis";
import type {
  AcceptedWork,
  AgainstOffice,
  CalculationKind,
  CalculationOutput,
  CaseCalculation,
  CaseDay,
  CaseLeg,
  CaseMoment,
  ChainFinding,
  CitedEdition,
  CitedPassage,
  ConcludedUnder,
  Credit,
  ExtractedUnit,
  HomeDetail,
  LeftOutOfCopy,
  LeftVisible,
  Material,
  NamedSource,
  OrderRef,
  OutwardAct,
  RecipeCalculation,
  Recipient,
  RegisterExtract,
  RegisterFile,
  ReleasedFromHold,
  RiskTier,
  Searched,
  SearchLevel,
  SearchOutcome,
  ShownGenuine,
  StandardAccess,
  StandardBinding,
  TimelineItem,
  Travels,
  WorkbookCalculation,
  WorkbookCheck,
  WorkbookRecompute,
} from "@civicsmith/slice-case-facts";
import {
  caseFilePath as caseFilePathImpl,
  checkManifest as checkManifestImpl,
  MANIFEST_PATH as MANIFEST_PATHImpl,
  partDigest as partDigestImpl,
  readCaseFilePath as readCaseFilePathImpl,
  readManifest as readManifestImpl,
  writeManifest as writeManifestImpl,
} from "./src/case-file.ts";
import { CHECKS as CHECKSImpl, checkCaseDocument as checkCaseDocumentImpl } from "./src/checks.ts";
import { EDITION_SECTIONS as EDITION_SECTIONSImpl } from "./src/content.ts";
import { cureStands as cureStandsImpl, fellShort as fellShortImpl } from "./src/determinations.ts";
import { writeCompleteEdition as writeCompleteEditionImpl } from "./src/edition.ts";
import { caseEvidence as caseEvidenceImpl } from "./src/evidence.ts";
import {
  checkPassage as checkPassageImpl,
  checkPassages as checkPassagesImpl,
  writeExtractedText as writeExtractedTextImpl,
} from "./src/extracted-text.ts";
import { capturesOf as capturesOfImpl, chainFacts as chainFactsImpl, listsOf as listsOfImpl } from "./src/facts.ts";
import { writeFinding as writeFindingImpl } from "./src/finding.ts";
import {
  CASE_FORMAT as CASE_FORMATImpl,
  CASE_LIMITS as CASE_LIMITSImpl,
  CHECKS_VERSION as CHECKS_VERSIONImpl,
  caseFormatOf as caseFormatOfImpl,
  pastCaseLimits as pastCaseLimitsImpl,
} from "./src/format.ts";
import { lensFingerprint as lensFingerprintImpl } from "./src/lens.ts";
import { gradingMethodText as gradingMethodTextImpl } from "./src/method-text.ts";
import { readCaseDocument as readCaseDocumentImpl, writeCaseDocument as writeCaseDocumentImpl } from "./src/page.ts";
import { recordsNamed as recordsNamedImpl } from "./src/records.ts";
import { checkSentences as checkSentencesImpl } from "./src/sentences.ts";
import { fixedWords as fixedWordsImpl, orderedWords as orderedWordsImpl } from "./src/words.ts";

// ---- the format ----

/** The format of the case document and of the case file that carries it, one version for both. Any change to a field,
 *  its meaning, a path or a fixed word is a new version, and an earlier one is read as it was signed. A version is open
 *  until the first case is signed in it: until then no signed text rests on it, and a change is to that version. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormat = "civicsmith-case/1";

/** The format a new case is written in. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const CASE_FORMAT: CaseFormat = CASE_FORMATImpl;

/** Takes what a text names as its format and returns the format it is, or `null` for one this package does not read. */
export const caseFormatOf: (name: unknown) => CaseFormat | null = caseFormatOfImpl;

/** The version of the publication checks. It names exactly one set, `DocumentCheck` and `RecordCheck` together: a check
 *  added, removed or changed is a new version, but for one no case was yet judged against, which is open as a format is
 *  until its first case. Once there is a second, the first stays runnable, chosen by the version a case names. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type ChecksVersion = "civicsmith-checks/1";

/** The version a new case is judged against. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS_VERSION: ChecksVersion = CHECKS_VERSIONImpl;

/** The most a reader takes in before it refuses, so another team's file cannot exhaust it: a case document's bytes, a
 *  manifest's files, and the depth its data nests, which is `DATA_NESTING` of `slice/case-facts`. A case is never cut to
 *  fit: one past a bound is not published. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const CASE_LIMITS: {
  readonly documentBytes: number;
  readonly manifestFiles: number;
  readonly nesting: number;
} = CASE_LIMITSImpl;

/** Takes a text from outside and the part of it that is JSON, and returns which bound of `CASE_LIMITS` it is past, or
 *  `null`: the whole text's bytes, judged first, or that part's depth. Builds nothing from it and never throws. */
export const pastCaseLimits: (text: string, json: string) => "documentBytes" | "nesting" | null = pastCaseLimitsImpl;

// ---- who, and what is withheld ----

/** Something a court order withholds, in the place where it would have been stated: only which order it is. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type WithheldByOrder = { readonly withheldBy: OrderRef };

/** Takes a court order and a format, and returns the format's words for something that order withholds: that a court
 *  order withholds it, and which case's docket entry names the order. They stand inside signed text, on the page of a
 *  later edition and in a docket entry that would quote what is withheld, so they never change for one format. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const orderedWords: (by: OrderRef, format: CaseFormat) => string = orderedWordsImpl;

// ---- sentences ----

/** What a sentence rests on: a finding of the case, one of its legs, a document or observation, a calculation, an item
 *  of the timeline, whose own lane holds the team's own acts as its record holds them, such as a request sent, or one
 *  of the team's outward acts; what the team determined, or an outcome; what was searched, one level's answer or one
 *  search; what the case leaves out, a bias statement in force, a contradiction it discloses, or the edition before.
 *  Each is named by the key the document gives it, or by its place from zero in the document's own list. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export type Cite =
  | { readonly to: "finding"; readonly finding: string }
  | { readonly to: "leg"; readonly finding: string; readonly leg: number }
  | { readonly to: "material"; readonly material: Sha256Hex }
  | { readonly to: "calculation"; readonly calculation: Id<"CALC"> }
  | { readonly to: "timeline"; readonly lane: "they_did" | "we_did"; readonly item: number }
  | { readonly to: "action"; readonly item: number }
  | { readonly to: "determination"; readonly item: number }
  | { readonly to: "outcome"; readonly item: number }
  | { readonly to: "level"; readonly level: SearchLevel }
  | { readonly to: "look"; readonly item: number }
  | { readonly to: "exclusion"; readonly item: number }
  | { readonly to: "lens"; readonly statement: string }
  | { readonly to: "contradiction"; readonly item: number }
  | { readonly to: "previous_edition" };

/** One sentence of a case: its words, what it cites, and how its author states it: as fact, as opinion, as a
 *  question, or as the team's own reason, such as why it chose the subject. A reason is the team's to give and has
 *  no evidence but its word; it stands only among the case's statements about itself. All but a fact are shown to
 *  the reader as what they are. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type Sentence = {
  readonly text: string;
  readonly cites: readonly Cite[];
  readonly as: "fact" | "opinion" | "question" | "own_reason";
};

/** What a cite holds, as its reader may see it: its texts (a passage's quoted words, a finding's claim, a
 *  calculation's figures as printed); for a finding, and for a leg that rests on one the case holds, the claim and
 *  whether it is adopted; for a leg, its role; and for a determination alone, the outcome it found by each norm. A text
 *  that is one number and nothing else is read as a value whose unit is not stated, so an edition's number is given as
 *  `edition 2`. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Evidence = {
  readonly texts: readonly string[];
  readonly claim: { readonly text: string; readonly adopted: boolean } | null;
  readonly role: LegRole | null;
  // canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
  readonly determined?: readonly NormJudged["outcome"][];
};

/** What sentences are checked against: a reader of what each cite holds, `null` for one that names nothing; and the
 *  names any sentence may use, whatever it cites, which for a case are its title, its team's slug and the people it
 *  names. `names` answers for a name alone, never for a figure, a date or a quotation. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceEvidence = {
  readonly of: (cite: Cite) => Evidence | null;
  readonly names: readonly string[];
};

/** The sentence states a fact and cites nothing, wherever it stands, or what it cites is not in the evidence. The
 *  member ties it to evidence or removes it. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export type SentenceUnsupported = "sentence_unsupported";
/** A quotation, a date or time of day, a figure or a name the sentence states is in nothing it cites, nor, for a name,
 *  among the names any sentence may use; `said` is the first, looked for in that order. Three things are not told and
 *  so never named: a name of one ordinary capitalized word that opens a sentence; a small count written in words; and a
 *  day of the week. An amount is also borne out by the same number with no unit beside it, and a percentage by a value
 *  that stands alone as a whole text, in the same number or as a share of one. A figure is held with its sign; one that
 *  stands alone in parentheses, or beside which a word of a closed list of English ones says that it fell or is lacking,
 *  as in `fell by 5%`, is borne out by the same figure with a minus sign or without. A word not on the list says
 *  nothing of a figure, so the member writes the minus sign. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceFactNotCited = "sentence_fact_not_cited";
/** The sentence says other than the record holds: the claim of a finding it cites, by itself or by a leg that rests on
 *  it, denied or stated as established where it is not
 *  adopted, or a leg that cuts against a finding read as supporting it. It is told where the sentence uses the claim's
 *  own words, in any tense; a denial in other words is not. Or it says that an act complied, or did not, where no
 *  determination it cites found so by any norm, and nothing else it cites says so: told of `compliant`, `complied` and
 *  their denials, and not where the sentence says it as open, as another's word or of a later time. The refusal is
 *  final. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type SentenceContradicted = "sentence_contradicted";

/** One fault of one sentence, by its place from zero. */
export type SentenceFault = {
  readonly sentence: number;
  readonly code: SentenceUnsupported | SentenceFactNotCited | SentenceContradicted;
  readonly cite: Cite | null;
  readonly said: string | null;
};

/** Takes sentences and what they are checked against, and returns every fault. An opinion, a question or the team's
 *  own reason need cite nothing. It is still held to every figure, date and quotation it states, to every name, and
 *  to what it cites, as a fact is: calling a statement an opinion does not carry a fact past the check. A sentence
 *  with no fault states nothing the cited evidence lacks; it is not thereby shown to be true or well argued. It
 *  reads English. Never throws. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export const checkSentences: (sentences: readonly Sentence[], evidence: SentenceEvidence) => readonly SentenceFault[] =
  checkSentencesImpl;

// ---- the findings and what they rest on ----

/** What a finding is to the case, authored by the publisher: relied on, and held to the bar, or supporting. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:3vfy2z — Relied-on finding
// canon:2vfwgb — Supporting finding
export type FindingRole = "relied_on" | "supporting";

/** One finding of the case: its key in the chain, its role, its own edition number, the digest of the text its
 *  signature is over (`writeFinding`), and its strength as read for this case. */
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
export type CaseFinding = {
  readonly key: string;
  readonly role: FindingRole;
  readonly edition: number;
  readonly sha256: Sha256Hex;
  readonly strength: FrozenStrength;
};

// ---- what the team determined, and what came of it ----

/** What shows something that a determination or an outcome states: a part of this case, or something in the team's
 *  record that the case does not carry, which is said to be so and no more. Nothing is carried for the sake of either:
 *  a document crosses only as evidence that a finding rests on. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export type ShownBy =
  | Extract<Cite, { readonly to: "finding" | "leg" | "material" | "calculation" | "timeline" | "action" }>
  | { readonly notCarried: true };

/** Something stated, in words, and what shows it. The words are held to what shows them as a sentence is
 *  (`checkSentences`), wherever all of that is in the case. */
export type SaidAndShown = { readonly says: string; readonly shownBy: readonly ShownBy[] };

/** One norm an act was judged against, and what the team determined of the act by it: the norm by its id in the team's
 *  record, its title, how it is cited, and the portion judged, `null` for the whole; whether it was in force on the
 *  act's date, and whether it binds the office, each with what the answer rests on or why it is undetermined; the
 *  outcome; what the norm asked and what was done, the second `null` where the record does not show it; and the
 *  questions an unclear outcome leaves open, by their words. A norm not in force is judged by nobody, so it has no word
 *  here. No outcome is ever made of several. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
// canon:nh6ewp — The published form of an obligation-against-act finding
export type NormJudged = {
  readonly norm: Id<string>;
  readonly title: string;
  readonly citedAs: string;
  readonly portion: string | null;
  readonly inForce: { readonly answer: "in_force" | "undetermined"; readonly because: string };
  readonly binding: StandardBinding;
  readonly outcome: "compliant" | "noncompliant" | "unclear";
  readonly asked: SaidAndShown;
  readonly done: SaidAndShown | null;
  readonly questions: readonly string[];
};

/** Takes the norms of a determination and returns whether the act was found to fall short of any. Where it fell short of
 *  none there is no cause to state, nor to call not established. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const fellShort: (norms: readonly NormJudged[]) => boolean = fellShortImpl;

/** One finding a determination rests on: a finding of this case, by its key, where it stands here at the very version
 *  determined on; one of another edition the team published, an earlier one of this case included, but never this one
 *  or a later; or another team's that this team accepted, with what is said of any accepted work, that team's declared
 *  stake as last read, that it declares none, or that none was read, and the day its edition was published, `null`
 *  where that is not known. One checked for publication and held has no form here, since nothing of it is public: a
 *  determination on one waits until it is published. */
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:zx7qjw — A determination rests on published, held or accepted findings
// canon:baeeyv — Accepted findings are read-only, marked as another team's, and never stronger than their edition
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type DeterminedOn =
  | { readonly from: "this_case"; readonly finding: string }
  | {
      readonly from: "published";
      readonly case: Id<"CASE">;
      readonly edition: number;
      readonly finding: Id<"INQ">;
      readonly claim: string;
      readonly published: CitedEdition;
    }
  | {
      readonly from: "accepted";
      readonly finding: string;
      readonly claim: string;
      readonly accepted: AcceptedWork;
      readonly stake: { readonly says: string } | "none_declared" | "not_read";
      readonly publishedOn: CaseDay | null;
    };

/** What a member of the team determined of one act of an office, as it stands when the case is prepared: the
 *  determination's id; the act, in words, the office judged, when the act was, `null` where that is undetermined, and
 *  those who decided, signed or carried it out, by name, beside the office and never in its place; the findings it
 *  rests on; each norm; why the act fell short, or that the cause is not established, which is all that is stated where
 *  it fell short of none, and the page then says nothing of a cause; and by whom, credited as they chose, and when. It
 *  is a conclusion the team draws from its findings: it has no strength of its own, and no finding rests on it. One
 *  that reads undetermined, or whose place another took, is not stated. */
// canon:16nmcn — Determination
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export type CaseDetermination = {
  readonly determination: Id<"DETR">;
  readonly act: {
    readonly what: string;
    readonly office: string;
    readonly when: DateTime | null;
    readonly actedBy: readonly string[];
  };
  readonly rests: readonly DeterminedOn[];
  readonly norms: readonly NormJudged[];
  readonly cause: SaidAndShown | "not_established";
  readonly by: Credit;
  readonly at: CaseMoment;
};

/** One norm of a determination this case states, each by its place from zero. */
export type JudgedRef = { readonly determination: number; readonly norm: number };

/** One outcome that a member carried into this edition: the day it is dated; the words the member gave for a reader,
 *  which are held to what shows it as any sentence is; what shows it; and who carried it, credited as they chose, and
 *  when. It is one of three, and nothing else of the record behind it is stated: not a figure, an order of events, a
 *  cause or how much harm there was, which stay inside but for what the member's words say:
 *
 *  - `success`: something changed for the better, by the record's id for it;
 *  - `harm_addressed`: one part of what a breach did was addressed, by the record's id for it, and how, in one of the
 *    offered words or `null`; never by how much of it;
 *  - `cure`: a later act that complied with the norm a breach was of, each by the determination that found so. Where
 *    the dates stated do not show which came first, the page says that it is the team's word. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:fnwdmj — Success record
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
export type CaseOutcome = {
  readonly on: string;
  readonly says: string;
  readonly shownBy: readonly ShownBy[];
  readonly carriedBy: Credit;
  readonly carriedAt: CaseMoment;
} & (
  | { readonly is: "success"; readonly success: Id<"GAIN"> }
  | {
      readonly is: "harm_addressed";
      readonly consequence: Id<"HARM">;
      readonly breach: JudgedRef;
      readonly how: "remedied" | "mitigated" | "compensated" | "acknowledged" | "cannot_be_undone" | null;
    }
  | { readonly is: "cure"; readonly breach: JudgedRef; readonly curedBy: JudgedRef }
);

/** Takes a case document and a cure it states, and returns how the act that cured stands to the breach by the dates of
 *  both; `undetermined` where either has none, or they may be of one time. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const cureStands: (
  document: CaseDocument,
  cure: Extract<CaseOutcome, { readonly is: "cure" }>,
) => "before" | "after" | "undetermined" = cureStandsImpl;

// ---- what the case discloses ----

/** A stake the team declared, in its own words, and since when it is so declared. */
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
export type DeclaredStake = { readonly says: string; readonly since: CaseMoment };

/** The team's stakes as they stood when the case was signed: its own, and its stake in this matter beyond that, each
 *  `null` where none was declared, which the page says. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type Stakes = { readonly team: DeclaredStake | null; readonly matter: DeclaredStake | null };

/** The case's statements about itself: what it says; why this subject; its scope; what was left out and why; the
 *  publisher's acknowledgment of the bias it was produced under; and, after the first edition, what changed and why. */
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type StatementKind = "says" | "why_this_subject" | "scope" | "left_out" | "acknowledgment" | "what_changed";

/** Who wrote the statement of what was left out: the member whose words it is, and whether that name comes from the
 *  draft or, where no draft holds the sentence, from the act of publishing; or that the record cannot say. */
// canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
export type StatementWriter =
  { readonly by: Credit; readonly from: "draft" | "publishing" } | { readonly undetermined: true };

/** Who else read the statement of what was left out before signing: each reading, by whom and when; the readings left
 *  out of the list, counted by why (the writer's own, the publisher's own, or that the record cannot say whose or for
 *  which case); and, where a draft was tied to this case, who tied it and when. */
// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export type Acknowledgments = {
  readonly read: readonly { readonly by: Credit | Recipient; readonly at: CaseMoment }[];
  readonly leftOut: { readonly writer: number; readonly publisher: number; readonly undetermined: number };
  readonly draft: { readonly tiedBy: Credit; readonly at: CaseMoment } | null;
};

/** One bias statement in force, printed whole: its id, its kind, its subject, its text, its justification, the public
 *  material it cites, and how many citations are withheld, never which. */
// canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
// canon:6n229v — The printed evidence cites only public material and counts what is withheld
// canon:nkvnzq — There are three kinds of statement, a closed set
export type LensStatement = {
  readonly id: string;
  readonly kind: "scrutiny" | "inference" | "pattern";
  readonly subject: string;
  readonly text: string;
  readonly justification: string;
  readonly citations: readonly string[];
  readonly withheld: number;
};

/** The bias manifest the case was produced under, stamped in before it is signed: each bias set adopted, at the
 *  revision adopted and for whom; every statement in force, and their fingerprint, `lensFingerprint` of them; and
 *  each adoption that pins a revision not adopted, with that set's state, which puts nothing in force. No set
 *  adopted is no manifest in force, and is said in words; a set adopted with no statement in force is another fact. */
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
// canon:ta68p1 — A case document without its manifest block is refused
// canon:wha162 — A case published with nothing adopted says "no manifest was in force"
// canon:hwte1z — The revision a case's manifest names is the adopted one
// canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
// canon:pkxq4e — The signature freezes the manifest
export type BiasManifest = {
  readonly sets: readonly { readonly set: string; readonly revision: number; readonly scope: "team" | "project" }[];
  readonly statements: readonly LensStatement[];
  readonly fingerprint: Sha256Hex;
  readonly pinsNotAdopted: readonly {
    readonly set: string;
    readonly revision: number;
    readonly scope: "team" | "project";
    readonly state: "draft" | "proposed" | "retired";
  }[];
};

/** Takes the statements in force and returns their fingerprint: over each one's id, kind, subject and text, in order of
 *  id. It leaves out the justification and the citations, so that a stranger makes it again from what is printed and it
 *  confirms nothing of a citation withheld. */
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
export const lensFingerprint: (
  statements: readonly Pick<LensStatement, "id" | "kind" | "subject" | "text">[],
) => Sha256Hex = lensFingerprintImpl;

/** How a contradiction that a case discloses stands. `in_tension`: it is not resolved.
 *  `explained`: a member said how both sides can be so, and nothing shows it yet. `held_irreconcilable`: the team holds
 *  that both sides are well supported, and chose neither. `not_shown`: the finding rests on a side in conflict with a
 *  record that is not shown, because the publisher, or some member of the team, may not see it; that is all that is said
 *  of how it stands, since more would tell of that record. */
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export type ContradictionStanding = "in_tension" | "explained" | "held_irreconcilable" | "not_shown";

/** One contradiction in the record that bears on a finding, unresolved or held irreconcilable, disclosed: which findings;
 *  how it stands; its two sides, the first always one the case carries, the second perhaps one that it does not, a
 *  document's or what the team says elsewhere in its record, said to be so and no more; who acknowledged it for this edition, credited as they chose, and when; and the
 *  publisher's words on it, if any.
 *
 *  One that is `not_shown` has the side the case carries and no other. Neither this nor `notCarried` stands for the
 *  other: a side not carried is one that every member of the team may see. Each form of the page marks one that is
 *  `not_shown`, and says that the record and who holds it are not named. That the publisher's words name neither is not
 *  judged here, and only somebody who knows of the record could. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
export type DisclosedContradiction = {
  readonly findings: readonly string[];
  readonly acknowledged: { readonly by: Credit; readonly at: CaseMoment };
  readonly publisherSays: string | null;
} & (
  | {
      readonly standing: Exclude<ContradictionStanding, "not_shown">;
      readonly sides: readonly [CarriedSide, CarriedSide | { readonly notCarried: true }];
    }
  | { readonly standing: "not_shown"; readonly sides: readonly [CarriedSide] }
);

/** One side of a contradiction that the case carries: where it is, and what it says. */
export type CarriedSide = { readonly at: Cite; readonly says: string };

/** A person the case names, and the recorded basis for naming them: a documented act, position, tie or interest that
 *  bears on a finding; consent; prior publication; or that they are named as a private party. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
export type NamedPerson = {
  readonly name: string;
  readonly basis: "act" | "position" | "tie" | "interest" | "consent" | "already_public" | "private_party";
  readonly cites: readonly Cite[];
};

/** What one member attests of their own ties before the case is signed: that none is undeclared, one to a vendor in the
 *  case's money facts included, when, and each tie they disclose, in their words. `signs` says whether they are a
 *  publishing member, one who signs the case; it is false for a contributor whose disclosed tie is listed under their
 *  credit. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TieAttestation = {
  readonly by: Credit;
  readonly at: CaseMoment;
  readonly signs: boolean;
  readonly ties: readonly string[];
};

/** A part of a case that holds words a member may have begun from a draft: its title, whom it is addressed to and
 *  for what, the area it addresses, a statement, its exclusions, a section of the complete edition none of these is
 *  in, or one finding, by its key in the chain. The type admits statements that no machine drafts, such as what was left
 *  out and the acknowledgment of bias: the package that keeps the drafts never marks one as drafted. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type DraftablePart =
  | "title"
  | "addressed"
  | "area"
  | "exclusions"
  | StatementKind
  | Exclude<
      EditionSection,
      "what_changed" | "claims" | "about" | "stakes" | "left_out" | "findings" | "strength" | "method" | "how_to_check"
    >
  | { readonly finding: string };

/** A part of the case in which some text began as the assistant's draft, as the record keeps it, and whether a member
 *  revised that text or adopted it as it stood; `revised` where the part holds both. The signed page and the complete
 *  edition each carry one line written from these: it names every such part and says that a member revised or adopted
 *  them and signed the case. A part is listed once, and a case with none carries no line. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type MachineDraft = { readonly part: DraftablePart; readonly then: "revised" | "adopted" };

/** One thing opened from the project's own thinking by the publisher's choice, labeled as thinking and never relied on: a
 *  question it drew on; what it ruled out, a hunch it cleared, what it concluded or took back, with why, `null` where no reason was given, by whom,
 *  credited as they chose, and when; or, in place of any of these, that it is withheld, for a source's sake or because
 *  its material is limited to some projects. A shared note, a status report, an interview and what a member recalled have
 *  no form here. */
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type OpenedThinking =
  | { readonly is: "question"; readonly text: string }
  | {
      readonly is: "ruled_out" | "hunch_cleared" | "concluded" | "taken_back";
      readonly text: string;
      readonly why: string | null;
      readonly by: Credit;
      readonly at: CaseMoment;
    }
  | { readonly is: "withheld"; readonly for: "source" | "limited_material" };

/** The edition before this one, as it was published: its number, the digest of its signed text, when it was
 *  prepared, its title, and each of its findings, by question, with its claim, its role and its strength. What a
 *  court order now withholds of these is said to be withheld by it, and not stated again. One since deleted for cause is
 *  told by its number, its digest and `deletedBy`: the entry of this case's own docket that deleted it, by its number and
 *  the day it is dated, and on which of the two grounds; and by nothing it said. The words of the entry's reason are the
 *  docket's alone, where a court order can still withhold them. It is what a statement of what changed is checked
 *  against. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type PreviousEdition = { readonly edition: number; readonly document: Sha256Hex } & (
  | {
      readonly preparedAt: CaseMoment;
      readonly title: string | WithheldByOrder;
      readonly findings: readonly {
        readonly inquiry: Id<"INQ">;
        readonly claim: string | WithheldByOrder;
        readonly role: FindingRole | WithheldByOrder;
        readonly strength: FrozenStrength | WithheldByOrder;
      }[];
    }
  | {
      readonly deletedBy: {
        readonly entry: number;
        readonly on: string;
        readonly ground: "court_order" | "unlawful_to_hold";
      };
    }
);

/** Published work the case points a reader to, this team's or another's: whose it is, its title and its address. */
// canon:2cw2bn — Every published work product carries the standard metadata
export type RelatedWork = { readonly team: string; readonly title: string; readonly address: string };

// ---- the case document ----

/** A case at one edition, whole: everything its signed text states. Undetermined is stated wherever the record cannot
 *  answer, and no field is filled by a guess. */
// canon:4qwpn4 — Case document
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
// canon:2cw2bn — Every published work product carries the standard metadata
export type CaseDocument = {
  readonly format: CaseFormat;
  /** The language the document is signed in, whose fixed words this version holds in English only. */
  // canon:g368nz — Signed and published records stay in the language they were signed in
  readonly language: "en";
  readonly method: { readonly grading: GradingVersion; readonly checks: ChecksVersion };
  /** The team that publishes it, by its slug, with the address of its public page, the case's point of contact. The
   *  name it goes by is no part of what is signed. */
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
  readonly team: { readonly slug: TeamSlug; readonly address: string };
  readonly case: Id<"CASE">;
  readonly edition: number;
  /** The project's opaque id: `PROJ-`, a year and sixteen lower-case letters and digits. One of any other form is
   *  refused, since a slug could say what a project is about. */
  // canon:a7ncz0 — The id grammar
  readonly project: Id<string>;
  readonly title: string;
  /** Whom the case is addressed to, and for what. */
  // canon:586dnd — A case is addressed to someone, for something; a finding to no one
  readonly addressed: { readonly to: string; readonly for: string };
  /** The area of government the case addresses, in words. */
  // canon:2cw2bn — Every published work product carries the standard metadata
  readonly area: string;
  readonly risk: RiskTier;
  readonly stakes: Stakes;
  readonly relatedWork: readonly RelatedWork[];
  /** The edition before, or `null` at the first. */
  readonly previous: PreviousEdition | null;
  /** Who prepared and published the case, and who wrote what was left out: two acts and two names. */
  // canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
  readonly publisher: Credit;
  readonly preparedAt: CaseMoment;
  readonly statementWriter: StatementWriter;
  readonly acknowledgments: Acknowledgments;
  /** Each statement, in sentences. Only what changed may be empty, at the first edition. */
  readonly statements: Readonly<Record<StatementKind, readonly Sentence[]>>;
  readonly account: readonly Sentence[];
  readonly machineDrafts: readonly MachineDraft[];
  /** What the case leaves out, each by name and with why. */
  readonly exclusions: readonly { readonly what: string; readonly why: string }[];
  /** The project's bar, with when it was declared and why, or `null` where the project declares none. */
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  readonly bar: (Bar & { readonly declaredAt: CaseMoment; readonly reason: string }) | null;
  readonly findings: readonly CaseFinding[];
  readonly chain: readonly ChainFinding[];
  readonly materials: readonly Material[];
  readonly calculations: readonly CaseCalculation[];
  readonly searched: Searched;
  /** The two lanes are never mixed. */
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  readonly timeline: { readonly theyDid: readonly TimelineItem[]; readonly weDid: readonly TimelineItem[] };
  readonly actions: readonly OutwardAct[];
  /** What the team determined on the findings of this case, and what the outcomes below name. */
  readonly determinations: readonly CaseDetermination[];
  /** What members carried into this edition of what came of it. */
  readonly outcomes: readonly CaseOutcome[];
  readonly lens: BiasManifest;
  readonly contradictions: readonly DisclosedContradiction[];
  readonly people: readonly NamedPerson[];
  readonly ties: readonly TieAttestation[];
  /** Reviewers' comments the publisher chose to include. */
  // canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
  readonly comments: readonly { readonly by: Credit | Recipient; readonly at: CaseMoment; readonly text: string }[];
  /** What is opened of the project's own thinking; empty unless the publisher opened it to the public. */
  readonly thinking: readonly OpenedThinking[];
};

/** The places at which a type states when something was. Data that others wrote has none. */
type Moments<T, At extends string = ""> = [JsonValue] extends [T]
  ? never
  : T extends CaseMoment
    ? At
    : T extends Recipe | TableField | DateTime | Extent | LegTarget | Cite
      ? never
      : T extends readonly (infer E)[]
        ? Moments<E, `${At}[]`>
        : T extends object
          ? { [K in keyof T & string]: Moments<T[K], At extends "" ? K : `${At}.${K}`> }[keyof T & string]
          : never;

/** Every place at which a case states when something was, by the instant or the day (`CaseMoment`): the names from the
 *  document down, joined by periods, `[]` for a place in a list, as in `chain[].grounds[].at`. Whatever answers for every
 *  place, as `slice/case-judging` does of whether its instant is judged, does not compile once a field that holds an
 *  instant is added, until it answers for that one. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type MomentPath = Moments<CaseDocument>;

/** What a case lists, found by key: its documents and observations by the fingerprint each states, its calculations by
 *  their ids, and the findings of its chain by the question each answers. Of several under one key the first stands. */
export type CaseLists = {
  readonly materials: ReadonlyMap<Sha256Hex, Material>;
  readonly calculations: ReadonlyMap<Id<"CALC">, CaseCalculation>;
  readonly answering: ReadonlyMap<Id<"INQ">, ChainFinding>;
};

/** Takes a case document and returns what it lists. */
export const listsOf: (document: CaseDocument) => CaseLists = listsOfImpl;

/** Takes what a case lists and a leg, and returns the captures the leg says it rests on, whether the case lists them or
 *  not: for content the version cited, or, where that is undetermined, its passages'; for a standard, an occurrence or a
 *  derived connection, those it is held in; for a calculation, those its inputs were read from; none for any other. */
export const capturesOf: (lists: CaseLists, leg: CaseLeg) => readonly Sha256Hex[] = capturesOfImpl;

/** Takes a case document's facts and returns its text, the bytes an owner signs as UTF-8: a page a person reads from
 *  top to bottom, in the format's fixed words, and beneath it the same facts as canonical JSON. Its first line names
 *  the format alone and its last line holds the facts alone. The same facts always give the same bytes. A character of
 *  the case's own that cannot be seen, or that turns the direction of what follows it, is written out by its number.
 *  Where `machineDrafts` lists any part, the page carries the one line written from it, and where it lists none, no
 *  such line. It writes a case that would fail a check, so an owner can see what is not ready. */
// canon:4qwpn4 — Case document
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const writeCaseDocument: (document: CaseDocument) => string = writeCaseDocumentImpl;

/** The text names no format this package reads; the detail is what it names, or `null` for none. */
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormatUnknown = "case_format_unknown";
/** The case names a version this package does not hold, of the grading method, of the publication checks or of a
 *  calculation's method: the detail's `at` is the path of the field that names it, `method.grading`, `method.checks` or
 *  a calculation's `method`, and `version` what it names. A later version may have forms this one lacks, so it is told
 *  before the rest is judged, and says nothing against the case. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type CaseMethodUnknown = "case_method_unknown";
/** The text is past a bound of `CASE_LIMITS`; the detail is that bound's name. */
export type CaseTooLarge = "case_too_large";
/** The facts beneath the page are not a case document; the detail is the path of the first field that is not, or `null`
 *  where they are no facts at all. A field no such document has is one, and so is a key given to a second finding,
 *  material, calculation or bias statement of one list, and the edition of another team's work where the leg that rests
 *  on it names another. The path is the names from the document down, joined by
 *  periods, a place in a list in brackets, from zero, as in `findings[0].claim`. The form is fixed, since a court order
 *  names a field by its path. */
export type CaseMalformed = "case_malformed";
/** The page a person reads is not the one these facts write, so what is read and what is checked could differ. */
export type CasePageDiffers = "case_page_differs";

/** Takes a text from outside, another team's included, and returns the case document it is, or refuses it. A text it
 *  reads is byte for byte what `writeCaseDocument` writes for what it returns, so the words a reader sees and the facts
 *  a checker judges are one statement. It judges the form alone: `checkCaseDocument` judges the case. Never throws. */
// canon:pmnrez — An older case document is read in the form it was signed in
// canon:wft8ra — Verification is mechanical
export const readCaseDocument: (
  text: string,
) => Outcome<
  CaseDocument,
  CaseFormatUnknown | CaseTooLarge | CaseMethodUnknown | CaseMalformed | CasePageDiffers,
  { readonly at: string | null; readonly version?: string }
> = readCaseDocumentImpl;

/** Takes a finding of the chain and the format of the case document it stands in, and returns the text its own
 *  signature is over, which names that format: its question's id and words, its version's name, its claim, its form
 *  where it is against an office, its falsifier, each leg's target, role, ground, cited version and passages, and its
 *  grounds with their days and statements. When a ground was asserted, or a missing falsifier accepted, is given by the
 *  day, whatever the case states, so that one case's need to leave out an hour changes no finding's text. It holds
 *  nothing that one case says of the finding or that may move after:
 *  no role, no strength, no grading fact, no description of what a leg rests on, no origin shared, no bias statement
 *  applied, no parent or sibling, no credit, which is chosen for each case, and no key of the case's. The same version
 *  of a finding gives the same bytes in every case of one format it serves, but where a document it cites is carried
 *  whole in one and as a copy in another, and so is named by another fingerprint. The signature is over `ratifyStatement` of
 *  the question's id and this text's digest, as the case document's is over `caseRatifyStatement` of the case, the
 *  edition and its text's digest, a document's or an observation's over `ratifyStatement` of its id and the fingerprint
 *  the case states, and a member's signed account over `captureAccountStatement` of that fingerprint and the account's
 *  words. Where one signature was made over the case's statements together (`stateTogether` of `found/signatures`), as
 *  where a device asks its owner at each, every file of a signature holds it with the lines that make it that
 *  statement's own, so each is still checked by itself and the case file has the same files. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:pmnrez — An older case document is read in the form it was signed in
export const writeFinding: (finding: ChainFinding, format: CaseFormat) => string = writeFindingImpl;

/** Takes a case document and returns the facts of its chain as the grading method reads them, by each finding's key.
 *  What a leg's own facts do not hold is taken from where the document states it, and from nowhere else:
 *
 *  - its kind from its target, and its role and ground from the leg;
 *  - for content, from the material of the capture cited (its version's, or its passages' where that is
 *    undetermined): `testimony` where that is an observation; `sourceWithheld` where its source is, and whether it is a
 *    document, one shown to be genuine, or an account that relays somebody; and `credit`, the level of the member who
 *    vouches for it, the one that says most of who they are where several do, or `null` where none does. Where the source
 *    is withheld, only those who know them count, and with none of those it is `team`, since the team's word is then all
 *    that stands behind the source. Of a document shown to be genuine it is `null` unless the case names one of them:
 *    what shows it genuine stands behind it, and it needs nobody's word;
 *  - for a standard, an occurrence, a derived connection or a calculation, `sourceWithheld` and `credit` likewise, from
 *    the documents of the case it is held in or its inputs say they were read from: the first of `document`,
 *    `shown_genuine` and `account` that any of them is, and of the levels of those that a member vouches for, the one
 *    that says least;
 *  - what it inherits: from the chain's finding of the question it rests on, or the strength of the edition it
 *    states.
 *
 *  A leg on content, a standard, an occurrence or a derived connection has no letter where the case does not list all
 *  the material it names, or it names none, nor has one on a calculation whose inputs name material not listed; and one
 *  whose question is not in the chain inherits
 *  `unread`. A checker grades from these, and weighs the case under another lens by changing only the statements
 *  applied. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const chainFacts: (document: CaseDocument) => ChainFacts = chainFactsImpl;

/** Takes a case document and returns what its sentences are checked against, read from the document alone, so that
 *  whoever prepares a case and whoever checks it get one answer. Each cite holds:
 *
 *  - a finding: its question and claim, its form where it is against an office, and its strength in the format's words;
 *  - a leg: its passages' words, or all it states of what it rests on, and its role; and where that is a finding of the
 *    case, that finding's claim;
 *  - a material: its title, its named author and source, or why its source is withheld, how they know and what shows it
 *    to be genuine, its addresses, its dates, and the words of every passage of it
 *    that any leg of the case quotes; and for a register's rows, their cells, the register and its address, where their
 *    file came from and when, and since when a row no longer stands. The rest of its text is not in the document, and a
 *    sentence that leans on it needs a leg or a passage that quotes it;
 *  - a calculation: its question, terms and period, the figures it was given and what it came to, as printed, with how
 *    many rows were set aside and how many withdrawn money facts were left out, where any were, and that it was given
 *    transfers between funds where it was; a workbook's results being the values of the cells it names;
 *  - a timeline item, an outward act, a determination, an outcome, a level's answer, a search, an exclusion, a bias
 *    statement, a contradiction or the edition before: all the document states of it, for an edition deleted that it
 *    was, when, on which ground, and which entry says why. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const caseEvidence: (document: CaseDocument) => SentenceEvidence = caseEvidenceImpl;

/** One record of the publishing team's that a case names, by the id a field of its facts gives, and what the thing is
 *  there: another team's finding it accepted is `imported`, an end of a derived connection an `entity`, any norm a
 *  `standard`, a success record a `success`, and one part of what a breach did a `consequence`. */
export type RecordNamed = {
  readonly id: Id<string>;
  readonly as:
    | "case"
    | "project"
    | "finding"
    | "question"
    | "imported"
    | "document"
    | "calculation"
    | "standard"
    | "obligation"
    | "entity"
    | "determination"
    | "success"
    | "consequence";
};

/** Takes a case document and returns every record it names, each once, by the most it is there: a question that is a
 *  finding of the case is that. A record is named by a field that gives an id: the case and its project; a finding's
 *  question, what it was divided from and beside; what a leg rests on; a document, an observation or a calculation; a
 *  determination, its norms and the published findings it rests on; an outcome's own record; a
 *  question of the edition before; and the case whose docket names an order. An id in words somebody
 *  wrote names nothing. It is the one list of those fields: what a published edition is said to name, and which lines of
 *  a weekly seal are opened for it and found in it, all go by it. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const recordsNamed: (document: CaseDocument) => readonly RecordNamed[] = recordsNamedImpl;

// ---- the publication checks ----

/** The checks judged over the case document alone, so anyone runs them again from the file. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export type DocumentCheck =
  /** No finding is relied on. */
  // canon:jy8w2s — A case has at least one load-bearing finding
  | "no_relied_on_finding"
  /** A relied-on finding does not reach the bar; the fault names the axis. */
  // canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
  | "finding_below_bar"
  /** A finding's stated strength is not what its facts give under the version named. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  | "strength_differs"
  /** A finding of the case, a finding a leg rests on or a calculation one rests on is not in the document, or a
   *  question has two findings in the chain. */
  // canon:fp4kz9 — What the case file holds
  | "chain_incomplete"
  /** A finding of the chain, a document or observation, or a calculation is in the document and nothing that a finding
   *  of the case is or comes to rest on reaches it. Being an item's source in the timeline is no reason by itself. */
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:md8pv8 — Nothing crosses to the public outside a signed case
  | "evidence_unreached"
  /** A leg names a set of reasons its finding does not declare, or cuts against the claim while in one; or a set is
   *  declared twice or holds no supporting leg. */
  // canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
  // canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
  | "grounds_malformed"
  /** A finding's stated digest is not that of the text its signature is over. */
  // canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
  | "finding_text_differs"
  /** A leg of a finding is a hunch. */
  // canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
  | "hunch_uncleared"
  /** A relied-on finding rests on an anonymous account or attestation, or on a source whose identity is withheld and
   *  for whom no member the case names vouches, whatever its letter, that nothing independent bears out. A withheld
   *  source's document that is shown to be genuine is neither: what shows it bears it out. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | "anonymous_uncorroborated"
  /** A leg is stated to be independent evidence beside another that the document itself shows it is not: they rest
   *  on the same document, capture, address or calculation, or on the word of the same named person. */
  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  | "independence_overstated"
  /** A leg rests on a document or observation the case does not list, or lists as another document's, one that holds a
   *  standard, an occurrence or a connection, or that a calculation's input was read from, included; or a standard, an
   *  occurrence or a connection names no document that holds it. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  | "material_unlisted"
  /** A leg on content quotes no passage under a relied-on finding; none it quotes is the one its target addresses;
   *  one is of another capture than the version it cites; or a passage's address is not its own. */
  // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
  // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
  | "passage_misstated"
  /** A relied-on finding rests on a document or observation that travels as its fingerprint only; or, under any
   *  finding, one that is neither a photo nor a document a member supplied travels as a copy with nothing covered, an
   *  observation travels as a covered one, one carried whole is quoted and its extracted text is not stated, so nobody
   *  could find the words in it, or one travels as the passages relied on alone and is a member's account, says its text
   *  may be had otherwise than every leg on a standard held in it does, or is a relied-on leg's and no words of it are
   *  quoted. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:mcngya — Publication is refused while a relied-on finding rests on material that is not presentable
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | "material_not_presentable"
  /** A photo, or a document a member supplied, travels as it was taken in and not as its copy; or the original, or the
   *  text, of something that does not travel whole is carried as a calculation's input, and so are the rows of a table
   *  read from something carried as its fingerprint, as the passages relied on, as a register's extracts, or as a photo
   *  with an area covered, whether as an input, in a calculation's result that is itself a table, or in the cells of a
   *  workbook that is given the table; and in the last two also the rows of a table that the case says is not carried for
   *  a covered copy it was read from (that one it does carry tells nothing that is covered needs the record); or the copy
   *  of a workbook, or of a document a member supplied, is the file as it was supplied and it is not said that there was
   *  nothing to clean, or that is said and the copy is another file; or a photo's copy or a covered copy is the original
   *  by the fingerprint stated, or a covered copy is a file that the case carries whole as something else; or a workbook
   *  that was cleaned travels whole as a document; or a photo travels as a covered copy; or the digest of the text of
   *  something is stated that travels neither whole nor as a covered copy. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | "original_carried"
  /** Something that travels as a copy other than its own file, or a photo that travels as its fingerprint, states its
   *  original's fingerprint unsealed; or something that travels whole, or as its own cleaned copy, or as a register's
   *  extracts states one sealed. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "original_fingerprint_told"
  /** A covered copy covers nothing, or one kind of thing or left-out part is listed twice; or something is said to be
   *  left visible in what the case does not carry, or for no reason. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | "cover_unexplained"
  /** A document that travels as extracts of a register's rows is none this team kept, or has two of one row, one that no
   *  leg cites, or one whose register, a heading or the limit on its use is left blank, or that states the digest or
   *  the size of an answer from which a cell or a column was left out, or lacks either of any other file; or a leg cites a
   *  place in it that no extract is of, or quotes other words than that extract's cells, in their order, with marks
   *  between them and nothing else but their headings. Marks that could change a figure are none: a dash that touches a
   *  word or stands before a figure, and a comma, a colon or an apostrophe alone between two digits. */
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  | "extract_differs"
  /** A document that holds a standard whose text is not known to be free to publish does not travel as the passages
   *  relied on, or as its fingerprint. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  | "standard_text_carried"
  /** Words of such a standard are quoted that no finding of the case relies on: by a leg of one that nothing the case
   *  holds rests on, or as a side of a contradiction, on the document itself, that no leg quotes. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | "standard_passage_unrelied"
  /** The title, a finding's claim or its form against an office, or a sentence, says "nonconforming", "violated",
   *  "breach" or "not met", in any form of these words, `did not meet`, `failed to conform` and `unmet` among them, of
   *  what rests on a standard that does not bind the body measured, or of which that is undetermined, and on no
   *  standard or obligation that binds. The title rests on what every relied-on finding does, and a sentence on all it
   *  cites: a document or observation it cites is every standard and obligation that a leg of the case says is held
   *  there, a calculation those held in what its inputs were read from, a determination its norms, a harm addressed or
   *  a cure the breach it is of, a success what shows it, and the edition before another published edition. What a
   *  determination says of a norm rests on that norm, and its act and its cause on all of them; an outcome's own words
   *  rest on what a sentence that cites it does. A sentence that cites none of these, and no finding or leg, rests on
   *  what the title does. Words a sentence quotes are another's and are not judged; nor is what rests on another
   *  published edition, or on something the case does not carry, since whether what stands beneath that binds is not in
   *  the document. */
  // canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
  // canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
  | "benchmark_called_violation"
  /** A finding against an office leaves the office, or one of its parts, blank; or what was to be done, what was done,
   *  the cause or the effect is taken from no leg of the finding, or from one it does not have. */
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | "office_finding_unsupported"
  /** A calculation does not state what it works out, its question or what it counts being blank, or its population or
   *  definition where it states one, or its method note or a part of it; or not what it needs to be made again: its
   *  inputs are not its recipe's, each once and of its kind; a figure's digest is not that of the figure stated; the
   *  key of its results is not the one they give, or its recipe is of another method; its steps are not its recipe's,
   *  in order; a year of its calendar, or a space of its identifiers, is listed twice; it came to something by business
   *  days with no calendar, or by joining in a space with no readings listed; or the digest of its readings is stated
   *  where an input is not carried, or not where every one is. Or a workbook names no cell its results are read from; a
   *  binding of it names no input, or a range of one that is a figure, or none of one that is a table; no binding names
   *  one of its inputs; or it has no binding, and is not said to be unbound. */
  // canon:fp4kz9 — What the case file holds
  // canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
  | "calculation_incomplete"
  /** A capture states no custody, or who made a hop of it is not recorded; or a name, a reason for withholding one,
   *  what a hop did, the basis on which its author is undetermined, or where its source is already public is left
   *  blank, or how a standard's text not included is cited or read; or, of a release from a hold, a reason, an engine or
   *  its name for what it found; or an archived copy is given that no archive's attestation names. A name withheld, with
   *  its reason, is recorded. */
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:b89akp — The fence sits on the provenance chain, and every hop names who
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  | "custody_incomplete"
  /** The case withholds a source and leaves blank how they know, which it states or says is not safe to say; or what
   *  shows their document to be genuine, or how it does. Why the name is withheld is `custody_incomplete`'s. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | "withheld_source_unexplained"
  /** A document that a relied-on finding rests on has no timestamp, or came from an address and has no archive's copy,
   *  and it is not said that an owner relies on it all the same, or the reason or their name is blank; or that is said
   *  of one that lacks neither, or that no relied-on finding rests on. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  | "self_attested_undisclosed"
  /** A leg on content states another letter for how its document was captured than the document itself does. */
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  | "capture_grade_differs"
  /** Another team's finding a leg rests on recreated only in part, and nothing is said to have been missing; or the reason
   *  it was accepted for, or one of the things missing, not confirmed or still open, is blank. */
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  // canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
  | "acceptance_incomplete"
  /** A determination rests on no finding, or on one said to be this case's that is none, or on this edition of the case
   *  or a later one; it rests on none of this case's, in any edition, and no outcome names it; it is stated twice; it
   *  judges by no norm, or by one norm and portion twice; or its act, its office, a name, a norm, an answer of force or
   *  binding, what was asked or done, the cause or a claim is blank, or what is said of another team's finding is what
   *  `acceptance_incomplete` refuses. Or what was asked, what was done or the cause is shown by nothing, or by a part
   *  the case does not have; or the cause by nothing the case carries. */
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  // canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  | "determination_unsupported"
  /** An act is found noncompliant with a norm that does not bind the office, or of which that is undetermined; what was
   *  done is not stated, and the outcome is not unclear; an unclear outcome names no question, or another names one; or
   *  a cause is given though no norm was found noncompliant. */
  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | "determination_overstated"
  /** An outcome is blank, is stated twice, or is shown by nothing or by a part the case does not have; or a success is
   *  shown by the team's own acts alone. A harm addressed or a cure names a breach that no determination of the case
   *  finds; or a cure is no other determination that an act of the same office complied with the same norm and
   *  portion, or its act came before the breach by the dates of both. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  | "outcome_unsupported"
  /** Something tells the hour that material from an unnamed source came in, or narrows it. A day it may have come in is
   *  any that the material's receipts, its custody, the project's record of it or a member's word for it gives, or the
   *  one as of which its author is undetermined. A time in words, or one a device put in a file's name, is by its
   *  writer's own clock, so it is judged within a day of one. The fault is:
   *
   *  - the material states no such day, so that nobody could judge; its id is not opaque; or a case with such material
   *    does not list its material in the order of the digests;
   *  - an instant anywhere in the document on such a day, of whatever it is the time; or a time of day of one of the
   *    team's own acts, in its lane of the timeline or among its outward acts, within a day of one;
   *  - a timestamp of a document whose source is named, or of an account that relays nobody, dated on such a day, stated
   *    by the day or not, since its file tells the second; and an archive's address, wherever the case gives it, that
   *    holds a time on it;
   *  - a timestamp of the material itself dated on or before the first day the team had it, by its receipts or the
   *    project's record, and with neither by its custody or whoever vouches for it; or on a later day it came in again,
   *    but for the day right after another, where it may be the one asked once that other had ended;
   *  - in what the case says of the material, its title and a member's signed account of it included, such a day with a
   *    time of day beside it; a time of day in what a hop did; or one, where no day but another is named, in how the
   *    source knows, why a name is withheld, why its author is undetermined, why it was relied on though self-attested,
   *    why something was left visible in it, or why it was released from a hold;
   *  - in the team's own words of what it did and chose, such a day with a time of day beside it, or a time of day
   *    where the thing told of is itself dated within a day of one: its own acts, what came of a search, what a hop of
   *    other material did, a comment, an exclusion, a stake, a tie, a reason, a set of reasons' statement, what is
   *    disclosed of a calculation, the publisher's words on a contradiction, the cause a determination gives, an
   *    outcome, and what is opened of its thinking; and in other material's title, the two written in digits as a
   *    device names a file;
   *  - a sentence that gives such a day with a time of day that nothing it cites gives: a text cited gives one where it
   *    names such a day too, or no day at all, and not where every day it names is another;
   *  - in any case, the id of a receipt, anywhere, words quoted included, since its fingerprint then gives the hour.
   *
   *  What an earlier edition stated is not judged, since it is public already. These are not judged and only a reader
   *  can: words quoted from a document, but for that id; a table's cells; what others did, in the timeline and in an
   *  act the team judged; the case's title, its questions and claims and its form against an office; another document's
   *  title in words; and what was asked in a search. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | "hour_told"
  /** A relied-on calculation differs or is unbound, one of a workbook's bindings and what recomputing it found
   *  included, and that is not disclosed. */
  // canon:s6dgdk — Checks other parts assign to publication run with these
  | "calculation_undisclosed"
  /** A level's outcome is not the one its counts give, its counts do not add up, or a subject at the documents level is
   *  said to be never looked at. */
  // canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
  // canon:mfcbfe — At the document level, possession is the look
  | "searched_inconsistent"
  /** A bias statement applied to a leg or a claim is not among those printed, the fingerprint is not theirs, or some
   *  are printed though no set is adopted. */
  // canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  | "lens_inconsistent"
  /** A part is listed twice among those a machine draft began, or a finding listed there is not in the chain. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts_inconsistent"
  /** Outside its sentences and its findings, the document names something it does not hold: a contradiction's finding,
   *  or what one of its sides cites; what is cited for naming a person; the source of an item of the timeline; or what
   *  a calculation's input is not carried for, which is a document or observation here that the input was read from and
   *  that does not travel whole. A person with no name, or named for an act, a position, a tie or an interest
   *  with nothing cited for it, is one too; and so is a contradiction that bears on no finding, a side of one that says
   *  nothing, or one acknowledged under a blank name. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  | "reference_unlisted"
  /** The title, whom the case is addressed to and for what, the area of government, the words of a stake declared, what
   *  an outward act was, or the words, a reason stated or a name in what is opened of the project's thinking is empty. */
  // canon:2cw2bn — Every published work product carries the standard metadata
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  | "metadata_missing"
  /** An edition after the first does not state the one before it, or a first edition states one. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | "previous_edition_missing"
  /** A statement is empty; the fault names it. What changed is asked from the second edition on. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
  | "statement_missing"
  /** Nobody who signs the case attests that they have no undeclared tie. Whether everyone who signs does is
   *  `tie_undisclosed`, since a member credited to the team is not named. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "tie_unattested"
  /** A sentence is framed by a declared bias: it stands outside the acknowledgment and cites a bias statement. The
   *  case carries its lens only as a disclosure, and the printed statements, the acknowledgment and the format's two
   *  sentences on why teams declare bias are that disclosure and never trip this. */
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  | "sentence_framed"
  | SentenceUnsupported
  | SentenceFactNotCited
  | SentenceContradicted;

/** The checks that need the record, named here so that one version names the whole set. `slice/case-preparation` judges
 *  each, and gives a function for every one: a check with none does not compile. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:36t8tj — The checks before signing
export type RecordCheck =
  /** The project or a finding is a counsel matter. */
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  | "counsel_matter"
  /** A finding is not concluded by the project at the version named, or a version, bar or grade moved since. */
  // canon:enk06k — Only a concluded finding may be a member of a case
  | "finding_moved"
  /** A contradiction on a finding, unresolved or held irreconcilable, is not disclosed; it is disclosed otherwise than the
   *  record has it, in how it stands or in who acknowledged it and when, or as anything but `not_shown` where some member
   *  of the team may not see its other side; or the record's contradictions could not be read. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  | "contradiction_undisclosed"
  /** A document relied on is not released for use by the file safety verdict; or its releases from a hold are not stated
   *  as the record holds them. */
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | "material_not_in_use"
  /** What the case shows of a source, anywhere in it, has no standing consent and is not already public. For a
   *  source withheld that is anything that would name them: a document's author or title, a hop of its custody, who
   *  vouches for it, a reason given, how they know, or the words quoted. */
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  | "source_not_consented"
  /** What the case states of a source it withholds is not what the record holds: how they know, which member knows them,
   *  or what shows their document to be genuine. That what shows it is independent of the source and of the team is not
   *  judged here nor by any check, and only a reader can: the publisher is shown it before signing. */
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | "withheld_source_misstated"
  /** A document is said to be self-attested only, by whom, when and why, otherwise than an owner acknowledged it for this
   *  edition. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  | "self_attested_misstated"
  /** A withdrawal that names a source of the case waits in the inbox. */
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  | "withdrawal_waiting"
  /** Someone the case names, anywhere in it, has no recorded basis; or a member is credited at another level than the one
   *  they chose for this case, or by anything but their cover or their handle at the levels that name them. */
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  // canon:e02e5x — Whether a pairing is published is decided per member, the member's choice governing
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:0pq0q9 — The check covers every place a case names someone
  | "person_without_basis"
  /** The acceptance of another team's finding, under a leg or a determination, is no longer in force; or what the case
   *  states of it is not what the record holds: whether the edition is shown to be that team's, how it recreated, what
   *  was missing, what was not confirmed, or the issues still open. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | "acceptance_lapsed"
  /** What was left out, or the acknowledgment, is the last edition's words again. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
  // canon:r61a2m — The acknowledgment is fresh for each edition
  | "statement_repeated"
  /** The marks on a carried photo changed since its copy was made; a copy said to be of a file that held nothing to
   *  clean is of one that did; or what is stated as a sealed fingerprint, a workbook's among them, is not the one the
   *  team's secret gives. Or the own digest of an original that must be sealed, or something made from it, stands
   *  anywhere in the case: as the fingerprint of another capture or a container, such as the same document listed whole
   *  beside its copy; in the token of a timestamp, which is read for what it is over; or under a member's signed account,
   *  which is tried against it. Or a document stated by its fingerprint alone has it unsealed where it must be sealed
   *  (`Material`). */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "copy_outdated"
  /** No member looked, for this case, for a person's home address or telephone number in a document it carries, or in one
   *  that an archive it carries holds; or what is covered in the copy, or said to be left visible and why, is not what
   *  members decided. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  | "home_details_unchecked"
  /** The case tells what one of its copies covers: the same address or number stands anywhere else in what it states or
   *  carries. That is in words it quotes or its own words, a title, where something of the timeline happened, a member's
   *  account, or what a calculation carries; in the address a document came from, its archived copy's or any other
   *  archive's, each read with its escapes undone; in a hop of custody, or the name of an author or a source; in a
   *  register's extract, its file's address and its name in an archive included; or in the text of another document
   *  carried, or why something was left visible there. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  | "home_detail_told"
  /** The document names something of the record that is not published by it. What a leg rests on and states is
   *  published by it. */
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  | "unpublished_reference"
  /** Which legs are stated to be independent evidence, or whether a finding's grounds share an origin, is not what the
   *  record gives. Said to the publisher alone, since why may name a withheld source or member. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  | "independence_misstated"
  /** What the case states of a published edition, its own last one or one a leg or a determination rests on, is not
   *  what was published. */
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | "edition_misstated"
  /** A member who signs has no attestation listed, or a tie disclosed to the project is not. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  // canon:s6dgdk — Checks other parts assign to publication run with these
  | "tie_undisclosed"
  /** What the case states of a standard, how its text may be had or whether it binds the body, is not what the record
   *  holds; or something travels as the passages relied on and holds no standard whose text is not free. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  | "standard_misstated"
  /** The stakes stated are not those the team has declared as the case is signed. */
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  | "stake_misstated"
  /** What the case states of a register's row is not what the record holds: the register, its cells, the columns left
   *  out, its file, its line, whether it stands or a later version of it is held, or the limit on its use, one left out
   *  among them. */
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  | "extract_misstated"
  /** What the case states of a calculation is not what the record holds: its question, terms, period, kind or method
   *  note; of the money facts it was given, how many were withdrawn and left out or whether any is a transfer between
   *  funds; or of its workbook, the checks a second member made, one left out among them. */
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  // canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  | "calculation_misstated"
  /** The record of actions is not the team's outward acts as the record holds them: one is missing or other than it
   *  was, or it holds something weighed inside, a confidential act or anything of a counsel matter; or the risk class
   *  is not the one a member stated. */
  // canon:mdzrps — A published case's record of actions holds the team's outward acts only
  // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
  // canon:11j3g7 — The risk classification is included in the evidence package's metadata
  | "actions_misstated"
  /** What the team determined is not as the record holds it: a determination of the project's on a finding of this
   *  case, published before, is left out though it stands and waits for no publication; one is stated otherwise than it
   *  is, that something shows it which the case does carry included; or one stated reads undetermined, or was
   *  superseded. */
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
  | "determination_misstated"
  /** The outcomes are not those that members carried to this case: one that holds and waits for no publication is left
   *  out, one is stated that nobody carried or that holds no more, or otherwise than the record has it; or one says
   *  that the team's own action brought the change about, on nothing but evidence that is the team's own act. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  | "outcome_misstated"
  /** The bias manifest is not the one in force for the project: a set or revision, a statement, or an adoption that
   *  pins a revision not adopted is missing or other than the record holds; or a finding was concluded under another than
   *  is stated. */
  // canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
  // canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
  | "lens_misstated"
  /** What was searched is not what the record gives for the case's own subjects. */
  // canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
  | "searched_misstated"
  /** A part that began as a machine draft is not listed, or is listed otherwise than the record holds it. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts_misstated"
  /** The record holds a sentence of the case as framed under a declared bias, as a draft marks one, whatever it
   *  cites. */
  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  | "framing_carried";

/** Every check of `CHECKS_VERSION`. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS: {
  readonly document: readonly DocumentCheck[];
  readonly record: readonly RecordCheck[];
} = CHECKSImpl;

/** What of a case tells the hour an unnamed source's material came in, so that whoever prepares it knows what to do:
 *
 *  - `timestamp`, `archived_copy`: a timestamp dated on such a day, or one of the material's own that may be the one asked
 *    as it came in; an archive's address that holds a time on one;
 *  - `signed_account`: words of a member's signed account of the material;
 *  - `older_id`: the material's id tells its place among what came in;
 *  - `no_day`: the material states no day it came in;
 *  - `receipt_id`: a receipt's id stands in some words;
 *  - `instant`: something of such a day is stated to the instant, and not by the day;
 *  - `order`: the case does not list its material in the order of the digests;
 *  - `draft_words`: words written for this case: a sentence, an exclusion, how a source knows, the reason a document is
 *    relied on though self-attested or something was left visible in it, the publisher's words on a contradiction, or
 *    what is disclosed of a calculation;
 *  - `record_words`: words the record holds: anything else that is said of the material, of other material or of what the
 *    team did. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type HourToldBy =
  | "timestamp"
  | "archived_copy"
  | "signed_account"
  | "older_id"
  | "no_day"
  | "receipt_id"
  | "instant"
  | "order"
  | "draft_words"
  | "record_words";

/** One fault a check found, and where: the finding by its key, the leg by its place, the document or observation, the
 *  calculation, the determination and the outcome, each by its place, the axis, the statement or account, and the
 *  sentence, each `null` where it is not that; and, of `hour_told` alone, what tells the hour. What a check finds of a
 *  document that a calculation's inputs were read from is told once, at the first leg that rests on the calculation. */
export type CheckFault = {
  readonly check: DocumentCheck;
  readonly finding: string | null;
  readonly leg: number | null;
  readonly material: Sha256Hex | null;
  readonly calculation: Id<"CALC"> | null;
  readonly determination: number | null;
  readonly outcome: number | null;
  readonly axis: Axis | null;
  readonly part: "account" | StatementKind | null;
  readonly sentence: number | null;
  readonly hour: HourToldBy | null;
};

/** Takes a case document and returns every fault its document checks find, in the order `CHECKS` lists them; none is a
 *  case that passes them. A relied-on finding's chain is judged to its whole depth. A supporting finding may stand
 *  below the bar, and an axis the bar leaves unset is never asked. Its sentences are judged by `checkSentences` over
 *  `caseEvidence`; one of the account given as the team's own reason is judged as a fact. So are the words of an
 *  outcome, and of what a determination says was asked, was done and was the cause, by all that shows them, the names
 *  the act gives among those they may use; but where something the case does not carry shows them too, only that they
 *  contradict nothing is judged, and the rest needs the record. Never throws. */
// canon:36t8tj — The checks before signing
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const checkCaseDocument: (document: CaseDocument) => readonly CheckFault[] = checkCaseDocumentImpl;

// ---- the evidence's text ----

/** Takes a document's extracted units, in reading order, and returns the one text they are carried and fingerprinted
 *  as, `Material.text` being its digest. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export const writeExtractedText: (units: readonly ExtractedUnit[]) => string = writeExtractedTextImpl;

/** The passage's address is not the one its capture, extent and chain make. */
export type PassageAddressDiffers = "passage_address_differs";
/** The text is not one `writeExtractedText` writes. */
export type ExtractedTextMalformed = "extracted_text_malformed";
/** The passage's words are not at its extent in the text. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export type PassageNotFound = "passage_not_found";
/** The case carries no text to find the passage in: its document travels as a copy, a covered one that states no text
 *  among them, a fingerprint, the passages relied on or a register's extracts, since one carried whole and quoted with
 *  no text is `material_not_presentable`. Its words can be neither confirmed nor denied from the file, which is no fault
 *  of the case. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type PassageTextNotCarried = "passage_text_not_carried";
/** The passage was not looked for: the passages before it, at so many places of so long a text, already took all the
 *  reading one document is given. It says nothing of the passage. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type PassageNotLookedFor = "passage_not_looked_for";

/** Takes a cited passage and its document's extracted text, `null` where its `Travels` says the case carries none, and
 *  returns whether the passage is where it is said to be, word for word, or refuses. The address is judged either way.
 *  A text the case should carry and does not is `checkManifest`'s to report, never `null` here. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export const checkPassage: (
  passage: CitedPassage,
  extractedText: string | null,
) => Outcome<true, PassageAddressDiffers | ExtractedTextMalformed | PassageNotFound | PassageTextNotCarried> =
  checkPassageImpl;

/** Takes the passages cited of one document and its extracted text, and returns for each, in order, what `checkPassage`
 *  gives for it. It reads the text once, so a long document cited many times costs one reading; and what it spends
 *  finding them is bounded, past which each passage left is refused as not looked for. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const checkPassages: (
  passages: readonly CitedPassage[],
  extractedText: string | null,
) => readonly Outcome<
  true,
  PassageAddressDiffers | ExtractedTextMalformed | PassageNotFound | PassageTextNotCarried | PassageNotLookedFor
>[] = checkPassagesImpl;

// ---- the case file ----

/** One file of a case file, by what it is: the case document, its signature and the complete edition; the signed text
 *  and the signature of a finding of the chain, whether the case's own or one it rests on; a document or observation
 *  whole, its extracted text or a covered copy's, or the copy carried in its place; the signature of any document or
 *  observation, however it travels; an attestation's own file, by its digest; a container that something carried whole was
 *  taken from, by its digest; a calculation's input that is carried, or the readings of its identifiers; and a workbook's
 *  cleaned copy. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:fp4kz9 — What the case file holds
export type CaseFileEntry =
  | { readonly is: "case_document" | "case_signature" | "complete_edition" }
  | { readonly is: "finding" | "finding_signature"; readonly finding: string }
  | { readonly is: "original" | "extracted_text" | "copy" | "material_signature"; readonly material: Sha256Hex }
  | { readonly is: "attestation" | "container"; readonly material: Sha256Hex; readonly sha256: Sha256Hex }
  | { readonly is: "calculation_input" | "workbook"; readonly sha256: Sha256Hex };

/** Takes an entry and returns the one path it is carried at, the same in every part. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const caseFilePath: (entry: CaseFileEntry) => string = caseFilePathImpl;

/** Takes a path from a case file and returns the entry it is, or `null` for a path the format does not have. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const readCaseFilePath: (path: string) => CaseFileEntry | null = readCaseFilePathImpl;

/** The path the manifest is carried at in every part. No entry has it. A part is a ZIP archive with nothing in it
 *  compressed, which holds the manifest here and each of the part's files at that file's path. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const MANIFEST_PATH: string = MANIFEST_PATHImpl;

/** One file as the manifest lists it: its path, its digest and size, and the part it is in, from one. */
export type ManifestFile = {
  readonly path: string;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly part: number;
};

/** The case file's manifest, the same in every part: whose case it is, which edition and which signed text; the name
 *  the team went by when it published, or `null` for none, which nobody signed and anyone could alter in a copy; the
 *  public keys its signatures are by, those of members who signed an account included, and no other key; each part's
 *  digest and size; and every file, in path order. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:fp4kz9 — What the case file holds
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export type Manifest = {
  readonly format: CaseFormat;
  readonly team: TeamSlug;
  readonly displayName: string | null;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly keys: readonly SshPublicKey[];
  readonly parts: readonly { readonly sha256: Sha256Hex; readonly bytes: number }[];
  readonly files: readonly ManifestFile[];
};

/** Takes a part's files and returns its digest and size, taken over each file's path, digest and size in path order, so
 *  a part's digest fixes every byte it carries but the manifest's own. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const partDigest: (files: readonly ManifestFile[]) => {
  readonly sha256: Sha256Hex;
  readonly bytes: number;
} = partDigestImpl;

/** Takes a manifest and returns its text, the canonical JSON every part carries. */
export const writeManifest: (manifest: Manifest) => string = writeManifestImpl;

/** The text is not a manifest of this format; the detail is the path of the first field that is not. */
export type ManifestMalformed = "manifest_malformed";

/** Takes a manifest's text from outside and returns it, or refuses it, by the same bounds and format as a case
 *  document. Never throws. */
export const readManifest: (
  text: string,
) => Outcome<Manifest, CaseFormatUnknown | CaseTooLarge | ManifestMalformed, { readonly at: string | null }> =
  readManifestImpl;

/** How a manifest departs from the case it is for. */
export type ManifestFaultCode =
  /** It names another case, edition, team or signed text. */
  | "manifest_other_case"
  /** A path is not one the format has, is listed twice, or is out of order. */
  | "path_refused"
  /** A part's digest or size is not that of its files, a part holds no file, or a file is in a part that is not
   *  listed. */
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  | "part_differs"
  /** A file the case needs is not listed. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:hps4gm — No case file is "import-only": it always carries the complete edition
  | "file_missing"
  /** A listed file's digest is not the one the case document states for it. */
  | "file_differs"
  /** A file is listed that the document gives no reason for. */
  | "file_unexplained"
  /** The original of something that does not travel whole, or its text, is listed, under any path, a calculation's
   *  input included; or a workbook's file as it was supplied is. One that held nothing to clean is listed as its own
   *  copy, and only so. An original is known by the fingerprint stated, so of one that is sealed only its own path tells
   *  it: under another it is a file the document gives no reason for. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "original_listed";

/** One departure, and the path it concerns, or `null` for the manifest as a whole. */
export type ManifestFault = { readonly code: ManifestFaultCode; readonly path: string | null };

/** Takes a manifest, the case document it is for and that document's digest, and returns every departure; none is a
 *  file that carries everything the case rests on and nothing else. It reads no file's bytes: whoever holds them checks
 *  each against its digest. Never throws. */
// canon:fp4kz9 — What the case file holds
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const checkManifest: (
  manifest: Manifest,
  document: CaseDocument,
  sha256: Sha256Hex,
) => readonly ManifestFault[] = checkManifestImpl;

// ---- the complete edition ----

/** Takes a case document, the digest of its signed text, the public keys its signatures are by and the name the team
 *  goes by, `null` for none, the last two as the manifest has them, and returns the complete edition: one HTML page
 *  with its styles inside, no script and nothing fetched, so it opens with nothing installed. Nothing is left out for
 *  length, in the order of `EDITION_SECTIONS`, and a section with nothing in it says so. The team heads it by its slug,
 *  with its name beside where it has one, said to be no part of what was signed. Each finding opens with its role and
 *  the project's bar, with the bar's reason, then its grades against it, and its chain down to the exact passages, each
 *  at the place its extent addresses, with the extent's label beside it. Every document and observation has its
 *  fingerprint, origin and archived copy, or is said to have none, or that they are not told. The grading method is in words enough to recompute a grade by hand. Where a
 *  part began as a machine draft, the page carries the line `machineDrafts` gives, and otherwise none. Every printed
 *  page carries the notice that identifies the case. Every text of the case's is written as text, never as markup. The
 *  same arguments always give the same bytes, so a checker makes it again and compares. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:rmmcdb — Complete edition
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export const writeCompleteEdition: (
  document: CaseDocument,
  sha256: Sha256Hex,
  keys: readonly SshPublicKey[],
  displayName: string | null,
) => string = writeCompleteEditionImpl;

// ---- the format's own words ----

/** The complete edition's sections. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export type EditionSection =
  /** What changed in this edition and why, at its top; from the second edition on, and at a first that states any of
   *  it. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | "what_changed"
  | "claims"
  | "account"
  /** What the case says, whom it is addressed to and for what, the area it addresses, its risk class, why this subject,
   *  and its scope. */
  | "about"
  /** What the team has at stake, and in this matter. */
  | "stakes"
  /** The statement of what was left out, its writer and its readers, and the exclusions by name. */
  | "left_out"
  | "findings"
  | "accepted_work"
  | "determinations"
  | "outcomes"
  | "materials"
  | "calculations"
  | "timeline"
  | "actions"
  | "searched"
  /** The acknowledgment first, then each statement with its reasons, then the two sentences on why teams declare
   *  bias. */
  // canon:4vszy2 — The published page shows "The lens this case was produced under"
  | "lens"
  | "contradictions"
  | "people"
  | "ties"
  | "strength"
  | "thinking"
  | "comments"
  | "related_work"
  | "method"
  | "how_to_check";

/** The sections in the order the complete edition holds them, which is the order `EditionSection` lists them in. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export const EDITION_SECTIONS: readonly EditionSection[] = EDITION_SECTIONSImpl;

/** The words that lead in a fact the case states or say it in a phrase, beside those named for what they serve in
 *  `FixedWordKey`: each is the format's own voice, so it is one of the format's fixed words like any other. */
// canon:4qwpn4 — Case document
export type FixedLabel =
  | `meaning_${Axis}`
  | `bound_${BoundKind}`
  | `is_${Material["is"]}`
  | `state_${BiasManifest["pinsNotAdopted"][number]["state"]}`
  | `scope_${BiasManifest["sets"][number]["scope"]}`
  | `place_${EnvelopeItem}`
  | `thinking_${Exclude<OpenedThinking["is"], "withheld">}`
  | "thinking_why"
  | `thinking_withheld_${Extract<OpenedThinking, { readonly is: "withheld" }>["for"]}`
  | "accepted_by"
  | "acknowledged"
  | "addressed_for"
  | "addressed_to"
  | "applied_to_claim"
  | "archived_copy"
  | "area"
  | "asserted"
  | "attested_archive"
  | "attested_member"
  | "attested_member_day"
  | "attested_project"
  | "attested_signed"
  | "attested_team"
  | "attested_timestamp"
  | "attested_timestamp_day"
  | "author"
  | "bar"
  | "bar_reason"
  | "bound"
  | "bounds"
  | "calculation"
  | "calculation_counts"
  | "calculation_definition"
  | "calculation_measures_on"
  | "calculation_period"
  | "calculation_population"
  | "calculation_question"
  | "calendar"
  | "calendar_weekend"
  | "calendar_year"
  | "check_calculations"
  | "check_fingerprints"
  | "check_grades"
  | "check_passages"
  | "check_program"
  | "check_signatures"
  | "citation"
  | "cite_action"
  | "cite_contradiction"
  | "cite_determination"
  | "cite_exclusion"
  | "cite_lens"
  | "cite_level"
  | "cite_look"
  | "cite_outcome"
  | "cite_previous_edition"
  | "cite_timeline"
  | "claim"
  | "comment"
  | "connection_ids"
  | "container"
  | "contradiction"
  | "copy_digest"
  | "counted"
  | "covered"
  | "custody"
  | "disclosed"
  | "document"
  | "document_digest"
  | "document_ref"
  | "document_titled"
  | "document_unlisted"
  | "due"
  | "edition_before"
  | "edition_deleted"
  | "excluded"
  | "exclusions"
  | "facts"
  | "falsifier"
  | "figure_approximate"
  | "figure_range"
  | "figure_rounded"
  | "finding"
  | "finding_text"
  | "fingerprint"
  | "fingerprint_sealed"
  | "fingerprint_sealed_alone"
  | "further_findings"
  | "grade"
  | "grade_against_bar"
  | "ground_statement"
  | "held_in"
  | "hop"
  | "hop_day"
  | "hunch"
  | "identifiers"
  | "identifiers_not_included"
  | "identity"
  | "in_ground"
  | "independent_of"
  | "input"
  | "input_as_read"
  | "input_figure"
  | "input_not_included"
  | "input_people"
  | "input_read_from"
  | "item_source"
  | "its_strength"
  | "justification"
  | "key"
  | "leg"
  | "leg_number"
  | "leg_of"
  | "lens_fingerprint"
  | "level"
  | "look"
  | "looks"
  | "lowered_as_account"
  | "lowered_by_statement"
  | "method_note"
  | "method_note_limitations"
  | "method_note_none"
  | "method_note_purpose"
  | "method_note_sources"
  | "method_note_steps"
  | "money_transfers"
  | "money_withdrawn"
  | "named_source"
  | "no_legs"
  | "none"
  | "not_combined"
  | "not_counted"
  | "not_covered"
  | "not_stated"
  | "on_calculation"
  | "on_connection"
  | "on_imported"
  | "on_occurrence"
  | "on_published"
  | "on_question"
  | "on_question_unlisted"
  | "on_standard"
  | "origin"
  | "other_side"
  | "owed"
  | "passage"
  | "passage_no_chain"
  | "person"
  | "place_area"
  | "place_cell"
  | "place_document"
  | "place_element"
  | "place_image"
  | "place_image_text"
  | "place_named"
  | "place_ordinal"
  | "place_page"
  | "place_painted"
  | "place_paragraph"
  | "place_range"
  | "place_run"
  | "place_shape"
  | "place_slide"
  | "place_table"
  | "place_table_cell"
  | "portion"
  | "prepared"
  | "published_by"
  | "publisher_says"
  | "question"
  | "read_at"
  | "read_by"
  | "readers"
  | "receipt"
  | "recipe"
  | "recipient"
  | "record_id"
  | "related"
  | "rests_on"
  | "result_key"
  | "result_ratio"
  | "result_table"
  | "results"
  | "searched_at"
  | "set"
  | "sets"
  | "sets_beneath"
  | "shared_origin"
  | "side"
  | "signature"
  | "some_time_on"
  | "day"
  | "source"
  | "standard_text"
  | "statement"
  | "statement_subject"
  | "statement_text"
  | "step"
  | "step_apart"
  | "step_apart_side"
  | "step_over"
  | "step_rows"
  | "table_row"
  | "team_record"
  | "text_fingerprint"
  | "title"
  | "undetermined"
  | "unrecorded"
  | "version_name"
  | "versions"
  | "when"
  | "when_in_zone"
  | "undetermined_rows"
  | "workbook"
  | "workbook_original"
  | "workbook_result"
  | "writer";

/** The keys of the format's fixed words, a closed list: what a published case says in the format's voice and not in its
 *  publisher's. */
export type FixedWordKey =
  | `section.${EditionSection}`
  | `statement.${StatementKind}`
  | `role.${FindingRole}`
  | `leg.${LegRole}`
  | `axis.${Axis}`
  | `travels.${Travels["as"]}`
  | `lens.${LensStatement["kind"]}`
  | `credit.${CreditLevel}`
  | `recomputed.${RecipeCalculation["recomputed"]}`
  // canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
  | `workbook.${WorkbookCalculation["recomputed"]}`
  | "binding.figure"
  | "binding.table"
  | "binding.agreed"
  | "binding.differed"
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  // canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
  | `recompute.${WorkbookRecompute["outcome"]}`
  | `recompute.${Extract<WorkbookRecompute, { why: string }>["why"]}`
  | "recompute.agreement"
  | "recompute.not_measured"
  | "recompute.open_anywhere"
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  | `kind.${CalculationKind}`
  | "kind.none"
  // canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
  | `second_check.${WorkbookCheck["outcome"]}`
  | "second_check.none"
  | `comparison.${Extract<CalculationOutput, { is: "comparison" }>["stands"]}`
  | `uncounted.${UndeterminedCode}`
  | `weekday.${Weekday}`
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  | "register.row"
  | "register.cell"
  | "register.cell_emptied"
  | "register.left_out"
  | `register.came.${RegisterFile["origin"]["came"]}`
  | "register.address_removed"
  | "register.inside"
  | `register.digest.${RegisterFile["of"]}`
  | "register.digest.not_stated"
  | `register.standing.${RegisterExtract["standing"]["standing"]}`
  | "register.later_version"
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  | "register.use_limit"
  // canon:n8h7sd — Access is held with every standard: free, reading room, or paywalled
  | `access.${StandardAccess}`
  // canon:1ghqrf — Benchmark
  | `binding.${StandardBinding["answer"]}`
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | `office.${keyof AgainstOffice}`
  | "office.cause_not_established"
  // canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
  | `risk.${RiskTier}`
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  | `stake.${keyof Stakes}`
  | `stake.${keyof Stakes}_none`
  // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
  | `action.${OutwardAct["is"]}`
  | "action.reason"
  // canon:16nmcn — Determination
  | "determination.no_strength"
  | "determination.act"
  | "determination.acted_by"
  | `determination.on.${DeterminedOn["from"]}`
  | "determination.its_claim"
  | "determination.their_stake"
  | "determination.their_stake_none_declared"
  | "determination.their_stake_not_read"
  | "determination.norm"
  | "determination.norm_portion"
  | `determination.${NormJudged["outcome"]}`
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  | `force.${NormJudged["inForce"]["answer"]}`
  | "determination.asked"
  | "determination.done"
  | "determination.done_not_shown"
  | "determination.question"
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | "determination.cause"
  | "determination.cause_not_established"
  | "determination.made_by"
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  | `outcome.${CaseOutcome["is"]}`
  | "outcome.carried_by"
  | "outcome.breach"
  | "outcome.cured_by"
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "outcome.order_not_shown"
  | "outcome.judged"
  | "outcome.judged_portion"
  // canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
  | `outcome.how.${Exclude<Extract<CaseOutcome, { is: "harm_addressed" }>["how"], null>}`
  | "shown.by"
  | "shown.not_carried"
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  | "order.withheld"
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  | "team.named"
  | "team.name_not_signed"
  // canon:bxd3z6 — Every ungraded leg is named
  // canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
  | `inert.${InertWhy}`
  | `undetermined.${UndeterminedWhy}`
  // canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
  | `grounds.${Independence["state"]}`
  | `origin.${OriginKind | "not_stated"}`
  | "grounds.asserted_enough"
  | "leg.needed"
  // canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
  | `sentence.${Exclude<Sentence["as"], "fact">}`
  // canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
  | `level.${SearchLevel}`
  | `searched.${SearchOutcome}`
  | "searched.counts"
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  | `accepted.${AcceptedWork["recreated"]}`
  | "accepted.missing"
  | "accepted.open_issues"
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  | "accepted.shown_theirs"
  | "accepted.not_shown_theirs"
  | "accepted.unconfirmed"
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  | `person.${NamedPerson["basis"]}`
  | `source.${NamedSource["basis"]}`
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "ties.none_undeclared"
  | "ties.disclosed"
  | "ties.none_listed"
  // canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
  | "page.notice"
  | "section.empty"
  | "point_of_contact"
  | `effect.${AppliedStatement["effect"]["did"]}`
  | "timeline.they_did"
  | "timeline.we_did"
  // canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
  | "strength.two_never_one"
  | "strength.unrated"
  | "strength.undetermined"
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  | "bar.none_on_axis"
  | "bar.none"
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  | "source.withheld"
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  | "source.unnamed"
  | "source.relayed"
  | "source.address_untold"
  // canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
  | "source.marked"
  | "source.lowered"
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  | "source.knows"
  | "source.knows_not_safe_to_say"
  | "source.vouched"
  | "source.vouched_by_nobody"
  | "source.supported"
  | "source.supported_by_nothing"
  | "source.supported_by_genuine"
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  | `source.genuine_${ShownGenuine["by"]}`
  | "source.genuine_not_shown"
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  // canon:jnt858 — A co-attested Grade B is sufficient to publish
  | "capture.grade"
  | "capture.co_attested_timestamp"
  | "capture.co_attested_archive"
  | "capture.self_attested_no_timestamp"
  | "capture.self_attested_no_archive"
  | "capture.self_attested_neither"
  | "capture.self_attested_relied_on"
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | `release.${ReleasedFromHold["how"]}`
  | `release.${ReleasedFromHold["found"][number]["is"]}`
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  | `concluded.${Exclude<ConcludedUnder, "in_force">}`
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | "timestamp.left_out"
  | "timestamp.none_shown"
  // canon:bas156 — Published case
  | "day.by_utc"
  // canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
  | `deleted.${Extract<PreviousEdition, { readonly deletedBy: unknown }>["deletedBy"]["ground"]}`
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  | "falsifier.none_stated"
  // canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
  | "acknowledgments.only_the_writer"
  // canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
  | `acknowledgments.left_out_${keyof Acknowledgments["leftOut"]}`
  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  | "acknowledgments.draft_tied"
  // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
  | "writer.from_draft"
  | "writer.from_publishing"
  | "writer.undetermined"
  // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
  | "version.undetermined"
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  | "author.undetermined"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.why_teams_declare"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.this_team_declares"
  // canon:wha162 — A case published with nothing adopted says "no manifest was in force"
  | "lens.none_in_force"
  | "lens.no_statement"
  // canon:3fwfd1 — A case published while an adoption pins a proposed revision says so
  | "lens.pins_not_adopted"
  | "lens.citations_withheld"
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts"
  | "part.title"
  | "part.addressed"
  | "part.area"
  | "part.exclusions"
  | "part.finding"
  // canon:7xjzw9 — A published child names its parent and its siblings
  | "divided.from"
  | "divided.not_published"
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "input.not_carried"
  | "copy.nothing_to_clean"
  | "copy.own_text"
  | "copy.no_text"
  | "copy.left_out"
  | `copy.left_out.${LeftOutOfCopy}`
  | `copy.covered.${HomeDetail}`
  | `copy.left_visible.${LeftVisible["what"]}`
  | "workbook.nothing_to_clean"
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  | "photo.file_bytes_only"
  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  | "thinking.never_relied_on"
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  | `contradiction.${ContradictionStanding}`
  | "contradiction.not_carried"
  // canon:g2hjvc — The disclosure reaches one level, and says so
  | "contradiction.one_level"
  // canon:renb8p — Recreating is not endorsing
  | "check.what_it_shows"
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  | "made_with"
  | `label.${FixedLabel}`;

/** Takes a format and returns its fixed words, English, each a sentence or a phrase; `{name}` in one is filled from the
 *  document. They are read here by whoever shows a published case beside its own words, a translation of one included,
 *  and are never taken from the interface's word list: a changed word is a new format, and an earlier format's words
 *  stay as they were signed. */
// canon:g368nz — Signed and published records stay in the language they were signed in
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:5mnk11 — The two sentences on why teams declare bias, verbatim
export const fixedWords: (format: CaseFormat) => Readonly<Record<FixedWordKey, string>> = fixedWordsImpl;

/** Takes a version of the grading method and returns the method in plain words, complete enough that a grade can be
 *  recomputed by hand from the facts a case states. It says what `slice/basis` does under that version, and stands with
 *  it: neither changes without a new version. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const gradingMethodText: (version: GradingVersion) => string = gradingMethodTextImpl;
