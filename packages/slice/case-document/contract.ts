// The contract of `slice/case-document`: the one typed format of a published case. The case document, the text an owner
// signs: written from facts, read back and checked; the text each finding is signed over; the case file that carries it
// with its evidence: its paths, its manifest and its parts' digests; the complete edition, one page anyone opens with
// nothing installed; the check of a sentence against what it cites; and the format's own fixed words. The words are the
// one exception to words being bound at the edge: they are inside the bytes that are signed, so they are versioned with
// the format, and a published case never reads differently when the interface's words change. Pure: no storage, no
// clock, no network. A package that holds the record gives the facts; a stranger's checker reads the same format here.

import type { MethodVersion, Recipe } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { ContentAddress, EnvelopeItem, Extent } from "@civicsmith/found-passages";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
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
  LegFacts,
  LegRole,
  LegTarget,
  OriginKind,
  UndeterminedWhy,
} from "@civicsmith/slice-basis";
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
import { lensFingerprint as lensFingerprintImpl, pixelsDigest as pixelsDigestImpl } from "./src/digests.ts";
import { writeCompleteEdition as writeCompleteEditionImpl } from "./src/edition.ts";
import { caseEvidence as caseEvidenceImpl } from "./src/evidence.ts";
import {
  checkPassage as checkPassageImpl,
  writeExtractedText as writeExtractedTextImpl,
} from "./src/extracted-text.ts";
import { chainFacts as chainFactsImpl } from "./src/facts.ts";
import { writeFinding as writeFindingImpl } from "./src/finding.ts";
import {
  CASE_FORMAT as CASE_FORMATImpl,
  CASE_LIMITS as CASE_LIMITSImpl,
  CHECKS_VERSION as CHECKS_VERSIONImpl,
} from "./src/format.ts";
import { gradingMethodText as gradingMethodTextImpl } from "./src/method-text.ts";
import { readCaseDocument as readCaseDocumentImpl, writeCaseDocument as writeCaseDocumentImpl } from "./src/page.ts";
import { checkSentences as checkSentencesImpl } from "./src/sentences.ts";
import { fixedWords as fixedWordsImpl } from "./src/words.ts";

// ---- the format ----

/** The format of the case document and of the case file that carries it, one version for both. Any change to a field,
 *  its meaning, a path or a fixed word is a new version, and an earlier one is read as it was signed. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormat = "civicsmith-case/1";

/** The format a new case is written in. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export const CASE_FORMAT: CaseFormat = CASE_FORMATImpl;

/** The version of the publication checks. It names exactly one set, `DocumentCheck` and `RecordCheck` together: a check
 *  added, removed or changed is a new version. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type ChecksVersion = "civicsmith-checks/1";

/** The version a new case is judged against. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS_VERSION: ChecksVersion = CHECKS_VERSIONImpl;

/** The most a reader takes in before it refuses, so another team's file cannot exhaust it: a case document's bytes, a
 *  manifest's files, and the depth its data nests. A case is never cut to fit: one past a bound is not published. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const CASE_LIMITS: {
  readonly documentBytes: number;
  readonly manifestFiles: number;
  readonly nesting: number;
} = CASE_LIMITSImpl;

// ---- who, and what is withheld ----

/** Who did something, as the case may show it: at the first two levels no member is named; at the last two, the name
 *  they chose to appear under. A member's handle in the record never appears. */
// canon:31kwke — Attribution level
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type Credit =
  | { readonly level: Extract<CreditLevel, "team" | "project"> }
  | { readonly level: Extract<CreditLevel, "cover" | "name">; readonly name: string };

/** Someone outside the team as the case may show them: a recipient of a review copy, by the name they gave. */
export type Recipient = { readonly recipient: string };

/** The source is named, with why the case may name them: they published it, they consented, or it is already public,
 *  with where. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type NamedSource =
  | { readonly named: string; readonly basis: "published_it" | "consent" }
  | { readonly named: string; readonly basis: "already_public"; readonly citation: string };

/** The source's identity is withheld, with the reason, which says nothing of who they are, a pseudonym included. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type WithheldSource = { readonly withheld: true; readonly reason: string };

// ---- sentences ----

/** What a sentence rests on: a finding of the case, one of its legs, a document or observation, a calculation, or an
 *  item of the timeline, whose own lane holds the team's own acts as its record holds them, such as a request sent;
 *  what was searched, one level's answer or one search; what the case leaves out, a bias statement in force, a
 *  contradiction it discloses, or the edition before. Each is named by the key the document gives it, or by its
 *  place from zero in the document's own list. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export type Cite =
  | { readonly to: "finding"; readonly finding: string }
  | { readonly to: "leg"; readonly finding: string; readonly leg: number }
  | { readonly to: "material"; readonly material: Sha256Hex }
  | { readonly to: "calculation"; readonly calculation: Id<"CALC"> }
  | { readonly to: "timeline"; readonly lane: "they_did" | "we_did"; readonly item: number }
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
 *  whether it is adopted; and for a leg, its role. A text that is one number and nothing else is read as a value whose
 *  unit is not stated, so an edition's number is given as `edition 2`. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Evidence = {
  readonly texts: readonly string[];
  readonly claim: { readonly text: string; readonly adopted: boolean } | null;
  readonly role: LegRole | null;
};

/** What sentences are checked against: a reader of what each cite holds, `null` for one that names nothing; and the
 *  names any sentence may use, whatever it cites, which for a case are its title, its team's name and the people it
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
 *  that stands alone as a whole text, in the same number or as a share of one. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceFactNotCited = "sentence_fact_not_cited";
/** The sentence says other than the record holds: the claim of a finding it cites, by itself or by a leg that rests on
 *  it, denied or stated as established where it is not
 *  adopted, or a leg that cuts against a finding read as supporting it. It is told where the sentence uses the claim's
 *  own words, in any tense; a denial in other words is not. The refusal is final. */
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

