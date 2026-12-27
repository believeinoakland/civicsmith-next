// The contract of `slice/filings`: the words the team sends. A text is prepared for one action, from a template or in
// the member's own words, with its blanks filled from the record; each sentence is checked against what it cites, and
// those that read as an assertion, a policy position or an ask for the team's own benefit are pointed out; and the
// member who sends it approves it. Here too are the team's templates. The packets that brief counsel are
// `slice/counsel-packets`', above, which takes from here what a text and a packet must say alike.
//
// Nothing here sends anything: a member sends by the venue's own means, and records it, which `slice/action` keeps.
// Nothing is refused for its wording alone or for the grade of its evidence; a statement of fact that the record
// contradicts is never approved. It lives in the meaning scope.
//
// A text is seen by whoever sees its action. To any other call it answers exactly as one that does not exist, and no
// list, count, position or refusal turns on it. Whoever sees one and may not see something it draws on is told that
// something is withheld, and not what or how many. Templates are the team's, and every member sees them. A version, of
// a text or a template, is never edited: a change is a new one.
//
// Rule: who sees a text, and who may act on it. `actionOf` of `slice/action` is the one judge of the first, and nothing
// here judges a project again. An act asks it first, so that a hidden text is `text_unknown` and never a position code;
// then that the member holds contribute, that their sight of the action is `sees` (`sightOf`), and that `gate` of
// `slice/project-stances` lets them act in its project; and all of it once more in the transaction that writes. One let
// in by a published case alone (`opened`) looks and does not act: what would tell of a source that the case withholds
// (`tellsOfSource`, asked of each act whose words would be shown, by its id, and of each thing named) is withheld, and
// said to be.
//
// Rule: what is so, and what is shown. That a finding stands, a breach is grounded, an action rests on anything or
// something moved is asked of readers that ask no caller, and is told only as far as the call may see what it is about;
// of anything else `withheld` alone is said. Everything shown goes by the call's own sight.
//
// Rule: what a text rests on, and must disclose. `judgeFinding` of `slice/determinations` alone says whether a finding
// is one to rest on, and `findingStands`, by the pin it gave, what became of it since. A text discloses what its action
// does, and what each finding that a sentence cites itself does: one of another team's, or one checked and not yet
// published. Each finding is disclosed once. One that stands no longer bears out no sentence, and is disclosed all the
// same. No file is made from a list of which a part is withheld.
//
// Rule: what moved. A version and an approval each keep how all they rest on stood: the action's risk, laws, addressee,
// claim, bases and dates, and the standing of each finding and determination cited. `basisMoved`, `TextSeen` and
// `approved_basis_moved` compare that with what stands now, and nothing else tells it.
//
// Rule: how a text stands.
//
// | It is | Moved by | It comes to |
// |---|---|---|
// | not sent | `reviseText` | a next version, the latest. Approvals of earlier ones stand, for those alone, and remind nobody |
// | not sent | `recordTextSent`, of any version the caller approved | sent, by that version and that entry: it is not revised, approved, taken back or sent again (`text_sent`) |
// | sent | its entry is taken back (`takeBackEntry` of `slice/action`) | not sent, with its versions and approvals as they stood, its To-dos too |
//
// Once its action has ended nothing is prepared, revised or approved, and what was sent is still recorded; reopened,
// all goes on.
//
// Rule: how a member's approval of a version stands. No approval waits for another's.
//
// | It is | Moved by | It comes to |
// |---|---|---|
// | none, or taken back | `approveText` | standing |
// | standing | `takeBackApproval` | taken back, for good |
// | standing | the same member's later approval of that version, as after its basis moved | `replaced` by the later one, for good |
// | standing | a newer version, or a move of what it rests on | standing |
//
// Rule: how a sentence stands. A mark goes on to the next version only as the member gives it back, with its sentence
// letter for letter. Two equal sentences are one, with one mark.
//
// | It is | Moved by | It comes to |
// |---|---|---|
// | clean | a list of phrasings, a name the record holds, a proposal, on any version that has it | pointed out |
// | pointed out | the member's words that it stands, or that it claims a breach | resolved, for the reasons that stood as that was written |
// | resolved | a reason that came later | pointed out |
// | pointed out, resolved | its words rewritten | as the new words read |
// | not borne out | a cite that bears it out, its words rewritten, or stated as other than fact; or nothing, since it stops no approval | as it then reads |
// | contradicted | its words rewritten, or that cite taken away; no way of stating or resolving it | as it then reads |
//
// Rule: how a blank is filled. By the member's own words, else from the record, the profile or the team, in one pass: a
// blank within a value is never filled. The venue is that of whom the action speaks to (`kindForOffice` of
// `slice/action`); one that the profile can't know, or that can't be told to be the one, is `undetermined`. Everybody who sees the action reads the text, so the record fills one by itself
// only from what each of them may see: what its action says itself, a determination of that action's project, and what
// is open to the team (`openToAll` of `slice/project-stances`) or limited to that project. Of anything else it is
// `not_for_all`, also where that can't be told, and a member may write it in. A text keeps its words with the blanks in
// them and each value apart, with what wrote it; so where words of an action are expunged that filled one, that blank
// alone is open again. What an earlier version filled keeps its source. Words that a member wrote in a question or a
// determination fill none, the claim of a finding not yet published among them: they are `yours_to_fill`, since once
// expunged where they stand they would still stand here.
//
// Rule: a document's passage in a text. What was done (`act`) is filled with the passages that show the act, as their
// documents have them; one that a machine read, or that its document hides, and a member's own account are
// `yours_to_fill`. What a member states in that blank is a passage they changed, and names its document (`changed`),
// where the version before had one of it there, however little is left, or where it holds three words in a row of one
// that the record gives now, or all of a shorter one; else it is their own. As they state it they give back how what
// the record gives read to them (`GivenSeen`), so that no passage is written back whose document went meanwhile.
//
// Once that document is held no more, the passage is shown to nobody and no version with it is approved
// (`passage_removed`). Soon after it is removed from every version and approved file, sent ones too, by the same
// member's act and on its ground, unless a hold on the text stops that until it is released. The rest stays, with a
// place where the passage was and the day it went; and so does what a member wrote themself, though it says the same,
// what was only known by the document, as a day, and a norm's citation. A search finds a passage in its document alone.
//
// It goes from the document that holds a letter as it was sent too (`removePassage` of `intake/withholding`), also where
// its sending is recorded later, and is asked for again each day that a hold on that document, or a file out of reach,
// stops it. It goes wherever it stands there, also where a page's head or number breaks it, and all else that was read
// of that document stays, words that a machine read being labeled, and a few words that others say too, as a law's name.
// Its text is waited for a week at most. Where it can't be read then, or is over a thousand pages or so, or this copy
// lacks the secret that tells the passage, the document has the letter's own words alone from then on, as they are left
// here; so too where nobody read the letter in it, or a machine alone and otherwise than it was, as in a poor scan.
// Once every sending that names it is taken back, so that nothing was sent, the digest of what came goes too, for good
// (`forgetAsItCame`), asked again each day that a hold on it stops that.
//
// Words out of another letter of the team's are of the document that letter had them from. Where it can't be told which
// those are, the blank is `undetermined`; one filled before that letter was recorded as sent then goes with whichever of
// those documents is expunged first. A passage read from a letter whose file gave way since goes here alike.
//
// Rule: the label. A version carries the label that it needs competent review before filing where it is a starter one,
// or where it or an earlier version of its template was made, at whatever remove, from a starter one, reviewed or not,
// or from an approved text that, in it or an earlier version, took its words from one. It comes off by a review of the
// whole of that version, one its profile holds or one a member recorded here, made as a lawyer, that found
// `no_concerns`. One made as a lawyer that found anything else, of the whole or a part, later or on the same day in the
// team's zone, puts it back, until a later one of the whole finds none. `needsLawyerReview` of `found/jurisdictions`
// answers it once, of all the reviews together. No other review and no approval counts, and none of another version. A
// template written from nothing never has it. It stops nothing: such a version is offered, prepared from and sent all
// the same, and no page that is sent carries it.
//
// Rule: whose words, and whether they are gone. What a member wrote is held once, by the act that wrote it, and is
// expunged with that act: a version with its title or sentences, its fills and the reasons in its marks; an approval's
// file. Expunged words read `null`, and never as none given. What went on stays: the versions, who approved and when,
// the stamp, that it was sent, and the digests of the version that is sent, by which `compareCopy` tells it. Of any other
// each digest of what went reads `null`, and what is kept in its place only this copy can read, by a secret that leaves
// with a team's copy alone: so once a sending is recorded a copy is still compared, and a partner's signature taken. Another package's words stand in an approved file alone, whose stamp needs
// them, and a project's stake in that stamp; as they are expunged where they are held, they go here too.
//
// Rule: one spelling. Words are kept in Unicode's composed form with `\n` at line ends, and a fingerprint is of exactly
// those bytes in UTF-8, so that a partner's copy comes to the same. A sentence is its words with the blanks filled,
// trimmed. Titles are compared trimmed, their spaces joined, without regard to case, those of starter templates too. A
// starter version is its number and the digest of its words: once its profile holds others, it is held no longer, and
// then reads as `later_version` and as needing review. A phrase is matched as whole words in any case, by a language's
// primary subtag.
//
// Rule: acts that meet. An act reads and judges, waiting for what must be waited for, and in the transaction that
// writes reads again, without waiting, all it judged by, what another team says of itself too (`workNamed` of
// `slice/import`), and compares. So the second of two revisions is `text_moved`; of a revision and an approval, or an
// approval and a fall of what the text rests on, whichever is second meets what the first left, and no file is made
// whose lines don't fit its own commit; the second of two sendings is `text_sent`, and the action has one entry; two
// versions of one template both land, each with its number; and no act writes back words expunged meanwhile.
//
// Rule: what a refusal tells. What it concerns stands in its items by its id, and anything else as a fact
// (`RefusalFact` of `kernel/ops`): each `sentence` and each `blank` by its words exactly as the text has them, none
// left out; the `field` at fault; a `size` and its `bound`. What a package beneath told of its own refusal is passed on
// whole. A thing hidden from the caller is refused as one not held, and nothing tells of it.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { TemplateBlank } from "@civicsmith/found-jurisdictions";
import type { Capturing, InformationId } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { RestingReader, SentLetterReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  OwnMatterReader,
  PositionCode,
  StakeReader,
} from "@civicsmith/kernel-authority";
import type { Grade, GradeLetter } from "@civicsmith/kernel-dimension";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  OffendingItems,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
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
import type {
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  Proposed,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  ActionId,
  ActionKind,
  Actions,
  ActionUnknown,
  Written as ActionWords,
  BreachUngrounded,
  DemandKindUnlisted,
  DocumentUnknown,
  EntryId,
  EntryUnknown,
  HeldAsAsked,
  KindUnknown,
  NothingThere,
  PositionMalformed,
  RegistrationRefused,
  TextMalformed,
  TooMany,
  Wording,
} from "@civicsmith/slice-action";
import type {
  ActionDates,
  ClockId,
  ClockUnknown,
  Disclosure,
  SentRefused,
  SentWithNext,
} from "@civicsmith/slice-action-dates";
import type { Credit } from "@civicsmith/slice-case-facts";
import type { SentenceFault } from "@civicsmith/slice-case-judging";
import type { Contents, PieceNamed } from "@civicsmith/slice-content";
import type {
  DeterminationId,
  Determinations,
  DeterminationUnknown,
  FindingAsked,
  FindingRefused,
  RestsOn,
  RestsOnHeld,
} from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { JurisdictionReader } from "@civicsmith/slice-guides";
import type { AcceptedWorkFacts, ImportedFindingRef, Importing } from "@civicsmith/slice-import";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type {
  LitigationHold,
  LitigationHolds,
  LitigationHoldUnknown,
  RemovedUnderHoldSource,
} from "@civicsmith/slice-litigation-holds";
import type { NotOwnHidden, OwnWordsChecker } from "@civicsmith/slice-project-journal";
import type { DemandKindReader, ProjectStances, WordsGone } from "@civicsmith/slice-project-stances";
import type { StakeUnread } from "@civicsmith/slice-projects";
import type { InBandStamp, PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import type { QuestionReading } from "@civicsmith/slice-question-reading";
import type { CoverReader, CreditNotYours } from "@civicsmith/slice-review-copies";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson, Entities, EntityId, EntityUnknown } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Time } from "@civicsmith/substrate-time";
import { sentLetters as sentLettersImpl } from "./src/as-sent.ts";
import { briefingOf as briefingOfImpl } from "./src/blanks.ts";
import { FILINGS_TEAM_TEXTS as FILINGS_TEAM_TEXTS_IMPL } from "./src/bundle.ts";
import {
  approveText as approveTextImpl,
  askForFilings as askForFilingsImpl,
  beforeApproving as beforeApprovingImpl,
  beforePreparing as beforePreparingImpl,
  checkOwnWords as checkOwnWordsImpl,
  compareCopy as compareCopyImpl,
  expungeFromFilings as expungeFromFilingsImpl,
  FILINGS_MAX as FILINGS_MAX_IMPL,
  FILINGS_PACKAGE as FILINGS_PACKAGE_IMPL,
  FILINGS_PAGE_MAX as FILINGS_PAGE_MAX_IMPL,
  FILINGS_TYPES as FILINGS_TYPES_IMPL,
  FILINGS_WORK as FILINGS_WORK_IMPL,
  holdNotice as holdNoticeImpl,
  openFilingsProposals as openFilingsProposalsImpl,
  prepareText as prepareTextImpl,
  proposeForFilings as proposeForFilingsImpl,
  readOutgoing as readOutgoingImpl,
  readTemplate as readTemplateImpl,
  recordSignatory as recordSignatoryImpl,
  recordTextSent as recordTextSentImpl,
  retireTemplate as retireTemplateImpl,
  reviewTemplate as reviewTemplateImpl,
  reviseText as reviseTextImpl,
  TEMPLATE_ID as TEMPLATE_ID_IMPL,
  TEXT_ID as TEXT_ID_IMPL,
  takeBackApproval as takeBackApprovalImpl,
  templates as templatesImpl,
  texts as textsImpl,
  useTemplate as useTemplateImpl,
  writeTemplate as writeTemplateImpl,
} from "./src/declare.ts";
import { disclosuresFor as disclosuresForImpl, stampFor as stampForImpl } from "./src/disclosures.ts";
import { exhibitsFor as exhibitsForImpl } from "./src/exhibits.ts";
import {
  filingsExpungedUnderHold as filingsExpungedUnderHoldImpl,
  stakeCopies as stakeCopiesImpl,
} from "./src/expunge.ts";
import { FILINGS_ITEMS as FILINGS_ITEMS_IMPL } from "./src/items.ts";
import { textsOfAction as textsOfActionImpl } from "./src/outgoing.ts";
import { ownWordsChecker as ownWordsCheckerImpl } from "./src/own-words.ts";
import {
  FILINGS_READINGS as FILINGS_READINGS_IMPL,
  filingsRebuild as filingsRebuildImpl,
  textsResting as textsRestingImpl,
} from "./src/readings.ts";
import { actionOfFiling as actionOfFilingImpl, startFilings as startFilingsImpl } from "./src/start.ts";

