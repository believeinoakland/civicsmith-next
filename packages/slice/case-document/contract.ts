// The contract of `slice/case-document`: the one typed format of a published case. The case document, the text an owner
// signs: written from facts, read back and checked; the text each finding is signed over; the case file that carries it
// with its evidence: its paths, its manifest and its parts' digests; the complete edition, one page anyone opens with
// nothing installed; the check of a sentence against what it cites; and the format's own fixed words. The words are the
// one exception to words being bound at the edge: they are inside the bytes that are signed, so they are versioned with
// the format, and a published case never reads differently when the interface's words change. Pure: no storage, no
// clock, no network. A package that holds the record gives the facts; a stranger's checker reads the same format here.

import type { MethodVersion, Recipe } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { ContentAddress, Extent } from "@civicsmith/found-passages";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type {
  AppliedStatement,
  Axis,
  Bar,
  ChainFacts,
  CreditLevel,
  FrozenStrength,
  GradingVersion,
  LegFacts,
  LegRole,
  LegTarget,
} from "@civicsmith/slice-basis";

// ---- the format ----

/** The format of the case document and of the case file that carries it, one version for both. Any change to a field,
 *  its meaning, a path or a fixed word is a new version, and an earlier one is read as it was signed. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormat = "civicsmith-case/1";

/** The format a new case is written in. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export declare const CASE_FORMAT: CaseFormat;

/** The version of the publication checks. It names exactly one set, `DocumentCheck` and `RecordCheck` together: a check
 *  added, removed or changed is a new version. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type ChecksVersion = "civicsmith-checks/1";

/** The version a new case is judged against. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export declare const CHECKS_VERSION: ChecksVersion;

/** The most a reader takes in before it refuses, so another team's file cannot exhaust it: a case document's bytes, a
 *  manifest's files, and the depth its data nests. A case is never cut to fit: one past a bound is not published. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export declare const CASE_LIMITS: {
  readonly documentBytes: number;
  readonly manifestFiles: number;
  readonly nesting: number;
};

// ---- who, and what is withheld ----

/** Who did something, as the case may show it: at the first two levels no member is named; at the last two, the name
 *  they chose to appear under. A member's handle in the record never appears. */
// canon:31kwke — Attribution level
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type Credit =
  | { readonly level: Extract<CreditLevel, "team" | "project"> }
  | { readonly level: Extract<CreditLevel, "cover" | "name">; readonly name: string };

/** Who a document came from: named, with why the case may name them (they published it, they consented, or it is already
 *  public); or withheld, with the reason. Nothing else of a withheld source is stated, a pseudonym included. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type Source =
  | { readonly named: string; readonly basis: "published_it" | "consent" | "already_public" }
  | { readonly withheld: true; readonly reason: string };

// ---- sentences ----

/** What a sentence rests on: a finding of the case, one of its legs, a document or observation, a calculation, or a
 *  timeline item, each by the key the document gives it. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Cite =
  | { readonly to: "finding"; readonly finding: string }
  | { readonly to: "leg"; readonly finding: string; readonly leg: number }
  | { readonly to: "material"; readonly material: Sha256Hex }
  | { readonly to: "calculation"; readonly calculation: Id<"CALC"> }
  | { readonly to: "timeline"; readonly lane: "they_did" | "we_did"; readonly item: number };

/** One sentence of a case: its words, what it cites, and whether its author states it as fact, as opinion or as a
 *  question. An opinion and a question are shown as such to the reader. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type Sentence = {
  readonly text: string;
  readonly cites: readonly Cite[];
  readonly as: "fact" | "opinion" | "question";
};

/** What a cite holds, as its reader may see it: its texts (a passage's quoted words, a finding's claim, a
 *  calculation's figures as printed); the names a sentence citing it may use though those texts do not hold them, which
 *  for a case are those in its title, its team's name and the people it names; for a finding, whether its claim is
 *  adopted; and for a leg, its role. `names` answers for a name alone, never for a figure, a date or a quotation. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Evidence = {
  readonly texts: readonly string[];
  readonly names: readonly string[];
  readonly claim: { readonly text: string; readonly adopted: boolean } | null;
  readonly role: LegRole | null;
};

/** The sentence states a fact and cites nothing, or what it cites is not in the evidence. The member ties it to
 *  evidence or removes it. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceUnsupported = "sentence_unsupported";
/** A figure, a date, a name or a quotation the sentence states is in nothing it cites; `said` is the first. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceFactNotCited = "sentence_fact_not_cited";
/** The sentence says other than the record holds: a finding's claim denied or stated as established where it is not
 *  adopted, or a leg that cuts against a finding read as supporting it. The refusal is final. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type SentenceContradicted = "sentence_contradicted";

/** One fault of one sentence, by its place from zero. */
export type SentenceFault = {
  readonly sentence: number;
  readonly code: SentenceUnsupported | SentenceFactNotCited | SentenceContradicted;
  readonly cite: Cite | null;
  readonly said: string | null;
};