/** A passage a leg relies on, as anyone finds it again: the capture it is in, by digest; the part of it; the chain that
 *  produced its text, in canonical form (`null` where none applies); its words exactly as they stand there; and its
 *  content address, which is made from the first three. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export type CitedPassage = {
  readonly capture: Sha256Hex;
  readonly extent: Extent;
  readonly chain: string | null;
  readonly quoted: string;
  readonly address: ContentAddress;
};

/** Which version of a document a leg was made against: the capture, or `undetermined` where the record cannot say,
 *  which is never filled in afterwards. */
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
export type CitedVersion = { readonly capture: Sha256Hex } | "undetermined";

/** A published edition a leg rests on, so that a stranger can check what the leg takes from it: its case file's
 *  manifest digest, the address it is read at, and the strength it froze for the finding relied on, which the leg is
 *  never stronger than. The chain stops there. */
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export type CitedEdition = {
  readonly manifest: Sha256Hex;
  readonly address: string;
  readonly strength: FrozenStrength;
};

/** Another team's finding a leg rests on: its edition, and the strength that edition published; whose it is, which case
 *  and edition; how it recreated and what was missing; this team's acceptance, with its reason; and every issue flagged
 *  on it and still open. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptedWork = CitedEdition & {
  readonly team: string;
  readonly case: string;
  readonly edition: number;
  readonly recreated: "recreated" | "recreated_in_part";
  readonly missing: readonly string[];
  readonly accepted: { readonly by: Credit; readonly at: Instant; readonly reason: string };
  readonly openIssues: readonly string[];
};

/** A standard a leg rests on, as a reader meets it: its title, who made it, how it is cited with the portion relied on,
 *  that portion's words, and the documents of the case its text is held in. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export type CitedStandard = {
  readonly title: string;
  readonly madeBy: string;
  readonly citedAs: string;
  readonly text: string | null;
  readonly heldIn: readonly Sha256Hex[];
};

/** One occurrence of an obligation a leg rests on: the duty in words, who owes it and to whom, when it fell due as held
 *  (`null` where undetermined), and the documents of the case its rule and its starting date are held in. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export type CitedOccurrence = {
  readonly duty: string;
  readonly owedBy: string;
  readonly owedTo: string | null;
  readonly due: DateTime | null;
  readonly heldIn: readonly Sha256Hex[];
};

/** A derived connection a leg rests on: its two ends by name, the relationship in words, who asserts it and in what
 *  words, and the documents of the case that hold it. The letters of its assertion and its weaker end are the leg's
 *  bounds on connection. */
// canon:rhreac — A line reaches a finding as a derived connection, counted at the weaker of its assertion and its weaker end
export type CitedConnection = {
  readonly from: string;
  readonly to: string;
  readonly relationship: string;
  readonly asserted: { readonly by: string; readonly says: string };
  readonly heldIn: readonly Sha256Hex[];
};

/** What a leg states of the thing it rests on, by that thing's kind, so that no leg reaches a reader as a bare id: for
 *  content, the version cited and the passages relied on; for a published finding, its edition; for a standard, an
 *  occurrence or a derived connection, what it is. A question is stated by its own finding in the chain, and a
 *  calculation among the case's calculations. */
// canon:sxt8qr — What a leg may rest on, and nothing else
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export type LegRests =
  | {
      readonly target: Extract<LegTarget, { kind: "content" }>;
      readonly version: CitedVersion;
      readonly passages: readonly CitedPassage[];
    }
  | { readonly target: Extract<LegTarget, { kind: "inquiry" | "calculation" }> }
  | { readonly target: Extract<LegTarget, { kind: "published_case" }>; readonly published: CitedEdition }
  | { readonly target: Extract<LegTarget, { kind: "imported_finding" }>; readonly accepted: AcceptedWork }
  | { readonly target: Extract<LegTarget, { kind: "standard" }>; readonly standard: CitedStandard }
  | { readonly target: Extract<LegTarget, { kind: "occurrence" }>; readonly occurrence: CitedOccurrence }
  | { readonly target: Extract<LegTarget, { kind: "derived_connection" }>; readonly connection: CitedConnection };

