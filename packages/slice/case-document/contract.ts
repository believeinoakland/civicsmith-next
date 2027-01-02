// The contract of `slice/case-document`: the one typed document of a published case, the text an owner signs. It is
// written from facts and read back; the text each finding is signed over; what a grade is worked out from, and what each
// cite holds; and the complete edition, one page anyone opens with nothing installed. A case's words are values it holds,
// as a quote is, and not the interface's words for a code; the format's own fixed words are `slice/case-words`'. Pure: no
// storage, no clock, no network.
//
// What a finding rests on is stated in the types of `slice/case-facts`. The checks named here are
// `slice/case-judging`'s, with `checkSentences`.

import type { Recipe, TableField } from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { ActNamed, Day, ListPart, Numbered, OutcomeKind, WordsRead } from "@civicsmith/found-rule-questions";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { Bar, ChainFacts, FrozenStrength, GradingVersion, LegRole, LegTarget } from "@civicsmith/slice-basis";
import type {
  AcceptedWork,
  CaseCalculation,
  CaseDay,
  CaseLeg,
  CaseMoment,
  ChainFinding,
  CitedEdition,
  Credit,
  Material,
  OutwardAct,
  Recipient,
  RiskTier,
  RuleNamed,
  RuleStated,
  Searched,
  SearchLevel,
  StandardBinding,
  TimelineItem,
} from "@civicsmith/slice-case-facts";
import { readBefore as readBeforeImpl } from "./src/before.ts";
import { EDITION_SECTIONS as EDITION_SECTIONSImpl } from "./src/content.ts";
import {
  againstOfficePlaces as againstOfficePlacesImpl,
  againstOfficeStated as againstOfficeStatedImpl,
  cureStands as cureStandsImpl,
  fellShort as fellShortImpl,
  statesNotFollowed as statesNotFollowedImpl,
} from "./src/determinations.ts";
import { writeCompleteEdition as writeCompleteEditionImpl } from "./src/edition.ts";
import { caseEvidence as caseEvidenceImpl, textsHeld as textsHeldImpl } from "./src/evidence.ts";
import {
  capturesOf as capturesOfImpl,
  chainFacts as chainFactsImpl,
  documentsOfRule as documentsOfRuleImpl,
  listsOf as listsOfImpl,
} from "./src/facts.ts";
import { writeFinding as writeFindingImpl } from "./src/finding.ts";
import {
  CASE_FORMAT as CASE_FORMATImpl,
  CASE_LIMITS as CASE_LIMITSImpl,
  CHECKS_VERSION as CHECKS_VERSIONImpl,
  caseFormatOf as caseFormatOfImpl,
  pastCaseLimits as pastCaseLimitsImpl,
} from "./src/format.ts";
import { lensFingerprint as lensFingerprintImpl } from "./src/lens.ts";
import { readCaseDocument as readCaseDocumentImpl, writeCaseDocument as writeCaseDocumentImpl } from "./src/page.ts";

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

/** The version of the publication checks. It names exactly one set, `DocumentCheck`, `StatedCheck` and `RecordCheck`
 *  together: a check added, removed or changed is a new version, and so is a word more in the list of accusing words,
 *  but for one no case was yet judged against, which is open as a format is until its first case. Once there is a
 *  second, the first stays runnable, chosen by the version a case names. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export type ChecksVersion = "civicsmith-checks/1";

/** The version a new case is judged against. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS_VERSION: ChecksVersion = CHECKS_VERSIONImpl;

/** The most a reader takes in before it refuses, so another team's file cannot exhaust it: a case document's bytes, a
 *  manifest's files, and the depth its data nests, which is `DATA_NESTING` of `slice/case-facts`. A case is never cut
 *  to fit: one past a bound is not published. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const CASE_LIMITS: {
  readonly documentBytes: number;
  readonly manifestFiles: number;
  readonly nesting: number;
} = CASE_LIMITSImpl;

/** Takes a text from outside and the part of it that is JSON, and returns which bound of `CASE_LIMITS` it is past, or
 *  `null`: the whole text's bytes, judged first, or that part's depth. Builds nothing from it and never throws. */
export const pastCaseLimits: (text: string, json: string) => "documentBytes" | "nesting" | null = pastCaseLimitsImpl;

// ---- sentences ----

/** What a sentence rests on: a finding of the case, one of its legs, a document or observation, a calculation, an item
 *  of the timeline, whose own lane holds the team's own acts as its record holds them, such as a request sent, or one
 *  of the team's outward acts; what the evidence shows of an act, by its rules, or an outcome; what was searched, one
 *  level's answer or one search; what the case leaves out, a bias statement in force, a contradiction it discloses, or
 *  the edition before. Each is named by the key the document gives it, or by its place from zero in the document's own
 *  list. */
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
 *  no evidence but its word; it stands only among the case's statements about itself. All but a fact stand behind
 *  what they are, which the text says before their words, and only speak of what they cite. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
