// The contract of `slice/case-judging`: how a published case is checked. Whether each sentence says what its cites hold;
// the publication checks, those judged from the document alone and those that need the record; whether a passage stands in
// a document's carried text; which records of the team's a case names; and the case file that carries a case with its
// evidence: its paths, its manifest and its parts' digests. Pure: no storage, no clock, no network. Whoever prepares a case
// and a stranger's checker judge it by the same code.
//
// The case document, its limits and what its cites hold (`caseEvidence`) are `slice/case-document`'s;
// what a finding rests on, documents and calculations included, is stated in the types of `slice/case-facts`.
//
// The checks and the case file are versioned by two constants of `slice/case-document`, which change with them: a check
// added, removed or changed here is a new `CHECKS_VERSION`, and a changed path, or a change to what the manifest or a
// part holds, a new `CASE_FORMAT`; but for a version still open, as `ChecksVersion` and `CaseFormat` say there.
//
// No instant of a case goes unjudged. `MomentPath` of `slice/case-document` is every place at which a case states when
// something was, and `hour_told` answers for each whether the instant there is judged: a field added to a case that holds
// an instant does not compile here until it is given that answer.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { RuleList } from "@civicsmith/found-rule-questions";
import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { Id, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { Axis } from "@civicsmith/slice-basis";
import type {
  CaseDocument,
  CaseFormat,
  CaseFormatUnknown,
  CaseTooLarge,
  Cite,
  HeldText,
  Sentence,
  SentenceEvidence,
  StatementKind,
} from "@civicsmith/slice-case-document";
import type { CitedPassage, ExtractedUnit } from "@civicsmith/slice-case-facts";
import { isMembersText as isMembersTextImpl } from "./src/accusing.ts";
import { checkAnswerWords as checkAnswerWordsImpl } from "./src/answer-words.ts";
import {
  caseFilePath as caseFilePathImpl,
  checkManifest as checkManifestImpl,
  MANIFEST_PATH as MANIFEST_PATHImpl,
  partDigest as partDigestImpl,
  readCaseFilePath as readCaseFilePathImpl,
  readManifest as readManifestImpl,
  writeManifest as writeManifestImpl,
} from "./src/case-file.ts";
import {
  CHECKS as CHECKSImpl,
  checkCaseDocument as checkCaseDocumentImpl,
  wordOfOne as wordOfOneImpl,
} from "./src/checks.ts";
import {
  checkPassage as checkPassageImpl,
  checkPassages as checkPassagesImpl,
  writeExtractedText as writeExtractedTextImpl,
} from "./src/extracted-text.ts";
import {
  seemsMismarked as seemsMismarkedImpl,
  sentenceSeems as sentenceSeemsImpl,
  textsMarked as textsMarkedImpl,
} from "./src/marking.ts";
import { recordsNamed as recordsNamedImpl } from "./src/records.ts";
import { checkStated as checkStatedImpl, readStatedParts as readStatedPartsImpl } from "./src/rules.ts";
import { checkSentences as checkSentencesImpl } from "./src/sentences.ts";
import { countsSaid as countsSaidImpl } from "./src/stated.ts";
import { wordsToCheck as wordsToCheckImpl } from "./src/untold.ts";

// ---- sentences ----

/** The sentence states a fact and cites nothing, wherever it stands, or what it cites is not in the evidence; or it
 *  cites nothing but what members wrote (`Evidence.membersWords`), and doesn't say that it is of what the team says,
 *  sought or left out, or that a member entered the amount it gives; and where these only ask (`Evidence.asked`), that
 *  the team asked or looked for it. The member ties it to evidence or removes it. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export type SentenceUnsupported = "sentence_unsupported";
/** A quotation, a date or time of day, a figure or a name the sentence states is in nothing it cites, nor, for a name,
 *  among the names any sentence may use; `said` is the first, looked for in that order. Three things are not told and
 *  so never named: a name of one ordinary capitalized word that opens a sentence; a small count written in words; and a
 *  day of the week. The number of a thing before a month ("Resolution 14 of December 2026") is a figure, and the month
 *  with its year a date: in a sentence and in what it cites alike it gives no day (`numberNamer` of `found/recognisers`). An amount is also borne out by the same number with no unit beside it, and a percentage by a value
 *  that stands alone as a whole text, in the same number or as a share of one. A figure is held with its sign; one that
 *  stands alone in parentheses, or beside which a word of a closed list of English ones says that it fell or is lacking,
 *  as in `fell by 5%`, is borne out by the same figure with a minus sign or without. A word not on the list says
 *  nothing of a figure, so the member writes the minus sign. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type SentenceFactNotCited = "sentence_fact_not_cited";
/** The sentence says other than the record holds: the claim of a finding it cites, by itself or by a leg that rests on
 *  it, denied or stated as established where it is not adopted, or a leg that cuts against a finding read as supporting
 *  it. It is told where the sentence uses the claim's own words, in any tense, though what will or would be denies
 *  nothing of what was; a denial in other words is not. Or it says that an act complied, or did not, where no determination it cites is called so by any rule, and nothing else it cites says so: told of `compliant`, `complied` and
 *  their denials, and not where the sentence says it as open, as another's word or of a later time. The refusal is
 *  final. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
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
 *  to what it cites, as a fact is: calling a statement an opinion does not carry a fact past the check. But a question
 *  that ends in its mark may ask again what was asked in a thing it cites (`Evidence.membersWords`). What is only asked
 *  there (`Evidence.asked`) bears out besides what a sentence says that the team asked or looked for, to the end of that
 *  clause: "We asked whether 12 boats left", and not "We state that 12 boats left", nor "We asked whether 12 boats left, and
 *  they did"; what a search asked, also what it says that a search didn't find: "We found no payment of $90,000", and not
 *  "Acme never paid $90,000". Nor does a question ask what it states beside. A sentence
 *  with no fault states nothing the cited evidence lacks; it is not thereby shown to be true or well argued. It
 *  reads English. Never throws. */
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export const checkSentences: (sentences: readonly Sentence[], evidence: SentenceEvidence) => readonly SentenceFault[] =
  checkSentencesImpl;
/** Takes a sentence, and returns each whole number by which it may count something in its author's own words, in
 *  figures or written out in English, with how it is said there: no date or time, span of time, amount of money or
 *  percentage, edition, nor what bears a number, as a section, a page or somebody's age; and nothing of what it
 *  quotes. Of whom or what each is a count isn't told. Never throws. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export const countsSaid: (sentence: string) => readonly { readonly said: string; readonly count: number }[] =
  countsSaidImpl;

// ---- the case document ----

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
 *  determination, its norms and the published findings it rests on; an outcome's own record; and a
 *  question of the edition before. An id in words somebody wrote names nothing. It is the one list of those fields:
 *  what a published edition is said to name, and which lines of a weekly seal are opened for it and found in it, all go
 *  by it. */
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
  /** A finding of the case, a supporting one too, has no leg that supports it and has an earned grade on some axis
   *  (`supportOf` of `slice/basis`), whatever the bar and where none is set; one whose legs' grades can't be told has
   *  none. Weak evidence is enough. No reading of a text has a measured grade of itself, so a passage counts only once
   *  a member has said that its text matches the page (`attestText` of `slice/content`). The owners have one compared so,
   *  add a leg that counts, or leave the finding out. */
  // canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
  // canon:5ptd22 — An axis with no load-bearing leg is unrated, and the answer says which legs are why
  | "finding_unsupported"
  /** A finding's stated strength is not what its facts give under the version named. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  | "strength_differs"
  /** A finding of the case, a finding a leg rests on or a calculation one rests on is not in the document, or a
   *  question has two findings in the chain. */
  // canon:fp4kz9 — What the case file holds
  | "chain_incomplete"
  /** A finding of the chain, a document or observation, or a calculation is in the document and nothing that a finding
   *  of the case is or comes to rest on reaches it. Being an item's source in the timeline is no reason by itself.
   *  A document is reached too by a determination that rests on a finding of the case, in its words here or in those that an
   *  earlier edition gave the same question, or that an outcome names: one laid
   *  before a question, left out as being about another act, giving a day, or holding the rule's words. */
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
   *  source's document that is shown to be genuine is neither: what shows it bears it out. Or something laid before a
   *  question of a rule, or that gives the day of its act, is of a document whose source is withheld and that nothing
   *  shows to be genuine. */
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
   *  occurrence or a connection names no document that holds it. Or what a duty gives as showing that its law ended, or a
   *  rule, names a document that the case does not list. */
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
   *  could find the words in it, by a leg or a rule, or one travels as the passages relied on alone and is a member's account, says its text
   *  may be had otherwise than every leg on a standard held in it that is not free does, where it holds no leg's
   *  occurrence or connection, whose duty may rest on another standard there, or is a relied-on leg's and no words of it are quoted. Or a document that a rule names travels as its fingerprint; or one laid before a question as the
   *  passages relied on. */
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
  /** A covered copy covers nothing, or one kind of thing or left-out part is listed twice. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  | "cover_unexplained"
  /** More is told of a list of private persons that wasn't public (`private_list` of `Travels`) than that it supports a
   *  finding: a leg quotes a passage of it or gives the address of a place in it, or rests on it through a standard, an occurrence or a connection, or gives
   *  it as showing that a duty's law ended; a
   *  calculation, an event of what was done, one left out of the timeline too, a rule or the words of a side of a contradiction name it; or what travels
   *  so is an observation. Or no leg that supports a finding rests on anything but such documents and
   *  standards. */
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  | "private_list_told"
  /** A document that travels as extracts of a register's rows is none this team kept, or has two of one row, one that no
   *  leg cites, or one whose register, a heading or the limit on its use is left blank, or that states the digest or
   *  the size of an answer from which a cell or a column was left out, or one of the two alone, or neither of a file that is
   *  no answer and whose address it states: of one whose document was expunged it states none of the three; or a leg cites a
   *  place in it that no extract is of, or quotes other words than that extract's cells, in their order, with marks
   *  between them and nothing else but their headings. Marks that could change a figure are none: a dash that touches a
   *  word or stands before a figure, and a comma, a colon or an apostrophe alone between two digits. */
  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  | "extract_differs"
  /** A document that holds a standard whose text is not known to be free to publish does not travel as the passages
   *  relied on, or as its fingerprint. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  | "standard_text_carried"
  /** Words of such a standard are quoted that no finding of the case relies on: by a leg of one that nothing the case
   *  holds rests on, or as a side of a contradiction, on the document itself, that no leg quotes. A rule's words are relied on by the
   *  findings of the case its determination rests on. */
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  | "standard_passage_unrelied"
  /** The title, a finding's claim or its form against an office, or a sentence, says "nonconforming", "violated",
   *  "breach" or "not met", in any form of these words, `did not meet`, `failed to conform` and `unmet` among them, of
   *  what rests on a standard that does not bind the body measured, or of which that is undetermined, and on no
   *  standard or obligation that binds. The title rests on what every relied-on finding does, and a sentence on all it
   *  cites: a document or observation it cites is every standard and obligation that a leg of the case says is held
   *  there, a calculation those held in what its inputs were read from, a determination its rules, or its norms where it has none, a harm addressed or
   *  a cure the breach it is of, a success what shows it, and the edition before another published edition. What a
   *  determination says of a norm or of what was done beside a rule rests on that one, and its act, its cause and what
   *  came of it on all of them, and what Civicsmith says there is not judged; an outcome's own words
   *  rest on what a sentence that cites it does. A sentence that cites none of these, and no finding or leg, rests on
   *  what the title does. Words that a sentence, a determination or an outcome quotes are another's and are not judged,
   *  and nor are those that what an office had to do, or did, quotes of the legs it is taken from; nor is what rests on
   *  another published edition, or on something the case does not carry, since whether what stands beneath that binds is
   *  not in the document. */
  // canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
  // canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
  | "benchmark_called_violation"
  /** A finding against an office leaves the office, or one of its parts, blank; or what was to be done, what was done,
   *  the cause or the effect is taken from no leg of the finding, or from one it does not have; or it takes what was to
   *  be done from a leg that states a benchmark, which no office had to meet. */
  // canon:wbsmnh — A finding against an office names what the office is measured against
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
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
  /** A document that a relied-on finding rests on has no timestamp, of its own or of the container that travels with it,
   *  or came from an address and has no archive's copy,
   *  and it is not said that an owner relies on it all the same, or the reason or their name is blank; or that is said
   *  of one that lacks neither, or that no relied-on finding rests on. A relied-on finding rests too on the documents of
   *  the rules stated in it. */
  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  | "self_attested_undisclosed"
  /** A leg on content states another letter for how its document was captured than the document itself does; or so does
   *  what was laid of a document before a rule's question, or a letter is given there of a member's account, which has
   *  none. */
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
   *  the case does not have; or the cause by nothing the case carries. Of what came of it the same is asked as of the
   *  cause, and of a rule: it is blank in its title, its citation, its words or what its force or binding rests on; two
   *  are of one norm and portion; one is overridden by nothing, or by a rule left blank; a question is answered, or a
   *  document left out of it, that `questions` doesn't tell, or one is told twice; one whose words are given has neither an
   *  outcome, nor rows, nor a reason of `WhyUntold`, of which nobody but the team's record can say that it is the right
   *  one; or a row is blank, or what was done there is shown by nothing. Or something is said to be left out though it
   *  points the other way (`RulesLeftOut`) than a determination that states no rule as followed or not followed, or than
   *  one that states that very rule; or it is said twice, or with the rule left blank. Or
   *  what is said of a rule's open words (`OpenWords`) is blank or said twice, a statement there is shown by nothing the
   *  case has or by the team's own acts alone, or its day is after the case was prepared. */
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  // canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
  // canon:nh6ewp — The published form of an obligation-against-act finding
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  | "determination_unsupported"
  /** Of a finding, something is wrongly said to be left out as evidence against it, or suggested against it and set aside
   *  (`LeftOutOfCase`): the case has no such finding, one of its legs rests on that very thing, it is said twice, a suggestion
   *  names nothing, or something is blank. Or an event said to be left out of the timeline stands in it, is said twice or is
   *  blank, or its source is nothing the case lists. Or, of a duty whose law the case says had ended (`ended`), nothing in the
   *  case shows it and nothing is named as left out that does; or something is so named for a leg on no such duty, on one
   *  that says what in the case shows it, or twice, or it is blank or a document of the case. That nothing more was left out
   *  only the publisher's record can say. */
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | "left_out_inconsistent"
  /** An act is found noncompliant with a norm that does not bind the office, or of which that is undetermined; what was
   *  done is not stated, and the outcome is not unclear; an unclear outcome names no question, or another names one; or
   *  a cause is given though no norm was found noncompliant. Of a rule: `worked` names another list or version than
   *  `list`; what `stands` says of its force and binding isn't what `inForce` and `binding` say, where a benchmark is
   *  one that doesn't bind or isn't known to; `worked` gives as a reason that something is unread or was removed
   *  (`held_unread`, `evidence_removed`), which no case tells; `says` is blank; or a cause or an effect is given though
   *  no rule was not followed, beside one of which no outcome is stated too, where it would tell that there was one. */
  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  // canon:nh6ewp — The published form of an obligation-against-act finding
  | "determination_overstated"
  /** An outcome is blank, is stated twice, or is shown by nothing that the case carries, or by a part it does not have; or a success is
   *  shown by the team's own acts alone. A harm addressed or a cure names a breach that no determination of the case
   *  finds; or a cure is no other determination that an act of the same office complied with the same norm and
   *  portion, or its act came before the breach by the dates of both. A breach is a rule that reads `not_followed` too,
   *  and a cure one that reads `followed` on the part that was broken or on all of the rule (`coversPart` of
   *  `found/rule-questions`). An act undone has no such breach; its words, or those of its day, are blank, a machine's
   *  that nobody checked, of two documents, or of one that the case doesn't list, that is a member's own account or that
   *  `shownBy` doesn't name; its day isn't after the last on which the act may have been (`by.act`), or the rule states
   *  none; or the same document is given twice for one breach. */
  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  | "outcome_unsupported"
  /** Something tells the hour that material from an unnamed source came in, or narrows it. A day it may have come in is
   *  any that the material's receipts, its custody, the project's record of it or a member's word for it gives, or the
   *  one as of which its author is undetermined. A time in words, or one a device put in a file's name, is by its
   *  writer's own clock, so it is judged within a day of one. A time of day in words is one by a clock, an hour, as in
   *  `at two`, or a part of the day, as in `that evening`. The fault is:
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
   *    or why it was released from a hold;
   *  - in the team's own words of what it did and chose, such a day with a time of day beside it, or a time of day
   *    where the thing told of is itself dated within a day of one: its own acts, what came of a search, what a hop of
   *    other material did, a comment, an exclusion, what a suggestion set aside says and why it was, a
   *    stake, a tie, a reason, one that a norm binds or was in force included, a set of reasons' statement, what would overturn a finding, a bias statement, what a calculation
   *    counts, its method note and what is disclosed of it, what work it accepted lacks or leaves open, why another
   *    document's author is undetermined, the publisher's words on a contradiction, the cause and the effect a determination gives, why a
   *    document was left out of a question, an
   *    outcome, and what is opened of its thinking; and in other material's title, the two written in digits as a
   *    device names a file;
   *  - a sentence that gives such a day with a time of day that nothing it cites gives: a text cited gives one where it
   *    names such a day too, or no day at all, and not where every day it names is another;
   *  - in any case, the id of a receipt, anywhere, words quoted included, since its fingerprint then gives the hour.
   *
   *  What an earlier edition stated is not judged, since it is public already. These are not judged and only a reader
   *  can: words quoted from a document, but for that id; a table's cells; what others did, in the timeline and in an
   *  act the team judged; the case's title, its questions and claims and its form against an office; another document's
   *  title in words; what was asked in a search; and a time told in any other way, as `just after lunch`, or in four
   *  digits after a day that may be its year. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  | "hour_told"
  /** A calculation of the case, relied on or not, differs or is tied to no source, one of a workbook's bindings and what
   *  recomputing it found included, whether or not that is disclosed. The owners correct it, tie it to its source or leave
   *  it out. A workbook that was not recomputed is none: the page says so. */
  // canon:v9cwcd — A calculation that differs or is tied to no source isn't published, disclosed or not
  // canon:s6dgdk — Checks other parts assign to publication run with these
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  | "calculation_not_borne_out"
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
   *  that does not travel whole. A person with neither name nor title, or with a blank one, or told of for an act, a
   *  position, a tie or an interest, or as a private party, with nothing cited for it, is one too. So is a fact about people
   *  that is blank, has no reason or names no finding that it is material to; a reason for naming somebody beside such a fact that is blank,
   *  or stands in a case that calls none material; and a contradiction that bears on no finding, a side of one that says
   *  nothing, or one acknowledged under a blank name. */
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  // canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  | "reference_unlisted"
  /** A person is named beside their race, ethnicity, sex, age or the like (`NamedPerson.beside`), and nothing cited for
   *  them is a leg that supports its finding and quotes a document's words, which a member's own account isn't. Which of
   *  those state the fact no program reads: the owner cites the passage that does, and a reader of the case sees it with
   *  the reason. */
  // canon:23w6jr — A person named for what they did is named without their race, ethnicity, sex, age or the like, unless it is material to the case and the words a finding rests on state it
  | "person_fact_not_quoted"
  /** The title, whom the case is addressed to and for what, the area of government, the words of a stake declared, what
   *  an outward act was, or the words, a reason stated or a name in what is opened of the project's thinking is empty. */
  // canon:2cw2bn — Every published work product carries the standard metadata
  // canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
  | "metadata_missing"
  /** An edition after the first does not state the one before it, or a first edition states one. */
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  | "previous_edition_missing"
  /** A statement is empty; the fault names it. What changed is asked from the second edition on. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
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
  /** A finding's claim states a quotation, a date, a figure or a name that none of its legs holds, nor what a document
   *  of one says of itself (`textsHeld` of `slice/case-document`). What can't be told of it is no fault (`wordsToCheck`).
   *  A figure that a calculation with `countsUnfound` was given or came to, and that nothing else shows, can be told,
   *  however small it is. The member concludes on a version that says what its legs show, or that has a leg that shows
   *  it; or reads the figure in again from a passage that has it. */
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  | "claim_not_shown"
  /** The same of the title, by the relied-on findings; of the publisher's words on a contradiction; or of what is said of
   *  a calculation, which is then named. The writer changes the words. */
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  // canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
  // canon:kz6rn4 — The disclosure is stated and attributed
  | "words_not_shown"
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
  /** What was left out, or the acknowledgment, was last written or confirmed before the newest edition of the case was
   *  published. It may say the same as that edition's. */
  // canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
  // canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
  | "statement_unconfirmed"
  /** The marks on a carried photo changed since its copy was made; a copy said to be of a file that held nothing to
   *  clean is of one that did; or what is stated as a sealed fingerprint, a workbook's among them, is not the one the
   *  team's secret gives. Or the own digest of an original that must be sealed, or something made from it, stands
   *  anywhere in the case: as the fingerprint of another capture or a container, such as the same document listed whole
   *  beside its copy; in the token of a timestamp, which is read for what it is over; or under a member's signed account,
   *  which is tried against it. Or a document stated by its fingerprint alone has it unsealed where it must be sealed
   *  (`Material`). */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  | "copy_outdated"
  /** No member looked, for this case, for a person's home address or telephone number in a document it carries, or in one
   *  that an archive it carries holds; or what is covered in the copy is not what members decided. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  | "home_details_unchecked"
  /** The case tells what one of its copies covers: the same address or number stands anywhere else in what it states or
   *  carries. That is in words it quotes or its own words, a title, where something of the timeline happened, a member's
   *  account, or what a calculation carries; in the address a document came from, its archived copy's or any other
   *  archive's, each read with its escapes undone; in a hop of custody, or the name of an author or a source; in a
   *  register's extract, its file's address and its name in an archive included; or in the text of another document
   *  carried. What the case gives of a document that was public doesn't count: that document stays as it prints it. Or
   *  its own words, or a member's observation or signed account that it carries, hold a telephone number, a street
   *  address or an e-mail address that no member said is an office's or a place's (`offices` of `slice/case-drafts`), nor, of
   *  an e-mail address, the jurisdiction itself, wherever it comes from. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  | "home_detail_told"
  /** Something in the case may give a person's race, ethnicity, sex, age or the like: a calculation goes by a column
   *  whose heading reads as one, and nothing that the case calls material names that calculation; or somebody is named on
   *  another basis than their position in a case that gives such facts, with no reason for naming them beside one. No
   *  owner said that it gives none. What a sentence, a caption or a quotation says, no check tells. */
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  | "person_fact_unsaid"
  /** The document names something of the record that is not published by it. What a leg rests on and states is
   *  published by it. */
  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  | "unpublished_reference"
  /** Which legs are stated to be independent evidence, or whether a finding's grounds share an origin, is not what the
   *  record gives. Said to the publisher alone, since why may name a withheld source or member. */
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  | "independence_misstated"
  /** What the case states of a published edition, its own last one or one a leg or a determination rests on, is not
   *  what was published; or of what an earlier one read of a rule (`readBefore` of `slice/case-document`). */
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
   *  out, its file, the address the file was served from or that it is gone, its line, whether it stands or a later
   *  version of it is held, or the limit on its use, one left out among them. */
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
  /** What is stated of an act and its rules is not what the record gives now: one is stated otherwise than it is, that
   *  something shows it which the case does carry included; one stated reads undetermined, or was superseded; or what is
   *  said to be left out though it points the other way (`LeftOutOfCase.rules`) isn't what comes out now. That a rule was left
   *  out otherwise is its owners' choice, and no fault. */
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  | "determination_misstated"
  /** What the case says was left out though it points the other way, but for rules, or was set aside (`LeftOutOfCase`),
   *  isn't what the record now gives: something is left unsaid, or said that isn't so. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  | "left_out_misstated"
  /** A finding's conclusion, or what it rests on, stands in a conflict of the record that isn't resolved, one that is
   *  only explained and not shown among them, with something that was connected against its claim, or against that of a
   *  finding it rests on, and that the case leaves out, whether the case names that or not. It
   *  is brought in as evidence against, the conclusion is worded anew, the finding dropped, or the conflict resolved. */
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  | "conclusion_contradicted"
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
  /** Whoever published the case hadn't confirmed, of its words as they stand, how each is marked (`textsMarked`). */
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  | "marking_unconfirmed"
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

// ---- what a case states of rules, and its members' own words ----

/** The checks of what a case states of rules, and of the words its members wrote: judged from the case document with the
 *  files of the case it names, and with what Civicsmith ships, so anyone runs them again. They need no record. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
export type StatedCheck =
  /** What is stated of a rule isn't what its list gives from its answers (`askedAgain`, `workOut`), or `says` isn't what
   *  Civicsmith says of it (`civicsmithSays`), or `part`, `questions` or `reaches` aren't what the list and the looks
   *  give; the place's profile isn't of the list's `place`; what was laid doesn't stand by its places or in their order, so that it
   *  would tell the record's; or a day is stated that the case itself doesn't bear out: of the act, of a document or of a
   *  record, one that `daysIn` of `found/rule-questions` doesn't find in the words shown for it; or, of a copy, one that
   *  isn't a day its material states, or that is given for a kind that shows more than that it was there. Words that a
   *  machine read and nobody checked bear out no day of the act or of a document, nor do a member's own account and a
   *  copy without a letter; a document that gives its own day gives that one alone. A list of a record's days begins by
   *  the first that is read there, and reaches no further than the last, nor than the day it was made or, where it gives
   *  none, than the last on which its copy may have been taken. Or words are given as a document's that are another's. Of an act undone, the words of its document's day don't give that day alone.
   *  All but the days and that is told by stating it anew (`stateRule`), what an earlier edition read left aside. */
  // canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  | "determination_overstated"
  /** The rule's words are not those of the list, nor of a printing it gives (`sameRuleText`); or a passage said to hold
   *  them doesn't; or a piece of a rule set beside what was done, or said to be open, doesn't stand in its words. */
  // canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
  | "rule_words_differ"
  /** Words given of a document are not in its text at that place; or the text holds a place that the answer doesn't give:
   *  of one that an amount was read in, a sum of money, whatever it is called (`sumsIn`), of which the answer tells
   *  nothing; of a list of a record's days, a day, one that can't be told where the list is said to be read whole, or
   *  another year than it is said to be of; of a document left out as saying nothing, where what is asked stands, but for a
   *  question that a record can answer; and
   *  of a document of one act alone, where what a question asks stands (`standsIn`); of a document of a record, where a
   *  term stands (`termStands`), or words that the list itself has it searched by; or a passage laid was cut out of its
   *  sentence (`wholeSentences`); or a document held for a day of a record names no such day, one that can't be told
   *  being that day only where its words may be for it; or what is carried as its text is no such text. A text is asked unit by unit, and joined: a place that runs over two units, which nothing
   *  laid holds whole, in a document said to be read whole, is one not given. Or words by which an act is shown undone don't
   *  stand in their document. A fault of an act undone names the document and no determination. */
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  | "answer_words_differ"
  /** The list isn't one that Civicsmith shipped, as far as is known here (`ruleListKnown`). */
  // canon:rk77wf — Before a norm's list is published, every sentence of the norm is accounted for, and a second person reads it
  | "list_not_ours"
  /** Words that a member wrote say that somebody violated, broke or failed to follow a rule, or that they followed
   *  one, or call somebody a liar or the like (`accusingUnlessGiven`): in the
   *  title, whom the case is addressed to and for what, the area, a finding's claim, falsifier or a ground's statement, a
   *  member's form of a finding against an office, a sentence however it is stated, an exclusion, what a suggestion set aside says, an AI's too, and why it
   *  was, a reason, a stake, a tie, the publisher's words on a contradiction, a
   *  comment, whoever wrote it, a calculation's terms or disclosure, an outward act, an item of the timeline,
   *  what is opened of the project's thinking but the words of a question, which says nothing, also where they stand for a conclusion that `why` says is left out, why a sum of money is another one, a bias statement printed, what a determination says the act was, was done, was the cause or came of it, why a
   *  document was left out, what a rule's force or binding rests on, how a source knows or what shows a document genuine,
   *  or an outcome; and in words quoted of a member's own account. Words in quotation marks are spared where they stand in
   *  a passage, but of such an account, or a rule's words that the case gives, and else are judged as the member's. */
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  | "words_accuse";

/** One fault: the check; the determination and the rule by their places, the question by its key and the document, each
 *  `null` where it is none's; of words that accuse, the path of their text in the document and the words; and of
 *  `rule_words_differ`, where it is a piece set beside what was done or said to be open that doesn't stand in the rule,
 *  that piece, one fault for each; else `null`. */
export type StatedFault = {
  readonly check: StatedCheck;
  readonly determination: number | null;
  readonly rule: number | null;
  readonly question: string | null;
  readonly material: Sha256Hex | null;
  readonly at: string | null;
  readonly words: string | null;
};

/** The lists and the profiles of places that a case names, each by its digest, read out of the case file; and those that
 *  are not here, by their path: not given, or refused by whoever reads such a thing here (`readList`; `validate` and
 *  `combine` of `found/jurisdictions`), as one of a later form may be. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type StatedParts = {
  readonly lists: ReadonlyMap<Sha256Hex, RuleList>;
  readonly places: ReadonlyMap<Sha256Hex, Jurisdiction>;
  readonly lacking: readonly { readonly path: string; readonly why: "not_given" | "not_read" }[];
};
/** Takes a case document and a reader of the case file's texts by their path, `null` for one not at hand, and returns the
 *  parts by which its rules are worked out again. Whoever gives a text has held it to its digest. Never throws. */
export const readStatedParts: (document: CaseDocument, text: (path: string) => string | null) => StatedParts =
  readStatedPartsImpl;

/** Takes a case document and its parts, and returns every fault of `StatedCheck` that needs no document's text, in the
 *  order `CHECKS` lists them. A rule whose list or place is lacking is not worked out, and that is no fault. Words are
 *  read by the document's language, whatever place a rule is of. Never throws. */
// canon:36t8tj — The checks before signing
export const checkStated: (document: CaseDocument, parts: StatedParts) => readonly StatedFault[] = checkStatedImpl;
/** Takes the names of the fields by which a text of a case is reached, from the document down and without its places in
 *  lists, and returns whether what stands there is a member's own words, as `words_accuse` reads them. A comment, what is
 *  opened of the project's thinking and a quotation may be another's, so of those it is `false`. It answers from one table
 *  over the type of the document: a field added to a case that holds words does not compile until it is told there whose
 *  they are. Never throws. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const isMembersText: (path: readonly string[]) => boolean = isMembersTextImpl;

/** How a text of a case is marked: a sentence as its author states it; a finding, a term or a name as fact; a reason and a
 *  recommendation as the team's own; and what a reviewer said as a comment. */
// canon:c5ryvs — A published case holds two kinds of content, each marked as what it is: what is based on facts, and opinion
export type MarkedAs = Sentence["as"] | "comment";
/** One text with how it is marked, by the path at which it stands in the document, as `StatedFault` gives one. */
export type MarkedText = { readonly at: string; readonly as: MarkedAs; readonly says: string };
/** Why a text seems to be marked wrongly. Of one that isn't marked as fact: it `states` a quotation, a date, a figure or a
 *  person whom the case names; it says or denies what a finding claims, in the claim's words; it tells a cause, or what
 *  somebody knew, wanted or hid (never asked of a reason); or a sentence of it reads as a fact: in an opinion or a comment
 *  with no word by which one judges, wishes or proposes, which "we believe" is not, or in a question that asks nothing.
 *  And of a sentence of fact, the title, a finding's
 *  claim, a ground, or the members' words on a finding, a determination, an outcome, a contradiction, an exclusion or a person, that
 *  it judges or believes in its own words, or, a sentence, asks; and of a statement on a rule's open words, that it tells
 *  what somebody knew, wanted or hid (`cause_or_motive`), or what the rule is for (`reads_as_view`), which it may only quote. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export type SeemsWhy = "states" | "says_a_finding" | "cause_or_motive" | "reads_as_fact" | "reads_as_view";
export type SeemsMismarked = MarkedText & { readonly why: readonly [SeemsWhy, ...SeemsWhy[]] };
/** Takes a case document and returns every text of its members' and its reviewers' with how it is marked, in the document's
 *  order. What was suggested and set aside, a declared bias and the project's opened thinking are left out: each stands
 *  apart as what it is. Never throws. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export const textsMarked: (document: CaseDocument) => readonly MarkedText[] = textsMarkedImpl;
/** Takes a case document and returns those of the same texts that seem to be marked wrongly. It reads English by lists of
 *  words, so it misses some and shows harmless ones: it is no check, refuses nothing, and whoever publishes the case
 *  corrects each or confirms it. Whoever shows it says that it doesn't find every claim put as an opinion. Never throws. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export const seemsMismarked: (document: CaseDocument) => readonly SeemsMismarked[] = seemsMismarkedImpl;
/** Takes one sentence outside a case, stated as anything but fact, with the people whom its text names and the claims of
 *  what it cites, and returns why it seems to be a fact, by the same lists, nothing where it doesn't; and whether it says
 *  itself that it is the writer's own view or wish ("in our view", "we ask"). For `slice/filings`. Never throws. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export const sentenceSeems: (
  sentence: { readonly as: Exclude<Sentence["as"], "fact">; readonly text: string },
  given: { readonly names: readonly string[]; readonly claims: readonly string[] },
) => { readonly why: readonly SeemsWhy[]; readonly saysItsView: boolean } = sentenceSeemsImpl;

/** How far a document's text could be searched for what an answer may have passed over: `whole`; `in_part`, a part of it
 *  being covered; `too_long`, more being asked of it than one document is given, as no honest case does; or
 *  `not_carried`, the case having no text of it. */
export type AnswerTextSearched = "whole" | "in_part" | "too_long" | "not_carried";
/** Takes a case document, its parts, a document it lists and that one's extracted text, `null` where the case carries
 *  none, and returns whether all that the rules give of it stands there and nothing asked was passed over
 *  (`answer_words_differ`; `rule_words_differ` for a rule's own words), and how far that could be told. Words of a
 *  register's row are held to its extract. The text is read once and the work is bounded, as `checkPassages`' is. Never
 *  throws. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const checkAnswerWords: (
  document: CaseDocument,
  parts: StatedParts,
  material: Sha256Hex,
  extractedText: string | null,
) => { readonly faults: readonly StatedFault[]; readonly searched: AnswerTextSearched } = checkAnswerWordsImpl;

/** Every check of `CHECKS_VERSION`. */
// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
export const CHECKS: {
  readonly document: readonly DocumentCheck[];
  readonly stated: readonly StatedCheck[];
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
 *    relied on though self-attested, the publisher's words on a contradiction, or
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
 *  sentence, the contradiction whose words are at fault, and the exclusion, of which `wordsToCheck` alone tells, each
 *  `null` where it is not that, and all of them for the title; and, of `hour_told` alone, what tells the hour. What a check finds of a
 *  document that a calculation's inputs were read from is told once, at the first leg that rests on the calculation.
 *  `calculation_not_borne_out` is told at each leg that rests on one, and names the calculation beside it. `said`, of
 *  `sentence_fact_not_cited`, `claim_not_shown` and `words_not_shown` alone and else left out: the words of the
 *  sentence, the outcome or the determination that are in nothing it cites (`SentenceFault.said`); or the first found of
 *  the claim, the title, or what is said of a contradiction or a calculation, for which it is refused. They are the case's own, and it is told of what the case gives and
 *  of nothing else that a team holds; but whoever is shown a case with words covered isn't told them. */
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
  readonly exclusion: number | null;
  readonly contradiction: number | null;
  readonly hour: HourToldBy | null;
  readonly said?: string;
};

/** Takes a case document and returns every fault its document checks find, in the order `CHECKS` lists them; none is a
 *  case that passes them. A relied-on finding's chain is judged to its whole depth. A supporting finding may stand
 *  below the bar, and an axis the bar leaves unset is never asked. Its sentences are judged by `checkSentences` over
 *  `caseEvidence`; one of the account given as the team's own reason is judged as a fact. So are the words of an
 *  outcome, and of what a determination says was asked, was done, was the cause and came of it, by all that shows them,
 *  the names the act gives among those they may use; of an act undone, by the words that show it and by the day that its
 *  document gives. What the case does not carry shows no outcome, cause or effect;
 *  where it shows what was asked or done, only that the words contradict nothing is judged, and the rest needs the
 *  record. In a statement of the case about itself, what a member wrote shows what the statement is of: a search for
 *  the scope, an exclusion for what was left out, a bias statement for the acknowledgment, and the edition before for
 *  what changed. Never throws. */
// canon:36t8tj — The checks before signing
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
export const checkCaseDocument: (document: CaseDocument) => readonly CheckFault[] = checkCaseDocumentImpl;
/** Takes a case document, and what takes whom a paper of it names as its author or its source and returns the one name of
 *  a person whom the case tells of by title alone, `null` for anybody else; and returns each leg that the case says is
 *  apart from another though both are that person's word. The document can't show it, so `independence_overstated` doesn't
 *  find it, and to say so tells who the person is: it is for the case's owners alone. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const wordOfOne: (
  document: CaseDocument,
  called: (written: string) => string | null,
) => readonly { readonly finding: string; readonly leg: number }[] = wordOfOneImpl;

/** Takes a case document and returns each thing that a claim, the title, an exclusion or words on a contradiction or a
 *  calculation state that nothing they are held to holds, where a program can't tell that it isn't so, with the text and
 *  the words: an amount rounded without saying so; a count under a hundred, but for one that stands among the figures of a
 *  calculation with `countsUnfound` beneath the claim, the title's findings or those of the contradiction, written out
 *  in words or not; an amount that may be added up or a share that
 *  may be worked out from what is held; a rule's number; an office by its common name, or a name of which its last word or
 *  its word for an office stands there; a name that another part of the case holds, though for a finding's claim not where
 *  another claim alone does; a day that is given in two places, or a quotation, a day or a figure of what a member
 *  wrote of a calculation that has no `countsUnfound`; the names of what is said of a calculation, and of a title in capitals, where any word may be
 *  one; anything in an exclusion, or in a claim with a leg on another edition. It refuses nothing: an owner is shown each,
 *  and judges it. A text with something that is refused is not among them. Never throws. */
// canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
export const wordsToCheck: (document: CaseDocument) => readonly { readonly is: HeldText; readonly says: string }[] =
  wordsToCheckImpl;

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
 *  taken from, by its digest; a calculation's input that is carried, or the readings of its identifiers; a workbook's
 *  cleaned copy; and a rule's list, or the profile of its place, by its digest, each the canonical JSON of what
 *  Civicsmith shipped. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:fp4kz9 — What the case file holds
export type CaseFileEntry =
  | { readonly is: "case_document" | "case_signature" | "complete_edition" }
  | { readonly is: "finding" | "finding_signature"; readonly finding: string }
  | { readonly is: "original" | "extracted_text" | "copy" | "material_signature"; readonly material: Sha256Hex }
  | { readonly is: "attestation" | "container"; readonly material: Sha256Hex; readonly sha256: Sha256Hex }
  | { readonly is: "calculation_input" | "workbook" | "rule_list" | "place_profile"; readonly sha256: Sha256Hex };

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