/** The facts of a leg's grade that nothing else in the document states. Every other fact the method reads is stated
 *  once, where a reader sees it, and `chainFacts` takes it from there, so what the case says and what its grade is
 *  worked out from cannot differ. `independentOf` is empty on a leg that counts without another to bear it out,
 *  which has no need of it. */
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type CaseLegFacts = Pick<LegFacts, "own" | "hunch" | "independentOf" | "applied">;

/** One leg of a finding: what it rests on, its role and ground, and the further facts its grade is worked out from. */
// canon:cz5tcg — Leg
export type CaseLeg = LegRests & {
  readonly role: LegRole;
  readonly ground: string | null;
  readonly facts: CaseLegFacts;
};

/** Whether a finding's grounds share an origin, as the case may say it: the answer, and for each pair that does, the
 *  kinds of thing they share; `not_stated` in place of any kind that would tell a reader something of a withheld source
 *  or of a member credited to the team or the project. */
// canon:sbcvxz — The system says whether the grounds of a basis share an origin upstream
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type CaseIndependence = {
  readonly state: Independence["state"];
  readonly shared: readonly {
    readonly first: string;
    readonly second: string;
    readonly through: readonly (OriginKind | "not_stated")[];
  }[];
};

/** The question a finding's own was divided from, and the others made with it: each by id where it is published, and
 *  whether any is not, which is said without naming or counting it. */
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type DividedFrom = {
  readonly parent: Id<"INQ"> | "not_published";
  readonly siblings: readonly Id<"INQ">[];
  readonly othersNotPublished: boolean;
};

/** What would overturn the finding, or that none was stated, with who accepted the absence and when. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
export type CaseFalsifier =
  { readonly stated: string } | { readonly none: true; readonly acceptedBy: Credit; readonly acceptedAt: Instant };

/** One finding the case's chain reaches, a member of the case or one that a member rests on: its key in this document,
 *  lower-case words of `[a-z0-9]` joined by hyphens, at most 64 characters, since it names a folder of the case file;
 *  its question's id and words, one finding for each question; the version of its basis, by name; its claim; its
 *  falsifier; its legs in order, which sets of them are asserted to be enough, by whom, and whether those share an
 *  origin; the bias statements applied to its claim, by id; and, for one made by dividing another, its parent and its
 *  siblings. */
// canon:fp4kz9 — What the case file holds
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type ChainFinding = {
  readonly key: string;
  readonly inquiry: Id<"INQ">;
  readonly question: string;
  readonly version: string;
  readonly claim: string;
  readonly falsifier: CaseFalsifier;
  readonly legs: readonly CaseLeg[];
  readonly grounds: readonly {
    readonly label: string;
    readonly assertedBy: Credit;
    readonly at: Instant;
    readonly statement: string | null;
  }[];
  readonly independence: CaseIndependence;
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  readonly appliedToClaim: readonly string[];
  readonly dividedFrom: DividedFrom | null;
};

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

// ---- the evidence ----

/** One hop of a capture's custody: who attests it, what kind of hop it is, and when, or `null` where not recorded.
 *  Who is an office, body, service or person the case may name; a member, credited as they chose; the source, or
 *  another whose name would reveal them, withheld; or `unrecorded`, which is never filled by a guess and holds the
 *  case back. */
// canon:b89akp — The fence sits on the provenance chain, and every hop names who
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type CustodyHop = {
  readonly who: { readonly named: string } | { readonly member: Credit } | WithheldSource | "unrecorded";
  readonly did: string;
  readonly at: Instant | null;
};

/** A member's word for a document that came off the record, or that an account is their own, credited as they chose.
 *  Only a member credited by name shows their signed account: a signature is made with their key, and names whoever
 *  else it is seen beside. */
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type MemberAttestation = { readonly by: "member"; readonly at: Instant } & (
  | {
      readonly credit: { readonly level: "name"; readonly name: string };
      readonly signed: { readonly statement: string; readonly signature: string } | null;
    }
  | { readonly credit: Credit; readonly signed: null }
);

/** Who vouches for a document or observation, and how: a member; a timestamp authority; a public archive; the project,
 *  whose record holds it; or the team, by signing the case. */
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
export type Attestation =
  | MemberAttestation
  | { readonly by: "timestamp"; readonly authority: string; readonly at: Instant; readonly token: Sha256Hex }
  | { readonly by: "archive"; readonly locator: string; readonly at: Instant }
  | { readonly by: "project"; readonly at: Instant }
  | { readonly by: "team" };