export type Sentence = {
  readonly text: string;
  readonly cites: readonly Cite[];
  readonly as: "fact" | "opinion" | "question" | "own_reason";
};

/** What a cite holds, as its reader may see it: its texts (a passage's quoted words, a finding's claim, a
 *  calculation's figures as printed); for a finding, and for a leg that rests on one the case holds, the claim and
 *  whether it is adopted; for a leg, its role; and for a determination alone, what it is called by each rule:
 *  compliant, noncompliant or unclear, and nothing by one that reads otherwise or of which no outcome is stated. A text
 *  that is one number and nothing else is read as a value whose unit is not stated, so an edition's number is given as
 *  `edition 2`. `membersWords`, where there are any, are what a member wrote there, or what is asked there, as by a
 *  question that a determination leaves open: they show only a sentence that says what the team says, sought or left
 *  out, or that asks it again, and never one about what happened. `asked` are those among them that only ask: the
 *  questions of a determination, of a calculation and of a rule's list, and what a search asked. They show no more than
 *  that it was asked or looked for, and of a search that it wasn't found, and nothing that the team states. What a finding against an office recommends
 *  is an opinion, and isn't among them. `unfound`, where there are any, are figures that show nothing: those of
 *  `TextHeld.unfound`, by which a count written out in words is known to rest on one that wasn't found. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Evidence = {
  readonly texts: readonly string[];
  readonly claim: { readonly text: string; readonly adopted: boolean } | null;
  readonly role: LegRole | null;
  // canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
  readonly determined?: readonly NormJudged["outcome"][];
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  readonly membersWords?: readonly string[];
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  readonly asked?: readonly string[];
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  readonly unfound?: readonly string[];
};

/** What sentences are checked against: a reader of what each cite holds, `null` for one that names nothing; and the
 *  names any sentence may use, whatever it cites, which for a case are its title, itself held to its evidence
 *  (`textsHeld`), its team's slug, the people it tells of, by name and by title, the offices, parties and
 *  things of the acts it tells, and the rules beside them.
 *  `names` answers for a name alone, never for a figure, a date or a quotation. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceEvidence = {
  readonly of: (cite: Cite) => Evidence | null;
  readonly names: readonly string[];
};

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
 *  record that the case does not carry, which is said to be so and no more, and never bears out words by itself: an
 *  outcome, a cause or an effect is stated only where the case carries what shows it. Nothing is carried for the sake of either:
 *  a document crosses only as evidence that a finding rests on. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export type ShownBy =
  | Extract<Cite, { readonly to: "finding" | "leg" | "material" | "calculation" | "timeline" | "action" }>
  | { readonly notCarried: true };

/** Something stated, in words, and what shows it. The words are held to what shows them as a sentence is
 *  (`checkSentences`), wherever all of that is in the case. */
export type SaidAndShown = { readonly says: string; readonly shownBy: readonly ShownBy[] };

/** One piece of a rule set beside what was done, for a rule of which no outcome is stated by a list: the piece in the
 *  rule's own words; and what was done, `null` where the record doesn't show it. It says nothing of how the two sit. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export type RuleRow = { readonly requires: string; readonly did: SaidAndShown | null };
/** What the newest earlier edition of this case that stated an outcome of the same rule and act, on the same part of the
 *  rule, gave: which edition; the rule by its place there; and the outcome it stated. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type ReadBefore = { readonly edition: number; readonly at: JudgedRef; readonly reads: OutcomeKind };
/** What a statement on a rule's open words tells: a way in which somebody reads them or they can be read; what the office did under them;
 *  how the office reads them, by what a document says of that; who wrote the rule; who gained by what was done; and who
 *  bore its cost. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export type OpenTells = "can_be_read" | "did" | "office_reads" | "written_by" | "gained" | "bore";
/** What shows such a statement: always something the case carries. */
export type ShownHere = Extract<ShownBy, { readonly to: "finding" | "leg" | "material" | "calculation" | "timeline" }>;
/** What the case says of words that a rule leaves open, all of it in the team's words and none of it Civicsmith's: the
 *  words, one piece at least, each as it stands in the rule's own; statements of fact on them, each held to what shows it
 *  as a sentence is; and the day on which, as the team says, its record held no binding text or court decision that settles
 *  them, `null` where it says nothing of that. No program can work that out, and that none exists is never said. It has no
 *  place for a reading of what the rule is for. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export type OpenWords = {
  readonly words: readonly string[];
  readonly says: readonly { readonly is: OpenTells; readonly says: string; readonly shownBy: readonly ShownHere[] }[];
  readonly unsettledOn: Day | null;
};
/** What a determination states of one rule. `rows` is empty for a rule with an outcome; for one whose list gives none
 *  here (`WhyUntold`), since what was laid before a list's questions isn't shown where nothing is stated by it: the act's
 *  own words stand beside the rule's; and where the rule's words aren't given. A document with rows in any of these is
 *  `case_malformed`, so none can tell what stood in the way, and so is one that says `words_unread` and
 *  gives the words, or a passage that holds them. `before` is there only where this rule has an outcome and an earlier edition gave another, which the page
 *  then says; else it is left out, and nothing is said. A document with it beside a rule without an outcome is
 *  `case_malformed`, so that a rule of which nothing is stated never tells that something was; so is one where it gives
 *  the same outcome, or names an edition that isn't before the document's own. `open` is there only where the owners say
 *  something of the rule's open words, beside any outcome or none; a document with it that doesn't give the rule's words is
 *  `case_malformed`. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
export type CaseRule = RuleStated & {
  readonly rows: readonly RuleRow[];
  readonly before?: ReadBefore;
  readonly open?: OpenWords;
};
/** Takes what a case, or a draft, states of one rule, and returns every document by whose fingerprint the outcome was
 *  worked out: those laid before its questions or looked through, those that give a day, and those that hold the rule's
 *  words; none for a rule of which no outcome is stated. What is stated of the rule rests on each of them. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const documentsOfRule: (rule: CaseRule) => ReadonlySet<Sha256Hex> = documentsOfRuleImpl;
/** What Civicsmith states of an act of a case, that the case's owners left out though it points the other way than what is
 *  stated here. `named`: each rule, once for an act; `at`, the first determination here that states of the same act that a
 *  rule was followed where this one was not, or that one was not where this one was; and `part`, the part of the rule that
 *  the outcome left out speaks of, `null` for all of it; in the order of `at`, and of the citations within it. `others`:
 *  that something was left out so which can't be told of. A case states both in its `LeftOutOfCase`. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export type RulesLeftOut = {
  readonly named: readonly (Pick<RuleNamed, "norm" | "title" | "citedAs" | "portion"> & {
    readonly at: number;
    readonly part: ListPart | null;
  })[];
  readonly others: boolean;
};
/** What a case names though it doesn't carry it: a document, by its title, the fingerprint a leg would give for it, and
 *  the place in it, `null` for all of it; a rule; or a finding of a published case. */
