// The contract of `slice/case-checks`: a case composed from a draft and the record, and every check a publication makes,
// judged before anyone signs. Of a case it keeps only what owners acknowledged, and nothing that it composes.
//
// Every check before a signature stands in one table (`CHECKED` of `slice/case-check-forms`), and one function here runs
// it (`judgeCase`), so an owner is told beforehand what refuses a preparation and what signing asks again. What a check
// finds is told in the words of that package. Of a document, a source, a credit or an hour it states what
// `slice/case-evidence` answers. A case prepared and held is kept by `slice/case-preparation`, which asks this package
// whether it still stands. What the published record would refuse is `slice/publication`'s to say, and is asked here
// before the first step of signing.
//
// The form of a case is `slice/case-document`'s, and the checks anybody can run on it `slice/case-judging`'s; the words
// of a draft are `slice/case-drafts`', and the copy its readers are given `slice/review-copies`'. It lives in a project's
// scope, so every act and read names the project, and the handle holds none.
//
// Rule: whose sight. A case is composed under the sight of the owner who prepares it. What they may not see is never
// put in it, and never passed over in silence: it is wanted (`in_your_sight`), by the draft's own entry and no more. But of
// a document that only a rule could bring nothing is said (rule: the rules of a case).
// What can't be read is a fault or a want, never a pass and never an empty part.
//
// Rule: who may act. A project and what is in it answer a member who has joined the project; to everyone else, an
// administrator who has not joined included, they answer as ones that do not exist. Whether a caller has joined is
// asked of authority at each call, and once more in the transaction that writes. That a caller is no owner is told to
// one who has joined alone.
//
// Rule: withheld first, consent last. Whether the source of a document is withheld is judged before anything of the
// document is stated, since it decides in which form the document stands, in what order the case lists its material,
// and which instants are stated by their day alone. Whether what a case shows of a source has their consent or is
// public, and whether a withdrawal waits (`attributionOf` and `withdrawalsWaiting` of `intake/sources`), is asked again
// last, after everything that waits, in the turn that answers, so that no withdrawal is outrun.
//
// Rule: the rules of a case. A case states something of a rule only where its owners put it into the case, act by act and
// rule by rule; what is said of one follows from the evidence, whole. One prepared goes by the choice it was prepared
// with. A rule left out that points the other way than one that is stated is judged in the rounds as well, and its papers
// are only judged: they are never carried, and wanted of nobody. Each is judged as it would be were the rule put in, so
// one of which only passages might go, or of which that can't be told, holds that rule back, and no other. What the owners
// say of a rule's open words (`DraftOpen` of `slice/case-drafts`) stands beside it where the case gives its words, brings no
// paper, and is judged like the case's sentences; that a case prepared says it otherwise than the draft does now is no fault.
//
// What a case states of a rule and which documents it carries turn on each other. So before
// it is composed that is settled, in rounds that state nothing and tell nobody anything:
//
// | A round | Then |
// |---|---|
// | reaches every document that an outcome could be worked out from (`couldBring`), and those asked about in any round before, but what is held back from every rule | asks what each rule needs of them (`settles`) |
// | held something more back, or was asked of a document that no round had reached | another round |
// | did neither | the case is composed with what the statements name (`brings`), and nothing else of these |
// | couldn't be told (`settles` answers `null`) | no more: the part `determinations` is unread, nothing is brought, and the case waits |
//
// Held back in one round, a document is so in all after it, so the rounds end by themselves, and no count ends them. One
// that no round reached yet may go meanwhile, so that nothing is held back for want of it; the round after judges it. Of
// the case composed `settles` is asked again, by what the rounds found of each document, since a case doesn't reach what
// is only judged; and the copy of each covered document is searched for what an answer doesn't give
// (`checkAnswerWords`): where that holds something back, the rounds go on; where it comes to anything else than what was
// settled, something moved, and all begins anew, at most as often as for a source that moved. Then the part
// `determinations` is unread, and the case waits.
//
// Whether a standard that a leg names, or the portion of it that the leg is on, binds the body is told by the same: read by
// what counts in the project, and told only where what may go leads to the same. An event behind it goes by the papers by
// which it was known as it was named there (`eventBehind` of `slice/norm-answers`), so that neither an event joined into
// it since nor a later paper of another project takes away what this one had. Its papers are judged in the rounds. Where the finding's determinations are of
// that office alone, and what may go gives the day of each act (`acted` of `DeterminationsForCases`), it is read on every
// day on which it may turn for one of these acts, and told as of them alone: where it isn't the same on each, or can't be
// told, it is undetermined, whatever holds today. Else it is read on the day the case is prepared, which it names, and on
// which hardly any record shows still what an office is part of. Of the grounds looked at only those that make the answer
// are given.
//
// An event that the draft leaves out of the timeline, or that a sentence cites, is the one that it is now, though it was
// joined to another since; but of one of which the project had no paper left by then, each removed or withdrawn, the draft
// says nothing, and what it was joined to is told as if nothing had been kept of it.
//
// A document is held back from every rule where `cannotCarry` says why; where it was deleted for cause from what is
// public (`unlawfulOver`), and no finding needs it; where its source is withheld and the case comes not to carry it, since
// it would then rest on somebody unnamed and not say so; and, over what these leave, since how much of a text goes along
// is counted over all that does, where only passages of it may go (`not_included`), but for one that only holds a rule's own
// words or is only judged. From one rule alone it is held back where something in it is covered and words that the rule
// reads there can't be given as they travel, where its copy gives other places than the answer, or where the words that
// travel come to another outcome or to none: then each covered document of that rule. One that is only wanted, or whose
// copy isn't made yet, is held back from none, and the case waits for it; one only judged, of which nothing is wanted,
// that can't be read just now leaves the part `determinations` unread.
//
// So of a rule either everything that its outcome was worked out from is in the case, and how it stood rests on papers that
// could be, or no outcome is stated of it, and one of four kinds of reason is (`WhyUntold`). What was held back and nothing
// else needs is in no part, file or list, moves no day, and is wanted of nobody. Whoever prepares the case, what it says of a rule is the same: a document out of their
// sight is one that may not go, and they aren't told of it.
//
// Rule: asked once. Each calculation is read once for a call and once for the record, and handed on, until anything is
// written (`onceInCall` of `kernel/ops`). What turns on the time of day isn't kept.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`), what the
// caller needs to mend what they sent: which place given is at fault, from 0 (`place`), and of a text over its limit
// its `size` and the `bound`; and it passes on what a package beneath told as it refused, the bound a passage lies
// `outside` among it. It tells only what the caller sent or may see. A fault, a want or a notice that would tell of a
// person, a source or a tie is told to owners alone, and none says who a source or an unnamed member is,
// why a timestamp may not be shown, or that a member has left.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ActNamed, ListPart, Numbered, OutcomeKind, WordsRead } from "@civicsmith/found-rule-questions";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type { Gathering } from "@civicsmith/intake-gathering";
import type { Sources } from "@civicsmith/intake-sources";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { QuotedGone, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  ContributeReader,
  CounselMatterReader,
  CoverReader,
  HiddenReader,
  JoinedReader,
  NotAnOwner,
  NotASession,
  OwnMatterReader,
  PositionReader,
  ProjectReader,
  StakeReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { TeamReader } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { Bar, LegTarget } from "@civicsmith/slice-basis";
import type { Bias } from "@civicsmith/slice-bias";
import type {
  Acknowledged,
  ActFits,
  CannotGo,
  CaseFault,
  CaseNotice,
  CaseWant,
  ConcernsShown,
  DocumentShown,
  FindingWeighed,
  MovedCause,
  RuleMovement,
  RuleNotGiven,
  RuleOf,
  RuleUnstated,
  Waiting,
} from "@civicsmith/slice-case-check-forms";
import type {
  CaseDetermination,
  CaseDocument,
  CaseOutcome,
  CaseTooLarge,
  MachineDraft,
  RulesLeftOut,
  ShownBy,
} from "@civicsmith/slice-case-document";
import type { CaseDraftId, CaseDrafts, DraftAside, DraftPublished, DraftUnknown } from "@civicsmith/slice-case-drafts";
import type {
  DemandKindUnlisted,
  DraftHere,
  DraftNamed,
  EvidencePins,
  Evidencing,
  FileBehind,
  NothingThere,
  OwnerRefused,
  ProjectUnknown,
  RuleEvidence,
  RuleEvidenceReader,
  ShownMoved,
  TextMalformed,
} from "@civicsmith/slice-case-evidence";
import type {
  AcceptedWork,
  CaseMoment,
  Credit,
  OutwardAct,
  RiskTier,
  RuleNamed,
  WhyNoneStated,
} from "@civicsmith/slice-case-facts";
import type { Citing } from "@civicsmith/slice-citing";
import type { Contents, PieceNamed } from "@civicsmith/slice-content";
import type { Contradictions } from "@civicsmith/slice-contradiction";
import type { DocketDocuments } from "@civicsmith/slice-docket-documents";
import type { DocketSigning } from "@civicsmith/slice-docket-signing";
import type { ImportedFindingRef, Importing } from "@civicsmith/slice-import";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { Looks } from "@civicsmith/slice-looks";
import type { Network } from "@civicsmith/slice-network";
import type { NormAnswers } from "@civicsmith/slice-norm-answers";
import type { OpenedTo, ProjectStances } from "@civicsmith/slice-project-stances";
import type { EditionRef, PublicDocket } from "@civicsmith/slice-public-docket";
import type { PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Registers } from "@civicsmith/slice-registers";
import type { Renditions } from "@civicsmith/slice-renditions";
import type { Composed, DemandKindReader, DraftWhole, ReviewCopies, WayWent } from "@civicsmith/slice-review-copies";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Calendar } from "@civicsmith/substrate-calendar";
import type { Entities, EntityId } from "@civicsmith/substrate-entities";
import type { LikeCases } from "@civicsmith/substrate-like-cases";
import type { Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Standards } from "@civicsmith/substrate-standards";
import type { Ties } from "@civicsmith/substrate-ties";
import type { Time } from "@civicsmith/substrate-time";
import {
  acknowledgedAfter as acknowledgedAfterImpl,
  caseWasPublished as caseWasPublishedImpl,
  tellOutcomes as tellOutcomesImpl,
} from "./src/closing.ts";
import { composeCase as composeCaseImpl } from "./src/compose.ts";
import {
  acknowledgeForCase as acknowledgeForCaseImpl,
  CASE_CHECKS_PACKAGE as CASE_CHECKS_PACKAGE_IMPL,
  expungeFromChecks as expungeFromChecksImpl,
} from "./src/declare.ts";
import { judgeCase as judgeCaseImpl } from "./src/judge.ts";
import { whatMoved as whatMovedImpl } from "./src/moved.ts";
import { judgeCaseNow as judgeCaseNowImpl } from "./src/now.ts";
import {
  CASE_CHECKS_READINGS as CASE_CHECKS_READINGS_IMPL,
  caseChecksRebuild as caseChecksRebuildImpl,
} from "./src/readings.ts";
import { checksExpungedUnderHold as checksExpungedUnderHoldImpl } from "./src/removing.ts";
import {
  caseStates as caseStatesImpl,
  claimsOf as claimsOfImpl,
  maySeeCase as maySeeCaseImpl,
  seenOfCase as seenOfCaseImpl,
} from "./src/seen.ts";
import { startCaseChecks as startCaseChecksImpl } from "./src/start.ts";
import {
  registerDeterminations as registerDeterminationsImpl,
  registerDraftCheck as registerDraftCheckImpl,
  registerOutwardActs as registerOutwardActsImpl,
} from "./src/state.ts";
import { whatWent as whatWentImpl } from "./src/went.ts";