/** How a document or observation travels: whole, with its extracted text and, where it was taken from a container,
 *  that container by its digest; as a copy, by its digest, of a photo (`covered` says whether an area of it is) or
 *  of a document a member supplied, with neither the original, nor its text, nor a container either came in; or not
 *  at all, only its fingerprint, origin and archived copy. A photo's copy is verified by `pixels`, its
 *  `pixelsDigest`; `copy` is the digest of that file's bytes, and only informs. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:fdjans — A published rendering that is an image is verified by its pixels
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type Travels =
  | { readonly as: "whole"; readonly container: Sha256Hex | null }
  | { readonly as: "photo_copy"; readonly copy: Sha256Hex; readonly pixels: Sha256Hex; readonly covered: boolean }
  | { readonly as: "cleaned_copy"; readonly copy: Sha256Hex }
  | { readonly as: "fingerprint" };

/** Takes a picture's size and its samples, upright, 8-bit red, green and blue interleaved, rows from the top, and
 *  returns the digest a photo's copy is verified by: the same picture gives the same digest whatever file holds it.
 *  Samples that are not of the size stated are a defect and throw. */
// canon:fdjans — A published rendering that is an image is verified by its pixels
export const pixelsDigest: (width: number, height: number, samples: Uint8Array) => Sha256Hex = pixelsDigestImpl;

/** Who wrote a document's content, or that this is undetermined, as of a date and on a stated basis; or that it was the
 *  source, whose identity is withheld. */
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
export type ContentAuthor =
  | { readonly named: string }
  | { readonly undetermined: true; readonly asOf: Instant; readonly basis: string }
  | WithheldSource;

/** One document or observation a finding of the case rests on, keyed by its capture's digest: what it is; its title;
 *  its extracted text's digest; its custody, hop by hop; who vouches for it; how it travels; and where it came from.
 *  A document states who wrote its content and its source, and from a named source also the address it came from and
 *  its archived copy's, neither of which a withheld source has. An observation is a member's own account: the first
 *  to vouch for it is the member who wrote it, credited as they chose, and it has no other author or source. A
 *  copy's original is named by its digest here and never carried. */
// canon:fp4kz9 — What the case file holds
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export type Material = {
  readonly sha256: Sha256Hex;
  readonly document: Id<string>;
  readonly title: string | null;
  readonly text: Sha256Hex | null;
  readonly custody: readonly CustodyHop[];
  readonly travels: Travels;
} & (
  | {
      readonly is: "document" | "photo" | "member_document";
      readonly author: ContentAuthor;
      readonly source: NamedSource;
      readonly origin: string | null;
      readonly archivedCopy: string | null;
      readonly attestations: readonly Attestation[];
    }
  | {
      readonly is: "document" | "photo" | "member_document";
      readonly author: ContentAuthor;
      readonly source: WithheldSource;
      readonly origin: null;
      readonly archivedCopy: null;
      readonly attestations: readonly Attestation[];
    }
  | {
      readonly is: "observation";
      readonly author: null;
      readonly source: null;
      readonly origin: null;
      readonly archivedCopy: null;
      readonly attestations: readonly [MemberAttestation, ...Attestation[]];
    }
);

/** A calculation the chain reaches: its question; its recipe, or `null` for a workbook; its inputs, by name and by
 *  the digest of the file each was read from; its results as the engine canonically writes them, and the key they
 *  are kept under; the method version; whether it recomputed at preparation; and, where it did not agree, the
 *  publisher's disclosure. An input is `carried` as the case's own file of it, unless that file is the original, or
 *  the text of the original, of something here that travels as a copy or a fingerprint. Then it is named, by that
 *  thing's digest, and not carried, and the calculation cannot be recomputed from the case file, which the edition
 *  says. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:s6dgdk — Checks other parts assign to publication run with these
export type CaseCalculation = {
  readonly calculation: Id<"CALC">;
  readonly question: string;
  readonly recipe: Recipe | null;
  readonly inputs: readonly {
    readonly name: string;
    readonly sha256: Sha256Hex;
    readonly carried: true | { readonly notCarried: Sha256Hex };
  }[];
  readonly results: JsonValue;
  readonly resultKey: Sha256Hex;
  readonly method: MethodVersion;
  readonly recomputed: "agrees" | "differs" | "unbound";
  readonly disclosed: string | null;
};

/** The four levels a search may run at. */
// canon:ak1b6b — Four levels may need to be searched, and the open internet is the fourth
export type SearchLevel = "meaning" | "content" | "documents" | "internet";

/** What a level's search came to, over the subjects the case itself names there, decided by the counts beside it,
 *  the first that holds: `no_subjects` where there is none, and none unidentified, which is not coverage; `partial`
 *  where there are only unidentified ones; `searched` where every subject was looked at and none is unidentified;
 *  `partial` where any was looked at; `never_looked` where it is established for every one, and none is
 *  unidentified; and otherwise `undetermined`. */
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
export type SearchOutcome = "searched" | "partial" | "never_looked" | "undetermined" | "no_subjects";

/** One level's answer: its outcome; how many subjects the case names there, taken downward from its findings, their
 *  legs, the content cited, the captures and their addresses, and never from the log of what was looked at; how many
 *  of them were looked at, never looked at, or cannot be told; how many of the case's referents could be resolved to
 *  no subject; and when a subject was last looked at. At the documents level holding a capture is having looked, so
 *  none there was never looked at. */
// canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
// canon:mfcbfe — At the document level, possession is the look
export type LevelSearched = {
  readonly outcome: SearchOutcome;
  readonly subjects: number;
  readonly looked: number;
  readonly neverLooked: number;
  readonly undetermined: number;
  readonly unidentified: number;
  readonly lastLooked: Instant | null;
};

/** One search that was made: the level searched, what was looked for, what came of it, and when. */
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
export type Look = {
  readonly level: SearchLevel;
  readonly asked: string;
  readonly outcome: string;
  readonly at: Instant;
};

/** What was searched, as computed when the case was written: every level's answer, none left silent, and the
 *  searches the case names. */
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
export type Searched = {
  readonly at: Instant;
  readonly levels: Readonly<Record<SearchLevel, LevelSearched>>;
  readonly looks: readonly Look[];
};

/** One item of the timeline: when, as held, or `null` where undetermined; what happened; and its source, which is
 *  always stated: a document or observation of the case, or the team's own record of its own act, such as a request
 *  it sent. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export type TimelineItem = {
  readonly when: DateTime | null;
  readonly what: string;
  readonly source: { readonly material: Sha256Hex } | "team_record";
};

// ---- what the case discloses ----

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
  readonly read: readonly { readonly by: Credit | Recipient; readonly at: Instant }[];
  readonly leftOut: { readonly writer: number; readonly publisher: number; readonly undetermined: number };
  readonly draft: { readonly tiedBy: Credit; readonly at: Instant } | null;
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

/** One contradiction in the record that bears on a finding and stands unresolved, disclosed: which findings; its two
 *  sides, the first always one the case carries, the second perhaps a document's that it does not, said to be so and no
 *  more; and the publisher's words on it, if any. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
export type DisclosedContradiction = {
  readonly findings: readonly string[];
  readonly sides: readonly [CarriedSide, CarriedSide | { readonly notCarried: true }];
  readonly publisherSays: string | null;
};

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
  readonly at: Instant;
  readonly signs: boolean;
  readonly ties: readonly string[];
};

/** A part of a case that holds words a member may have begun from a draft: its title, whom it is addressed to and
 *  for what, the area it addresses, a statement, its exclusions, a section of the complete edition none of these is
 *  in, or one finding, by its key in the chain. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type DraftablePart =
  | "title"
  | "addressed"
  | "area"
  | "exclusions"
  | StatementKind
  | Exclude<
      EditionSection,
      "what_changed" | "claims" | "about" | "left_out" | "findings" | "strength" | "method" | "how_to_check"
    >
  | { readonly finding: string };

/** A part of the case in which some text began as the assistant's draft, as the record keeps it, and whether a member
 *  revised that text or adopted it as it stood; `revised` where the part holds both. The signed page and the complete
 *  edition each carry one line written from these: it names every such part and says that a member revised or adopted
 *  them and signed the case. A part is listed once, and a case with none carries no line. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type MachineDraft = { readonly part: DraftablePart; readonly then: "revised" | "adopted" };

/** One thing opened from the project's own thinking by the publisher's choice, labeled as thinking and never relied on:
 *  a line ruled out, a hunch cleared, or a note. */
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
export type OpenedThinking = { readonly is: "ruled_out" | "hunch_cleared" | "note"; readonly text: string };