export type LeftOutThing =
  | {
      readonly is: "document";
      readonly title: string;
      readonly sha256: Sha256Hex;
      readonly place: Extent | null;
    }
  | ({ readonly is: "rule" } & Pick<RuleNamed, "norm" | "title" | "citedAs" | "portion">)
  | {
      readonly is: "published_finding";
      readonly case: Id<"CASE">;
      readonly edition: number;
      readonly finding: Id<"INQ">;
      readonly address: string;
    };
/** What points the other way than a case, or bears on a claim of it, and isn't in it, stated by Civicsmith as long as it
 *  stays out. `rules`: as
 *  `RulesLeftOut` has them. `evidence`: each thing that a member once connected as cutting against a finding, by its key,
 *  and that no leg of the finding rests on; a document as a whole though one cites a place in it as support.
 *  `suggestions`: each made against a finding that the team set aside, never told as evidence, nor who set it aside:
 *  whether an AI or a member made it, its claim, `null` where it makes no other than the finding's, the things it names,
 *  each with what it says of that or `null`, and the reason given or `null`. `events`: each event that its owners left out
 *  of the timeline though it bears on a claim, whichever way, as the timeline would tell it, or by its kind alone where that
 *  has a word of such a name as below, its source always a document or observation of the case; none that another event of
 *  the timeline is told in the very same words as. `ends`: what shows that the law or order behind a duty ended (`CitedOccurrence.ended`), where
 *  that isn't in the case, by the finding and the place of the leg on that duty. `others`: that something more, a rule,
 *  evidence or such an end, was left out that can't be told of, and which of them isn't said; `othersAside`: that a
 *  suggestion more was set aside. A document, a rule or a suggestion whose title or words have a word of the name of somebody told
 *  of by title alone can't be told of. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
export type LeftOutOfCase = {
  readonly rules: RulesLeftOut["named"];
  readonly evidence: readonly { readonly finding: string; readonly thing: LeftOutThing }[];
  readonly suggestions: readonly {
    readonly finding: string;
    readonly by: "ai" | "member";
    readonly claim: string | null;
    readonly things: readonly { readonly thing: LeftOutThing; readonly says: string | null }[];
    readonly reason: string | null;
  }[];
  readonly events: readonly (Pick<TimelineItem, "when" | "what"> & {
    readonly source: Exclude<TimelineItem["source"], "team_record">;
  })[];
  readonly ends: readonly { readonly finding: string; readonly leg: number; readonly thing: LeftOutThing }[];
  readonly others: boolean;
  readonly othersAside: boolean;
};
/** Takes the rules of a determination and returns whether any was not followed. Where none was there is no cause and no
 *  effect to state. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const statesNotFollowed: (rules: readonly CaseRule[]) => boolean = statesNotFollowedImpl;
/** Takes a case document and a reader of the earlier editions of the case as they were signed, `null` for one not at hand,
 *  and returns, by its place, each rule whose `before` isn't what those editions give, and whether one it needed wasn't
 *  at hand. A rule is the same where its portion is and, besides, its id in the record, its citation or its words:
 *  one record may have taken another's place since, and a reader can hold no other to the texts. Only outcomes on one
 *  part of the rule are compared (`samePart` of `found/rule-questions`): one on another part is passed over, and is no
 *  `before`. `before` is wrong where the place it names holds another rule, another part, or another outcome than it
 *  says; where that edition or a later one states an outcome of the rule, by its id, under this determination's own id,
 *  and `before` names another place; and where it is left out though the newest of them that states an outcome so states
 *  another, and no newer one gives today's under another determination. That a determination of another id is of the same
 *  act no text tells: whoever prepares the case fills it from the record. Never throws. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const readBefore: (
  document: CaseDocument,
  earlier: (edition: number) => CaseDocument | null,
) => { readonly wrong: readonly JudgedRef[]; readonly untold: boolean } = readBeforeImpl;

/** One norm an act was judged against, and what the team determined of the act by it: the norm by its id in the team's
 *  record, its title, how it is cited, and the portion judged, `null` for the whole; whether it was in force on the
 *  act's date, and whether it binds the office, each with what the answer rests on or why it is undetermined; the
 *  outcome; what the norm asked and what was done, the second `null` where the record does not show it; and the
 *  questions an unclear outcome leaves open, by their words. A norm not in force is judged by nobody, so it has no word
 *  here. No outcome is ever made of several. It is the earlier form, which goes with its last user; a determination
 *  has `norms` or `rules`, never both. */
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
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