// ---- starting ----

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** What this package declares to the store and to ops: its name, a project's scope, its tables and its dependencies.
 *  What owners acknowledged, with their reasons, that something was expunged, and which outcomes are still to be told
 *  as published are exported. The secrets by which `AsShown` of `slice/case-evidence` is made never are. None of its
 *  tables is a source's, and none holds a case or any part of one. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_CHECKS_PACKAGE: PackageDeclaration<ProjectScope> = CASE_CHECKS_PACKAGE_IMPL;

/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_CHECKS_READINGS: OwnerReadings = CASE_CHECKS_READINGS_IMPL;

/** The handle of this package, given by the composition root to `slice/case-preparation`, to the two packages that fill
 *  its slots, and to whoever reads a feed here. */
export type Checking = Branded<object, "Checking">;

/** What this package is given at startup: its store handle, which names no project yet; its hold on ops; the handles
 *  of the packages a case is composed from and judged by; authority's readers; the team's slug; the team's
 *  jurisdiction, by whose calendar and zone the days of the world are read; the kinds of lawful demand; the context
 *  over the whole record, by which `mayShow` of the composer asks what no caller asks; the clock and the randomness.
 *  An instant that would tell of an unnamed source is never read in that zone (`momentOf` of `slice/case-evidence`). */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseChecksStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly evidencing: Evidencing;
  readonly caseDrafts: CaseDrafts;
  readonly copies: ReviewCopies;
  readonly docketSigning: DocketSigning;
  readonly docketDocuments: DocketDocuments;
  readonly docket: PublicDocket;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly stances: ProjectStances;
  readonly answers: NormAnswers;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly citing: Citing;
  readonly contradictions: Contradictions;
  readonly importing: Importing;
  readonly registers: Registers;
  readonly network: Network;
  readonly bias: Bias;
  readonly looks: Looks;
  readonly contents: Contents;
  readonly renditions: Renditions;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly sources: Sources;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly ties: Ties;
  readonly time: Time;
  readonly money: Money;
  readonly analysis: Analysis;
  readonly likeCases: LikeCases;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly standards: Standards;
  readonly calendar: Calendar;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly cover: CoverReader;
  readonly position: PositionReader;
  readonly counselMatter: CounselMatterReader;
  readonly ownMatter: OwnMatterReader;
  readonly owners: ProjectReader;
  readonly joined: JoinedReader;
  readonly hidden: HiddenReader;
  readonly stake: StakeReader;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; gives `slice/review-copies` its composer (`registerDraftComposer`), by which a
 *  review copy shows the evidence of a draft and what is missing from it, and `slice/docket-signing` what a case signed
 *  today would have to disclose (`registerLateDisclosures`, in the codes of `LateDisclosureCode`), `slice/docket-documents` what a
 *  document holds of a standard that is sold (`registerSoldTexts`), by the judgment a case is held to, and
 *  `substrate/norms` what tells of documents' texts (`registerTextsRead`); provides every op below; and returns the
 *  handle, or refuses. Called once, by the composition root, after `startCaseEvidence` of `slice/case-evidence`. It has
 *  no consumer.
 *
 *  The composer composes by `composeCase` and judges by `judgeCase`, all of it. It gives each thing wanted as the check
 *  it would fail (`WANTED_AS`, `UNREAD_AS` of `slice/case-check-forms`), and each fault and want with who may be told it
 *  (`told`). A member who has not said how they would be named is credited to the team in a copy, which names nobody,
 *  and the case is said to lack it. What a copy rested on it answers for by itself (`stands`, `sees`, `mayShow` of
 *  `DraftComposer`), waiting for nothing: what it can't tell may not be shown.
 *
 *  What a published case would have to disclose is told by a key that is the same each time, the code with the ids of
 *  the finding, the leg and the thing; and as `null`, never as nothing, where any part of it can't be told. Each outcome
 *  and each act that the record bears out is told too (`outcome_borne_out`), whatever the docket says: by its `of`, which
 *  the other ways of the same thing share, the docket takes it up only where its last word on that says otherwise. An
 *  act's has the edition in it, since a later edition states the same act anew. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export const startCaseChecks: (
  start: CaseChecksStart,
) => Outcome<
  Checking,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaseChecksImpl;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: the feed goes on past
 *  the last position given, and new secrets are drawn, so nothing shown before can be acknowledged by it. An
 *  acknowledgment that came with the copy stands while its thing does. The composition root registers it with the
 *  package that puts a copy back. */
export const caseChecksRebuild: (checking: Checking) => OwnerRebuild = caseChecksRebuildImpl;