/** Takes sentences and a reader of what each cite holds (`null` for one that names nothing), and returns every fault.
 *  An opinion or a question need cite nothing, and is held to every figure, date, name and quotation it states and to
 *  what it cites, as a fact is: calling a statement an opinion does not carry a fact past the check. A sentence with no
 *  fault states nothing the cited evidence lacks; it is not thereby shown to be true or well argued. It reads English.
 *  Never throws. */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export declare function checkSentences(
  sentences: readonly Sentence[],
  evidence: (cite: Cite) => Evidence | null,
): readonly SentenceFault[];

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
 *  which is never filled in afterwards; `null` for a leg on something that is no document. */
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
export type CitedVersion = { readonly capture: Sha256Hex } | "undetermined" | null;

/** One leg of a finding: what it rests on, its role and ground, the passages relied on and the version cited; and the
 *  further facts its grade is worked out from, which are this case's and no part of the finding's own signed text. A
 *  leg on a finding of the chain names that finding's key in its facts. */
// canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type CaseLeg = {
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly ground: string | null;
  readonly passages: readonly CitedPassage[];
  readonly version: CitedVersion;
  readonly facts: Omit<LegFacts, "kind" | "role" | "ground">;
};

/** What would overturn the finding, or that none was stated, with who accepted the absence and when. */
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
export type CaseFalsifier =
  { readonly stated: string } | { readonly none: true; readonly acceptedBy: Credit; readonly acceptedAt: Instant };

/** One finding the case's chain reaches, a member of the case or one that a member rests on: its key in this document;
 *  its question's id and words; the version of its basis, by name and digest; its claim; its falsifier; its legs in
 *  order, and which sets of them are asserted to be enough, by whom; the bias statements applied to its claim, by id;
 *  and, for one made by dividing another, its parent and its siblings. */