/** Takes the norms of a determination and returns whether the act was found to fall short of any. Where it fell short
 *  of none there is no cause to state, nor to call not established. */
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

/** An act as a case tells it: `what` Civicsmith calls it, which is `actCalled` of `slice/case-facts` of `named`; the
 *  office judged, by the name that `named` has of it; `when` it was, by its event, `null` where that is undetermined, or
 *  the outcome goes by other days; and who decided, signed or carried it out, each once and as `people` tells of them.
 *  `named` has every detail as data: what it concerned, the other parties, the larger event and their published numbers,
 *  by which anybody tells whether two cases speak of one act (`isSameAct` of `found/rule-questions`). Each is there only
 *  where what states it may go outside the team; a person without a name or a number; and no id of the team's record. A
 *  document that states one is in the case only where something else of it rests on that document. So `numbersFrom` has
 *  the document that each of these was read in: each number of the office, of what the act concerned and of the other
 *  parties, and that of a proceeding by which a row is told. The document is named as what the case doesn't carry is,
 *  though it carries it; `null` says that it isn't named, and never why. The field is left out where there is none of
 *  these, and could be by an earlier case; it isn't read where it lacks one of the first three, or has a number that
 *  `named` doesn't. The checker makes the words again (`act_words_differ`). */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export type CaseAct = {
  readonly what: string;
  readonly named: ActNamed;
  readonly office: string;
  readonly when: DateTime | null;
  readonly actedBy: readonly string[];
  readonly numbersFrom?: readonly (Numbered & {
    readonly paper: Exclude<LeftOutThing, { readonly is: "published_finding" }> | null;
  })[];
};

/** What the evidence shows of one act of an office, as it stands when the case is prepared: the determination's id; the
 *  act (`CaseAct`), those who decided, signed or carried it out beside the office and never in its place; the findings it
 *  rests on; each rule set beside the act, with what Civicsmith states of it; why the act fell short, or that the cause is not established, and what
 *  came of it, `null` where no member's words state it (the page then says which outcomes of the case are of the act, and that
 *  nothing is stated only where there are none), both a member's words with what shows them and stated only where a rule
 *  was not followed; and `by`, who set the act beside the rules, credited as they chose, and when, which is never whose
 *  outcome it is. It has no strength of its own, and no finding's strength rests on it; a finding it rests on carries
 *  what is stated here. One that reads undetermined because a finding fell, or whose place another took, is not stated.
 *  `rules` is left out only of the earlier form, whose rules `norms` has; else `norms` is empty and `effect` there. */
// canon:16nmcn — Determination
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
// canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export type CaseDetermination = {
  readonly determination: Id<"DETR">;
  readonly act: CaseAct;
  readonly rests: readonly DeterminedOn[];
  readonly norms: readonly NormJudged[];
  readonly rules?: readonly CaseRule[];
  readonly cause: SaidAndShown | "not_established";
  readonly effect?: SaidAndShown | null;
  readonly by: Credit;
  readonly at: CaseMoment;
};

/** One norm of a determination this case states, each by its place from zero, in `rules`, or in `norms` where it has
 *  none. */
export type JudgedRef = { readonly determination: number; readonly norm: number };