// ---- what an owner acknowledges ----

/** Nobody asked again for what confirms the document's capture since this draft came to rest on it: it is asked for
 *  first (`readyEvidence` of `slice/case-evidence`), and acknowledged only if it is still missing. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export type NotAskedAgain = "not_asked_again";

/** Takes one thing the case may carry only where an owner says that they know of it, as `checkCase` of
 *  `slice/case-preparation` showed it, and records that this owner acknowledged it, and when:
 *  - a conflict in the record that bears on a finding, which the case then states with who acknowledged it. The
 *    publisher's words on it, if any, are the draft's. So too, by its `EndUnshown` and without any such words, that
 *    something not open to all the project tells otherwise whether, or when, the law behind a cited duty had ended,
 *    or, by its `RuleUnshown`, whether a rule that the case speaks of was in force or bound the office, or when an act
 *    or an event was, or that it took place;
 *  - a document a relied-on finding rests on of whose capture the case can't show all that would confirm it (`Lacking`
 *    of `slice/case-evidence`), with why the case relies on it all the same, which it states for good, so a reason that
 *    begins with a web address is `text_malformed`. The case marks it "self-attested only". A capture a named member
 *    made is one like any other. It is taken only once that was asked for again (`readyEvidence`); a timestamp that
 *    waits for a day to end counts as asked, and so does an archive's copy nobody had asked for. A timestamp over the
 *    archive file that the document was cut from is enough where that file goes with the case, and nothing where it
 *    doesn't, as where another file of it holds the text of a standard that is sold;
 *  - in a member's own matter, that nothing in the case as it was shown is about a private person the matter concerns.
 *
 *  Or takes `personFacts`: that what was found (`PersonFactFound` of `slice/case-check-forms`) and the case's own words
 *  give nobody's race, ethnicity, sex, age or the like but as the case calls it material and says why.
 *  Or takes `marking`: that this owner read how each part of the case is marked, as fact or as an opinion, a question, a
 *  reason or a comment, and that it is right. It is the word of whoever prepares the case: another owner's neither serves
 *  nor takes its place, and it says nothing of a case already prepared, whose text is fixed.
 *
 *  It holds for this draft while the thing stands as it was shown, and ends when that moves. What came since by asking
 *  again ends no acknowledgment of a case already prepared, which states what it could show then. Acknowledged again,
 *  the later stands. It is no confirmation of anything, and nothing is acknowledged by default or all at once. Admitted
 *  to a session of an owner. Rung: reasoned. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:kz6rn4 — The disclosure is stated and attributed
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
// canon:jcf09z — A named member's own capture may still carry a case, with a stated reason
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export const acknowledgeForCase: Op<
  DraftNamed & {
    readonly shown: string;
    readonly of:
      | { readonly conflict: string; readonly finding: string }
      | { readonly selfAttested: string; readonly reason: string }
      | { readonly ownMatter: true }
      | { readonly personFacts: true }
      | { readonly marking: true };
  },
  Acknowledged,
  OwnerRefused | DraftPublished | DraftAside | ShownMoved | NotAskedAgain | TextMalformed,
  "authored"
> = acknowledgeForCaseImpl;

// ---- composing it ----

// What a case rests on (`CasePins`) keeps for each cause what will tell that it moved (`MoveTold` of
// `slice/case-check-forms`): a feed's position, read before anything is composed, so that nothing slips between; the act
// by which a thing came to stand so; or how it stood.

/** What a case rests on, as it was composed: of each cause in `CHECKED` of `slice/case-check-forms`, the feed's
 *  position, the act or how the thing stood; every id it reaches; the rules that its owners put into it, and those it names as left out; each document held back from a rule, and each that was
 *  judged and may go but that the case doesn't carry, as what shows how a rule stood, whether a standard binds or when the act was: by its id, which
 *  is all that is kept of one that the case doesn't state; each side its findings hold; and who prepared it. It is given with the case and kept by `slice/case-preparation`, which reads nothing in it; what the case rests on of
 *  its evidence stands beside it (`EvidencePins` of `slice/case-evidence`). It holds no words, no name and no source. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type CasePins = Branded<JsonValue, "CasePins">;

/** What a case is composed from: the draft whole; how far the rest of the project's thinking would be opened; the case
 *  and edition it is to be, `null` while a new case has no id; the work under which the owner attested their ties
 *  (`attestTies` of `substrate/organisations`), `null` for not yet; and the instant it is prepared, which its caller
 *  reads before it is composed. */
export type CaseAsked = {
  readonly draft: DraftWhole;
  readonly opens: OpenedTo;
  readonly as: EditionRef | null;
  readonly attested: Id<string> | null;
  readonly at: Instant;
};

/** A case composed: the document and its text, as it would be signed, both `null` where a part can't be stated; the
 *  evidence in the form a review copy takes, what is not yet said left open; what it gives `thinkingOf`, by the
 *  record's own digest: every document and observation whose source it withholds, each once, however far the project's
 *  thinking would be opened; the draft's cites resolved; the entries of findings the caller can't see; everything
 *  wanted; the files it would carry; the calculations whose method notes it would publish, with who wrote each; and
 *  what it all rests on. */
export type CaseComposed = Pick<Composed, "evidence" | "cites" | "absent"> & {
  readonly asked: CaseAsked;
  readonly document: CaseDocument | null;
  readonly text: string | null;
  readonly wants: readonly CaseWant[];
  readonly withheld: readonly Sha256Hex[];
  readonly files: readonly FileBehind[];
  readonly notes: readonly { readonly calculation: Id<"CALC">; readonly by: Actor }[];
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
};

/** Takes the handle, the context of a member's session and what a case is composed from, and composes it, or refuses.
 *  It reads every feed's position first, then what the case reaches (`reachOf` of `slice/case-evidence`), its material
 *  (`materialOf`) and its credits (`creditOf`), and the rest from its owners. It writes nothing, draws no id and asks no
 *  outside service; but the first time a project is asked of, its secret is drawn, by which what is shown is known
 *  again (`AsShown`).
 *
 *  It is judged in that member's sight: of a finding they may not see in full it states nothing and wants
 *  `in_your_sight`. It waits for the project's stances, the chains, the copies, other teams' work, conflicts, a
 *  register's rows and what was determined; and asks last what each source may be shown for. While a new case has no
 *  id, or the owner has not attested, the text is composed as though it had one and they had, and says so to nobody but
 *  by `asked`.
 *
 *  What its rules bring is settled before anything is composed (rule: the rules of a case). No finding is stated as one
 *  against an office: that is told by what Civicsmith states (`againstOfficeStated` of `slice/case-document`).
 *
 *  A register's row is stated by `extractOf` of `slice/registers`. The address its file was served from is stated as
 *  `null` where the record no longer tells it, the document it was read from having been cut back or expunged, and
 *  never where the record still does; `extract_misstated` judges by the same. An instant is stated through `momentOf`.
 *  What is opened of the project's thinking comes from `thinkingOf` of `slice/project-stances`, which is given what the
 *  case withholds by the record's own digests, never the sealed ones. A bias statement's subject is stated by its name.
 */
// canon:1xppq4 — Case
// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const composeCase: (
  checking: Checking,
  ctx: CallContext,
  asked: CaseAsked,
) => Promise<Outcome<CaseComposed, NotASession | DraftUnknown | DraftPublished | DraftAside | CaseTooLarge>> =
  composeCaseImpl;

// ---- judging it ----

/** A case as it was prepared, for judging again: its draft, its text, the case and edition it is, how far the project
 *  would be opened, what it rests on, and when it was prepared. */
export type CaseKept = {
  readonly draft: DraftHere;
  readonly text: string;
  readonly as: EditionRef;
  readonly opens: OpenedTo;
  readonly pins: CasePins;
  readonly evidencePins: readonly EvidencePins[];
  readonly at: Instant;
};

/** A case judged: whether it may be published as it stands, but for the owner's word on their ties; `foreseen`, whether
 *  the published record was asked all that it would refuse, `false` while something wanted leaves no text to ask it of;
 *  every fault, those of the document in the order `CHECKS` lists them and then those of the record; everything wanted;
 *  everything the owner is shown; each document; the project's bar, `null` for none, and each finding against it; and
 *  whom it concerns. */