/** The edition before this one, as it was published: its number, the digest of its signed text, when it was
 *  prepared, its title, and each of its findings, by question, with its claim, its role and its strength. It is what
 *  a statement of what changed is checked against. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type PreviousEdition = {
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly preparedAt: Instant;
  readonly title: string;
  readonly findings: readonly {
    readonly inquiry: Id<"INQ">;
    readonly claim: string;
    readonly role: FindingRole;
    readonly strength: FrozenStrength;
  }[];
};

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
  /** The team that publishes it, as it names itself, with the address of its public page, the case's point of
   *  contact. */
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  // canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
  readonly team: { readonly slug: TeamSlug; readonly name: string; readonly address: string };
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly title: string;
  /** Whom the case is addressed to, and for what. */
  // canon:586dnd — A case is addressed to someone, for something; a finding to no one
  readonly addressed: { readonly to: string; readonly for: string };
  /** The area of government the case addresses, in words. */
  // canon:2cw2bn — Every published work product carries the standard metadata
  readonly area: string;
  readonly relatedWork: readonly RelatedWork[];
  /** The edition before, or `null` at the first. */
  readonly previous: PreviousEdition | null;
  /** Who prepared and published the case, and who wrote what was left out: two acts and two names. */
  // canon:ac84h9 — The statement's writer and the case's publisher are two acts and two names
  readonly publisher: Credit;
  readonly preparedAt: Instant;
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
  readonly bar: (Bar & { readonly declaredAt: Instant; readonly reason: string }) | null;
  readonly findings: readonly CaseFinding[];
  readonly chain: readonly ChainFinding[];
  readonly materials: readonly Material[];
  readonly calculations: readonly CaseCalculation[];
  readonly searched: Searched;
  /** The two lanes are never mixed. */
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  readonly timeline: { readonly theyDid: readonly TimelineItem[]; readonly weDid: readonly TimelineItem[] };
  readonly lens: BiasManifest;
  readonly contradictions: readonly DisclosedContradiction[];
  readonly people: readonly NamedPerson[];
  readonly ties: readonly TieAttestation[];
  /** Reviewers' comments the publisher chose to include. */
  // canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
  readonly comments: readonly { readonly by: Credit | Recipient; readonly at: Instant; readonly text: string }[];
  /** What is opened of the project's own thinking; empty unless the publisher opened it to the public. */
  readonly thinking: readonly OpenedThinking[];
};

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
/** The text is past a bound of `CASE_LIMITS`; the detail is that bound's name. */
export type CaseTooLarge = "case_too_large";
/** The facts beneath the page are not a case document; the detail is the path of the first field that is not, or `null`
 *  where they are no facts at all. A field no such document has is one, and so is a key given to a second finding,
 *  material, calculation or bias statement of one list. The path is the names from the document down, joined by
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
  CaseFormatUnknown | CaseTooLarge | CaseMalformed | CasePageDiffers,
  { readonly at: string | null }
> = readCaseDocumentImpl;

/** Takes a finding of the chain and the format of the case document it stands in, and returns the text its own
 *  signature is over, which names that format: its question's id and words, its
 *  version's name, its claim, its falsifier, each leg's target, role, ground, cited version and passages, and its
 *  grounds with their dates and statements. It holds nothing that one case says of the finding or that may move
 *  after: no role, no strength, no grading fact, no description of what a leg rests on, no origin shared, no bias
 *  statement applied, no parent or sibling, no credit, which is chosen for each case, and no key of the case's. The
 *  same version of a finding gives the same bytes in every case of one format it serves. The signature is over
 *  `ratifyStatement` of the question's id and this text's digest, as the case document's is over `caseRatifyStatement`
 *  of the case, the edition and its text's digest, and a member's signed account over `captureAccountStatement` of the
 *  document's digest and the account's words. */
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
 *    undetermined): `testimony` where that is an observation; `sourceWithheld` where its source is; and `credit`, the
 *    level of the member who vouches for it, the one that says most of who they are where several do, or `null` where
 *    none does;
 *  - for a standard, an occurrence, a derived connection or a calculation, `sourceWithheld` and `credit` likewise, from
 *    the documents of the case it is held in or its inputs were read from: `sourceWithheld` where any one's source is,
 *    and of the levels of those that a member vouches for, the one that says least;
 *  - what it inherits: from the chain's finding of the question it rests on, or the strength of the edition it
 *    states.
 *
 *  A leg on content, a standard, an occurrence or a derived connection has no letter where the case does not list all
 *  the material it names, or it names none, and one whose question is not in the chain inherits
 *  `unread`. A checker grades from these, and weighs the case under another lens by changing only the statements
 *  applied. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const chainFacts: (document: CaseDocument) => ChainFacts = chainFactsImpl;