// canon:fp4kz9 — What the case file holds
// canon:7xjzw9 — A published child names its parent and its siblings
// canon:8bc8a0 — That a ground is enough by itself is the member's authored assertion
export type ChainFinding = {
  readonly key: string;
  readonly inquiry: Id<"INQ">;
  readonly question: string;
  readonly version: { readonly name: string; readonly sha256: Sha256Hex };
  readonly claim: string;
  readonly falsifier: CaseFalsifier;
  readonly legs: readonly CaseLeg[];
  readonly grounds: readonly {
    readonly label: string;
    readonly assertedBy: Credit;
    readonly at: Instant;
    readonly statement: string | null;
  }[];
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  readonly appliedToClaim: readonly string[];
  readonly dividedFrom: { readonly parent: Id<"INQ">; readonly siblings: readonly Id<"INQ">[] } | null;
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

/** Another team's finding a leg rests on, by the leg: whose it is, which case and edition, that case file's manifest
 *  digest, where a reader checks it; how it recreated and what was missing; this team's acceptance, with its reason; and
 *  every issue flagged on it and still open. The chain stops there. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export type AcceptedWork = {
  readonly finding: string;
  readonly leg: number;
  readonly team: string;
  readonly case: string;
  readonly edition: number;
  readonly manifest: Sha256Hex;
  readonly recreated: "recreated" | "recreated_in_part";
  readonly missing: readonly string[];
  readonly accepted: { readonly by: Credit; readonly at: Instant; readonly reason: string };
  readonly openIssues: readonly string[];
};

// ---- the evidence ----

/** One hop of a capture's custody: who attests it, what kind of hop it is, and when, or `null` where not recorded. */
// canon:b89akp — The fence sits on the provenance chain, and every hop names who
export type CustodyHop = { readonly who: string; readonly did: string; readonly at: Instant | null };

/** Who vouches for a document or observation, and how: a member, credited as they chose, with their signed account where
 *  the level lets it show; a timestamp authority; a public archive; the project, whose record holds it; or the team,
 *  by signing the case. */
// canon:pzvs1j — An off-the-record source's material is presentable and travels whole, with its attestations
export type Attestation =
  | {
      readonly by: "member";
      readonly credit: Credit;
      readonly at: Instant;
      readonly signed: { readonly statement: string; readonly signature: string } | null;
    }
  | { readonly by: "timestamp"; readonly authority: string; readonly at: Instant; readonly token: Sha256Hex }
  | { readonly by: "archive"; readonly locator: string; readonly at: Instant }
  | { readonly by: "project"; readonly at: Instant }
  | { readonly by: "team" };

/** How a document or observation travels: whole, with its extracted text; as a copy, by its digest, of a photo
 *  (`covered` says whether an area of it is) or of a document a member supplied, with neither the original nor its text;
 *  or not at all, only its fingerprint, origin and archived copy. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type Travels =
  | { readonly as: "whole" }
  | { readonly as: "photo_copy"; readonly copy: Sha256Hex; readonly covered: boolean }
  | { readonly as: "cleaned_copy"; readonly copy: Sha256Hex }
  | { readonly as: "fingerprint" };

/** One document or observation a finding of the case rests on, keyed by its capture's digest: what it is; its title;
 *  its extracted text's digest; the address it came from and the archived copy's; who wrote its content, or that this
 *  is undetermined, as of a date and on a stated basis; its source; its custody, hop by hop; who vouches for it; and how
 *  it travels. A copy's original is named by its digest here and never carried. */
// canon:fp4kz9 — What the case file holds
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
export type Material = {
  readonly sha256: Sha256Hex;
  readonly document: Id<string>;
  readonly is: "document" | "photo" | "member_document" | "observation";
  readonly title: string | null;
  readonly text: Sha256Hex | null;
  readonly origin: string | null;
  readonly archivedCopy: string | null;
  readonly author:
    | { readonly named: string }
    | { readonly undetermined: true; readonly asOf: Instant; readonly basis: string };
  readonly source: Source;
  readonly custody: readonly CustodyHop[];
  readonly attestations: readonly Attestation[];
  readonly travels: Travels;
};

/** A calculation the chain reaches: its question; its recipe, or `null` for a workbook; its inputs, by name, digest and
 *  the case's own file of it; its results as the engine canonically writes them, and the key they are kept under; the
 *  method version; whether it recomputed at preparation; and, where it did not agree, the publisher's disclosure. */
// canon:s6dgdk — Checks other parts assign to publication run with these
export type CaseCalculation = {
  readonly calculation: Id<"CALC">;
  readonly question: string;
  readonly recipe: Recipe | null;
  readonly inputs: readonly { readonly name: string; readonly sha256: Sha256Hex }[];
  readonly results: JsonValue;
  readonly resultKey: Sha256Hex;
  readonly method: MethodVersion;
  readonly recomputed: "agrees" | "differs" | "unbound";
  readonly disclosed: string | null;
};

/** One search the case rests on: the level searched, what was looked for, what came of it, and when. */
// canon:fzgj82 — The case document states its identity, its findings and their roles, the bar, the exclusions and what was searched
export type Look = {
  readonly level: "meaning" | "content" | "documents" | "internet";
  readonly asked: string;
  readonly outcome: string;
  readonly at: Instant;
};

/** One item of the timeline: when, as held, or `null` where undetermined; what happened; and its source, which is always
 *  stated: a document or observation of the case, or the team's own record of its own act. */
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
  readonly read: readonly { readonly by: Credit | { readonly recipient: string }; readonly at: Instant }[];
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

/** One contradiction in the record that bears on a finding and stands unresolved, disclosed: which findings; its two
 *  sides, one of which may be a document's that the case does not carry, said to be so and no more; and the publisher's
 *  words on it, if any. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
export type DisclosedContradiction = {
  readonly findings: readonly string[];
  readonly sides: readonly [ContradictionSide, ContradictionSide];
  readonly publisherSays: string | null;
};

/** One side of a contradiction: something the case carries, with what it says; or a side not carried. */
// canon:dj60qc — A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out
export type ContradictionSide = { readonly at: Cite; readonly says: string } | { readonly notCarried: true };

/** A person the case names, and the recorded basis for naming them: a documented act, position, tie or interest that
 *  bears on a finding; consent; prior publication; or that they are named as a private party. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
export type NamedPerson = {
  readonly name: string;
  readonly basis: "act" | "position" | "tie" | "interest" | "consent" | "already_public" | "private_party";
  readonly cites: readonly Cite[];
};

/** What one publishing member attests of their own ties before signing: that none is undeclared, when, and each tie
 *  they disclose, in their words. A tie a contributor disclosed to the project is listed under their credit. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export type TieAttestation = {
  readonly by: Credit;
  readonly at: Instant;
  readonly signs: boolean;
  readonly ties: readonly string[];
};

/** A part of a case that holds words a member may have begun from a draft: its title, whom it is addressed to and for
 *  what, a statement, its exclusions, a section of the complete edition, or one finding, by its key in the chain. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type DraftablePart =
  | "title"
  | "addressed"
  | "exclusions"
  | StatementKind
  | Exclude<EditionSection, "claims" | "findings" | "strength" | "method" | "how_to_check">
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
  /** The team that publishes it, as it names itself, with its public address, or `null` where it has none. */
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  readonly team: { readonly slug: TeamSlug; readonly name: string; readonly address: string | null };
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly title: string;
  /** Whom the case is addressed to, and for what. */
  // canon:586dnd — A case is addressed to someone, for something; a finding to no one
  readonly addressed: { readonly to: string; readonly for: string };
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
  /** What the case sets aside by name, each with why. */
  readonly exclusions: readonly { readonly what: string; readonly why: string }[];
  /** The project's bar, with when it was declared and why, or `null` where the project declares none. */
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  readonly bar: (Bar & { readonly declaredAt: Instant; readonly reason: string }) | null;
  readonly findings: readonly CaseFinding[];
  readonly chain: readonly ChainFinding[];
  readonly acceptedWork: readonly AcceptedWork[];
  readonly materials: readonly Material[];
  readonly calculations: readonly CaseCalculation[];
  readonly searched: readonly Look[];
  /** The two lanes are never mixed. */
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  readonly timeline: { readonly theyDid: readonly TimelineItem[]; readonly weDid: readonly TimelineItem[] };
  /** Every statement in force; none where none was. */
  readonly lens: readonly LensStatement[];
  readonly contradictions: readonly DisclosedContradiction[];
  readonly people: readonly NamedPerson[];
  readonly ties: readonly TieAttestation[];
  /** Reviewers' comments the publisher chose to include. */
  // canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
  readonly comments: readonly { readonly by: string; readonly at: Instant; readonly text: string }[];
  /** What is opened of the project's own thinking; empty unless the publisher opened it to the public. */
  readonly thinking: readonly OpenedThinking[];
};