export type CaseJudged = {
  readonly ready: boolean;
  readonly foreseen: boolean;
  readonly faults: readonly CaseFault[];
  readonly wants: readonly CaseWant[];
  readonly notices: readonly CaseNotice[];
  readonly documents: readonly DocumentShown[];
  readonly bar: Bar | null;
  readonly findings: readonly FindingWeighed[];
  readonly concerns: readonly ConcernsShown[];
};

/** Takes the handle, the context of the member who prepares or prepared a case, in their session, and the case,
 *  composed just now or kept, and runs every check of `CHECKED` (`slice/case-check-forms`) and of the document over
 *  it, those of what it states of rules among them (`checkStated`, by the files that `ruleFiles` of `slice/publication`
 *  gives, and `checkAnswerWords`, by the text that each document travels with), answering all of it and not the first
 *  fault. Where a list or a profile it names is shipped no more, that is `determination_misstated`, and nothing is worked
 *  out by another. One composed is judged over what it was composed from; one kept is
 *  read anew, by the findings and versions it pins, whatever its draft says by now but for the basis of each person it
 *  names, and each check as of now or as of when it was prepared, as the table has it.
 *
 *  It asks the published record what it would refuse (`foreseeEdition` of `slice/publication`) and gives each as
 *  `not_publishable`; but for a new case that it has no id yet. That takes a text; a deletion waits for none:
 *  `unlawfulOver` of `slice/public-docket` is asked of all that a case reaches, and each is told once. A check that
 *  throws, or whose thing can't be read, is that check's fault or want. Of a case composed that something wanted leaves
 *  without a document, it judges the parts that could be stated. It writes no more than `composeCase` does, and waits,
 *  so `judgeCaseNow` is asked in the turn that writes. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:8ghvb1 — Undetermined is a first-class answer
export const judgeCase: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
) => Promise<Outcome<CaseJudged, NotASession | DraftUnknown>> = judgeCaseImpl;

/** How far everything that moved was dealt with for one prepared case, over all feeds; opaque. */
export type MovedMark = Branded<JsonValue, "MovedMark">;

/** What moved for a prepared case: every cause found; the findings concerned; `untold`, whether something could not be
 *  read, or moved in a way whose bearing on the case only its preparer's own session can work out; `expunged`, whether
 *  something the case states or quotes was removed for good, a comment's words or a reader's name too, so that its text
 *  is given to nobody; `rules`, which of what `determination_changed` stands for it was and of which act, each once, left
 *  out where nothing more is known; and how far this look went. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CaseMoved = {
  readonly causes: readonly MovedCause[];
  readonly findings: readonly QuestionId[];
  readonly untold: boolean;
  readonly expunged: boolean;
  readonly rules?: readonly RuleMovement[];
  readonly mark: MovedMark;
};

/** Takes the handle, a prepared case and how far it was dealt with before (`null` for as it was prepared), and returns
 *  at once, asking no caller and waiting for nothing, what moved since. Of the evidence it asks `evidenceStill` of
 *  `slice/case-evidence`, with no context, beside the feeds: what that tells of a source is `source_lapsed`; of a
 *  copy, or of what is covered or left out, `copy_lapsed`; of the rest the cause of the same name. It asks
 *  `foreseeEdition` for the preparer, by `FORESEEN_VOIDS` of `slice/case-check-forms`; and, in the sight of the project
 *  itself, what is held and was suggested against the claims of the case (`left_out_changed`). Where the words of a
 *  suggestion that the case gives can't be found any more it is `expunged` too, though that may be as somebody connected
 *  it since. A list or a profile it names that is
 *  shipped no more (`ruleFiles`) is `determination_changed`.
 *
 *  An entry of a feed that names something the case states is a cause, without comparing whether it reads the same
 *  again. Eight don't say so much:
 *  - *Who gave a document may be told otherwise* (`sources`), after the position of the mark: a cause where the case
 *    shows or withholds its source; of any other document it is `untold`.
 *  - *A conflict changed:* a cause where the case states it, or where it is a duty not resolved or one held irreconcilable
 *    and a finding of the case holds one of its sides; `untold` where a side stands in a document that a leg cites, at
 *    another place, so that only `conflictsToDisclose` tells whether it bears. One that only a run over a hidden
 *    project has judged is in no feed, and signing refuses no case for it. That something not open to all the project
 *    tells a cited duty otherwise (`EndUnshown`), or a rule, an act or an event (`RuleUnshown`), is in no feed either:
 *    of any but a duty `conflict_moved` once it is told otherwise and wasn't as the case was composed, or is no more; of a duty
 *    `conflict_moved` once nothing tells its law or its day otherwise any more, and `untold` at any other change of that,
 *    since such a conflict may have come to be. Of what a finding beneath the case's own cites that is told to nobody, as
 *    the case discloses no conflict of it.
 *  - *What moved a finding of the case by something that the project's own sight doesn't see* (`questions`): a paper that
 *    gives an event another day, one by which an event was held that was withdrawn as a mistake or brought back, or an act
 *    on a leg, a subject or a question beneath: it is a cause to nobody, and `untold`, as is a subject untied, or a flag cleared since, of which nothing tells by what it was; and nothing where
 *    it is an event of which the case keeps how it stood, which is asked as above.
 *  - *What was recorded of a standard that the project's own sight doesn't see:* nothing, since whether it makes a
 *    difference is asked so; `untold` where it is a norm whose text the case may have. And of a calculation that the project
 *    reads, only how it stands by that sight is asked: that something else moved it is told to nobody. Nor is a line
 *    between bodies that this sight doesn't see, or that leads from no body whose law a leg names.
 *  - *Something of a document held back from a rule* (any feed, by its id, or by that of what it came in): `untold`,
 *    since the case might state more now.
 *    It is never a cause, nor `expunged`: the case says nothing of that document.
 *  - *Something of a document that was judged and may go, and that the case doesn't carry* (any feed, alike):
 *    `untold` too, since an outcome may rest on what can go no more, as where one is found to hold a text that is sold
 *    while the case names a rule as left out; and `determination_changed` where it was itself
 *    removed, is out of use, was limited to projects or was deleted for cause from what is public since; `expunged` with it where it was removed and the case gives
 *    words of it, as a rule's own.
 *  - *A document or a rule that the case names only as left out,* or that a suggestion whose words it gives may quote:
 *    `left_out_changed` and `expunged` where it was removed, and `untold` of anything else a feed says of it.
 *  - *A determination* that waits for a held case to be published is no change (`DeterminationsForCases`).
 *
 *  What moved so is settled by `judgeCase` in the preparer's own session: once that finds the case whole, what an answer
 *  given before it began had marked is dealt with, and is `untold` no more. A text of a form or a method this program no
 *  longer writes is `check_fails`, and so is one of which the published record refuses since what it states of a rule or
 *  what a member's own words say. Internal: it applies no sight. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:8ghvb1 — Undetermined is a first-class answer
export const whatMoved: (checking: Checking, of: CaseKept, after: MovedMark | null) => CaseMoved = whatMovedImpl;

/** Takes the handle and a prepared case, and returns at once how what it states or quotes went that was removed for good
 *  since, each document, observation, question, imported edition and register's file, and what its own project alone
 *  holds: the way that its text goes (`WayWent`), `null` where it can't be told whether anything did. It needs no text,
 *  so it tells of a case whose text is locked too. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const whatWent: (
  checking: Checking,
  of: Pick<CaseKept, "draft" | "pins" | "opens" | "evidencePins" | "at">,
) => WayWent | null = whatWentImpl;

/** Takes the handle, the context of the member who prepares or prepared a case, in their session, the case and how far
 *  it was dealt with before, and answers at once, waiting for nothing: every fault of the checks that the last look
 *  asks (`CheckedLine.last`), and what moved. It is asked in the transaction that records a case, and last of all in
 *  the turn in which one becomes public.
 *
 *  It asks the published record as `judgeCase` does, `whatMoved`, and, last, `evidenceStill` of `slice/case-evidence`
 *  with that context, in one turn (rule: withheld first, consent last). Of a text that fails the document's own checks,
 *  of which the published record is asked nothing, each of those is a fault; and of a case without a text it is
 *  `untold` that the record would take it. That whoever prepared it declared or withdrew a tie to anybody it concerns
 *  is told here and by `judgeCase` alone (`tie_undisclosed`), since only their own session may ask. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const judgeCaseNow: (
  checking: Checking,
  ctx: CallContext,
  of: CaseComposed | CaseKept,
  after: MovedMark | null,
) => { readonly faults: readonly CaseFault[]; readonly moved: CaseMoved } = judgeCaseNowImpl;

/** Takes the handle, the call's context and what a prepared case rests on, and returns which of its findings the call
 *  may see, which it states beneath them, with the version of each, and whether it rests on anything the call may not, and
 *  no more of that. What the case doesn't carry, held back
 *  from a rule or only judged, isn't asked after. It answers at once. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seenOfCase: (
  checking: Checking,
  ctx: CallContext,
  pins: CasePins,
) => {
  readonly findings: readonly QuestionId[];
  readonly beneath: readonly { readonly finding: QuestionId; readonly version: string }[];
  readonly unseen: boolean;
} = seenOfCaseImpl;

/** Takes what a prepared case rests on, and returns each finding whose claim the case states, its own and those beneath
 *  them, with the version it pins: what is suggested against one of these is suggested against a claim of the case. It
 *  answers at once. Internal: it applies no sight. */
// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const claimsOf: (
  pins: CasePins,
) => readonly { readonly question: QuestionId; readonly version: string }[] | null = claimsOfImpl;

/** Takes the handle, a member and what a prepared case rests on, and returns whether that member may see all of it, with
 *  no call of theirs, by the projects they have joined, as `whatMoved` asks it of whoever prepared a case; `null` where
 *  that can't be told. What the packages of acts and determinations keep is judged by a member's own call alone
 *  (`seenOfCase`): so of a case that states any of it, `false` where something else is out of their sight, else `null`.
 *  Internal: it applies no sight of whoever asks. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const maySeeCase: (checking: Checking, member: Actor, pins: CasePins) => boolean | null = maySeeCaseImpl;

/** Takes the handle, what a prepared case rests on and documents, and returns whether it states any of them, or one
 *  stands behind what it states, or shows how a rule stood or when the act was though the case doesn't carry it; `null`
 *  where that can't be told. One that was held back from every rule it states nothing by. Internal: it applies no
 *  sight. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const caseStates: (checking: Checking, pins: CasePins, documents: readonly Id<string>[]) => boolean | null =
  caseStatesImpl;

// ---- once it is published ----

/** Takes the handle, the open transaction in which `slice/case-preparation` closes a published case, in that project's
 *  scope, the draft, the edition and what the case rested on, and in that one commit ends every acknowledgment given
 *  for the draft and writes which outcomes the edition states, to be told (`tellOutcomes`). A second call for the same
 *  edition changes nothing. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:rmtktn — The consequences of a change are written before the record of the change
export const caseWasPublished: (
  checking: Checking,
  tx: Transaction,
  draft: DraftHere,
  as: EditionRef,
  pins: CasePins,
) => void = caseWasPublishedImpl;

/** Takes the handle and a project, tells `slice/success-records` of every outcome of a published edition it hasn't been
 *  told of (`published` of `DeterminationsForCases`), and returns whether none is left. `slice/case-preparation` calls
 *  it right after the commit that closed the case, and its consumer again until none is left. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const tellOutcomes: (checking: Checking, project: Id<string>) => boolean = tellOutcomesImpl;

// ---- removing what may not be held ----

/** A position in one of this package's feeds, of one project. Positions only increase. */
export type ChecksPosition = Branded<number, "ChecksPosition">;

/** Takes a project, the documents that an owner of it relied on though nothing confirmed them, each in its draft, the
 *  ground and why, and removes for good the reasons given (`acknowledgeForCase`), leaving that it was done, on what
 *  ground, by whom and when; and answers how many. Without its reason an acknowledgment counts as none, and a prepared
 *  case that quoted it is void. A published edition does not change by it. The act's own reason can't be cut later, so
 *  one that begins with a web address is `text_malformed`. Under a litigation hold on the project, or on any case of
 *  it, the confidential ground waits, and the other three go on. Admitted to a session of an owner. Rung: terminal; it
 *  asks for the password, and can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromChecks: Op<
  {
    readonly project: string;
    readonly places: readonly { readonly draft: string; readonly document: string }[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: number },
  | ArgumentsMalformed
  | NotASession
  | ProjectUnknown
  | NotAnOwner
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromChecksImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the expungings
 *  there that went on while a litigation hold covered the project or any case of it, or could not be asked, in order,
 *  for the package that keeps the holds: on what ground, by whom and when, and what the hold was asked of (`over`: the
 *  project, whose hold covers all that is here, as one on any case of it does), by which its placers are found; and
 *  never what went. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const checksExpungedUnderHold: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: ChecksPosition;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: ChecksPosition | null;
} = checksExpungedUnderHoldImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns for which
 *  drafts an owner acknowledged something since, in order, for whoever counts the weeks in which members worked. It says
 *  nothing of who did or what. Internal: it applies no sight. */
export const acknowledgedAfter: (
  checking: Checking,
  project: Id<string>,
  after: ChecksPosition | null,
  limit: number,
) => {
  readonly worked: readonly { readonly position: ChecksPosition; readonly draft: CaseDraftId; readonly at: Instant }[];
  readonly next: ChecksPosition | null;
} = acknowledgedAfterImpl;

// ---- the slots higher packages fill ----

// `slice/action-dates` fills that of the outward acts and `slice/success-records` that of the determinations. Until both
// have, no case is prepared: the parts they would give can't be read, and are wanted as such. `slice/case-preparation`
// fills that of the check, without which a save of a draft doesn't answer it.

/** What `slice/action-dates` says of a project's outward acts for its case: each act its record of actions is to hold,
 *  by its id, which a draft cites, and in the case document's form, none confidential, weighed inside or a counsel
 *  matter's; and how much harm a wrong filing on this evidence could do, as a member stated it. `null` where it can't
 *  be read. `states` says whether this case states an outcome of a rule. Nothing of an escalation is given while the case
 *  states an outcome of no rule it pursues: beside a rule left unstated it would tell that something is held back. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
export type OutwardActsReader = (
  ctx: CallContext,
  project: Id<string>,
  of: {
    readonly draft: CaseDraftId;
    readonly case: Id<"CASE"> | null;
    readonly states: (of: RuleOf) => boolean;
  },
) => {
  readonly acts: readonly { readonly action: Id<string>; readonly act: OutwardAct }[];
  readonly risk: RiskTier;
} | null;

/** Whether what a slot gives of a case may have changed after a position of the package that fills it, though it was
 *  changed back; whether anything it gave of the case was removed for good since, and in `gone` each such thing, left out
 *  by a slot that can't name them; the position to ask from next; and
 *  `again` where something happened that the case's owners may not be told of, for which the case is judged again and no
 *  cause is given; of determinations also `rules`, which of what was given moved, left out where nothing more is known
 *  than that something did; `null` where that can't be told, when no case is told as held. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type SlotMoved = {
  readonly moved: boolean;
  readonly expunged: boolean;
  readonly gone?: readonly QuotedGone[];
  readonly next: string;
  readonly again?: true;
  readonly rules?: readonly RuleMovement[];
} | null;

/** What `slice/action-dates` gives a case: `read`, the acts and the risk (`OutwardActsReader`); `sees`, whether a call,
 *  or, for `null`, a reader outside the team, may be told of each act, at once; and `movedAfter`, at once and asking no
 *  caller, whether anything `read` would give of the case has changed since a position of its own (`null` for the start,
 *  by which a case being composed takes its first). */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export type OutwardActsForCases = {
  readonly read: OutwardActsReader;
  readonly sees: (ctx: CallContext | null, project: Id<string>, acts: readonly Id<string>[]) => readonly boolean[];
  readonly movedAfter: (
    project: Id<string>,
    of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> | null },
    after: string | null,
  ) => SlotMoved;
};
/** A reader is already registered. */
export type OutwardActsRegistered = "outward_acts_registered";
/** Takes the handle and what `slice/action-dates` gives, and registers it; there is one. Until it is, the record of
 *  actions cannot be read, so no case is prepared: one that said the team did nothing might not be true. A build
 *  without that package is given one that answers no acts and that nothing moved. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerOutwardActs: (
  checking: Checking,
  given: OutwardActsForCases,
) => Outcome<true, OutwardActsRegistered> = registerOutwardActsImpl;

/** What `slice/case-preparation` makes of a case that the composer composed and judged for a draft just written: what its
 *  `checkCase` would answer this caller of it with the thinking `closed`, or `null` where that can't be told by it, as
 *  to whoever is no owner. It waits for nothing and keeps nothing; a throw is `null`. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export type DraftCheck = (ctx: CallContext, composed: CaseComposed, judged: CaseJudged) => JsonValue | null;
/** One is already registered. */
export type DraftCheckRegistered = "draft_check_registered";
/** Takes the handle and that, and registers it; there is one. Until it is, no act on a draft answers the check, and it
 *  is asked for by itself. */