/** Takes a case document and returns what its sentences are checked against, read from the document alone, so that
 *  whoever prepares a case and whoever checks it get one answer. Each cite holds:
 *
 *  - a finding: its question and claim, and its strength in the format's words;
 *  - a leg: its passages' words, or all it states of what it rests on, and its role; and where that is a finding of the
 *    case, that finding's claim;
 *  - a material: its title, its named author and source, its addresses, its dates, and the words of every passage of it
 *    that any leg of the case quotes. The rest of its text is not in the document, and a sentence that leans on it
 *    needs a leg or a passage that quotes it;
 *  - a calculation: its question and its results as printed;
 *  - a timeline item, a level's answer, a search, an exclusion, a bias statement, a contradiction or the edition
 *    before: all the document states of it. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const caseEvidence: (document: CaseDocument) => SentenceEvidence = caseEvidenceImpl;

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
  /** A relied-on finding rests on an anonymous account or attestation, or on evidence at the lowest letter from a
   *  source whose identity is withheld, that nothing independent bears out. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  | "anonymous_uncorroborated"
  /** A leg is stated to be independent evidence beside another that the document itself shows it is not: they rest
   *  on the same document, capture, address or calculation, or on the word of the same named person. */
  // canon:83qa0p — Testimony credited only to the team or the project counts only beside an independent corroborating leg
  | "independence_overstated"
  /** A leg rests on a document or observation the case does not list, or lists as another document's, one that holds a
   *  standard, an occurrence or a connection included; or one of those names no document that holds it. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  | "material_unlisted"
  /** A leg on content quotes no passage under a relied-on finding; none it quotes is the one its target addresses;
   *  one is of another capture than the version it cites; or a passage's address is not its own. */
  // canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
  // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
  | "passage_misstated"
  /** A relied-on finding rests on a document or observation that travels as its fingerprint only; or, under any
   *  finding, one that is neither a photo nor a document a member supplied travels as a copy, or one carried whole is
   *  quoted and its extracted text is not stated, so nobody could find the words in it. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:mcngya — Publication is refused while a relied-on finding rests on material that is not presentable
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | "material_not_presentable"
  /** A photo, or a document a member supplied, travels as it was taken in and not as its copy; or the original, or the
   *  text, of something that travels as a copy or a fingerprint is carried as a calculation's input. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "original_carried"
  /** A capture states no custody, or who made a hop of it is not recorded; or a name, a reason for withholding one, what
   *  a hop did, the basis on which its author is undetermined, or where its source is already public is left blank. A
   *  name withheld, with its reason, is recorded. */
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:b89akp — The fence sits on the provenance chain, and every hop names who
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  | "custody_incomplete"
  /** A relied-on calculation differs or is unbound, and that is not disclosed. */
  // canon:s6dgdk — Checks other parts assign to publication run with these
  | "calculation_undisclosed"
  /** A level's outcome is not the one its counts give, its counts do not add up, or a subject at the documents level is
   *  said to be never looked at. */
  // canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
  // canon:mfcbfe — At the document level, possession is the look
  | "searched_inconsistent"
  /** A bias statement applied to a leg or a claim is not among those printed, the fingerprint is not theirs, or some are
   *  printed though no set is adopted. */
  // canon:sa8jnn — Every statement in force is printed in the signed case with its reasons
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  | "lens_inconsistent"
  /** A part is listed twice among those a machine draft began, or a finding listed there is not in the chain. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts_inconsistent"
  /** Outside its sentences and its findings, the document names something it does not hold: a contradiction's finding,
   *  or what one of its sides cites; what is cited for naming a person; the source of an item of the timeline; or what
   *  a calculation's input is not carried for, which is a document or observation here that does not travel whole and
   *  whose original or text the input is. A person with no name, or named for an act, a position, a tie or an interest
   *  with nothing cited for it, is one too. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  | "reference_unlisted"
  /** The title, whom the case is addressed to and for what, or the area of government is empty. */
  // canon:2cw2bn — Every published work product carries the standard metadata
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
  /** An unresolved contradiction on a finding is not disclosed, or the record's contradictions could not be read. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  | "contradiction_undisclosed"
  /** A document relied on is not released for use by the file safety verdict. */
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  | "material_not_in_use"
  /** What the case shows of a source, anywhere in it, has no standing consent and is not already public. For a
   *  source withheld that is anything that would name them: a document's author or title, a hop of its custody, who
   *  vouches for it, a reason given, or the words quoted. */
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  | "source_not_consented"
  /** A withdrawal that names a source of the case waits in the inbox. */
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  | "withdrawal_waiting"
  /** Someone the case names, anywhere in it, has no recorded basis. */
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:0pq0q9 — The check covers every place a case names someone
  | "person_without_basis"
  /** The acceptance of another team's finding is no longer in force. */
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  | "acceptance_lapsed"
  /** What was left out, or the acknowledgment, is the last edition's words again. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
  // canon:r61a2m — The acknowledgment is fresh for each edition
  | "statement_repeated"
  /** The marks on a carried photo changed since its copy was made. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "copy_outdated"
  /** The document names something of the record that is not published by it. What a leg rests on and states is
   *  published by it. */
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  | "unpublished_reference"
  /** Which legs are stated to be independent evidence, or whether a finding's grounds share an origin, is not what the
   *  record gives. Said to the publisher alone, since why may name a withheld source or member. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  | "independence_misstated"
  /** What the case states of a published edition, its own last one or one a leg rests on, is not what was published. */
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  | "edition_misstated"
  /** A member who signs has no attestation listed, or a tie disclosed to the project is not. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  // canon:s6dgdk — Checks other parts assign to publication run with these
  | "tie_undisclosed"
  /** The bias manifest is not the one in force for the project: a set or revision, a statement, or an adoption that
   *  pins a revision not adopted is missing or other than the record holds. */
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

/** One fault a check found, and where: the finding by its key, the leg by its place, the document or observation, the
 *  axis, the statement or account, and the sentence, each `null` where it is not that. */
export type CheckFault = {
  readonly check: DocumentCheck;
  readonly finding: string | null;
  readonly leg: number | null;
  readonly material: Sha256Hex | null;
  readonly axis: Axis | null;
  readonly part: "account" | StatementKind | null;
  readonly sentence: number | null;
};

/** Takes a case document and returns every fault its document checks find, in the order `CHECKS` lists them; none is
 *  a case that passes them. A relied-on finding's chain is judged to its whole depth. A supporting finding may stand
 *  below the bar, and an axis the bar leaves unset is never asked. Its sentences are judged by `checkSentences` over
 *  `caseEvidence`; one of the account given as the team's own reason is judged as a fact. Never throws. */
// canon:36t8tj — The checks before signing
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const checkCaseDocument: (document: CaseDocument) => readonly CheckFault[] = checkCaseDocumentImpl;

// ---- the evidence's text ----