// ---- binding ----

/** What filings declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Texts with their cites and marks, approvals with their files, signatures, templates and reviews leave
 *  with a copy of either kind, each of a project marked with it; proposals, the positions of its feed and the secret
 *  behind `TextSeen` never do; the one by which digests are kept (rule: whose words) goes for administrators alone. No table says who gave the team something, so none is a source's. A purge of a text or a
 *  template clears what belongs to it. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
export const FILINGS_PACKAGE: PackageDeclaration<MeaningScope> = FILINGS_PACKAGE_IMPL;
/** What its rows name, for an export. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILINGS_READINGS: OwnerReadings = FILINGS_READINGS_IMPL;

/** The id kind of a text prepared to be sent: prefix `OUTG`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const TEXT_ID: IdKind<"OUTG"> = TEXT_ID_IMPL;
/** The id of a text prepared to be sent. */
export type TextId = Id<"OUTG">;
/** A team's template's id kind: prefix `TMPL`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const TEMPLATE_ID: IdKind<"TMPL"> = TEMPLATE_ID_IMPL;
/** The id of a team's template. */
export type TemplateId = Id<"TMPL">;
/** The types of its bundles, each with one state but a template's, which is in use or retired. */
export const FILINGS_TYPES: readonly BundleType[] = FILINGS_TYPES_IMPL;
/** What of these a search of the team's texts may find (`registerTeamText`): a text's latest words, a document's
 *  passages left out, and a template's name, words and notes. */
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const FILINGS_TEAM_TEXTS: readonly TeamText[] = FILINGS_TEAM_TEXTS_IMPL;

/** Filings' handle, given by the composition root to the packages that depend on it. */
export type Filings = Branded<object, "Filings">;