/** One thing that Civicsmith states against an office in a finding, made from the determination that rests on it: which
 *  determination and rule, by their places; the office, with its published numbers; the rule's citation, portion and words, as one it had to follow
 *  or is only compared with; what was done; the whole of what Civicsmith says; and the cause and the effect, as the
 *  determination has them. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
export type AgainstOfficeStated = {
  readonly at: JudgedRef;
  readonly office: string;
  readonly criteria: Pick<RuleNamed, "citedAs" | "portion" | "words"> & {
    readonly as: "had_to_follow" | "compared_with";
  };
  readonly condition: string;
  readonly says: string;
  readonly cause: SaidAndShown | "not_established";
  readonly effect: SaidAndShown | null;
};
/** Takes the determinations of a case, or of a draft, and a finding's key, and returns everything stated against an
 *  office in it: of each determination that rests on that finding of this case, each rule that was not followed. None
 *  where the finding is against nobody. A rule of which it isn't known whether it binds the office gives none. A
 *  benchmark gives none: a comparison names a standard that others have taken on, and no case can show yet who has. What
 *  the act was beside it stands in what Civicsmith says of the rule, against nobody. */
// canon:wbsmnh — A finding against an office names what the office is measured against
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
export const againstOfficeStated: (
  document: Pick<CaseDocument, "determinations">,
  finding: string,
) => readonly AgainstOfficeStated[] = againstOfficeStatedImpl;

/** Where one such thing stands: the finding it is stated in, by its key; the rule, by its places in the text; and
 *  whether the office had to follow it or is only compared with it. Its words are those of the text at that place, so
 *  whoever holds the text needs no more. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export type AgainstOfficePlace = Pick<AgainstOfficeStated, "at"> & {
  readonly finding: string;
  readonly as: AgainstOfficeStated["criteria"]["as"];
};
/** Takes the findings of a case, those beneath its own among them, and its determinations, and returns where everything
 *  stated against an office stands (`againstOfficeStated`), by the finding, in their order. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const againstOfficePlaces: (
  document: Pick<CaseDocument, "chain" | "determinations">,
) => readonly AgainstOfficePlace[] = againstOfficePlacesImpl;

/** One outcome that a member carried into this edition: the day it is dated (`on`), of a harm addressed or a cure that on
 *  which a member recorded it; the words the member gave for a reader, which are held to what shows it as any sentence
 *  is; what shows it; and who carried it, credited as they chose, and when. It is one of four, and nothing else of the
 *  record behind it is stated: not a figure, an order of events, a cause or how much harm there was, which stay inside
 *  but for what the member's words say:
 *
 *  - `success`: something changed for the better, by the record's id for it;
 *  - `harm_addressed`: one part of what a breach did was addressed, by the record's id for it, and how, in one of the
 *    offered words or `null`; never by how much of it;
 *  - `cure`: a later act by which the same rule reads followed, on the part that had read not followed or on all of it,
 *    each by the determination that states it. Where the dates stated do not show which came first, the page says that
 *    it is the team's word;
 *  - `undone`: the act itself undone by the office, never told as the rule followed: the words of the office's own document
 *    that show it, and those of the same document that give its day, which is `on` and comes after the act. That the
 *    document is the office's own, and is about this act, is the team's word, as the page says. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:fnwdmj — Success record
// canon:esbb23 — Whether each part of a consequence is addressed is a member's reasoned statement with evidence, never a percentage
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
// canon:gvzb94 — An action uses five kinds of link, from a closed list
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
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
  | {
      readonly is: "undone";
      readonly breach: JudgedRef;
      readonly shows: WordsRead<Sha256Hex>;
      readonly dated: WordsRead<Sha256Hex>;
    }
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
 *  record that is not shown, because the publisher, or some member of the team, may not see it, one that tells
 *  otherwise whether or when a duty that a leg cites was owed among them, or how a rule stood that the case judges an act
 *  by, or when that act, or an event that a leg or the timeline tells of, was; that is all that is
 *  said of how it stands, since more would tell of that record. */
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export type ContradictionStanding = "in_tension" | "explained" | "held_irreconcilable" | "not_shown";