/** One unit of a document's extracted text, as its reader gave it: where it is, and its words. */
export type ExtractedUnit = { readonly extent: Extent; readonly text: string };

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
/** The case carries no text to find the passage in: its document travels as a copy or a fingerprint, since one carried
 *  whole and quoted with no text is `material_not_presentable`. Its words can be
 *  neither confirmed nor denied from the file, which is no fault of the case. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type PassageTextNotCarried = "passage_text_not_carried";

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

// ---- the case file ----

/** One file of a case file, by what it is: the case document, its signature and the complete edition; a finding's
 *  signed text and its signature; a document or observation whole, its extracted text, or the copy carried in its
 *  place; an attestation's own file, by its digest; a container that something carried whole was taken from, by its
 *  digest; and a calculation's input that is carried. */
// canon:fp4kz9 — What the case file holds
export type CaseFileEntry =
  | { readonly is: "case_document" | "case_signature" | "complete_edition" }
  | { readonly is: "finding" | "finding_signature"; readonly finding: string }
  | { readonly is: "original" | "extracted_text" | "copy"; readonly material: Sha256Hex }
  | { readonly is: "attestation" | "container"; readonly material: Sha256Hex; readonly sha256: Sha256Hex }
  | { readonly is: "calculation_input"; readonly sha256: Sha256Hex };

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

/** The case file's manifest, the same in every part: whose case it is, which edition and which signed text; the public
 *  keys its signatures are by, those of members who signed an account included, and no other key; each part's digest
 *  and size; and every file, in path order. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:fp4kz9 — What the case file holds
export type Manifest = {
  readonly format: CaseFormat;
  readonly team: TeamSlug;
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
  /** The original of something that travels as a copy or a fingerprint, or its text, is listed, under any path, a
   *  calculation's input included. */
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

/** Takes a case document, the digest of its signed text and the public keys its signatures are by, and returns the
 *  complete edition: one HTML page with its styles inside, no script and nothing fetched, so it opens with nothing
 *  installed. Nothing is left out for length, in the order of `EDITION_SECTIONS`, and a section with nothing in it
 *  says so. Each finding opens with its role and the project's bar, with the bar's reason, then its grades against
 *  it, and its chain down to the exact passages, each at the place its extent addresses, with the extent's label beside
 *  it. Every document and observation has its fingerprint, origin and
 *  archived copy. The grading method is in words enough to recompute a grade by hand. Where a part began as a
 *  machine draft, the page carries the line `machineDrafts` gives, and otherwise none. Every printed page carries
 *  the notice that identifies the case. Every text of the case's is written as text, never as markup. The same
 *  arguments always give the same bytes, so a checker makes it again and compares. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:rmmcdb — Complete edition
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export const writeCompleteEdition: (
  document: CaseDocument,
  sha256: Sha256Hex,
  keys: readonly SshPublicKey[],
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
  /** What the case says, whom it is addressed to and for what, the area it addresses, why this subject, and its
   *  scope. */
  | "about"
  /** The statement of what was left out, its writer and its readers, and the exclusions by name. */
  | "left_out"
  | "findings"
  | "accepted_work"
  | "materials"
  | "calculations"
  | "timeline"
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
  | OpenedThinking["is"]
  | "accepted_by"
  | "addressed_for"
  | "addressed_to"
  | "applied_to_claim"
  | "archived_copy"
  | "area"
  | "asserted"
  | "attested_archive"
  | "attested_member"
  | "attested_project"
  | "attested_signed"
  | "attested_team"
  | "attested_timestamp"
  | "author"
  | "bar"
  | "bar_reason"
  | "bound"
  | "bounds"
  | "calculation"
  | "calculation_question"
  | "check_fingerprints"
  | "check_grades"
  | "check_passages"
  | "check_program"
  | "check_signatures"
  | "citation"
  | "cite_contradiction"
  | "cite_exclusion"
  | "cite_lens"
  | "cite_level"
  | "cite_look"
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
  | "excluded"
  | "exclusions"
  | "facts"
  | "falsifier"
  | "finding"
  | "finding_text"
  | "fingerprint"
  | "further_findings"
  | "grade"
  | "grade_against_bar"
  | "ground_statement"
  | "held_in"
  | "hop"
  | "hunch"
  | "identity"
  | "in_ground"
  | "independent_of"
  | "input"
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
  | "lowered_by_statement"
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
  | "recipe"
  | "recipient"
  | "record_id"
  | "related"
  | "rests_on"
  | "result_key"
  | "results"
  | "searched_at"
  | "set"
  | "sets"
  | "sets_beneath"
  | "shared_origin"
  | "side"
  | "signature"
  | "source"
  | "standard_text"
  | "statement"
  | "statement_subject"
  | "statement_text"
  | "team_record"
  | "text_fingerprint"
  | "title"
  | "undetermined"
  | "unrecorded"
  | "version_name"
  | "versions"
  | "when"
  | "when_in_zone"
  | "workbook"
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
  | `recomputed.${CaseCalculation["recomputed"]}`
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
  | "source.lowered"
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
  // canon:fdjans — A published rendering that is an image is verified by its pixels
  | "photo.file_bytes_only"
  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  | "thinking.never_relied_on"
  | "contradiction.not_carried"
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