/** What filings is given at startup: its store handle; its holds on ops, the scheduler, the record, work, bound with
 *  `FILINGS_WORK`, and items, bound with `FILINGS_ITEMS`; the handles it reads by; the active profiles read as one;
 *  authority's readers of who may contribute, of a member's own matter and of a project's stake; the reader of a
 *  member's cover, by which one may be credited; the kinds of lawful demand; the team's jurisdiction, in whose zone a
 *  day is read; the context of the scheduler's own calls, which sees every project, for what is so and is shown to
 *  nobody; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type FilingsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly record: RecordHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly actions: Actions;
  readonly dates: ActionDates;
  readonly holds: LitigationHolds;
  readonly determinations: Determinations;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly reading: QuestionReading;
  readonly publication: Publication;
  readonly importing: Importing;
  readonly publicRead: PublicRead;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly texts: TextKeeping;
  readonly contents: Contents;
  readonly norms: Norms;
  readonly time: Time;
  readonly analysis: Analysis;
  readonly obligations: Obligations;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly profiles: JurisdictionReader;
  readonly contribute: ContributeReader;
  readonly ownMatter: OwnMatterReader;
  readonly stake: StakeReader;
  readonly cover: CoverReader;
  readonly demandKinds: DemandKindReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly whole: () => CallContext;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what filings is given; registers with the record its types, its citing of what each text rests on, so that
 *  whatever moves that flags it, and the project each names as the reader of its focus; registers its producer of
 *  items; fills `registerWordsCopied` of `slice/action` and `registerPublisherWordsCopied` of `slice/import`, by which
 *  words expunged in an action, or a publisher's, go first from every file and every blank here that carries them, on
 *  the same member's act, the hold on each text being asked before anything of it goes; registers with the scheduler
 *  what follows the expunging of a document, here and in the letters sent (rule: a document's passage in a text); provides every op below; and
 *  returns the handle, or refuses. Called once by the composition root, at startup.
 *
 *  A text's bundle has an edge only to what every reader of the text may see; anything else it cites is a row here, of
 *  which the record tells nobody.
 *
 *  Every op that looks admits a member's session and the assistant, but for `holdNotice`, `compareCopy` and
 *  `checkOwnWords`, which admit a session alone. Every authored op admits a member's session (rule: who sees a text,
 *  and who may act on it); one on a template asks contribute alone. */
// canon:6yerxn — A member takes every act that commits the team
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const startFilings: (
  start: FilingsStart,
) => Outcome<
  Filings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startFilingsImpl;
/** Takes the handle, and returns what filings does over its own tables once a team's copy is put back: its feed goes on
 *  past the last position given, and what a blank or an exhibit was read from is indexed again. All else is as it was.
 *  What was proposed is gone, but for the reason a resolved mark keeps; and each page is read once more before an act,
 *  since `TextSeen` begins anew. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const filingsRebuild: (filings: Filings) => OwnerRebuild = filingsRebuildImpl;

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const FILINGS_PAGE_MAX: 200 = FILINGS_PAGE_MAX_IMPL;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more that
 *  the call may see follows. */
// canon:m3nb22 — A count is a disclosure
export type FilingsPage<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The most a text or a template holds, in bytes of UTF-8; and the most of each: cites of one sentence, those kept
 *  unseen not counted, and joint signatories. A reason, a note or a review is held to `ACTION_TEXT_MAX`. */
export const FILINGS_MAX: { readonly words: 65_536; readonly cites: 20; readonly signatories: 20 } = FILINGS_MAX_IMPL;

/** The id of one act here, opaque. Everything a member wrote was written by an act, and is named by it. */
export type FilingsActId = Branded<string, "FilingsActId">;
/** Something a member wrote: the act that wrote it; the words, or `null` with why they are gone, expunged, or kept from
 *  a call that a published case alone let in, since they would tell of a source; and the draft's mark. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export type Written = {
  readonly act: FilingsActId;
  readonly words: string | null;
  readonly gone: Exclude<WordsGone, "withdrawn"> | null;
  readonly drafted: DraftMark | null;
};
/** What a refusal of any act here begins with. */
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing | PositionCode | TextMalformed;
/** The version's words were expunged: it is approved, and put in use, no more. A new version is written. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type WordsRemoved = "words_removed";

// ---- templates ----

/** What a template is for: words to file or send, or a briefing for counsel, which only ever makes a packet's own
 *  section (`slice/counsel-packets`). */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export type TemplateUse = "send" | "brief";
/** The blanks a template or a text may hold, each written `{{name}}`. The first are filled from the record: whom the
 *  action speaks to, by role, body or description; what was done (`act`), and on what day; the norms, findings and
 *  governing laws; the dates it runs under; the venue and how it takes filings; the team's name; and the day of
 *  preparing. The rest a member fills, from `records` on: the records asked for, their period, their form and the most
 *  to pay; how an office knows what the text is about, such as a request's number and day, an agenda item or a docket;
 *  what the member has to say, such as what happened or their reasons; what would put it right; for whom a motion is
 *  made and what is at stake for them; the name and office of whoever signs; and how to reach the team. */
export type BlankName = TemplateBlank;
/** Whose a template is: part of the starter set of a profile, which is Civicsmith's own; or a member's. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export type TemplateOrigin = "starter" | "team";
/** A source a starter template rests on, as its profile gives it: its citation, and where and on what day it was read. */
export type TemplateSource = { readonly citation: string; readonly basis: string };
/** One version of a template as it is read: the template, by the id of a team's or the name a profile gives a starter
 *  one; the version; its words, `null` once expunged; its notes; whether it is offered, which one expunged never is;
 *  who wrote it, for one that no person wrote a `named` Civicsmith, as its profile says, and what it was made from,
 *  `withheld` where that is a text the call may not see; every other member who had a hand in it, or person the profile
 *  names; its reviews; when it was written, `null` for a starter one whose profile doesn't say; for a starter one what
 *  its profile states of it, its sources and who approved it, `null` where nobody has; and `needsReview`, whether it
 *  carries the label (rule: the label). */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export type TemplateVersion = {
  readonly template: string;
  readonly version: number;
  readonly words: Written | { readonly profile: string };
  readonly notes: Written | { readonly profile: string } | null;
  readonly inUse: boolean;
  readonly by: Actor | { readonly named: string };
  readonly from:
    | { readonly template: string; readonly version: number }
    | { readonly text: TextId }
    | { readonly withheld: true }
    | null;
  readonly contributors: readonly (Actor | { readonly named: string })[];
  readonly reviews: readonly TemplateReview[];
  readonly at: string | null;
  readonly sources: readonly TemplateSource[];
  readonly approvedBy: string | null;
  readonly needsReview: boolean;
};
/** A review of one version: the act that recorded it, `null` for one its profile holds; by whom, a member, or a
 *  professional outside the team, by name, organization and the credential they state, which nobody here checked;
 *  whether they made it as a lawyer; what they found; what they looked at, and whether that is the whole version; their
 *  words; and who recorded it, and when. Once its act is expunged a professional's `named` reads `null`, with all they
 *  wrote, and what the review found stays. It is shown, and is a condition of nothing; a lawyer's bears on the label
 *  (rule: the label). */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type TemplateReview = {
  readonly act: FilingsActId | null;
  readonly by:
    | Actor
    | { readonly named: string | null; readonly of: string | null; readonly credential: string | null };
  readonly asLawyer: boolean;
  readonly found: "no_concerns" | "concerns" | "changes_asked" | "comment";
  readonly looked: Written | string;
  readonly whole: boolean;
  readonly says: Written | string | null;
  readonly recordedBy: Actor | null;
  readonly at: string;
};
/** A template as it is listed: its id or name; whose it is; its title, `null` once the act that gave it was expunged;
 *  the kind of action it is for; what it is for; the purpose of the texts it is offered for, `null` for a briefing; the
 *  profiles it was written for, `null` for any place; when and why it was retired, or `null`; its latest version in
 *  use, `null` for none; and whether that version carries the label (rule: the label). */
// canon:s8rx2c — Filing template
export type TemplateListed = {
  readonly template: string;
  readonly origin: TemplateOrigin;
  readonly title: string | null;
  readonly kind: ActionKind;
  readonly use: TemplateUse;
  readonly purpose: TextPurpose["for"] | null;
  readonly profiles: readonly string[] | null;
  readonly retired: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly latest: number | null;
  readonly needsReview: boolean;
};

/** No template or version is held under that name. */
export type TemplateUnknown = "template_unknown";
/** The words hold a blank that is none of `BlankName`; facts name each (`blank`). */
export type BlankUnknown = "blank_unknown";
/** Words to send are kept for a kind that a profile says only counsel may file: at that risk a template is a
 *  briefing. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export type CounselOnly = "counsel_only";
/** Words to send are kept for a kind whose venue is a court. */
// canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
export type CourtPetition = "court_petition";
/** Another template in use, of that kind, has the title. */
export type TitleTaken = "title_taken";
/** The template is retired: no version is added to it, and it offers none. */
export type TemplateRetired = "template_retired";
/** The template is a profile's starter one, which is not the team's to add a version to, put in use, take out or
 *  retire. A change to one is a new template of the team's, made from it. */
export type TemplateStarter = "template_starter";