/** One contradiction in the record that bears on a finding, unresolved or held irreconcilable, disclosed: which
 *  findings; how it stands; its two sides, the first always one the case carries, the second perhaps one that it does
 *  not, a document's or what the team says elsewhere in its record, said to be so and no more; who acknowledged it for
 *  this edition, credited as they chose, and when; and the publisher's words on it, if any.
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

/** One side of a contradiction that the case carries: where it is, for a claim the finding, or the leg, whose claim it
 *  is, and for anything else the leg that names it or the document it is in; and what it says: `says` is the side's
 *  words exactly as the record gives them (`SideShown.words` of `slice/contradiction`), neither cut nor worded anew,
 *  since by both it is known afterwards which conflict the case disclosed. Where the leg cites a duty, the side is that
 *  duty as its leg states it: what is said is of whether, or when, it was owed, and of no conflict of `slice/contradiction`. So it is
 *  where the side is a leg on a standard and `says` how that is cited, or a determination, and `says` how a rule of it is:
 *  what is said is of whether that was in force, or bound the office, or whether another law of its list was in force; or
 *  how the act is told, when what is said is of its day, or of whether it took place; and so it is where the leg says that an
 *  event met a duty or used a power, by how it tells the event, and at an item of the timeline, by what that says. What the publisher says of it stands in
 *  `publisherSays`. `notInText`, as the record has it: `says` is an amount that the words cited for it were found not to
 *  have, which each form of the page tells as what a member entered; `beneathNotInText`, that the figure on which that
 *  amount rests in the end was so found, where the amount itself cites no words, which is told of that figure: never
 *  both, and left out otherwise. `noWords`: the case gives no words of the side, and
 *  `says` is its own sentence on why, as that the document is out of use or that something in it is covered; the record
 *  may have the side's words later, and it is the same side then. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export type CarriedSide = {
  readonly at: Cite;
  readonly says: string;
  readonly notInText?: true;
  readonly beneathNotInText?: true;
  readonly noWords?: true;
};

/** A person the case tells of: by name, by title or by both, as its owners chose, `name` being `null` where the case
 *  keeps it inside; and the recorded basis: a documented act, position, tie or interest that bears on a finding; consent;
 *  prior publication; or that they are named as a private party, which, as each of the first four, needs something in the
 *  case that shows why. `beside` is why they are named beside their race, sex or the like; then `cites` has the passage of
 *  a finding's leg that states it. `title` and `beside` are left out where there is none. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
// canon:894grr — They are named with their documented acts, the positions they held, and their ties and interests where these bear on the finding
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:q9592d — A person outside any official, professional or public role is identified only where their documented act, tie or interest bears on the finding
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export type NamedPerson = {
  readonly name: string | null;
  readonly title?: string;
  readonly basis: "act" | "position" | "tie" | "interest" | "consent" | "already_public" | "private_party";
  readonly beside?: string;
  readonly cites: readonly Cite[];
};

/** A fact about people, such as their race or their age, that the case gives since it is material to it: which, in the
 *  words of the member who says so; why; and in `cites` the findings it is material to, one at least, with the
 *  calculations that go by it. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export type PersonFact = { readonly fact: string; readonly why: string; readonly cites: readonly Cite[] };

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

/** A part of a case that holds words a member may have begun from a draft: its title, whom it is addressed to and for
 *  what, its area, a statement, its exclusions, a section of the complete edition none of these is in, or one finding,
 *  by its key in the chain. Statements that no machine drafts are among them, and are never marked as drafted. */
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

/** A part of the case in which some text began as the assistant's draft, and whether a member revised that text or
 *  adopted it as it stood; `revised` where the part holds both. The signed page and the complete
 *  edition each carry one line written from these: it names every such part and says that a member revised or adopted
 *  them and signed the case. A part is listed once, and a case with none carries no line. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type MachineDraft = { readonly part: DraftablePart; readonly then: "revised" | "adopted" };

/** One thing opened from the project's own thinking by the publisher's choice, labeled as thinking and never relied on:
 *  a question it drew on; what it ruled out, a hunch it cleared, what it concluded or took back, with why, `null` where
 *  no reason was given, by whom, credited as they chose, and when; or, in place of any of these, that it is withheld,
 *  for a source's sake or because its material is limited to some projects. Where the reason, or the claim concluded,
 *  says in a member's own words whether a rule was followed, `why` says that it is left out; and where the claim does,
 *  `text` is then the question's words. A shared note, a status report, an interview and what a member recalled have no
 *  form here. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type OpenedThinking =
  | { readonly is: "question"; readonly text: string }
  | {
      readonly is: "ruled_out" | "hunch_cleared" | "concluded" | "taken_back";
      readonly text: string;
      readonly why: string | { readonly leftOut: "says_of_a_rule" } | null;
      readonly by: Credit;
      readonly at: CaseMoment;
    }
  | { readonly is: "withheld"; readonly for: "source" | "limited_material" };

/** The edition before this one, as it was published: its number, the digest of its signed text, when it was
 *  prepared, its title, and each of its findings, by question, with its claim, its role and its strength. It is what a
 *  statement of what changed is checked against. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type PreviousEdition = {
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly preparedAt: CaseMoment;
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
  /** What the evidence shows of the acts set beside a rule on the findings of this case, and what the outcomes below
   *  name. */
  readonly determinations: readonly CaseDetermination[];
  /** What points the other way than the findings and these, and was left out; left out itself where nothing was. */
  readonly leftOut?: LeftOutOfCase;
  /** What members carried into this edition of what came of it. */
  readonly outcomes: readonly CaseOutcome[];
  readonly lens: BiasManifest;
  /** Those looked for in what `findings` claim and rest on directly, and no deeper. A finding beneath them, which is
   *  one of `chain` that is not among `findings` or one that a leg names of a published edition or of another team, was
   *  not looked through further, and the page says so wherever there is one, with none disclosed too. */
  // canon:g2hjvc — The disclosure reaches one level, and says so
  readonly contradictions: readonly DisclosedContradiction[];
  readonly people: readonly NamedPerson[];
  /** Left out where no member said of any such fact that it is material: then the case means to give none. That its words
   *  give no other is for a reader to see. */
  readonly personFacts?: readonly PersonFact[];
  readonly ties: readonly TieAttestation[];
  /** Reviewers' comments the publisher chose to include. */
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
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
 *  document down, joined by periods, `[]` for a place in a list, as in `chain[].grounds[].at`. Whatever answers for
 *  every place, as `slice/case-judging` does of whether its instant is judged, does not compile once a field that holds
 *  an instant is added, until it answers for that one. */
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
 *  not: for content the version cited, or, where that is undetermined, its passages'; for a standard, an occurrence or
 *  a derived connection, those it is held in; for a calculation, those its inputs were read from; none for any
 *  other. */