export const registerDraftCheck: (checking: Checking, check: DraftCheck) => Outcome<true, DraftCheckRegistered> =
  registerDraftCheckImpl;

/** What shows something of a determination or an outcome, by the record's own ids: a piece of a document, a question,
 *  or a calculation. */
export type RecordEvidence =
  { readonly piece: PieceNamed } | { readonly question: QuestionId } | { readonly calculation: Id<"CALC"> };
/** What of the record may carry a rule's outcome into this case, asked at once.
 *  - `mayGo`: `false` for a document held back from that rule, or from all, by which alone it is asked of what shows an act
 *    undone (`null`), since that holds back nothing of the breach; `true` for one that wasn't reached yet, which
 *    is reached and judged before anything is composed.
 *  - `listed`: the fingerprint by which the case lists a document and the letter that its `Material` states of its
 *    capture, not lowered where its source is withheld, with whether it is; `null` where the case doesn't list it.
 *  - `asCarried`: words read in a document as they stand in what travels of it: the same; or those of the part they stand
 *    in, with what is covered marked; `waits` while its copy or its text isn't there yet; and `null` where they can't be
 *    given, as where the copy leaves that part out, or an area of the photo is covered.
 *  - `ruleWords`: a rule's own words, where the case may give them, with the passages of the case that hold them; `waits`
 *    alike, while somebody is asked for what it waits for; and `null` where they can't be read or may not be published: a document that holds them may not go, or they
 *    are of a text not known to be free and no finding relies on that passage, or they have what may be an address or a
 *    telephone number, in a document that the case doesn't carry and nobody looked through. It asks of their documents as
 *    `mayGo` does.
 *  - `shows`: whether the case carries something that shows it for its own findings, whatever its rules bring: a document
 *    that a finding cites or rests on, or a finding of its own.
 *  - `toldAs`: how the case tells of a person whom its draft lists, by any name the record holds of them: their name, the
 *    title its owners chose, or both; `null` for anybody it doesn't list, who stands by the record's own name. It tells
 *    nothing of whether the case has a basis for them.
 *
 *  Of a document that is only judged, and that the case doesn't carry, each answers by what the rounds found of it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export type CarriedInCase = {
  readonly mayGo: (document: Id<string>, of: RuleOf | null) => boolean;
  readonly shows: (evidence: RecordEvidence) => boolean;
  readonly listed: (
    document: Id<string>,
  ) => { readonly sha256: Sha256Hex; readonly copy: "A" | "B" | "C" | null; readonly isUnnamed?: true } | null;
  readonly asCarried: (read: WordsRead<Id<string>>) => WordsRead<Id<string>> | "waits" | null;
  readonly ruleWords: (
    norm: Id<string>,
    portion: string | null,
  ) => Pick<RuleNamed, "words" | "heldIn"> | "waits" | null;
  readonly toldAs: (person: EntityId) => string | null;
};
/** How this case states what the record holds, given to whoever states a determination in it: what shows something, by
 *  the places of the case, `notCarried` for what it doesn't carry; the key of a question's finding in the case, `null`
 *  where the case has none or has it at another version than the one asked of; another team's finding as the case
 *  states any it accepts, `null` where no acceptance is in force, or where something of it has no words yet, when no
 *  determination is stated (`acceptance_words`), which alone is waited for; a member, at the level
 *  they chose; and an instant, by the day alone where the hour would tell of an unnamed source. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type StatedInCase = CarriedInCase & {
  /** Why a document may not go for a rule, for the owner's notices alone (`RuleUnstated`), `null` where it may; `not_told`
   *  is said of one that this call may not see, by which the whole reason is `null`. */
  readonly whyNot: (document: Id<string>, of: RuleOf) => CannotGo | "not_told" | null;
  /** Why the case can't show an act undone by a document, for the same notices (`OutcomeOut`): it may not go, as a rule's
   *  may not, or its copy has no grade; `not_told` of one out of the call's sight; `null` where none of these holds. */
  readonly whyUncarried: (document: Id<string>) => CannotGo | "no_grade" | "not_told" | null;
  readonly shownBy: (evidence: readonly RecordEvidence[]) => readonly ShownBy[];
  readonly finding: (question: QuestionId, sha256: Sha256Hex | null) => string | null;
  readonly accepted: (finding: ImportedFindingRef) => Promise<AcceptedWork | null>;
  readonly credit: (member: Actor) => Credit;
  readonly moment: (at: Instant) => CaseMoment;
};
/** Whether this case states a question's finding in the very text that an edition gave it, by that text's digest:
 *  `chosen` as one of its findings, of which alone `StatedInCase` tells, `beneath` as one that these rest on, or `null`.
 *  A standard's binding is no part of that text, so this is known before any leg is measured. */
export type FindingStatedAs = (question: QuestionId, sha256: Sha256Hex) => "chosen" | "beneath" | null;
/** The case whose rules are asked about: which, `null` for one with no edition yet; its findings; and the rules that its
 *  owners put into it (`DraftWords.rules` of `slice/case-drafts`), of which alone anything is stated or brought: of any
 *  other nothing is, but for what points the other way and was left out (`RulesLeftOut`). */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export type RulesAsked = {
  readonly case: Id<"CASE"> | null;
  readonly findings: readonly QuestionId[];
  readonly rules: readonly RuleOf[];
};
/** What a prepared case has of its determinations, by which `sees` asks of no more: its rules, with those that it names as
 *  left out; those of them beside which its rows stand; and the determinations whose cause it states. */