/** Takes a template a new version is for, or for a new one its title, its kind, what it is for, the purpose of the
 *  texts it is to be offered for, or `null` to keep that of what it was made from, `action` where that is nothing, and
 *  the profiles it is written for or `null`; its words and notes; the version or the approved text it was made from, or
 *  `null`; and whether it is in use at once; and keeps the version, for good as it is. A change to a starter one is a
 *  new template of the team's, which carries the label (rule: the label). No other member's approval is needed. Rung:
 *  reversible. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
// canon:ryzrxm — A machine proposes template wording and nothing else
export const writeTemplate: Op<
  {
    readonly of:
      | { readonly template: string }
      | {
          readonly title: string;
          readonly kind: string;
          readonly use: TemplateUse;
          readonly purpose: TextPurpose["for"] | null;
          readonly profiles: readonly string[] | null;
        };
    readonly words: Wording;
    readonly notes: Wording | null;
    readonly from: { readonly template: string; readonly version: number } | { readonly text: string } | null;
    readonly inUse: boolean;
  },
  { readonly template: TemplateId; readonly version: number },
  | ActRefused
  | TemplateUnknown
  | TemplateStarter
  | TemplateRetired
  | KindUnknown
  | TitleTaken
  | BlankUnknown
  | CounselOnly
  | CourtPetition
  | TextUnknown
  | NotApproved,
  "authored"
> = writeTemplateImpl;
/** Takes a version of a team's template and whether it is in use, and puts it in use or takes it out. Rung:
 *  reversible. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const useTemplate: Op<
  { readonly template: string; readonly version: number; readonly inUse: boolean },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired | WordsRemoved,
  "authored"
> = useTemplateImpl;
/** Takes a team's template and why, and retires it whole: it offers nothing from then on, and everything of it stays
 *  readable. It asks for no password, since nothing is lost. Rung: terminal. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export const retireTemplate: Op<
  { readonly template: string; readonly reason: Wording },
  { readonly template: TemplateListed },
  ActRefused | TemplateUnknown | TemplateStarter | TemplateRetired,
  "authored"
> = retireTemplateImpl;
/** Takes a version of a template, a starter one too, and a review of it, the member's own or one a professional gave
 *  them, with whether it was made as a lawyer, and keeps it beside the version. Whether they are one is the member's
 *  word. A lawyer's may take the label off, in this team alone (rule: the label). Rung: reversible. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export const reviewTemplate: Op<
  {
    readonly template: string;
    readonly version: number;
    readonly by: "me" | { readonly named: string; readonly of: string | null; readonly credential: string | null };
    readonly asLawyer: boolean;
    readonly found: TemplateReview["found"];
    readonly looked: Wording;
    readonly whole: boolean;
    readonly says: Wording | null;
  },
  { readonly review: TemplateReview },
  ActRefused | TemplateUnknown,
  "authored"
> = reviewTemplateImpl;
/** Takes a kind or `null`, whether retired ones are listed too, a position (or `null`) and a limit, and answers the
 *  library: the team's templates and the starter ones, by kind and title. It suggests no act. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const templates: Op<
  {
    readonly kind: string | null;
    readonly retired: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  FilingsPage<TemplateListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = templatesImpl;
/** Takes a template, and answers it with every version, the latest first; a starter one with the version its profile
 *  has now. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export const readTemplate: Op<
  { readonly template: string },
  { readonly template: TemplateListed; readonly versions: readonly TemplateVersion[] },
  ArgumentsMalformed | TemplateUnknown,
  "look"
> = readTemplateImpl;

// ---- what the record gives for a text ----

/** What a text is for: to be sent as the action's own; an account that documents a possible infraction, for an
 *  audience; or a notice that offers whoever broke a norm the chance to fix it. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export type TextPurpose =
  | { readonly for: "action" }
  | { readonly for: "account"; readonly audience: "the_office" | "members" | "oversight" | "public" | "anyone" }
  | { readonly for: "chance_to_fix" };
/** Something shown once as a text is prepared, never on its face and never a refusal: a legal fact that bears on the
 *  kind, or, once the member says that the text names a pending measure or a candidate, the rule on campaign spending,
 *  each in the profile's words with its citation; that thanks name staff publicly; that a packet for counsel can be
 *  made too (`slice/counsel-packets`); that the template was written for other places; and whether the team has a stake
 *  here beyond its usual one, asked where the risk is not the first tier. */
// canon:g620gz — Legal facts are shown with their citations at the moment they matter
// canon:y8zgab — When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once
// canon:qnq3rg — Recognition may name staff in their official roles without consent, with a one-time reminder that thanks names them publicly
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type TextNotice =
  | {
      readonly notice: "legal_fact" | "campaign_rule";
      readonly says: string;
      readonly citation: string;
    }
  | { readonly notice: "thanks_name_staff" | "packet_offered" | "stake_asked" }
  | { readonly notice: "written_elsewhere"; readonly profiles: readonly string[] };
/** One exhibit a text or a packet rests on: the piece; its capture grade; whether another party's copy bears it out, as
 *  its document is co-attested (`gradeOf` of `intake/capture`); and how it stands to what the venue asks: accepted,
 *  short of it, or one the other side could contest; `undetermined` where no standard is shown. No action is
 *  refused for it. A text's are the pieces that the findings and determinations it cites, and those its action rests
 *  on, name themselves, each once, while its document is held; of another team's finding none, since what that rests on
 *  is theirs to show. */
// canon:frq2dt — Grade A is the highest grade the product offers, not a minimum
export type Exhibit = {
  readonly piece: PieceNamed;
  readonly grade: Grade | null;
  readonly borneOut: boolean | "undetermined";
  readonly atVenue: "accepted" | "short" | "contestable" | "undetermined";
};
/** The standard of evidence that the venue of an action sets, in the profile's words, with the letters it accepts. */
export type VenueStandard = { readonly says: string; readonly accepts: readonly GradeLetter[] };
/** That a passage of a document was removed here, once the document was; and when, `null` where it is kept from
 *  everybody and not removed yet, as while a hold stops that. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type PassageRemoved = { readonly why: "passage_removed"; readonly at: Instant | null };
/** A blank as the record fills it: its value and what that was read from; or why it has none: nothing is recorded; it
 *  can't be told; something is withheld from the caller; not every reader of the text may see it; what filled it, or
 *  would, was expunged; or a member fills it (rules: how a blank is filled; a document's passage in a text). A value is
 *  never invented, and `from` names nothing that the call may not see. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export type BlankFilled = { readonly name: BlankName } & (
  | {
      readonly value: string;
      readonly from:
        | readonly Id<string>[]
        | { readonly changed: readonly Id<string>[] }
        | "member"
        | "profile"
        | "team";
    }
  | {
      readonly value: null;
      readonly why: "not_recorded" | "undetermined" | "withheld" | "not_for_all" | "expunged" | "yours_to_fill";
    }
  | ({ readonly value: null } & PassageRemoved)
);
/** One point of an account, put together from the record without any AI: what was done, by which office; what the norm
 *  requires; how the two sit; what the breach did; or what is still uncertain. Each is quoted from the record, with
 *  what a sentence that says it would cite, and with its grade where it has one. */
// canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export type AccountPoint = {
  readonly point: "act" | "norm" | "finding" | "consequence" | "uncertain";
  readonly says: string;
  readonly cites: readonly TextCite[];
  readonly grade: Grade | null;
};
/** How the passages that the record gives for a blank read to a member, opaque, given back as they state that blank. */
// canon:343836 — A write over a stale base is never silently applied
export type GivenSeen = Branded<string, "GivenSeen">;
/** Takes an action that has not ended and what a text would be for, and answers what the record gives for it: the
 *  templates offered, now that the act is chosen, a starter one whether or not anybody has reviewed or approved it,
 *  each version with whether it carries the label (rule: the label), the latest of each first and none at the highest
 *  risk; how each blank would be filled; the points of an account; the exhibits and the venue's standard; the official
 *  responsible in the office addressed, `null` where the record names none; what is shown once; whether anything of
 *  this is withheld from the call; every code by which preparing one would be refused, by the very judge that refuses
 *  it; and how the passages given read.
 *
 *  A template is offered for texts of its own purpose alone: a starter one for `account` or `chance_to_fix` where its
 *  profile gives it for that, and else for `action`. */
// canon:qjcerb — A template is offered only after a member has chosen the act
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const beforePreparing: Op<
  { readonly action: string; readonly purpose: TextPurpose },
  {
    readonly templates: readonly (TemplateListed & {
      readonly versions: readonly { readonly version: number; readonly needsReview: boolean }[];
    })[];
    readonly blanks: readonly BlankFilled[];
    readonly points: readonly AccountPoint[];
    readonly exhibits: readonly Exhibit[];
    readonly standard: VenueStandard | null;
    readonly responsible: EntityId | null;
    readonly notices: readonly TextNotice[];
    readonly withheld: boolean;
    readonly refusedFor: readonly (TextPrepareRefused | PositionCode)[];
    readonly seen: GivenSeen;
  },
  ArgumentsMalformed | ActionUnknown,
  "look"
> = beforePreparingImpl;

// ---- a text's sentences ----

