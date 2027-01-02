// The contract of `slice/success-records`: what changed for the better, and what goes from a team's determinations into
// a case. A success record says of one matter what changed and when, on evidence, and what brought it about only on
// evidence other than the team's own act. A member may carry a success, a harm that was put right or a cure into a
// case's next edition, where it waits until an edition states it. And here a case is given what Civicsmith states of the
// acts that the team set beside rules, and what came of them, in the case's own form: nothing here words an outcome, or
// chooses which of them a case has. That its owners do, act by act and rule by rule.
//
// It judges no act of an office: determinations are `slice/determinations`', and the harm of a breach and its cures
// `slice/breach-effects`', read through their contracts. A success record is no consequence, needs no determination and rates nothing. A case is
// composed and checked by `slice/case-checks`, prepared by `slice/case-preparation` and signed by `slice/case-signing`.
// It lives in the meaning scope. No record is ever edited: a later one takes its place, with a reason, and the earlier
// stays readable.
//
// Rule: who sees a record. Each record here names the project it was made in. `gate` of `slice/project-stances` alone
// says who reads that project's thinking, how far a published case opened it, and who may act in it. To a call it lets
// in as `part` or `sees`, every look is open, and an act where the gate lets the member act; to one let in as `opened`,
// looks alone, and what would tell of a source is withheld (`tellsOfSource`). To any other a record answers exactly as
// one that does not exist, and no list, refusal or case turns on it.
//
// Rule: what is withheld. Whoever sees a record and may not see something it names (`thingsSeen` of
// `slice/project-stances`) is told by `withheld` that something is, and not what or how many. Where one thing is named
// it reads `null`, and one of a list is left out.
//
// Rule: an outcome carried. It waits for the case's next edition, and is not lost while no edition states it.
//
// | It | Moved by | Comes to |
// |---|---|---|
// | waits | `withdrawCarried` | withdrawn |
// | waits, or was withdrawn | an edition that states it (`outcomesPublished`) | published, at that edition |
// | is published | the same edition told again | no change |
//
// Whether one that waits holds is worked out at each read by the one function by which `carryOutcome` refuses, and is
// kept nowhere. A harm put right keeps which statement it was carried on, and holds while that is the latest on the
// part. Once published, the same outcome may be carried again.
//
// Rule: a rule in a case. The first row that fits is what the case states of it.
//
// | How it stands | The case states |
// |---|---|
// | its words can't be read by what counts in the project | that no outcome is stated, `words_unread` |
// | it has no list, one for another wording, or one that the citation doesn't lead to | that, with its words beside what was done; without either where its words can't be given |
// | its words may not be published | none, for a reason |
// | its list isn't known to be for this office | that, with its words beside what was done, where all that says of which bodies the office is part may go; else none, for a reason |
// | another rule overrode it that the list doesn't name | that, with its words beside what was done, where what may go shows the same of what overrode it (`overriddenBy` of `stoodFor`); else none, for a reason |
// | `statementOf`, with what may go in this case, gives none | none, for a reason |
// | words read in a document can't be given as they travel, or a copy covers a day that is stated beside them (of the act, of a document or of a list), or by what travels something else is stated than by `statementOf`, of what is missing too | none, for a reason, and `settles` holds the documents back |
// | otherwise | what `stateRule` returns; where that is `null`, none, for a reason |
//
// The reason is the first of these that holds, by what counts in the project, and so alike for every owner: something tied
// to the act was neither laid nor left out, or the case still waits for a text or a copy (`unread`); a question, the act's
// days or how the rule stood is held by the removal of something for good, or the words of a member's reason for leaving
// something out, or of what they say a sum is, were expunged (`removed`); anything else (`held_back`). Of one that a case
// gives though it could point to a source, a rule without a list whose words may not be published among them, its owners
// are warned (`unstated`), but where the words are only too long.
//
// `statementOf` is asked with what may go for this rule. What a document that may not go tells is told nowhere else
// either: when the act was, what kind of act it was and who took part (rule: what is said of the act).
//
// Whether the rule was in force and bound the office is, beside an outcome, what the statement says of it (`from.stands`).
// Beside none it is what counts in the project says (`stoodFor` of `slice/norm-answers`), and that only where what may
// go alone leads to the same, as a leg on the same norm is told, so that the two never differ. Else, and where the record
// can't tell either, each is undetermined, in one wording (`UNTOLD_HERE` of `src/said.ts`: "What this case carries doesn't
// show it."). That a member's declaration alone holds the office to it (`benchmark`) is told, beside an outcome too, only
// where all that counts comes to that: a paper that may not go may show that the rule binds. The kind of reason why nothing
// is stated is told to everybody, and what stands behind it to those owners alone who may see all of that.
//
// A row beside a rule without an outcome is given only while the words of its piece stand in those that the case may give
// of the rule, since of no others was it asked whether they may be published.
//
// Rule: the owners choose. A case is given the rules that its owners put into it, each of a determination that stands and
// rests on one of its findings, or that an outcome it carries names; and what is given stands whole. Each edition is
// chosen anew. Of a rule left out nothing is said, and its papers are in nothing; but one of the project's own
// determinations on a finding of the case that reads `not_followed` where the case states of the same act that a rule was
// followed, or the other way round, is named as left out where its outcome would be stated if it were put in, and is else
// told by this alone, that something was left out (`leftOut`). An outcome carried brings no rule in: it goes where its
// breach, and the later act of a cure, are chosen rules that the case states so.
//
// Rule: whose sight a rule has. A case says the same of a rule whichever owner prepares it.
//
// | Of a determination | Is read | Where the call may not see it |
// |---|---|---|
// | the event, and every norm where there is none | by what all of the project see (`determinationJudged`) | the case waits for an owner who knew it, also once nothing attests it any more; to one who knew it and sees it no more it is given |
// | the office, the findings, the norms by name; what an earlier edition read of a rule; the rows, the cause and the outcomes carried with what shows them, as far as the case would state them | by the whole record's read, each that is still held asked of `thingsSeen` for the call, and a determination of another project of `gate` | the case waits for an owner who may (`unseen`); what is gone is kept from nobody, whoever could see it as it went |
// | how a norm reads, by which documents, and how it stood | by what counts in the project alone, with `mayGo`, by which a document that the call may not see is one that may not go | the rule reads as one of which nothing is stated, for the same reason as to every owner, and `why` of `unstated` is `null` |
// | when the act was, its kind and who took part | by the next rule | nothing is said of it, and no `unseen` for what attests it |
//
// `gate` is asked first, and before anything that went. An outcome, or a determination, that the call may not see is in
// `unseen` where the case would state it, and where it wouldn't in nothing at all: `ended`, `otherwise`, `unbroken`,
// `causeless`, `shownNoMore`, `notGiven` and `against` name only what the call may see. That what is said of an act fits
// another is told alike to every call, and which other only of one that the call may see (`fits` of `acts`). A cure judged in a hidden project is
// one.
//
// An event that the call didn't know before it was joined to one that it sees, nor as the determination was made, is one that
// it may not see (`seesAct` of `determinationSight`): the determination's own page withholds from it which act that is, and so
// the case waits for an owner who knew it. Whoever did, and states the case, states the act by what the project's papers say
// of the one event, as of any: neither a paper that may not go, nor that there were two, stands in what they publish.
//
// An act that nothing attests which all of the project see stands in a case as if nothing attested it, whoever prepares it
// and whoever sees another paper of it: no event, and no outcome of a rule; no harm or cure of it goes, and no later
// determination that only who sees such a paper can have made takes its place or moves a prepared case. So whatever
// becomes of such a paper moves nothing here. Where no present owner ever knew the act, each reads what they would read if
// that paper didn't exist, and the case waits, to all of them, until the rule is taken out; who may see the paper is told
// of it on their own pages, the determination's, and not by the case.
//
// So `withheld` of a determination, of a harm or of a cure is never asked here: after a purge it is so for everybody, and
// it is so for a paper limited to other projects.
//
// Rule: an event withdrawn. Once something of an event was withdrawn, as recorded by mistake, a case goes by that event only
// where what the whole project sees attests it still. What a paper out of some owners' sight still holds of it changes
// nothing, and nothing says that there is one (`8vc2p7`): every owner is given the same case, and the same cause.
//
// | The event | The case |
// |---|---|
// | of a determination's act | leaves the determination out (`notGiven`, `event_withdrawn`), and each outcome that names it (`whyOut`, `event_withdrawn`) |
// | by which a cure goes that nobody ended: the later act's, or that by which the document that shows the act undone is told as the office's own | leaves out that the rule was broken (`notGiven`, `cure_withdrawn`), and each outcome of that breach, until the event is brought back or a member ends the link: a breach is never stated without an undoing that the record may still show. Not where another cure of it stands |
//
// Whoever couldn't see what was withdrawn, or doesn't see the cure, isn't told of it: for them the case waits (`unseen`), as
// where the later act's event was one that not all could see. A cure by a document that not all the project sees goes by
// the rule of an act undone.
//
// Rule: what goes with a breach outside a case. Where Civicsmith states in a letter or a packet that a rule was not
// followed, it says beside it every cure that stands and that the whole project sees (`stand` of `curesBeside`). While the
// event behind one is withdrawn as above, and no other stands, it states nothing of that breach (`withdrawn`). A cure that
// not all the project sees, by its document, its later act or the event of either, one linked only since its later act's event
// was withdrawn for the project among them, changes nothing of what is stated and is told by nothing: whoever sees it is
// told before they let the words out (`apart`) where these name no other cure, since nobody else can know that. So is
// whoever was told of a cure by a later act until every paper went by which they knew that act, alike whether or not a paper
// out of their sight attests it still; and who sees any other cure that stands no more, where nothing shows that it didn't put
// the breach right: its document is gone or isn't told as the office's own, the days don't tell the order, or the later act
// reads undetermined. These words say nothing of it.
//
// Rule: what is said of the act. The event is read as though it held only those attestations that rest on no document, or
// on documents that count in the project (open to every member, or limited to projects of which it is one), the project
// being the determination's own. What another project alone holds, hidden or not, moves nothing here, and nothing says so
// (`8vc2p7`).
//
// | It is | Told | Else |
// |---|---|---|
// | when it was | the day of the attestation that governs among them, where one that may go gives that day, in the words of that one, or none that rests on a document gives any | `null` |
// | its kind | where the attestation that states it is among them and may go, or rests on no document while none of these that does may not go | "An act" |
// | who took part | each whom an attestation among them that may go names; and each whom a member's word alone names, where none of these that rests on a document names them; once each, and as the case's owners chose to tell of them (`toldAs` of `CarriedInCase`) | that one is left out |
//
// So a member's word tells nothing that a paper which can't be published tells too: it may have been read there. And an
// attestation may go only where its passages can be given as they travel (`asCarried`): a day, a kind or a name that the
// copy covers or leaves out is not told, nor one in a paper whose covered copy isn't made yet (`waits`): nothing waits for
// that here, since nobody is asked to make it.
//
// What the act is called holds the kind and the day, so it is made of the event so told, for the case and for what
// `stateRule` is given alike; and it is called by the days that the outcomes stated of its rules go by, in the zone of
// their list (`actNamed` of `slice/determinations`, which tells what it concerned, the other party and the larger event by the same passages), where they go by the same ones and what travels gives them. No other
// day stands beside those: `when` is `null` where the governing one is another. Where two outcomes go by different days it
// is called by its kind alone. A document may go here where it may for any rule of the determination, its passages apart.
//
// Rule: an act undone in a case. A cure by which the office undid the act (`undone` of `CaseOutcome`) is never told as a
// rule followed. A case that states the breach gives the words of the office's document that show it, and those that give
// its day (`undoingOf` of `slice/breach-effects`), and brings that document. It gives neither, and the owner is told
// (`unbroken`), where the document may not go or has no capture letter, its words can't be read there or a machine read
// them and nobody checked them, what travels shows nothing of it, or its day isn't one day, given by these words alone and
// after the last on which the act may have been by that rule. The breach is stated all the same. Where the document counts in
// the project and the call that prepares the case may not see it, and nothing else keeps the undoing out, the case waits for
// an owner who may (`unseen`). One that another project alone holds counts for nothing: the case is the same for every
// owner, and only who may see the document is told that the case can't show it (`unbroken`). Of each outcome left out the
// owner who sees it is told the one cause to see to first and where (`whyOut`); where that rests on something out of their
// sight, that the case can't state it, and no more.
//
// Rule: what an edition says of a rule. A published edition goes on saying that a rule was followed, or not, or asked
// nothing of the office. Once the team's record doesn't have it so, whichever way it read, each owner who may see it is told:
// the first row that fits.
//
// | How it is now | Told (`OutcomeOver`) |
// |---|---|
// | the act's event was withdrawn, and the owner could see what was | that alone, of the act |
// | every paper by which the owner knew that event when the determination was made was removed for good, or the file that it was read in | that it is undetermined |
// | the call doesn't see the determination or the one in its place, or something of how the rule reads there is withheld from it | that it can't be told, whether or not anything changed |
// | a finding that the newest determination rests on fell, by something else than that it can't be read now | that it is undetermined |
// | the rule reads otherwise on the part stated | which way |
// | it reads undetermined there, and something that it waits for was lost with a paper removed for good | that a document which bears on it was removed, and neither which nor the ground |
// | it reads undetermined there by anything else, or a corrected list asks about another part | that it is undetermined |
// | the same, only by what may come back by itself: a paper that can't be read, or is limited or out of use; or a finding that can only not be read | nothing |
//
// An owner knew the act by a paper that attested it by then and that they could see as it went, whoever became an owner
// since among them. Of the second row one who didn't reads the third, before and after alike; and one who did reads no
// otherwise, and no later, where a paper that they may not see attests the act still, or did until that was withdrawn, or
// had it joined with another. So where none of the case's owners knew it, as where its paper was limited to another project
// before it was removed, nobody is told. Telling all of them then would tell each that something out of their sight moved,
// and, as owners come and go, which of them knew the act.
//
// What the record bears out again is answered as that (`OutcomeStands`), only where it is known, nothing of it is withheld
// from the owner, and it stands by what all of the project see too, so that what was told of it can be told to be over.
// Where an owner sees more than that, nothing is answered of it: no owner is asked to take back what another says rightly.
//
// So is a cure told whose later act reads undetermined, or was known to the owner by papers that are gone so; and an act
// undone, a harm put right or a success once every paper that showed it was removed for good. An owner from whom something
// of it is withheld is told of each of these only as undetermined. Once the papers went by which an owner knew the act of the
// breach itself, that is told of the breach, and nothing beside it of a harm or an undoing of it.
//
// Rule: what no paper shows any more. A case states an act, a cause, a cure, a harm addressed or a success only while a
// document that the record holds shows it, or a question where that is what shows it.
//
// | It is | Shown while one of these is held | Else the case |
// |---|---|---|
// | the act of a determination | a piece named for it; a document that attests its event and counts in the project; a passage laid before a norm of it that counts | leaves the determination out |
// | its cause | what was given to show it | says that the cause is not established |
// | what was done in a row, or what is asked there | its piece, or its calculation | leaves that side of the row, or the row, out |
// | an outcome of a rule | `slice/norm-answers`' to say (rule: a removal gives no outcome) | states none |
// | a harm addressed | what was given to show the statement; and the act of its breach, by a paper that all of the project see | leaves it out |
// | a success | what was given to show the statement | leaves it out |
// | a cure | the act of the later determination, as above, and that of the breach, each by a paper that all of the project see | leaves it out |
//
// Where another held document still shows it, it is stated from that one, and nothing is said of the one that went. Else
// whoever prepares the case is told that what showed it was removed for good and that another can be brought in
// (`shownNoMore`), and never that another member might see more. So it is told of a harm or a cure to whoever might be told
// of it until the papers of its act went (rule: what cures a breach, of `slice/breach-effects`), alike whether or not a
// paper out of their sight attests the act still. To who knew the later act of a cure and wasn't told of the cure, a case that
// would state the breach waits, as it did before (`unseen`). A published edition doesn't change. A document that is
// only out of use, or that no case may carry, is held.
//
// Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that
// writes reads again, without waiting, all it rests on, and refuses by what it then finds. None writes back words
// expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`): the `field` at fault, a `size` and its `bound`. What a package beneath told of its
// own refusal is passed on whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { TextKeeping } from "@civicsmith/intake-text";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PositionCode,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type {
  AlreadyRevised,
  BreachEffects,
  ConsequenceId,
  ConsequenceUnknown,
  CureUnknown,
  DayMalformed,
} from "@civicsmith/slice-breach-effects";
import type { OutcomeOut } from "@civicsmith/slice-case-check-forms";
import type { DeterminationsForCases } from "@civicsmith/slice-case-checks";
import type { Contents } from "@civicsmith/slice-content";
import type {
  CureShown,
  DemandKindUnlisted,
  DeterminationActId,
  DeterminationId,
  Determinations,
  DeterminationsPage,
  DeterminationUnknown,
  Evidence,
  EvidenceAsked,
  EvidenceRefused,
  FigureFrom,
  FigureRead,
  FigureRefused,
  NothingThere,
  PositionMalformed,
  Stirred,
  TextMalformed,
  TooMany,
  Wording,
} from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { Importing } from "@civicsmith/slice-import";
import type { Inquiries, QuestionId } from "@civicsmith/slice-inquiry";
import type { NormAnswers } from "@civicsmith/slice-norm-answers";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { CaseUnknown, EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { Entities } from "@civicsmith/substrate-entities";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { NormId, Norms } from "@civicsmith/substrate-norms";
import type { EventId, EventUnknown, Time } from "@civicsmith/substrate-time";
import {
  SUCCESS_RECORDS_TEAM_TEXTS as SUCCESS_RECORDS_TEAM_TEXTSImpl,
  SUCCESS_RECORDS_TYPES as SUCCESS_RECORDS_TYPESImpl,
} from "./src/bundles.ts";
import { curesBeside as curesBesideImpl } from "./src/cures-beside.ts";
import {
  carryOutcome as carryOutcomeImpl,
  expungeFromSuccessRecords as expungeFromSuccessRecordsImpl,
  outcomesCarried as outcomesCarriedImpl,
  readSuccess as readSuccessImpl,
  recordSuccess as recordSuccessImpl,
  rulesPublished as rulesPublishedImpl,
  successRecords as successRecordsImpl,
  withdrawCarried as withdrawCarriedImpl,
} from "./src/declare.ts";
import { SUCCESS_RECORDS_MAX as SUCCESS_RECORDS_MAXImpl } from "./src/evidence.ts";
import { determinationsForCases as determinationsForCasesImpl } from "./src/for-cases.ts";
import { SUCCESS_ID as SUCCESS_IDImpl, SUCCESS_RECORDS_PACKAGE as SUCCESS_RECORDS_PACKAGEImpl } from "./src/package.ts";
import {
  SUCCESS_RECORDS_READINGS as SUCCESS_RECORDS_READINGSImpl,
  successRecordsRebuild as successRecordsRebuildImpl,
} from "./src/readings.ts";
import {
  outcomesPublished as outcomesPublishedImpl,
  registerOwnActs as registerOwnActsImpl,
  startSuccessRecords as startSuccessRecordsImpl,
  successesExpungedUnderHold as successesExpungedUnderHoldImpl,
  successOf as successOfImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Every success record and every outcome carried, with what became of it, leaves with a copy of either
 *  kind, marked with its project; the feeds' positions never do. No table says who gave the team something, so none is
 *  a source's. A purge of a project's records clears them with what was done on each. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const SUCCESS_RECORDS_PACKAGE: PackageDeclaration<MeaningScope> = SUCCESS_RECORDS_PACKAGEImpl;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SUCCESS_RECORDS_READINGS: OwnerReadings = SUCCESS_RECORDS_READINGSImpl;

/** A success record's id kind: prefix `GAIN`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SUCCESS_ID: IdKind<"GAIN"> = SUCCESS_IDImpl;
/** A success record's id. */
export type SuccessId = Id<"GAIN">;
/** The type of its one bundle, a success record, with one state. An action cites one by an edge, so that whatever moves
 *  it reaches the action. */
export const SUCCESS_RECORDS_TYPES: readonly BundleType[] = SUCCESS_RECORDS_TYPESImpl;
/** What of these a search of the team's texts may find (`registerTeamText`): a success record's statement. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const SUCCESS_RECORDS_TEAM_TEXTS: readonly TeamText[] = SUCCESS_RECORDS_TEAM_TEXTSImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type Successes = Branded<object, "Successes">;
/** What this package is given at startup: its store handle; its holds on ops and on the record; the handles it reads
 *  by, that of analysis for the documents behind a calculation (`CauseOwnActOnly`), and that of the text for the words by
 *  which a paper attests an act; where the public reads an edition
 *  of the team's, `null` while the copy's own address is not known, when no case can state a determination that rests
 *  on one; authority's reader; the kinds of lawful demand the active profiles list; the team's jurisdiction, in whose
 *  zone a day is read; the context of the scheduler's own calls, which sees the whole record, for what is so and is
 *  shown to nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type SuccessRecordsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly determinations: Determinations;
  readonly answers: NormAnswers;
  readonly effects: BreachEffects;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly publication: Publication;
  readonly editionAddress: (at: EditionRef) => string | null;
  readonly importing: Importing;
  readonly contents: Contents;
  readonly text: TextKeeping;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly time: Time;
  readonly entities: Entities;
  readonly analysis: Analysis;
  readonly contribute: ContributeReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Takes what this package is given; registers with the record its type, the check that only its own acts write its
 *  bundles, and the project each names as the reader of its focus; provides every op below; and returns the handle, or
 *  refuses. Called once by the composition root, at startup, after `slice/breach-effects` and `slice/case-checks`.
 *
 *  Every op that looks admits a member's session and the assistant. Every authored op admits the session of a member
 *  who holds contribute and has joined the record's project. None admits a caller with no credential. */
// canon:6yerxn — A member takes every act that commits the team
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const startSuccessRecords: (
  start: SuccessRecordsStart,
) => Outcome<
  Successes,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSuccessRecordsImpl;
/** Takes the handle, and returns what this package does over its own tables once a team's copy is put back: its feeds
 *  go on past the last position given. Every record and every outcome carried is as it was. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const successRecordsRebuild: (successes: Successes) => OwnerRebuild = successRecordsRebuildImpl;

/** The most one success record holds: pieces or questions given as evidence for one statement, and figures. A text is
 *  bounded as in `slice/determinations` (`DETERMINATIONS_TEXT_MAX`), and a page as there. */
export const SUCCESS_RECORDS_MAX: { readonly evidence: 50; readonly figures: 20 } = SUCCESS_RECORDS_MAXImpl;
/** The id of one act here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type SuccessActId = Branded<string, "SuccessActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from
 *  a call that a published case alone let in, since they would tell of a source; and the draft's mark. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type Written = {
  readonly act: SuccessActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};

/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;

// ---- what changed for the better ----

/** A success record, unchecked: the project; the one matter it is about, a determination, an event or a question; what
 *  changed, in the member's words, and on what day; what shows it; figures, each with a label, computed from the
 *  record and never typed; the order of events in words, or `null`; what brought it about with what shows that, or
 *  `null`; and the record it takes the place of, with why, or `null`. Why is a member's reason for an act, so it is given
 *  bare, since no machine drafts one; the mark that one given before has stays with it (`Written`). */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
// canon:fnwdmj — Success record
// canon:m0pr7j — A success record may carry figures computed from cited sources
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type SuccessAsked = {
  readonly project: string;
  readonly matter: { readonly determination: string } | { readonly event: string } | { readonly question: string };
  readonly says: Wording;
  readonly on: string;
  readonly shownBy: readonly EvidenceAsked[];
  readonly figures: readonly { readonly label: Wording; readonly from: FigureFrom }[];
  readonly sequence: Wording | null;
  readonly cause: { readonly says: Wording; readonly shownBy: readonly EvidenceAsked[] } | null;
  readonly replaces: { readonly success: string; readonly why: string } | null;
};
/** Nothing shows what changed. */
// canon:fnwdmj — Success record
export type SuccessUnshown = "success_unshown";
/** What is given to show what brought the change about is the team's own act alone, or nothing is given; or, of a
 *  success to be carried into a case, everything that shows it is. A question is judged by what its standing answer
 *  rests on, through every question under it (`chainOf` of `slice/question-reading`), the project's own answer where it
 *  has one and else the team's: one that rests on the team's own acts alone, or has no answer standing, shows nothing.
 *  The refusal names which of the questions and pieces given fell short, and nothing of what lies under them. The order
 *  of events may still be told, as `sequence`. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type CauseOwnActOnly = "cause_own_act_only";
/** Whether what is given is the team's own act can't be told now, since no reader of the team's acts is registered, or
 *  it or what a question rests on could not be read. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type OwnActsUnreadable = "own_acts_unreadable";
/** No success record has the id, or the call may not see it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type SuccessUnknown = "success_unknown";
/** A success record as it is read. A sequence says that it is no cause. The matter is `null` where the call may not see
 *  it. Each figure tells what stands behind a calculation's result, or how settled a fact about money is and whether
 *  another state of it is held (`FigureRead`). `stirred` says what moved since the record was made: a question it is
 *  shown by was reopened or has another answer, a figure moved (`figureNow`), or the record flagged something it cites.
 *  Another in its place settles of it what its member was told, and the rest goes on under that one. Whether a piece still stands in a newer copy is asked where the piece is read. */
// canon:fnwdmj — Success record
// canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type SuccessShown = {
  readonly success: SuccessId;
  readonly project: Id<string>;
  readonly matter:
    | { readonly determination: DeterminationId }
    | { readonly event: EventId }
    | { readonly question: QuestionId }
    | null;
  readonly says: Written;
  readonly on: string;
  readonly shownBy: readonly Evidence[];
  readonly figures: readonly ({ readonly label: Written } & FigureRead)[];
  readonly sequence: Written | null;
  readonly cause: { readonly says: Written; readonly shownBy: readonly Evidence[] } | null;
  readonly replaces: { readonly success: SuccessId; readonly why: Written } | null;
  readonly replacedBy: SuccessId | null;
  readonly stirred: readonly Extract<Stirred, "finding_reopened" | "figure_moved" | "flagged">[];
  readonly withheld: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** Takes a success record and records it, alone or in place of an earlier one of the same project. It is no
 *  consequence, needs no determination, and rates nothing. Rung: reversible. */
// canon:fnwdmj — Success record
// canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
// canon:m0pr7j — A success record may carry figures computed from cited sources
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:6yerxn — A member takes every act that commits the team
export const recordSuccess: Op<
  SuccessAsked,
  { readonly success: SuccessShown },
  | ActRefused
  | DeterminationUnknown
  | EventUnknown
  | EvidenceRefused
  | FigureRefused
  | DayMalformed
  | SuccessUnshown
  | CauseOwnActOnly
  | OwnActsUnreadable
  | SuccessUnknown
  | AlreadyRevised
  | TooMany,
  "authored"
> = recordSuccessImpl;
/** Takes a project or `null` for any, a determination, an event or a question it is about or `null`, a position (or
 *  `null`) and a limit, and answers the success records the call may see, newest first, the replaced ones left out. */
export const successRecords: Op<
  {
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
  DeterminationsPage<SuccessShown>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = successRecordsImpl;
/** Takes a success record and answers it, a replaced one too. */
export const readSuccess: Op<
  { readonly success: string },
  { readonly success: SuccessShown },
  ArgumentsMalformed | SuccessUnknown,
  "look"
> = readSuccessImpl;
/** Takes the handle, the call's context and a success record's id from outside, and returns the record, or refuses. It
 *  answers at once, so that it may be asked within a transaction. */
export const successOf: (successes: Successes, ctx: CallContext, id: unknown) => Outcome<SuccessShown, SuccessUnknown> =
  successOfImpl;

/** Answers, of things in the record by their ids, which are the team's own act: an action, something it sent, or the
 *  document of that; or `null` where it cannot be read. A question is never among them: this package asks of what it
 *  rests on. It is asked whatever the caller may see, and its answer is told to nobody but as the refusal above. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export type OwnActsReader = (of: readonly Id<string>[]) => readonly boolean[] | null;
/** A slot already has what fills it. */
export type SlotFilled = "slot_filled";
/** Takes the handle and the reader `slice/action-keeping` offers, and registers it; there is one. Until it is, a
 *  success record that states a cause is refused, and no success is carried into a case. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export const registerOwnActs: (successes: Successes, reader: OwnActsReader) => Outcome<true, SlotFilled> =
  registerOwnActsImpl;

// ---- what goes with a case's next edition ----

/** What a member may carry into a case: a success record; what they said of a harm put right; or a cure. Of a harm,
 *  `statement` is the act of the statement that the member read (`why.act` of its latest `addressed`): once another is the
 *  latest, theirs is nothing to carry, so that words written of the one never go with the other. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export type OutcomeCarriedAsked =
  | { readonly success: string }
  | { readonly addressed: string; readonly statement?: string }
  | { readonly cure: string };
/** An outcome waiting for a case's next edition: the act that carried it; the case; what it is, with its day, its words
 *  for a reader and what shows it; who carried it and when; and whether it still holds: `false` once it is one that
 *  `carryOutcome` would refuse, or its words were expunged, when it is shown as that and no edition may state it. The
 *  day is a success's own; of a harm put right, that of the statement; and of a cure, that on which it was linked,
 *  since the day of the act behind it may not be known. Once an event that a harm or a cure goes by was withdrawn for the
 *  call, as recorded by mistake, `holds` is `false` to it, and carrying one is refused, whatever a paper out of its sight
 *  still holds of that event. To a call that sees such a paper it holds, and `out` says that no case goes by it
 *  (rule: an event withdrawn). One carried since such an event was withdrawn so, which only who sees that paper can do, isn't told to that call. `withheld` says whether something of it is (the head's rule).
 *  `determination` is the one of the breach, `null` for a success; and `out`, the cause for which no case could state it
 *  now, as far as the record tells that before a case is made: why it holds no more, or why what was linked couldn't be
 *  shown in one, though the record counts the act as undone; `null` for none. What else a case leaves it out for, its
 *  owners are told (`whyOut` of `DeterminationsForCases`).
 *  One that carries a cure the call may not see is not told. `removed` tells whoever carries or reads it what went of when
 *  the act was and of whether the norm of the breach, and of what cured it, was in force and binds the office
 *  (`NormShown` of `slice/determinations`): the outcome rests on what is left. No case states it. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:tnxf4b — The removal of cited material is never silent
export type OutcomeCarried = {
  readonly carried: SuccessActId;
  readonly case: Id<"CASE">;
  readonly what:
    | { readonly success: SuccessId }
    | { readonly addressed: ConsequenceId }
    | { readonly cure: DeterminationActId };
  readonly determination: DeterminationId | null;
  readonly on: string;
  readonly says: Written;
  readonly shownBy: readonly Evidence[];
  readonly by: Actor;
  readonly at: Instant;
  readonly holds: boolean;
  readonly out: OutcomeOut | null;
  readonly withheld: boolean;
  readonly removed: readonly RemovedNote[];
};
/** An outcome that waits no more, for removing its words for good: the act that carried it, what it is, the words, who
 *  carried it and when; and the number of the edition that states it, `null` for one that was withdrawn. */
// canon:2fvj3r — Expunging
export type OutcomePast = Pick<OutcomeCarried, "carried" | "what" | "says" | "by" | "at"> & {
  readonly edition: number | null;
};
/** The outcome waits for that case already, with words that a reader is to have: one whose words were expunged is in no
 *  other's way. */
export type AlreadyCarried = "already_carried";
/** It is no outcome to publish: it is replaced; its cure does not stand; nobody has said of the harm that it is
 *  addressed, one that measures zero included, or the latest statement says that it is not; the determination of the
 *  breach, or the one that cures it, is not live, or the evidence doesn't show the breach, or that the later act followed
 *  the rule, any more; or no document that the record holds shows it any more. So a harm or a cure is carried only while
 *  the rule reads `not_followed`: a case states no breach by a determination that was replaced (`outcome_unsupported` of
 *  `slice/case-judging`). Once the evidence shows that there was no breach, one that waits holds no more, and no case tells
 *  of it. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export type NothingToCarry = "nothing_to_carry";
/** Takes an outcome, a published case of the same project, and the words a reader is to have, and carries it: it waits
 *  for the next edition, where `slice/case-preparation` puts it before the owner. Words that name a person are judged
 *  there, with the case's. A success that nothing but the team's own acts shows is refused, since no case may state it.
 *  Nothing is published by it. Rung: reversible. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:yvg4gd — Published text names a harmed person only with consent or where naming people is allowed, and a whistleblower source stays protected
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export const carryOutcome: Op<
  { readonly what: OutcomeCarriedAsked; readonly case: string; readonly says: Wording },
  { readonly carried: OutcomeCarried },
  | ActRefused
  | SuccessUnknown
  | ConsequenceUnknown
  | CureUnknown
  | CaseUnknown
  | NothingToCarry
  | CauseOwnActOnly
  | OwnActsUnreadable
  | AlreadyCarried,
  "authored"
> = carryOutcomeImpl;
/** No such outcome waits that the call may see. */
export type CarriedUnknown = "carried_unknown";
/** Takes an outcome that waits and withdraws it. Rung: reversible. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const withdrawCarried: Op<
  { readonly carried: string },
  { readonly withdrawn: true },
  ActRefused | CarriedUnknown,
  "authored"
> = withdrawCarriedImpl;
/** Takes a case and answers the outcomes that wait for its next edition and that the call may see, those that no longer
 *  hold with them. One that a published edition states waits no more (`outcomesPublished`): it and one withdrawn are in
 *  `past`, which is empty but for a member who may act in the project, and leaves out what the call may not see. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomesCarried: Op<
  { readonly case: string },
  { readonly carried: readonly OutcomeCarried[]; readonly past: readonly OutcomePast[] },
  ArgumentsMalformed | CaseUnknown,
  "look"
> = outcomesCarriedImpl;
/** Takes the handle, a project, outcomes it carried and the edition that states them, and records that they wait no
 *  more (rule: an outcome carried), one withdrawn among them. Called through `published` of `determinationsForCases`
 *  once the closing of the case is committed, by `tellOutcomes` of `slice/case-checks`, and again until it returned: a
 *  second call changes nothing. It refuses an edition not published, or an outcome not carried to that case. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export const outcomesPublished: (
  successes: Successes,
  project: Id<string>,
  carried: readonly SuccessActId[],
  as: EditionRef,
) => Outcome<true, CarriedUnknown | EditionUnknown> = outcomesPublishedImpl;
/** Takes the handle, and returns what `slice/case-checks` is given (`registerDeterminations`) to state what the
 *  evidence shows of each act and what came of it, as `DeterminationsForCases` promises. What it gives of a rule is the
 *  same whoever prepares the case (rule: whose sight a rule has). The words it gives are held to the case's own
 *  checks, as every sentence of it is, and what a determination names is stated as the case says it may be.
 *
 *  `movedAfter` goes by what happened here and in `slice/determinations`, and by how each determination of which the
 *  case has a rule, another on its findings of the same act, and each outcome carried to the case, stand and read at that moment, so that one which fell, or whose act
 *  came to another day, is told though nobody noted it yet. An expunging is told of the words the case is said to state,
 *  however what they are of stands by then. A question by which a success is shown counts as a change whenever anything under it moved; where
 *  only what the project's own sight isn't told of did, it is said that the case is to be judged `again`, and nothing more. One that
 *  rests on a held finding is not told, nor an outcome of one, until its case is known here to be published:
 *  `determinationsOnFindings` and `outcomeStands` tell both, by themselves and without asking how a prepared case
 *  stands, and nothing else that may ask it is asked here.
 *
 *  `over` goes by the outcomes that a published edition states and that no act here ends (rule: an outcome carried), and by
 *  how it says that an act stood to a rule (rule: what an edition says of a rule).
 *
 *  `removed` answers with the documents from which something was removed that bore on when an act was, on whether a norm
 *  of the rules given was in force and binds the office, or on a calculation of what was done: what is said of these is
 *  what is left. Of an outcome it goes by the rule that the outcome is of. It is empty where nothing went, and for one the
 *  call isn't told of whole. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const determinationsForCases: (successes: Successes) => DeterminationsForCases = determinationsForCasesImpl;

/** What an edition says of a rule by one of the `thing`s asked: which determination, norm and portion; that the rule was
 *  followed, or not, or asked nothing; and the whole of what it `says`, in public. */
export type RulePublished = {
  readonly thing: string;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly title: string;
  readonly determination: DeterminationId;
  readonly norm: NormId;
  readonly portion: string | null;
  readonly reads: "followed" | "not_followed" | "asked_nothing";
  readonly says: string;
};
/** Takes things of the record by their ids, 50 at most: determinations, norms, events, offices; and answers each rule of
 *  which the newest edition of a published case, where that isn't withdrawn, states an outcome that one of them bears on:
 *  as the determination, the norm, or the event or the office of its act. So whoever takes one of them back reads first
 *  that it is stated in public. Of a determination or a norm that the call doesn't see nothing is answered, not even that
 *  there is one; nor by an event that the determination doesn't show it as its act. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const rulesPublished: Op<
  { readonly things: readonly string[] },
  { readonly stated: readonly RulePublished[] },
  ArgumentsMalformed | TooMany,
  "look"
> = rulesPublishedImpl;

/** What goes with a breach that is stated outside the team and outside a case (rule: what goes with a breach outside a
 *  case): the cures that `stand`, the first linked first, as the whole record reads them; whether it is stated not at all,
 *  since the event behind one was `withdrawn`; whether the call is told of either (`isTold`): it sees those cures, or saw
 *  that event; and, as the call reads them, the cures that it sees and that these words leave unsaid (`apart`): those that
 *  not all the project sees, and those of which nothing tells any more whether they put the breach right. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export type CuresBeside = {
  readonly stand: readonly CureShown[];
  readonly withdrawn: boolean;
  readonly isTold: boolean;
  readonly apart: readonly CureShown[];
};
/** Takes the handle, the call's context and a norm of a determination that reads `not_followed`, and returns that at once. Which
 *  documents may go outside isn't asked. Internal, but for `isTold` and `apart`: it goes by the project's sight. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const curesBeside: (
  successes: Successes,
  ctx: CallContext,
  of: { readonly determination: string; readonly norm: string; readonly portion: string | null },
) => CuresBeside = curesBesideImpl;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, the ground and why, and removes those words for good wherever they show,
 *  leaving a tombstone. Who did what and when stays. The words of a determination, of harm or of a cure go by
 *  `expungeFromDeterminations` of `slice/determinations`.
 *
 *  While a litigation hold covers the record or its project the confidential ground waits, and the other three go on.
 *  What is named of several records goes record by record, each in one commit, and every hold is asked before anything
 *  goes. What is gone already is passed over, so the act is repeated after an interruption. Nothing could cut its
 *  reason later, so one that begins with a web address is `text_malformed`. It asks for the member's password. Rung:
 *  terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromSuccessRecords: Op<
  { readonly acts: readonly string[]; readonly ground: AsData<ExpungeGround>; readonly reason: string },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeFromSuccessRecordsImpl;
/** A position in the feed below. Positions only increase. */
export type SuccessPosition = Branded<number, "SuccessPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings here that
 *  went on while a litigation hold covered the record, or could not be asked, in order, each act once for each record,
 *  for the package that keeps the holds: on what ground, by whom and when, what the hold was asked of (`over`: the
 *  success record, or the project of an outcome carried), by which whoever placed it is found, and never which words.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const successesExpungedUnderHold: (
  successes: Successes,
  after: SuccessPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SuccessPosition;
    readonly project: Id<string>;
    readonly over: Id<string>;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SuccessPosition | null;
} = successesExpungedUnderHoldImpl;