/** Takes a case document's facts and returns its text, the bytes an owner signs as UTF-8: a page a person reads from
 *  top to bottom, in the format's fixed words, and beneath it the same facts as canonical JSON. The same facts always
 *  give the same bytes. It writes a case that would fail a check, so an owner can see what is not ready. */
// canon:4qwpn4 — Case document
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export declare function writeCaseDocument(document: CaseDocument): string;

/** The text names no format this package reads; the detail is what it names, or `null` for none. */
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormatUnknown = "case_format_unknown";
/** The text is past a bound of `CASE_LIMITS`. */
export type CaseTooLarge = "case_too_large";
/** The facts beneath the page are not a case document; the detail is the path of the first field that is not. */
export type CaseMalformed = "case_malformed";
/** The page a person reads is not the one these facts write, so what is read and what is checked could differ. */
export type CasePageDiffers = "case_page_differs";

/** Takes a text from outside, another team's included, and returns the case document it is, or refuses it. A text it
 *  reads is byte for byte what `writeCaseDocument` writes for what it returns, so the words a reader sees and the facts
 *  a checker judges are one statement. It judges the form alone: `checkCaseDocument` judges the case. Never throws. */
// canon:pmnrez — An older case document is read in the form it was signed in
// canon:wft8ra — Verification is mechanical
export declare function readCaseDocument(
  text: string,
): Outcome<
  CaseDocument,
  CaseFormatUnknown | CaseTooLarge | CaseMalformed | CasePageDiffers,
  { readonly at: string | null }