/** What a sentence rests on, unchecked: a finding of the three kinds a determination may rest on; a determination; an
 *  entry of the team's own dated correspondence; or, given back as it was read, what a sentence cites that the member
 *  may not see (`TextCite`). */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export type TextCiteAsked =
  | { readonly finding: FindingAsked }
  | { readonly determination: string }
  | { readonly entry: string }
  | { readonly withheld: number };
/** The same as it is read. `withheld` stands once for all that a sentence cites and the call may not see, however many:
 *  the place of that sentence, from zero, in the version read. Given back with a sentence of the next version it keeps
 *  them there as they were, unseen; not given back, they are dropped. */
// canon:343836 — A write over a stale base is never silently applied
export type TextCite =
  | { readonly finding: RestsOn }
  | { readonly determination: DeterminationId }
  | { readonly entry: EntryId }
  | { readonly withheld: number };
/** How a member states a sentence: as fact; as their opinion or a question, which are never flagged for want of
 *  evidence; or as what the team itself is doing, which needs none. Each lifts the need for evidence and nothing else:
 *  a sentence is held to whatever it cites, however it is stated. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export type StatedAs = "fact" | "opinion" | "question" | "own_doing";
/** How a member resolves a sentence pointed out, for whatever reason, but by rewriting it: it stands, and why, in their
 *  own words, such as that the act only asks, that it is no policy position, that it asks nothing for the team, or that
 *  a name is needed; or it does say that a norm was broken, and the action claims so. Nothing judges those words. */
// canon:kd939c — Tools are advisory, transparent and optional
export type ResolutionAsked = { readonly stands: Wording } | { readonly claimsBreach: true };
/** What a member says of one sentence, named by its words exactly as the text has them once its blanks are filled, or
 *  as its template has them, which is taken as of the filled one: how it is stated, what it rests on, and how it is
 *  resolved, `null` where nothing was pointed out or nobody has yet. */
export type SentenceMark = {
  readonly sentence: string;
  readonly as: StatedAs;
  readonly cites: readonly TextCiteAsked[];
  readonly resolved: ResolutionAsked | null;
};
/** A mark names a sentence the text does not have, two name the same one, or one gives back a withheld cite that the
 *  version read does not have there. */
export type SentenceUnknown = "sentence_unknown";

/** Why a sentence is pointed out: it reads as asserting a breach; as stating a policy position; as asking something for
 *  the team or its members; or it names staff below the official responsible. A sentence reads so by a phrase of the
 *  lists held for the text's language, which a profile may extend, or, for a name, by one the record holds among those
 *  who acted; or because somebody who looked the text through proposed it, labeled the assistant's work where it is
 *  (`machine`). Whoever pointed it out, the member resolves it. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
// canon:n32n8k — In testimony prepared as the team's act, a sentence stating a policy position is pointed out for removal
// canon:xnx12s — A notice or demand asks only for what the rule requires, the remedy and the legal routes, and the system drafts nothing for the team's benefit
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
export type PointedOut = {
  readonly for: "asserts_breach" | "states_position" | "asks_own_benefit" | "names_staff";
  readonly phrase: string;
  readonly by: "list" | "record" | { readonly proposal: WorkProposalId; readonly machine: boolean };
};
/** What the check finds in a sentence, and the words it is of. */
export type FaultShown = {
  readonly code: SentenceFault["code"] | "language_unread" | "document_unread";
  readonly said: string | null;
};
/** One sentence as it is read: its words; how it is stated and what it rests on; what the record does not bear out in
 *  it, or contradicts, by the check a case's account is held to, `null` where it cites something withheld, since it
 *  can't then be checked for this reader, and `language_unread` for one stated as fact in a language that check doesn't
 *  read, English alone being read, where it finds nothing: it is not said to be borne out; beside what it finds,
 *  `document_unread` where a letter cited is of a document whose text isn't read whole, which may hold what is missing;
 *  what is pointed out; how that was resolved, and whether that covers every reason there is now (rule: how a
 *  sentence stands). */
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export type SentenceShown = {
  readonly words: string;
  readonly as: StatedAs;
  readonly cites: readonly TextCite[];
  readonly faults: readonly FaultShown[] | null;
  readonly pointed: readonly PointedOut[];
  readonly resolved:
    | (({ readonly stands: Written } | { readonly claimsBreach: true }) & {
        readonly covers: boolean;
      })
    | null;
};

// ---- preparing a text ----

/** The action has ended. */
export type ActionOver = "action_over";
/** Nobody has said how much harm a wrong filing could do, and the action claims that a norm was broken, so nothing is
 *  prepared for a venue: a member states the risk on the action first. What claims no breach only asks, seeks evidence
 *  or enforces the team's own request, and is never held back for it. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export type RiskUnstated = "risk_unstated";
/** At this risk counsel drafts and files: a packet is made instead (`slice/counsel-packets`). */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export type CounselDrafts = "counsel_drafts";
/** The template is for another kind of action or another purpose, is a briefing, or that version is not in use. */
export type TemplateNotOffered = "template_not_offered";
/** The language is not one a text can be written in: no language tag. A language with no list of phrasings is taken,
 *  and the text then says that its sentences were not looked through. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
export type LanguageMalformed = "language_malformed";
/** An account is asked for, or a chance to fix, and the action rests on no determination and no question, by what is
 *  so: of one that rests on what the call may not see, `withheld` is said and not this. Whether what it rests on may be
 *  an infraction is a member's to say, and is not judged here. */
export type NothingToDocument = "nothing_to_document";
/** Why a text is not prepared for an action. */
export type TextPrepareRefused = ActionOver | RiskUnstated | CounselDrafts | NothingToDocument;

/** What a text states, unchecked: where its words start, a version of a template, whose blanks are filled, or the
 *  member's own; what the member fills blanks with; its marks; its language, by its tag; whether it names a pending
 *  measure or a candidate; and the date of the action (`clockOf` of `slice/action-dates`) by which an answer is asked
 *  for, or `null`; and `given`, the `seen` of `beforePreparing` as the member read it, needed where `fills` states `act`
 *  otherwise than the version before had it, else `null` (rule: a document's passage in a text). */
export type TextAsked = {
  readonly words: Wording | { readonly template: string; readonly version: number };
  readonly fills: Readonly<Partial<Record<BlankName, string>>>;
  readonly marks: readonly SentenceMark[];
  readonly language: string;
  readonly namesBallot: boolean;
  readonly answerBy: string | null;
  readonly given: string | null;
};
/** Why what a text states is refused. */
export type TextStatedRefused =
  | TemplateUnknown
  | TemplateRetired
  | TemplateNotOffered
  | BlankUnknown
  | LanguageMalformed
  | SentenceUnknown
  | FindingRefused
  | DeterminationUnknown
  | EntryUnknown
  | ClockUnknown
  | TooMany;
/** Takes an action, what the text is for and what it states, and keeps it as a draft's first version, each blank the
 *  record has a value for filled and every other left standing. It commits the team to nothing. Rung: reversible. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:5azazj — Communication
// canon:extqfz — Filing
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
export const prepareText: Op<
  { readonly action: string; readonly purpose: TextPurpose; readonly states: TextAsked },
  { readonly text: OutgoingShown },
  ActRefused | ActionUnknown | TextMoved | TextPrepareRefused | TextStatedRefused,
  "authored"
> = prepareTextImpl;
/** No text has the id, or it has no such version, or the call may not see it; all alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TextUnknown = "text_unknown";
/** How a text read when a member looked at it: the version read, which no act takes once there is a later one, every
 *  sentence pointed out with why, and everything it rests on (rule: what moved), as far as they may see it; opaque, and
 *  given back with an act that revises or approves it. */
// canon:343836 — A write over a stale base is never silently applied
export type TextSeen = Branded<string, "TextSeen">;
/** Since the member read it another version was written, a sentence was pointed out, something the text rests on moved
 *  (rule: what moved), or the passages the record gives are others (`GivenSeen`), as far as they may see it. Nothing is
 *  written: they read it again. */
export type TextMoved = "text_moved";
/** The text was recorded as sent, and that entry stands. Another is prepared. */
export type TextSent = "text_sent";
/** Takes a text not yet sent, how it read and what it states now, and keeps that as its next version. No approval of an
 *  earlier one holds for it. Rung: reversible. */
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export const reviseText: Op<
  { readonly text: string; readonly seen: string; readonly states: TextAsked },
  { readonly text: OutgoingShown },
  ActRefused | TextUnknown | TextMoved | TextSent | TextPrepareRefused | TextStatedRefused,
  "authored"
> = reviseTextImpl;
/** What a text or a packet discloses of what it rests on: as its action does (`Disclosure` of `slice/action-dates`);
 *  and of another team's finding whose it is, by its case, edition and what shows it to be theirs, when this team
 *  accepted it, and that team's identity and stake as last read. `work` is as it was last read, `null` where nothing of
 *  it is held any more. Of what this team's members wrote it carries an override's reason alone: why they accepted the
 *  finding, and what they found missing, stay inside. */