export const capturesOf: (lists: CaseLists, leg: CaseLeg) => readonly Sha256Hex[] = capturesOfImpl;

/** Takes a case document's facts and returns its text, the bytes an owner signs as UTF-8: a page a person reads from
 *  top to bottom, in the format's fixed words, and beneath it the same facts as canonical JSON. Its first line names
 *  the format alone and its last line holds the facts alone. The same facts always give the same bytes. A character of
 *  the case's own that cannot be seen, or that turns the direction of what follows it, is written out by its number.
 *  Where `machineDrafts` lists any part, the page carries the one line written from it, and where it lists none, no
 *  such line. For each rule it prints Civicsmith's sentences first, marked as Civicsmith's, and, where an earlier edition read
 *  otherwise, what it read; then each question with
 *  what it asks, the passages laid before it and what was looked through, where each stands, and whether its source is
 *  unnamed; what was left out, in the member's words, marked as theirs; the list and the calendar by which it was
 *  worked out, with their fingerprints; and what is the team's word (`rule.teams_word`). Words of a member or a document
 *  stand there in one line, so that none after a line break reads as Civicsmith's. It writes a case that would
 *  fail a check, so an owner can see what is not ready. */
// canon:4qwpn4 — Case document
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const writeCaseDocument: (document: CaseDocument) => string = writeCaseDocumentImpl;

/** The text names no format this package reads; the detail is what it names, or `null` for none. */
// canon:pmnrez — An older case document is read in the form it was signed in
export type CaseFormatUnknown = "case_format_unknown";
/** The case names a version this package does not hold, of the grading method, of the publication checks, of a
 *  calculation's method, or of the method an outcome was worked out by: the detail's `at` is the path of the field that
 *  names it, `method.grading`, `method.checks` or a calculation's `method` or a rule's `worked.method`, and `version`
 *  what it names. A later version may have forms this one lacks, so it is told before the rest is judged, and says
 *  nothing against the case. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type CaseMethodUnknown = "case_method_unknown";
/** The text is past a bound of `CASE_LIMITS`; the detail is that bound's name. */
export type CaseTooLarge = "case_too_large";
/** The facts beneath the page are not a case document; the detail is the path of the first field that is not, or `null`
 *  where they are no facts at all. A field no such document has is one, and so is a key given to a second finding,
 *  material, calculation or bias statement of one list, and the edition of another team's work where the leg that rests
 *  on it names another. So is a determination with both `norms` and `rules`, or with `rules` and no `effect`, and
 *  `rows` beside an outcome, a reason of `WhyUntold` or words not given, `words_unread` beside words or a passage
 *  that holds them, `leftOut` that names nothing and says of nothing else, `personFacts` that hold none, and `before` beside a rule without an outcome, with the outcome that the
 *  rule has now, or of an edition that isn't before this one. The path is the names from the document down, joined by periods, a place
 *  in a list in brackets, from zero, as in `findings[0].claim`. */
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
 *  whole in one and as a copy in another, and so is named by another fingerprint. The signature is over
 *  `ratifyStatement` of the question's id and this text's digest, as the case document's is over `caseRatifyStatement`
 *  of the case, the edition and its text's digest, a document's or an observation's over `ratifyStatement` of its id
 *  and the fingerprint the case states, and a member's signed account over `captureAccountStatement` of that
 *  fingerprint and the account's words. Where one signature was made over the case's statements together
 *  (`stateTogether` of `found/signatures`), as where a device asks its owner at each, every file of a signature holds
 *  it with the lines that make it that statement's own, so each is still checked by itself and the case file has the
 *  same files. */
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
 *    vouches for it, the one that says most of who they are where several do, or `null` where none does. Where the
 *    source is withheld, only those who know them count, and with none of those it is `team`, since the team's word is
 *    then all that stands behind the source. Of a document shown to be genuine it is `null` unless the case names one
 *    of them: what shows it genuine stands behind it, and it needs nobody's word;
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
 *  - a finding: its claim, itself held to its evidence (`textsHeld`); what its legs hold, and what the documents they
 *    are of say of themselves; and its strength in the format's words. Its question is nobody's evidence;
 *  - a leg: its passages' words, or all it states of what it rests on, and its role; and where that is a finding of the
 *    case, that finding's claim;
 *  - a material: its title, its named author and source, or why its source is withheld, how they know and what shows it
 *    to be genuine, its addresses, its dates, and the words of every passage of it
 *    that any leg of the case quotes, that a rule is worked out from or that show an act undone, with the day that the
 *    case says such words give it, in whatever form they write that; and for a register's rows, their cells, the
 *    register and its address, where their file came from and when, and since when a row no longer stands. The rest of
 *    its text is not in the document, and a sentence that leans on it needs a leg or a passage that quotes it;
 *  - a calculation: its period, what was chosen of its figures, the figures it was given
 *    and what it came to, as printed, with how many figures counted, of what standing, and which days they reach, how
 *    many were left out, how many rows were set aside, how many each step left out of the periods asked for and why,
 *    and how many withdrawn money facts were left out, where any were, and that it was given transfers between funds
 *    where it was; a workbook's results being the values of the cells it names; and its question and
 *    what a member wrote that it counts, as members' words, as all of it is where it counts a figure that wasn't found as
 *    entered in the words cited for it (`countsUnfound`);
 *  - a timeline item, an outward act, a determination, an outcome, a level's answer, a search, an exclusion, a bias
 *    statement, a contradiction or the edition before: all the document states of it, what a search
 *    looked for, why the team stopped pursuing something, an exclusion, a bias statement, the publisher's words on a
 *    contradiction and the edition before as members' words; of a rule its words, Civicsmith's
 *    sentences, what an earlier edition is said to have read, what each question asks and quotes, and the words of every passage laid, those of a look and of a
 *    keeper among them, but none that a machine read and nobody checked, which count for nothing in an outcome; and what
 *    was left out of the case though it points the other way (`LeftOutOfCase`). */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export const caseEvidence: (document: CaseDocument) => SentenceEvidence = caseEvidenceImpl;