>;

/** Takes a finding of the chain and returns the text its own signature is over: the finding at its version, with its
 *  legs, their passages and its falsifier, and nothing any one case says of it: no role, no strength, no grading fact,
 *  no credit, which is chosen for each case, and no key of the case's. The same version of a finding gives the same
 *  bytes in every case it serves. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:wk1jx6 — Publishing writes nothing on a finding; what a case says of it is stated once, in the case document
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export declare function writeFinding(finding: ChainFinding): string;

/** Takes a case document and returns the facts of its chain as the grading method reads them, by each finding's key. A
 *  checker grades from these, and weighs the case under another lens by changing only the statements applied. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:w6wxhr — The standalone checker takes a lens and reports which statements made the difference
export declare function chainFacts(document: CaseDocument): ChainFacts;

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
  /** A finding of the case, a finding a leg rests on, or another team's accepted finding is not in the document. */
  // canon:fp4kz9 — What the case file holds
  | "chain_incomplete"
  /** A finding's stated digest is not that of the text its signature is over. */
  // canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
  | "finding_text_differs"
  /** A leg of a finding is a hunch. */
  // canon:h3n85m — A case cannot be published while a hunch it leans on is uncleared
  | "hunch_uncleared"
  /** A relied-on finding rests on an anonymous account or attestation that nothing independent bears out. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  | "anonymous_uncorroborated"
  /** A leg rests on a document or observation the case does not list, or a passage's address is not its own. */
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  | "material_unlisted"
  /** A relied-on finding rests on a document or observation that travels as its fingerprint only. */
  // canon:mcngya — Publication is refused while a relied-on finding rests on material that is not presentable
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  | "material_not_presentable"
  /** A photo, or a document a member supplied, travels as it was taken in and not as its copy. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "original_carried"
  /** A capture states no custody, or a hop of it names nobody. */
  // canon:b89akp — The fence sits on the provenance chain, and every hop names who
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  | "custody_incomplete"
  /** A relied-on calculation differs or is unbound, and that is not disclosed. */
  // canon:s6dgdk — Checks other parts assign to publication run with these
  | "calculation_undisclosed"
  /** A statement is empty; the fault names it. What changed is asked from the second edition on. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  // canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
  | "statement_missing"
  /** A publishing member has not attested that they have no undeclared tie. */
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  | "tie_unattested"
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
  /** What the case shows of a source has no standing consent and is not already public. */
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
  /** The document names something of the record that is not published by it. */
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  | "unpublished_reference";