export type FaceDisclosure =
  | Exclude<Disclosure, { readonly discloses: "another_team" }>
  | {
      readonly discloses: "another_team";
      readonly finding: AsData<ImportedFindingRef>;
      readonly work:
        | (Pick<AsData<AcceptedWorkFacts>, "team" | "case" | "edition" | "shown" | "says"> & {
            readonly acceptedAt: Instant;
          })
        | null;
    };

/** Something printed with a text, before its words and in this order, as a code and what it is about: the stake that
 *  its action declares in the matter, where it declares one, beside what the stamp says of the project's; for a filing
 *  of the second tier, the profile's advice to have it reviewed; everything the action discloses of what it rests on,
 *  and what each finding cited here discloses (rule: what a text rests on); for a request for comment, and an account
 *  sent to the office, that a reply may be quoted unless it says otherwise; the terms of a press action; the day an
 *  answer is asked by; and the exhibits whose grade the other side could contest. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:a99j6g — A tier 2 filing carries its advisory note recommending legal review before filing
// canon:00ss3p — A departure from the team's standard is visible to every reader
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
// canon:0zcpjb — Press terms are noted on each press action
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export type FaceLine =
  | { readonly line: "stake"; readonly says: ActionWords }
  | { readonly line: "advice"; readonly says: string | null }
  | { readonly line: "discloses"; readonly what: FaceDisclosure }
  | { readonly line: "may_be_quoted" }
  | { readonly line: "press_terms"; readonly embargoUntil: string | null; readonly releaseAt: string | null }
  | { readonly line: "answer_by"; readonly clock: ClockId; readonly due: AsJson<DueDate> }
  | { readonly line: "contestable"; readonly exhibits: readonly PieceNamed[] };
/** What an approved text is, whole: its words, language, lines and exhibits. */
export type OutgoingFile = {
  readonly format: "civicsmith-outgoing/1";
  readonly words: string;
  readonly language: string;
  readonly lines: readonly FaceLine[];
  readonly exhibits: readonly Exhibit[];
};
/** What is left of an approved file once a passage was removed from its words, and what was printed with them, but an
 *  exhibit that a purge has left nobody to be told of (rule: a document's passage in a text). */
export type FileLeft = Omit<OutgoingFile, "format" | "words"> & {
  readonly words: readonly (string | PassageRemoved)[];
};
/** A member's approval of one version: who, when, how they are credited; what they approved; `text`, the canonical JSON
 *  of exactly that, stored and never made again; the stamp over its bytes, with the team's identity and its stakes as
 *  they stood, the project's `expunged` once it was; the fingerprint of the words alone, the same in every copy that
 *  has the same words, and like the stamp's `sha256` `null` once what it is of went unsent (rule: whose words); whether a later one of the same member took its place; and when and why it was taken back, or
 *  `null`. `file` and `text` are `null` where they are `gone`: `expunged`, by this act, the version's or that of words
 *  the file prints, or, where only a document's passage was removed, in part, `left` being the rest; or `withheld`,
 *  whole, from a call that may not see all they hold. Whoever makes the page puts `text` in the file too, so that the
 *  stamp can be checked. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type Approval = {
  readonly approval: FilingsActId;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly file: OutgoingFile | null;
  readonly text: string | null;
  readonly gone: "expunged" | "withheld" | null;
  readonly left: FileLeft | null;
  readonly stamp: Omit<InBandStamp, "matterStake" | "sha256"> & {
    readonly sha256: Sha256Hex | null;
    readonly matterStake: InBandStamp["matterStake"] | "expunged";
  };
  readonly fingerprint: Sha256Hex | null;
  readonly replaced: boolean;
  readonly takenBack: { readonly at: Instant; readonly why: Written } | null;
};
/** A partner's signature to a joint text, as that organization gave it by its own act: whose; the fingerprint of the
 *  words it approved, `null` as an approval's is; how that is held, by a document, `null` where the call may not see it, or by a member's account;
 *  and who recorded it, when. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export type Signatory = {
  readonly of: EntityId;
  readonly fingerprint: Sha256Hex | null;
  readonly held: { readonly document: InformationId | null } | { readonly account: Written };
  readonly by: Actor;
  readonly at: Instant;
};
/** A text as it is listed: its id, action and project; whether it goes to a venue, as a filing does, or is any other
 *  communication, by whether an action of its kind to whom it speaks has one, known or not, as far as the call sees what it follows;
 *  what it is for; its latest version, by whom and when;
 *  who has an approval of that version standing; and, while it is sent (rule: how a text stands), which version went
 *  and the entry that records it, else `null`. */
// canon:extqfz — Filing
// canon:5azazj — Communication
export type TextListed = {
  readonly text: TextId;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly is: "filing" | "communication";
  readonly purpose: TextPurpose;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  readonly approvedBy: readonly Actor[];
  readonly sent: { readonly version: number; readonly entry: EntryId } | null;
};
/** One version of a text as its page reads it: what a list shows, its version, by whom, when and the approvals being
 *  those of the version read, and which is the latest; its words; its sentences; its blanks, open and filled; the
 *  template version its words were last taken from, in it or an earlier version, with whether a later one is in use, or
 *  its profile holds that one no longer, or it was retired since, and whether that version carries the label as it
 *  stands when read; its language, and whether a list of phrasings is held for it; the lines it would carry; what is
 *  shown once; its exhibits and the venue's standard; the approvals and signatories; for one sent, whether the document
 *  sent holds the words approved, as `compareCopy` tells it: `true` where its own text has them, else `undetermined`,
 *  as of a scan, a venue's form, a text not read yet, one that a passage was taken out of, or a version since expunged;
 *  which documents that the call may see might still hold some of a passage taken out of the letter sent, as told when it
 *  went, each of which goes only by an act of its own: the letter's own document is among them where a few of the
 *  passage's words stand once more in it, or a machine read pages beneath a typed letter; whether something it rests on
 *  moved since the version was written (rule: what moved); whether anything is withheld; and how it read. Where `words` reads
 *  `null`, its sentences, blanks, lines and exhibits are none, since they would say some of it again. What it says
 *  stays a draft until a member approves it. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export type OutgoingShown = TextListed & {
  readonly words: Written;
  readonly sentences: readonly SentenceShown[];
  readonly blanks: readonly BlankFilled[];
  readonly template: {
    readonly template: string;
    readonly version: number;
    readonly since: "current" | "later_version" | "retired";
    readonly needsReview: boolean;
  } | null;
  readonly language: string;
  readonly phrasingsHeld: boolean;
  readonly lines: readonly FaceLine[];
  readonly notices: readonly TextNotice[];
  readonly exhibits: readonly Exhibit[];
  readonly standard: VenueStandard | null;
  readonly approvals: readonly Approval[];
  readonly signatories: readonly Signatory[];
  readonly latest: number;
  readonly asApproved: true | "undetermined" | null;
  readonly passageElsewhere: readonly InformationId[];
  readonly basisMoved: boolean;
  readonly withheld: boolean;
  readonly seen: TextSeen;
};
/** Takes a text and a version, or `null` for the latest, and answers it. */
export const readOutgoing: Op<
  { readonly text: string; readonly version: number | null },
  { readonly text: OutgoingShown },
  ArgumentsMalformed | TextUnknown,
  "look"
> = readOutgoingImpl;
/** Takes an action or a project or neither, whether only those approved and not recorded as sent, a position (or
 *  `null`) and a limit, and answers the texts the call may see, newest first. To list by something the call may not see
 *  answers none, as by an id that names nothing. */