export type RulesHad = {
  readonly rules: readonly RuleOf[];
  readonly rows: readonly RuleOf[];
  readonly causes: readonly Id<string>[];
};
/** What the package that keeps determinations gives a case.
 *  - `couldBring` gives every document that the chosen rules could bring, by which `registerDeterminations` fills the slot of
 *    `slice/case-evidence` (`registerRuleEvidence`).
 *  - `settles` answers at once, and alike for whoever prepares the case, of each rule that it would state: `brings`, the
 *    documents that the statement of an outcome names and, beside an outcome, those of the rule's own words, and the document that shows an act undone; and
 *    `holdBack`, those by which it can't be stated as they travel (rule: the rules of a case), `isUnnamed` for one that an
 *    office is said to have handed over while the case doesn't name its source. It asks `mayGo` of every
 *    document that the outcome, how the rule stood, of which bodies the office is part, or what is said of the act rests
 *    on. Of a determination that no finding of the case rests on, and that only an outcome carried names, it answers only
 *    while that outcome goes: where the breach, or the later act of a cure, isn't chosen or doesn't read so as stated, where the case can't show the
 *    act of one undone, or where it would carry nothing that shows the outcome (`shows`, and what is brought),
 *    nothing of it is stated or brought. `states` is as `offices` takes it. `null` where something can't be told, when
 *    the part is unread. Beside these, where the case states of an act that a rule was followed or not followed, it asks
 *    `mayGo` and `asCarried` of the papers of each rule of that act that isn't chosen and points the other way; they hold
 *    nothing back, and are brought by nothing. `within` is the context of the call for which it is asked, by which alone
 *    what that call worked out is found again, since each round asks of the same rules: it narrows and tells nothing.
 *  - `read` takes the call's context, a project, the case being made with its findings and chosen rules, and how the case
 *    states things, and answers in the case document's own form: of each chosen rule whose determination the call may
 *    see, stands, and rests on one of the findings, or that an outcome carried to the case names, what is stated, in its
 *    determination, in its own order, and with none of its other rules; the outcomes carried to the case that hold, in
 *    the words they were carried in and nothing else of what is behind them; and, by their ids, the determinations left
 *    out because they read undetermined, the outcomes left out because they hold no more, and those stated. Of each determination it gives its rules (`rules`), made by `stateRule` of `slice/case-facts` and by
 *    nothing else, with `before` where an earlier edition read otherwise, and `norms` empty; a cause only where one of
 *    them, as the case states it, was not followed; and no effect yet. Whoever prepares the case, what it says is the same
 *    or it waits. A determination that rests on any
 *    finding checked and held but not yet published waits: on this case's, since preparing this edition voids that
 *    check; on another's, since nothing of a held case is public. So does an outcome whose breach or cure is such a
 *    determination. Neither is stated, which is no fault: `waiting` gives each that the call may see, and it stays
 *    carried until an edition states it. It answers `null` where it cannot be read, and says in `unseen` whether the case
 *    would state any that the call may not see, or name a rule of one as left out, which is wanted of the owner as any
 *    part out of their sight is. What else it answers is for the owner's notices, and names only what the call may see:
 *    `otherwise`, each rule of which the newest earlier edition with an outcome of the same rule, `part` and act gave
 *    another, or of which this case states none on that part, left out ones too, by the determination that the edition names;
 *    `unstated`, each chosen rule of which the case gives a reason for stating no outcome that could point to a source,
 *    one of `WhyUntold` or that a rule without a list has words which may not be published, alike for every call: which
 *    reason (`none`), and what stands behind it (`why`), `null` where this call may not see all of that; none of one that
 *    only waits for something wanted, or whose words are only too long;
 *    `notGiven`, each chosen rule that isn't in the case, of those whose determination the call may see;
 *    `leftOut`, what the case says was left out though it points the other way, `null` for nothing, and `against`, the
 *    same by the record's ids, with the `part` of the rule that it speaks of, each `named` in the case or not, and one that isn't only where the call may see all that
 *    its outcome was worked out from;
 *    `unmentioned`, what was left out of a question and is not mentioned in the case;
 *    `unbroken`, the outcomes carried whose breach the case doesn't state as one, and the cures whose later act it doesn't
 *    state as having followed the rule, or of which it can't show that the act was undone;
 *    `unshown`, the outcomes left out since the case carries nothing that shows them, though the record holds what does;
 *    `whyOut`, of each outcome in `ended`, `unbroken` and `unshown` the one cause that is to be seen to first, and the act
 *    on whose page it is;
 *    `acts`, of each determination stated, the documents that give what is told of its act beside its kind and day, for
 *    whoever has a document's words left out of a copy; `numbered`, each number told of it that was read in a document,
 *    with that document, by which the case says where it stands (`CaseAct`); the event that its act is, by which one left out of the timeline
 *    is known to bear on a claim, `null` where it is none that counts in the project; the zone in which its days are told, that of its outcome, `null`
 *    for none; and what of it would fit another act too (`ActFits`), `null` where
 *    nothing does: whichever other act it is, that one fits is told alike to every call;
 *    `causeless`, the determinations of which a cause is stated that the case can't show, though the record holds what
 *    does; and
 *    `shownNoMore`, what no held document shows any more: a determination left out for its act, or stated without its
 *    cause, and outcomes left out. One of these is in neither `ended` nor `unbroken`, nor in `undetermined`.
 *  - `offices` answers at once whose acts these are, before the case can state a finding whole: of each determination
 *    that `read` would give for the same call, case and findings, its office, by its id as the determination has it, and
 *    which questions of the team's own it rests on as this case, or an earlier edition of it, states their findings,
 *    beneath the case's own too; none, where only an outcome names it and it rests on no such. One that waits, or of
 *    which the case waits for an owner who may see its act, its findings or its rules (`unseen`), isn't among them; one of
 *    which only what shows a row or a cause is out of the call's sight is, since what the case can state isn't known yet
 *    and a tie would else be told of by who prepares it. By this a leg on a rule is measured against the office whose act is
 *    judged there, on the days of that act, and a tie to it is disclosed: `acted` is the first and the last day on which
 *    the act may have been, by what counts in the project (`actsHere` of `slice/norm-answers`), and `shownBy`, each
 *    document that attests it and counts there, whatever day it gives; `null` where no day is known. No day is stated by
 *    it. `null` for all where it can't be told, when what was determined is unread.
 *  - `sees` answers at once whether a call may be told of each determination, or outcome by the act that carried it,
 *    with all that it rests on, for `had` `null`, as for a sentence that cites it; or, by what a prepared case has of it,
 *    with that alone, as `read` asks for `unseen`: never of what only an outcome was worked out from, held back or not,
 *    since whoever learned that some of it is out of their sight would learn what a reason stands on; and `restsOn`, what
 *    it rests on, whoever may see it: each document, those of its rules too,
 *    laid, looked through, left out, giving a day or holding a rule's words, and held back or not; of its rules those in
 *    `rules` alone, so that a copy goes by nothing that only a rule its owners left out rests on, or all where that is
 *    `null`, as for a sentence that cites it; and anything else as a
 *    leg names it, and `removed` where words of it, or beneath it, were removed for good; `null` where not all can be
 *    told. By that the composer judges whether a reader outside may be, who is told of nothing whose words were
 *    removed, since a sentence may repeat them; a copy without them stands.
 *  - `removed` answers of each, in the order given, the letters and documents with which something it rests on went, as this call is
 *    told, of its rules by those in `rules` alone, which the case states or names as
 *    left out: apart from `read`, since a case is sealed.
 *  - `published` takes a project, outcomes it gave as stated and the edition that states them, after which they wait
 *    for none. It is called once the closing of the case is committed, since `slice/success-records` lives in another
 *    scope, and again until it returned. A second call changes nothing.
 *  - `movedAfter` tells, after a position of its own, whether anything `read` would give of a case has changed, though
 *    it was changed back, and the position to ask from next; `null` where that can't be told, when no case is told as
 *    held. One that waits (`waiting`) isn't told, nor an outcome that does, since a case that states nothing of it is
 *    not changed by it; it is told once it waits no more. Nor is a determination of another act than those of the chosen
 *    rules, since merely made it changes nothing; one of the same act is, as it may have to be named (`RulesLeftOut`).
 *    `words` names each determination the case states with its cause, and each outcome it states, none while it is being composed: `expunged` is of those words. `acts` is what the case
 *    tells of the act of each, none while it is being composed, in which zone, and whether that fitted another act
 *    then: that it now does, or no more does, is told, and so is a change of what the record gives of the act of a chosen rule; but not
 *    another act of its kind and day that what is told doesn't fit. What an outcome was
 *    worked out from is in the mark of its determination; so a thing laid or left out is told though the outcome is the
 *    same; that a member asked a question for what is missing is not told. It never asks how
 *    a prepared case stands: two held cases would else ask each other without end. `within` is as `settles` takes it. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type DeterminationsForCases = {
  readonly couldBring: RuleEvidenceReader;
  readonly settles: (
    project: Id<string>,
    of: RulesAsked,
    states: FindingStatedAs,
    can: CarriedInCase,
    within?: CallContext,
  ) => {
    readonly brings: readonly RuleEvidence[];
    readonly holdBack: readonly (RuleOf & { readonly document: Id<string>; readonly isUnnamed?: true })[];
  } | null;
  readonly read: (
    ctx: CallContext,
    project: Id<string>,
    of: RulesAsked,
    stated: StatedInCase,
  ) => Promise<{
    readonly determinations: readonly CaseDetermination[];
    readonly outcomes: readonly CaseOutcome[];
    readonly undetermined: readonly Id<string>[];
    readonly ended: readonly string[];
    readonly waiting: readonly Waiting[];
    readonly carried: readonly string[];
    readonly drafted: readonly MachineDraft[];
    readonly unseen: boolean;
    readonly otherwise: readonly (RuleOf & {
      readonly last: EditionRef;
      readonly part: ListPart | null;
      readonly read: OutcomeKind;
      readonly reads: OutcomeKind | null;
    })[];
    readonly unstated: readonly (RuleOf & { readonly none: WhyNoneStated; readonly why: RuleUnstated | null })[];
    readonly notGiven: readonly (RuleOf & { readonly why: RuleNotGiven })[];
    readonly leftOut: RulesLeftOut | null;
    readonly against: readonly (RuleOf & { readonly named: boolean; readonly part: ListPart | null })[];
    readonly unmentioned: readonly (RuleOf & { readonly question: string; readonly document: Id<string> })[];
    readonly unbroken: readonly string[];
    readonly unshown: readonly string[];
    readonly whyOut: readonly Omit<Extract<CaseNotice, { readonly notice: "outcome_left_out" }>, "notice">[];
    readonly acts: readonly {
      readonly determination: Id<string>;
      readonly event: Id<string> | null;
      readonly from: readonly Id<string>[];
      readonly numbered: readonly (Numbered & { readonly document: Id<string> })[];
      readonly zone: string | null;
      readonly fits: ActFits | null;
    }[];
    readonly causeless: readonly Id<string>[];
    readonly shownNoMore: readonly Extract<CaseNotice, { readonly notice: "shown_no_more" }>["of"][];
  } | null>;
  readonly offices: (
    ctx: CallContext,
    project: Id<string>,
    of: RulesAsked,
    states: FindingStatedAs,
  ) =>
    | readonly {
        readonly determination: Id<string>;
        readonly office: EntityId;
        readonly findings: readonly QuestionId[];
        readonly acted: {
          readonly first: string;
          readonly last: string;
          readonly shownBy: readonly Id<string>[];
        } | null;
      }[]
    | null;
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  readonly sees: (
    ctx: CallContext,
    project: Id<string>,
    named: readonly Waiting[],
    had: RulesHad | null,
  ) => readonly boolean[];
  readonly restsOn: (
    project: Id<string>,
    named: readonly Waiting[],
    rules: readonly RuleOf[] | null,
  ) => readonly (
    | readonly (
        | { readonly document: Id<string> }
        | { readonly removed: true }
        | Exclude<LegTarget, { kind: "content" }>
      )[]
    | null
  )[];
  readonly removed: (
    ctx: CallContext,
    project: Id<string>,
    named: readonly Waiting[],
    rules: readonly RuleOf[],
  ) => readonly (readonly RemovedNote[])[];
  readonly published: (project: Id<string>, carried: readonly string[], as: EditionRef) => void;
  readonly over: (
    ctx: CallContext,
    project: Id<string>,
    as: EditionRef,
  ) => Promise<readonly (OutcomeOver | OutcomeStands | null)[] | null>;
  readonly movedAfter: (
    project: Id<string>,
    of: RulesAsked & {
      readonly words: readonly Waiting[];
      readonly acts: readonly {
        readonly determination: Id<string>;
        readonly told: ActNamed;
        readonly zone: string | null;
        readonly fitted: boolean;
      }[];
    },
    after: string | null,
    within?: CallContext,
  ) => SlotMoved;
};
/** An outcome that a published edition states and that the team stands by no longer, or an act that it sets beside a rule
 *  (`act`) and whose event was withdrawn since, as recorded by mistake. `carried` is the act that carried it, the
 *  determination that the edition states, or, of how an act stood to a rule, what names that outcome of that edition;
 *  `is`, which it is: what came of an act (`success`, `addressed`, `cure`, `undone`), or that a rule wasn't followed
 *  (`breach`), was `followed` or `asked_nothing`; `says`, the words in which the edition states it, `null` where the record
 *  holds them no more and of an act; `determination`, where it is read, `null` for a success; `since`, as of the
 *  edition's publication where nothing tells. Why is one of these:
 *  - of what came of an act: a member ended the link (`link_ended`); a later record takes its place
 *    (`replaced`); a member says since that the harm isn't put right (`said_otherwise`); the evidence shows no breach any
 *    more (`no_breach`), or not that the later act followed the rule (`later_act_otherwise`); the record doesn't tell any
 *    more that the document which shows the act undone is the office's own (`not_the_office`), or that it came after the
 *    act (`order_untold`), which leave that open; what undid or cured the act is shown not to have come after it
 *    (`not_after`); nothing but the team's own acts shows it (`own_acts_alone`);
 *  - of how an act stood to a rule, by one rule, whichever way the edition has it: the evidence shows now that it was
 *    followed or asked nothing (`no_breach`), that it was broken (`breach_shown`), that it asked nothing where it was
 *    stated as followed, or the other way round (`reads_otherwise`);
 *  - of a rule, and of what came of an act where nothing shows any more that it holds or doesn't: a document that bears on it
 *    was removed for good (`document_removed`), told to whoever could see that one; or the record leaves it `undetermined`, by
 *    what counts no more or a list that was corrected, or by a removal of which the call can't be told. Never only by what
 *    may come back by itself, as a paper that can't be read, or is limited or out of use;
 *  - of any: the event of the act, or the one that told whose the document is, was withdrawn (`event_withdrawn`),
 *    as all its project could see, or else this call, and whether or not a paper that not every owner sees still holds it;
 *    or it is withheld from the call (`not_told`).
 *  `null` stands for one of which the call can't be told whether it is over. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8ghvb1 — Undetermined is a first-class answer
export type OutcomeOver = {
  readonly carried: string;
  readonly is: "success" | "addressed" | "cure" | "undone" | "act" | "breach" | "followed" | "asked_nothing";
  readonly says: string | null;
  readonly determination: Id<string> | null;
  readonly why:
    | "link_ended"
    | "replaced"
    | "said_otherwise"
    | "no_breach"
    | "breach_shown"
    | "reads_otherwise"
    | "undetermined"
    | "document_removed"
    | "later_act_otherwise"
    | "not_the_office"
    | "order_untold"
    | "not_after"
    | "event_withdrawn"
    | "own_acts_alone"
    | "not_told";
  readonly since: Instant;
};
/** One that the edition states and that the team's record bears out now, by what the call is told: `carried`, `is`, `says` and
 *  `determination` as `OutcomeOver` has them, by which what was told of it before is known to be so no more. Where it isn't
 *  known, as while a paper can't be read, or something of it is withheld from the call, nothing is answered of it. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8ghvb1 — Undetermined is a first-class answer
export type OutcomeStands = Pick<OutcomeOver, "carried" | "is" | "says" | "determination"> & { readonly stands: true };
/** What determinations give is already registered. */
export type DeterminationsRegistered = "determinations_registered";
/** Takes the handle and what `slice/success-records` gives, registers it, and hands `couldBring` on to
 *  `slice/case-evidence` (`registerRuleEvidence`), where a refusal is a defect and throws; there is one. Until it is, what the team
 *  determined cannot be read, so no case is prepared: one that left a determination out in silence might not be
 *  whole. */
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:8ghvb1 — Undetermined is a first-class answer
export const registerDeterminations: (
  checking: Checking,
  given: DeterminationsForCases,
) => Outcome<true, DeterminationsRegistered> = registerDeterminationsImpl;

// ---- what others are told ----

/** What a case already published would have to disclose were it signed today and does not: a calculation it relies on
 *  comes to something else now, an issue was flagged on another team's work it rests on, a later check found something
 *  missing from that work, or an outcome it states is over, or the event of an act it states was withdrawn (`OutcomeOver`,
 *  whose fields come as the values of both). `outcome_borne_out` is the other way about: an outcome or an act that it
 *  states, and that the team's record bears out now, with the fields of `OutcomeStands` for values. Conflicts in the record
 *  are the docket's own to ask of. */
// canon:s6dgdk — Checks other parts assign to publication run with these
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export type LateDisclosureCode =
  "calculation_differs" | "issue_flagged" | "gap_found" | "outcome_over" | "act_withdrawn" | "outcome_borne_out";