/** Every check of `CHECKS_VERSION`. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export declare const CHECKS: {
  readonly document: readonly DocumentCheck[];
  readonly record: readonly RecordCheck[];
};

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

/** Takes a case document and returns every fault its document checks find, in the order `CHECKS` lists them; none is a
 *  case that passes them. A relied-on finding's chain is judged to its whole depth. A supporting finding may stand below
 *  the bar, and an axis the bar leaves unset is never asked. Its sentences are judged by `checkSentences`, over evidence
 *  read from the document alone. Never throws. */
// canon:36t8tj — The checks before signing
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export declare function checkCaseDocument(document: CaseDocument): readonly CheckFault[];

// ---- the evidence's text ----

/** One unit of a document's extracted text, as its reader gave it: where it is, and its words. */
export type ExtractedUnit = { readonly extent: Extent; readonly text: string };

/** Takes a document's extracted units, in reading order, and returns the one text they are carried and fingerprinted
 *  as, `Material.text` being its digest. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
export declare function writeExtractedText(units: readonly ExtractedUnit[]): string;

/** The passage's address is not the one its capture, extent and chain make. */
export type PassageAddressDiffers = "passage_address_differs";
/** The text is not one `writeExtractedText` writes. */
export type ExtractedTextMalformed = "extracted_text_malformed";
/** The passage's words are not at its extent in the text. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export type PassageNotFound = "passage_not_found";
/** The case carries no text to find the passage in: its document travels as a copy or a fingerprint. Its words can be
 *  neither confirmed nor denied from the file, which is no fault of the case. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export type PassageTextNotCarried = "passage_text_not_carried";

/** Takes a cited passage and its document's extracted text, `null` where its `Travels` says the case carries none, and
 *  returns whether the passage is where it is said to be, word for word, or refuses. The address is judged either way.
 *  A text the case should carry and does not is `checkManifest`'s to report, never `null` here. Never throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export declare function checkPassage(
  passage: CitedPassage,
  extractedText: string | null,
): Outcome<true, PassageAddressDiffers | ExtractedTextMalformed | PassageNotFound | PassageTextNotCarried>;

// ---- the case file ----

/** One file of a case file, by what it is: the case document, its signature and the complete edition; a finding's
 *  signed text and its signature; a document or observation whole, its extracted text, or the copy carried in its
 *  place; an attestation's own file, by its digest; a container a member document was taken from, by its digest; and a
 *  calculation's input. */
// canon:fp4kz9 — What the case file holds
export type CaseFileEntry =
  | { readonly is: "case_document" | "case_signature" | "complete_edition" }
  | { readonly is: "finding" | "finding_signature"; readonly finding: string }
  | { readonly is: "original" | "extracted_text" | "copy"; readonly material: Sha256Hex }
  | { readonly is: "attestation" | "container"; readonly material: Sha256Hex; readonly sha256: Sha256Hex }
  | { readonly is: "calculation_input"; readonly sha256: Sha256Hex };

/** Takes an entry and returns the one path it is carried at, the same in every part. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export declare function caseFilePath(entry: CaseFileEntry): string;

/** Takes a path from a case file and returns the entry it is, or `null` for a path the format does not have. */
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
export declare function readCaseFilePath(path: string): CaseFileEntry | null;

/** The path the manifest is carried at in every part. No entry has it. */
export declare const MANIFEST_PATH: string;

/** One file as the manifest lists it: its path, its digest and size, and the part it is in, from one. */
export type ManifestFile = {
  readonly path: string;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly part: number;
};

/** The case file's manifest, the same in every part: whose case it is, which edition and which signed text; the public
 *  keys its signatures are by; each part's digest and size; and every file, in path order. */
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
export declare function partDigest(files: readonly ManifestFile[]): {
  readonly sha256: Sha256Hex;
  readonly bytes: number;
};

/** Takes a manifest and returns its text, the canonical JSON every part carries. */
export declare function writeManifest(manifest: Manifest): string;

/** The text is not a manifest of this format; the detail is the path of the first field that is not. */
export type ManifestMalformed = "manifest_malformed";

/** Takes a manifest's text from outside and returns it, or refuses it, by the same bounds and format as a case
 *  document. Never throws. */