// canon:m3nb22 — A count is a disclosure
export const texts: Op<
  {
    readonly action: string | null;
    readonly project: string | null;
    readonly unsent: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  FilingsPage<TextListed>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = textsImpl;

// ---- approving and sending ----

/** A sentence says other than what it cites holds; facts give each (`sentence`). No act sends it: the member rewrites
 *  it. One that is their own opinion or question is said in their own words, citing nothing it departs from; to state
 *  the same sentence with the same cite as an opinion changes nothing (`slice/case-judging`'s `checkSentences`). */
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type SentenceContradictedHeld = "sentence_contradicted_held";
/** A sentence pointed out, by a list, the record or a proposal, is not resolved, or not for a reason that came since;
 *  facts give each (`sentence`). */
export type SentenceUnresolved = "sentence_unresolved";
/** A sentence is resolved as saying that a norm was broken, and the action does not claim so. The member makes it claim
 *  so first (`slice/action`'s `changeWithReason`). */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export type BreachNotClaimed = "breach_not_claimed";
/** A blank still stands in the words; facts name each (`blank`). */
export type BlankOpen = "blank_open";
/** A notice of the chance to fix, or an account sent to the office, names no day by which an answer is asked for, or
 *  one that is no pending date of the action any more. */
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export type AnswerDayMissing = "answer_day_missing";
/** A sentence cites something withheld from the caller, or something that the file must disclose or show as an exhibit
 *  is, so it can't be checked for them, nor say all that it must. Somebody who may see it approves it. What else of the
 *  action is withheld refuses nothing. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
export type TextWithheld = "text_withheld";
/** Why a text is not approved. */
export type ApproveRefused =
  | TextSent
  | TextPrepareRefused
  | WordsRemoved
  | TextWithheld
  | SentenceContradictedHeld
  | SentenceUnresolved
  | BreachNotClaimed
  | BreachUngrounded
  | BlankOpen
  | AnswerDayMissing
  | StakeUnread;
/** Takes a text, and answers every code by which approving its latest version would be refused now, with the sentences
 *  and the blanks each is about, in the order and by the very judge by which `approveText` refuses. */
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const beforeApproving: Op<
  { readonly text: string },
  {
    readonly refusedFor: readonly {
      readonly code: ApproveRefused | PositionCode;
      readonly sentences: readonly string[];
      readonly blanks: readonly BlankName[];
    }[];
  },
  ArgumentsMalformed | TextUnknown,
  "look"
> = beforeApprovingImpl;
/** Takes a text, how it read and how the caller is credited, and approves its latest version as the member who will
 *  send it: the check is made again on the words as they stand, and what is approved is stamped, with the project's bar
 *  and stake as they are in that commit, which waits while the stake can't be read. Whether a claim of a breach has a
 *  ground is `claimStands` of `slice/action`'s to say. It waits for no other member, and sends nothing; each member who
 *  sends the text approves it. A sentence the record does not support, and is not said to be contradicted by, is
 *  pointed out and stops nothing. Rung: reversible. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
// canon:6yerxn — A member takes every act that commits the team
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export const approveText: Op<
  { readonly text: string; readonly seen: string; readonly credit: Credit },
  { readonly text: OutgoingShown; readonly approval: Approval },
  ActRefused | TextUnknown | TextMoved | ApproveRefused | CreditNotYours,
  "authored"
> = approveTextImpl;
/** The caller has no approval standing of that version; for a partner's signature, no member has one of any. */
export type NotApproved = "not_approved";
/** Takes a version of a text the caller approved and why, and takes that approval back, so that nobody is reminded to
 *  send it. Rung: reasoned. */
export const takeBackApproval: Op<
  { readonly text: string; readonly version: number; readonly reason: Wording },
  { readonly text: OutgoingShown },
  ActRefused | TextUnknown | NotApproved | TextSent,
  "authored"
> = takeBackApprovalImpl;
/** Takes the version of a text the caller approved and sent, the document that holds what was sent, captured first, and
 *  what else `slice/action` asks of a sending; and records that they sent it, in one commit with the action's own entry
 *  (`recordSentFor` of `slice/action-dates`). That a later version was written since, or that what the text rests on
 *  moved, does not refuse it: it happened. Nor does a document whose words can't be told to be those approved, which
 *  the text then says (`asApproved`), nor that its words were expunged. Rung: reversible. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
export const recordTextSent: Op<
  {
    readonly text: string;
    readonly version: number;
    readonly document: string;
    readonly sent: Omit<SentWithNext, "action" | "held">;
  },
  { readonly text: OutgoingShown },
  ActRefused | TextUnknown | NotApproved | TextSent | ActionUnknown | SentRefused,
  "authored"
> = recordTextSentImpl;
/** Takes a text, a version of it that was approved, and the words of a copy that somebody shows, at most four times
 *  `FILINGS_MAX.words`, which it keeps nowhere; and answers whether they hold the words approved, by a digest of those:
 *  letters, digits and marks alone are compared, wherever the copy's lines end and whatever stands around them. `false`
 *  says only that these words don't hold them. `withheld` is told to a call that may not see the words. It is
 *  `undetermined` where that can't be told, and once words of a version went that isn't sent, or somebody could try what
 *  they were (rule: whose words). */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const compareCopy: Op<
  { readonly text: string; readonly version: number; readonly words: string },
  { readonly same: boolean | "withheld" | "undetermined" },
  ArgumentsMalformed | TextUnknown | TextMalformed | NotApproved,
  "look"
> = compareCopyImpl;
/** The organization is no partner of the text's action. */
export type NotAPartner = "not_a_partner";
/** The fingerprint is that of no version a member here approved, or of one not sent of which words went, whose
 *  fingerprint is told no more: the two teams approved different words. */
export type FingerprintDiffers = "fingerprint_differs";
/** Takes a text some member approved, a partner, the fingerprint of what the partner approved in its own copy and how
 *  that is held, and records its signature. It is that organization's own act, recorded here; no team approves for
 *  another. Rung: reversible. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export const recordSignatory: Op<
  { readonly text: string; readonly of: string; readonly fingerprint: string; readonly held: HeldAsAsked },
  { readonly signatory: Signatory },
  ActRefused | TextUnknown | NotApproved | EntityUnknown | NotAPartner | FingerprintDiffers | DocumentUnknown | TooMany,
  "authored"
> = recordSignatoryImpl;

/** The hold was released, so nothing is to be kept for it. */
export type HoldOver = "hold_over";
/** Takes a litigation hold that stands, the words of a notice telling members what to keep outside Civicsmith, or
 *  `null` for none yet, their language and how the caller is credited; and answers the hold, from which the words are
 *  put together, and, for words, the file to send, stamped for the project of what the hold is on, with the mark of the
 *  machine's draft they began as, `null` for none, which its text states too. It keeps nothing: the member sends it by
 *  their own hand and says so (`recordHoldNotice` of `slice/litigation-holds`). */
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
// canon:c0p1qh — Hold notice
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const holdNotice: Op<
  {
    readonly hold: string;
    readonly words: Wording | null;
    readonly language: string;
    readonly credit: Credit;
  },
  {
    readonly hold: LitigationHold;
    readonly file: {
      readonly text: string;
      readonly stamp: InBandStamp;
      readonly drafted: DraftMark | null;
    } | null;
  },
  | ArgumentsMalformed
  | NotASession
  | LitigationHoldUnknown
  | HoldOver
  | LanguageMalformed
  | TextMalformed
  | StakeUnread
  | CreditNotYours,
  "look"
> = holdNoticeImpl;
/** Takes the caller's own hidden project, which they are asked to have joined before anything else is said of it
 *  (`gate`, then `OwnMatterReader` of `kernel/authority`), words of their own and what they say of each sentence, and
 *  answers how each claim and position in them stands to the record: borne out, not borne out, or contradicted, one in
 *  a language the check doesn't read being not borne out (`language_unread`). It keeps nothing, since what is kept here
 *  is the team's: `slice/project-journal`'s `keepOwnWords` keeps the words with their check, made anew by the same
 *  rules (`ownWordsChecker`). It prepares nothing, points nothing out for its wording, and is told to nobody else, in
 *  no log, item, count or refusal. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
// canon:tanrdb — Civicsmith must not be weaponized by those with a policy agenda; it only assesses whether positions are supported
export const checkOwnWords: Op<
  {
    readonly project: string;
    readonly words: string;
    readonly marks: readonly Omit<SentenceMark, "resolved">[];
    readonly language: string;
  },
  {
    readonly sentences: readonly (Omit<SentenceShown, "faults" | "pointed" | "resolved"> & {
      readonly faults: readonly FaultShown[];
      readonly stands: "supported" | "not_supported" | "contradicted";
    })[];
  },
  | ArgumentsMalformed
  | NotASession
  | PositionCode
  | NotOwnHidden
  | TextMalformed
  | LanguageMalformed
  | SentenceUnknown
  | FindingRefused
  | DeterminationUnknown
  | EntryUnknown
  | TooMany,
  "look"
> = checkOwnWordsImpl;
/** Takes the handle, and returns what checks a member's own words before `slice/project-journal` keeps them
 *  (`registerOwnWordsChecker`): `checkOwnWords`, with its refusals. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const ownWordsChecker: (filings: Filings) => OwnWordsChecker = ownWordsCheckerImpl;

// ---- what is proposed ----

/** What the machine proposes here, or a member who does the work asked for: sentences of one version of a text that
 *  read as something to point out, each with why. What a text or a template says is drafted in its field, and is no
 *  proposal. */
// canon:edrpre — Who does what in Action: the member, the assistant and the system
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
export type FilingsProposal = {
  readonly text: string;
  readonly version: number;
  readonly sentences: readonly {
    readonly sentence: string;
    readonly for: PointedOut["for"];
    readonly why: string;
  }[];
};
/** What the work is asked about: a version of a text. */
export type FilingsAsk = { readonly text: string; readonly version: number };
/** The kind of work by which a member has a text looked through. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const FILINGS_WORK: WorkKind<FilingsAsk, FilingsProposal> = FILINGS_WORK_IMPL;
/** Takes what to look at, of a text that can still be revised, and asks for it: the request goes to the member, who may
 *  do it or hand it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForFilings: Op<
  FilingsAsk,
  { readonly request: string },
  ActRefused | TextUnknown | TextSent | ActionOver | ForeignCode,
  "authored"
> = askForFilingsImpl;
/** Takes a proposal on a text that can still be revised, and holds it apart, labeled the machine's where the assistant
 *  sent it. It shows on each version of the text that has the sentence, until a member resolves it there, and is never
 *  set aside (rule: how a sentence stands). Admitted to a member's session and to the assistant. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
export const proposeForFilings: Op<
  Proposed<FilingsProposal>,
  ProposalHeld,
  ArgumentsMalformed | TextUnknown | TextSent | ActionOver | SentenceUnknown | TextMalformed | TooMany,
  "propose"
> = proposeForFilingsImpl;
/** Answers the proposals open, of the texts the call may see: those of which the latest version has a sentence that no
 *  member has resolved for that reason, while the text can still be revised. One leaves as its sentences are resolved
 *  or rewritten, the text is sent or its action ends, and is back where that is undone. */
// canon:3c03sk — Proposal
export const openFilingsProposals: Op<
  OpenProposalsAsked,
  readonly OpenProposal<FilingsProposal>[],
  ArgumentsMalformed,
  "look"
> = openFilingsProposalsImpl;

// ---- removing what may not be held ----

/** Takes the acts that wrote what is to go, a version of a text or a template, an approval, a review or a reason, or a
 *  proposal; the ground and why; and removes all that each wrote for good (rule: whose words): with a version, every
 *  approved file of it. It leaves a tombstone. What was sent is a document, its own package's to remove.
 *
 *  While a litigation hold reaches the text, by its action, an entry of it or its project, or that can't be told, the
 *  confidential ground waits and the other three go on; for a template, while any hold stands in the team. What is of
 *  several goes one by one, each in one commit, every hold asked before anything goes. What is gone already is
 *  passed over, so the act is repeated after a stop. Its reason can't be cut later: one that begins with a web address
 *  is `text_malformed`. It asks for the password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const expungeFromFilings: Op<
  {
    readonly what: readonly ({ readonly act: string } | { readonly proposal: string })[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly expunged: true },
  ActRefused | NothingThere | GroundIncomplete | DemandKindUnlisted | HoldInPlace | HoldUnknown,
  "authored"
> = expungeFromFilingsImpl;

// ---- what members are told ----

/** What an item about an approved text says: that nobody recorded sending it; or that what it rests on moved besides,
 *  or words were removed from its approved file. */
export type UnsentCode = "approved_unsent" | "approved_basis_moved";
/** The kind of item filings puts before members, for the composition root to bind to the catalog: a To-do for each
 *  approval standing of the latest version of a text that is not sent (rule: how a text stands), while its action goes
 *  on, to the member who approved it alone, for as long as they see the text. It names the text and its action. It
 *  leaves by `recordTextSent`, `takeBackApproval` or a new version, and comes back where the entry of a sending is
 *  taken back. Nobody is told in the place of a member who left: whoever sends approves for themself. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const FILINGS_ITEMS: readonly [ItemKind<UnsentCode>] = FILINGS_ITEMS_IMPL;

// ---- for the packages above, and slots of others ----

/** A text as `slice/plans` reads it, for where a matter stands: what it is for; when the first approval that still
 *  stands of any version was given, `null` for none, one taken back counting for nothing; and, while it is sent, the
 *  entry that records that, by which it is told from the action's other sendings, and when it was recorded, else
 *  `null`. */
// canon:h9ewz1 — Each matter records what the team wants of it, in its own words, and shows a plain state
export type TextOfAction = {
  readonly text: TextId;
  readonly purpose: TextPurpose;
  readonly approvedAt: Instant | null;
  readonly sent: { readonly entry: EntryId; readonly at: Instant } | null;
};
/** Takes the handle, the call's context and an action, and returns its texts that the call may see. It answers at
 *  once. */
export const textsOfAction: (filings: Filings, ctx: CallContext, action: ActionId) => readonly TextOfAction[] =
  textsOfActionImpl;
/** Takes the handle and a bundle, and returns the action a text of that id is for, or `null`, for the check by which a
 *  hold on the action keeps it from a purge too (`registerBundleAction` of `slice/litigation-holds`). Internal: it
 *  applies no sight. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const actionOfFiling: (filings: Filings, bundle: Id<string>) => ActionId | null = actionOfFilingImpl;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns this package's own
 *  expungings that went on under a hold, or while none could be asked, in order, those of an act of
 *  `slice/action-dates` that emptied a file here and those that followed a document's among them, for
 *  `slice/litigation-holds` (`registerRemovedUnderHold`): `over` is the text, the template, or the document whose file
 *  gave way, that the hold was asked of, by which whoever placed it is found. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const filingsExpungedUnderHold: (
  filings: Filings,
  after: string | null,
  limit: number,
) => ReturnType<RemovedUnderHoldSource> = filingsExpungedUnderHoldImpl;

/** Takes the handle, and returns what empties, for good, a stake that a project declared at an instant from the stamp
 *  of every approval here, for `kernel/authority` (`registerStakeCopied`), whose `expungeWords` asks it: on the same
 *  member's act, each text's own hold asked before anything of it goes. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const stakeCopies: (
  filings: Filings,
) => (
  ctx: CallContext,
  project: Id<string>,
  since: Instant,
  ground: ExpungeGround,
  reason: string,
) => Promise<Outcome<true, HoldInPlace | HoldUnknown, OffendingItems>> = stakeCopiesImpl;

/** Takes the handle, and returns the reader `intake/withholding` asks what rests on documents about to be limited to
 *  some projects (`registerRestingReader`): the texts seen by somebody outside those projects of which an approved file
 *  names one of the documents among its exhibits, a blank of which was filled from one, changed or not, or a partner's
 *  signature to which is held by one. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const textsResting: (filings: Filings) => RestingReader = textsRestingImpl;

/** Takes the handle, and returns the reader by which `intake/withholding` knows a document as a letter that was sent
 *  (`registerSentLetters`): while the entry of a text's sending stands that names it; and for good once a passage was
 *  taken out of it. One whose sending was taken back before that is no letter sent, and nothing is taken
 *  out of it. Internal: it applies no sight. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const sentLetters: (filings: Filings) => SentLetterReader = sentLettersImpl;

/** Takes the handle, the call's context, an action or `null`, and pieces, and returns each as an exhibit beside the
 *  standard of the venue that the action goes to, `null` where it goes to none, where the profile states none, or where it
 *  can't be told that the venue whose standard is stated is the one; and whether any was left out because it is withheld
 *  from the call, or the standard, as where an action it may not see tells the venue. A text and a packet show their
 *  exhibits by this alone. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
export const exhibitsFor: (
  filings: Filings,
  ctx: CallContext,
  action: ActionId | null,
  pieces: readonly PieceNamed[],
) => {
  readonly exhibits: readonly Exhibit[];
  readonly standard: VenueStandard | null;
  readonly withheld: boolean;
} = exhibitsForImpl;
/** Takes the handle, the call's context, an action or `null`, and findings, and returns everything that what is made of
 *  them must disclose, each finding once (rule: what a text rests on); and whether any of it is withheld from the call,
 *  when no file is made from it. It answers at once, so that whoever writes asks it in the transaction. A text and a
 *  packet disclose by this alone. */
// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:tytt9b — Everything prepared from an action resting on held findings says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const disclosuresFor: (
  filings: Filings,
  ctx: CallContext,
  action: ActionId | null,
  rests: readonly RestsOnHeld[],
) => { readonly discloses: readonly FaceDisclosure[]; readonly withheld: boolean } = disclosuresForImpl;
/** Takes the handle, a member's session, the project what leaves is of, or `null`, its bytes and how the caller is
 *  credited, and returns its stamp, with the project's bar and stake as they stand, a project that declares none said
 *  to have none; or refuses. It answers at once. Everything the family sends or hands out is stamped by this alone. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stampFor: (
  filings: Filings,
  ctx: CallContext,
  project: Id<string> | null,
  bytes: Uint8Array,
  credit: Credit,
) => Outcome<InBandStamp, StakeUnread | CreditNotYours> = stampForImpl;
/** Takes the handle, the call's context, a version of a template from outside and an action or `null`, and returns the
 *  version as a briefing for counsel: why it is not offered for one now, for another kind or use, out of use or
 *  retired, else `null`; its words with the blanks in them, `null` once expunged; and how each blank reads for this
 *  call, those of an action `not_recorded` where there is none; or refuses. A packet pins the version, and has it read
 *  by this at every look, so that it keeps no words of another package. It waits for what another team's finding
 *  claims. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const briefingOf: (
  filings: Filings,
  ctx: CallContext,
  template: unknown,
  version: unknown,
  action: ActionId | null,
) => Promise<
  Outcome<
    {
      readonly refusedFor: TemplateRetired | TemplateNotOffered | null;
      readonly words: string | null;
      readonly blanks: readonly BlankFilled[];
    },
    TemplateUnknown
  >
> = briefingOfImpl;