/** A text of members' that stands in a case by itself and cites nothing: a finding's claim, by its key; the title; an
 *  exclusion or the publisher's words on a contradiction, by its place; or what is said of a calculation. */
export type HeldText =
  | "title"
  | { readonly claim: string }
  | { readonly exclusion: number }
  | { readonly contradiction: number }
  | { readonly calculation: Id<"CALC"> };
/** One of them: `texts` show it, and it may use `names` besides. What only `mayShow` holds, and a name that only `mayName`
 *  does, is told to the owner and refused by nothing, as is all (`onlyTold`) of a text of what the case doesn't hold. No
 *  claim is among a claim's `mayName`: it would show its own names. `unfound` shows nothing: it is the figures that each
 *  calculation with `countsUnfound` which the text's findings rest on, through up to 200 findings beneath too, was given
 *  and came to, so that a number which stands there and in nothing else is known to be shown by nothing, however small it is. */
export type TextHeld = {
  readonly is: HeldText;
  readonly text: string;
  readonly texts: readonly string[];
  readonly names: readonly string[];
  readonly mayShow: readonly string[];
  readonly mayName: readonly string[];
  readonly unfound: readonly string[];
  readonly onlyTold: "all" | "names" | "none";
};
/** Takes a case document and returns every such text with what it is held to: a claim to its own legs; the title to the
 *  relied-on findings; words on a contradiction to its sides and findings; and words on a calculation to that and what
 *  its inputs were read from. A claim with a leg on another edition and an exclusion speak of what the case doesn't
 *  hold. Of a title each of whose longer words begins with a capital no name can be told, so its words are only told. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:kz6rn4 — The disclosure is stated and attributed
export const textsHeld: (document: CaseDocument) => readonly TextHeld[] = textsHeldImpl;

// ---- the complete edition ----

/** Takes a case document, the digest of its signed text, the public keys its signatures are by and the name the team
 *  goes by, `null` for none, the last two as the manifest has them, and returns the complete edition: one HTML page
 *  with its styles inside, no script and nothing fetched, so it opens with nothing installed. Nothing is left out for
 *  length, in the order of `EDITION_SECTIONS`, and a section with nothing in it says so. The team heads it by its slug,
 *  with its name beside where it has one, said to be no part of what was signed. Each finding opens with its role and
 *  the project's bar, with the bar's reason, then its grades against it, and its chain down to the exact passages, each
 *  at the place its extent addresses, with the extent's label beside it. Every document and observation has its
 *  fingerprint, origin and archived copy, or is said to have none, or that they are not told. The grading method is in
 *  words enough to recompute a grade by hand. For each rule it prints Civicsmith's sentences first, marked as
 *  Civicsmith's, and, where an earlier edition read otherwise, what it read; then each question with what it asks, the passages laid before it and what was looked through, where
 *  each stands, and whether its source is unnamed; what was left out, in the member's words, marked as theirs; the list
 *  and the calendar by which it was worked out, with their fingerprints; and what is the team's word
 *  (`rule.teams_word`). A finding in which something is stated against an office says so in the form of
 *  `againstOfficeStated`. Where a part began as a machine draft, the page carries the line `machineDrafts` gives, and
 *  otherwise none. Every printed page carries the notice that identifies the case. Every text of the case's is written
 *  as text, never as markup. The same arguments always give the same bytes, so a checker makes it again and
 *  compares. */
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