export declare function readManifest(
  text: string,
): Outcome<Manifest, CaseFormatUnknown | CaseTooLarge | ManifestMalformed, { readonly at: string | null }>;

/** How a manifest departs from the case it is for. */
export type ManifestFaultCode =
  /** It names another case, edition, team or signed text. */
  | "manifest_other_case"
  /** A path is not one the format has, is listed twice, or is out of order. */
  | "path_refused"
  /** A part's digest or size is not that of its files, or a file is in a part that is not listed. */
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
  /** The original of something that travels as a copy, or its text, is listed, under any path. */
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "original_listed";

/** One departure, and the path it concerns, or `null` for the manifest as a whole. */
export type ManifestFault = { readonly code: ManifestFaultCode; readonly path: string | null };

/** Takes a manifest, the case document it is for and that document's digest, and returns every departure; none is a
 *  file that carries everything the case rests on and nothing else. It reads no file's bytes: whoever holds them checks
 *  each against its digest. Never throws. */
// canon:fp4kz9 — What the case file holds
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export declare function checkManifest(
  manifest: Manifest,
  document: CaseDocument,
  sha256: Sha256Hex,
): readonly ManifestFault[];

// ---- the complete edition ----

/** Takes a case document, the digest of its signed text and the public keys its signatures are by, and returns the
 *  complete edition: one HTML page with its styles inside, no script and nothing fetched, so it opens with nothing
 *  installed. Nothing is left out for length. In order: the claims, and the account; each finding, opening with its role
 *  and the project's bar, its grades against it, and its chain down to the exact passages; every document and
 *  observation, with its fingerprint, origin and archived copy; what was searched; the declared bias; the contradictions
 *  disclosed; the grading method, in words enough to recompute a grade by hand; and how to check the case oneself.
 *  Every printed page carries the notice that identifies the case. Every text of the case's is written as text, never
 *  as markup. The same arguments always give the same bytes, so a checker makes it again and compares. */
// canon:rmmcdb — Complete edition
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:58m2k2 — Every page of the complete edition carries the notice that identifies it
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export declare function writeCompleteEdition(
  document: CaseDocument,
  sha256: Sha256Hex,
  keys: readonly SshPublicKey[],
): string;

// ---- the format's own words ----

/** The complete edition's sections, in order. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
export type EditionSection =
  | "claims"
  | "account"
  | "findings"
  | "materials"
  | "calculations"
  | "timeline"
  | "searched"
  | "lens"
  | "contradictions"
  | "strength"
  | "thinking"
  | "comments"
  | "method"
  | "how_to_check";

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
  // canon:gmvnb7 — Each citation states the document version it was made against, or "undetermined"
  | "version.undetermined"
  // canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
  | "author.undetermined"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.why_teams_declare"
  // canon:5mnk11 — The two sentences on why teams declare bias, verbatim
  | "lens.this_team_declares"
  | "lens.none"
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  | "machine_drafts"
  | "part.title"
  | "part.addressed"
  | "part.exclusions"
  // canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
  | "thinking.never_relied_on"
  | "contradiction.not_carried"
  // canon:renb8p — Recreating is not endorsing
  | "check.what_it_shows"
  // canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
  | "made_with";

/** Takes a format and returns its fixed words, English, each a sentence or a phrase; `{name}` in one is filled from the
 *  document. They are read here by whoever shows a published case beside its own words, a translation of one included,
 *  and are never taken from the interface's word list: a changed word is a new format, and an earlier format's words
 *  stay as they were signed. */
// canon:g368nz — Signed and published records stay in the language they were signed in
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:5mnk11 — The two sentences on why teams declare bias, verbatim
export declare function fixedWords(format: CaseFormat): Readonly<Record<FixedWordKey, string>>;

/** Takes a version of the grading method and returns the method in plain words, complete enough that a grade can be
 *  recomputed by hand from the facts a case states. It says what `slice/basis` does under that version, and stands with
 *  it: neither changes without a new version. */
// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export declare function gradingMethodText(version: GradingVersion): string;
