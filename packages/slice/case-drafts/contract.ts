// The contract of `slice/case-drafts`: a case as its project writes it, before it is prepared. Members write its words
// part by part and choose its findings; the owner lets a named person outside the team read and comment; whoever reads
// may acknowledge what the case leaves out; and the assistant may draft the account or what changed, as a proposal.
// Here too are the review copy, shown inside the team's copy to members and to those readers, and its file.
//
// A draft is mutable and keeps no history of its words, but while a litigation hold covers its case: then each version of
// a part is kept as it is written over, until the hold is released. It is never a publication: nothing here signs, prepares or
// publishes, and no act here is refused because the case could not be published. What a publication would refuse is
// shown as what is missing. How a case is composed from the record, and every check on it, are
// `slice/case-preparation`'s, which fills the one slot here (`DraftComposer`); the form of a sentence, a statement and
// a case is `slice/case-document`'s. It lives in a project's scope, so every act and read names the project, and the
// handle holds none.
//
// A draft is seen by members who have joined its project, its owners among them, and by a reader through a live grant.
// To everyone else, an administrator who has not joined included, a draft, a grant and a project answer as ones that do
// not exist. A reader outside the team is told the copy and their own words, and never who else reads or comments, nor
// any id of the record but those a case document states. The copy's date moves with every change of any kind, and nothing
// tells them what the change was.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { ArrivalBounds, Inbox, InboxId, Removed } from "@civicsmith/intake-inbox";
import type { Sources } from "@civicsmith/intake-sources";
import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  CounselMatterReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Bias, StatementRef } from "@civicsmith/slice-bias";
import type {
  CaseDocument,
  Cite,
  DisclosedContradiction,
  FindingRole,
  MachineDraft,
  NamedPerson,
  RelatedWork,
  Sentence,
  StatementKind,
} from "@civicsmith/slice-case-document";
import type { Credit, HowTheyKnow, Material, SearchLevel } from "@civicsmith/slice-case-facts";
import type { CheckFault, DocumentCheck, RecordCheck } from "@civicsmith/slice-case-judging";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { CaseUnknown, EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { InBandStamp, PublicRead } from "@civicsmith/slice-public-read";
import type { Publication } from "@civicsmith/slice-publication";
import {
  acknowledgeStatement as acknowledgeStatementImpl,
  askForDrafting as askForDraftingImpl,
  CASE_DRAFTS_PACKAGE as CASE_DRAFTS_PACKAGEImpl,
  commentOnDraft as commentOnDraftImpl,
  commentsOnDraft as commentsOnDraftImpl,
  DRAFTING_WORK as DRAFTING_WORKImpl,
  drafts as draftsImpl,
  drawCopy as drawCopyImpl,
  exportReviewCopy as exportReviewCopyImpl,
  expungeFromDraft as expungeFromDraftImpl,
  grantReview as grantReviewImpl,
  grants as grantsImpl,
  keptVersions as keptVersionsImpl,
  openDraftings as openDraftingsImpl,
  openReviewCopy as openReviewCopyImpl,
  proposeDrafting as proposeDraftingImpl,
  readDraft as readDraftImpl,
  readReviewCopy as readReviewCopyImpl,
  recordReading as recordReadingImpl,
  revokeReview as revokeReviewImpl,
  sendReading as sendReadingImpl,
  setDraftAside as setDraftAsideImpl,
  setDraftCase as setDraftCaseImpl,
  setDraftingAside as setDraftingAsideImpl,
  startDraft as startDraftImpl,
  takeUpDraft as takeUpDraftImpl,
  takeUpDrafting as takeUpDraftingImpl,
  writeDraft as writeDraftImpl,
} from "./src/declare.ts";
import { draftsWorkedAfter as draftsWorkedAfterImpl } from "./src/drafts.ts";
import { draftsExpungedUnderHold as draftsExpungedUnderHoldImpl } from "./src/expunge.ts";
import {
  draftFor as draftForImpl,
  draftWasPublished as draftWasPublishedImpl,
  nameDraft as nameDraftImpl,
  statementFacts as statementFactsImpl,
} from "./src/facts.ts";
import { CASE_DRAFT_ID as CASE_DRAFT_IDImpl, GRANT_ID as GRANT_IDImpl } from "./src/ids.ts";
import { CASE_DRAFTS_ITEMS as CASE_DRAFTS_ITEMSImpl } from "./src/items.ts";
import {
  draftHoldReleased as draftHoldReleasedImpl,
  registerDraftHolds as registerDraftHoldsImpl,
} from "./src/keeping.ts";
import {
  DRAFT_LIMITS as DRAFT_LIMITSImpl,
  DRAFTS_PAGE_MAX as DRAFTS_PAGE_MAXImpl,
  READING_BOUNDS as READING_BOUNDSImpl,
} from "./src/limits.ts";
import { CASE_DRAFTS_READINGS as CASE_DRAFTS_READINGSImpl } from "./src/readings.ts";
import { draftsResting as draftsRestingImpl } from "./src/resting.ts";
import {
  registerDraftComposer as registerDraftComposerImpl,
  startCaseDrafts as startCaseDraftsImpl,
} from "./src/start.ts";

// ---- binding ----

/** What case-drafts declares to the store and to ops: its name, a project's scope, its tables, its two id kinds and its
 *  dependencies. Drafts, the versions kept of them under a litigation hold, grants, comments and readings are exported.
 *  The digests of readers' secrets, proposals no
 *  member has decided on and the evidence drawn into a copy (`Drawn`), which is made again from the record, never are.
 */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_DRAFTS_PACKAGE: PackageDeclaration<ProjectScope> = CASE_DRAFTS_PACKAGEImpl;
/** What the rows of case-drafts name, for an export: no file and no history of the record's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CASE_DRAFTS_READINGS: OwnerReadings = CASE_DRAFTS_READINGSImpl;

/** A draft's id kind: prefix `DRAFT`, opaque and with no slug. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const CASE_DRAFT_ID: IdKind<"DRAFT"> = CASE_DRAFT_IDImpl;
/** A draft's id. It is never a case's: a case has an id only once it is prepared. */
export type CaseDraftId = Id<"DRAFT">;
/** A grant's id kind: prefix `RVG`, opaque and with no slug. The id is no secret and opens nothing. */
// canon:dcw5xt — An id carries no count and is never issued again
export const GRANT_ID: IdKind<"RVG"> = GRANT_IDImpl;
/** A grant's id. */
export type GrantId = Id<"RVG">;

/** The handle of case-drafts, given by the composition root to the packages that prepare and sign a case. */
export type CaseDrafts = Branded<object, "CaseDrafts">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** The cover the roster has of a member, or `null` for none. Whoever holds it tells it to its own member alone, or states
 *  it where that member chose to be credited by it. */
// canon:31kwke — Attribution level
export type CoverReader = (member: Actor) => string | null;

/** What case-drafts is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler,
 *  work, bound with `DRAFTING_WORK`, and items, bound with `CASE_DRAFTS_ITEMS`; the handles of withholding, which
 *  tells of a document removed, of the inbox, which holds what a reader sends, of sources, of inquiry, bias, the
 *  published record and the public door, which stamps a file; authority's readers; the reader of a
 *  member's cover, for the file they save; the team's jurisdiction, in whose zone a day is read, and by which a
 *  telephone number or a street address is told in a name; the kinds of lawful demand its profiles list; the clock and
 *  the randomness every secret is drawn from. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseDraftsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly withholding: WithholdingActs;
  readonly inbox: Inbox;
  readonly sources: Sources;
  readonly inquiries: Inquiries;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly publicRead: PublicRead;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly counselMatter: CounselMatterReader;
  readonly projects: EveryProjectReader;
  readonly cover: CoverReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what case-drafts is given; binds its kind of inbox item, `review_reading`; registers its producer of items and
 *  its one consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root,
 *  at startup.
 *
 *  The kind of inbox item is what a reader outside the team sends: words alone and no file, seen by whoever has joined
 *  the project it is about, which a member may record here or discard there.
 *
 *  The consumer, `review-copies`, removes evidence drawn into a copy once it may no longer be shown, and marks it once
 *  a finding it states has moved. When a document was removed from the record, or what may be told of who gave one
 *  changed, it asks `DraftComposer.stands` of each copy held and clears what no longer stands. When a question changed
 *  (`slice/inquiry`'s `questionsChangedAfter`) after the evidence stating its finding began to be composed, it notes
 *  that finding on the copy (`Drawn.moved`) and changes nothing else. Where `stands` fails to tell, the copy keeps that
 *  it is to be asked again, and is, an hour later and until it tells. The consumer keeps its position in the three feeds,
 *  moves it only as the copies are dealt with, takes a bounded batch a firing, and wants no wake while no feed has moved
 *  and nothing is to be asked again.
 *  Whether a copy may still be shown is judged when it is read too, so that never waits for it.
 *
 *  It also removes, at its next run, the versions kept under a litigation hold that covers them no more, should
 *  `draftHoldReleased` never have been called. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const startCaseDrafts: (
  start: CaseDraftsStart,
) => Outcome<
  CaseDrafts,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startCaseDraftsImpl;

// ---- shared by the ops ----

/** No draft of that id is in that project, or no such project, or the caller has not joined it; all answer alike. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
export type DraftUnknown = "draft_unknown";
/** What an act on a draft was judged over has changed since the caller read it. Nothing is written: they read it again.
 *  An act that writes several parts is refused whole where one has moved. */
// canon:343836 — A write over a stale base is never silently applied
export type DraftMoved = "draft_moved";
/** A case was published from the draft, so its words are fixed. A next edition is written in a new draft. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:krb8v7 — A published case is revised only as a new edition
export type DraftPublished = "draft_published";
/** The draft is set aside: it is taken up first. */
export type DraftAside = "draft_aside";
/** A text is blank, longer than its bound in `DRAFT_LIMITS`, on more than one line where it is one line, or not one
 *  that can be kept as it stands: it holds a control character, or it names a person, or whom the case is addressed to,
 *  who may be one, and holds a telephone number or a street address, by `found/jurisdictions`' `contactFinder`. It is
 *  never cut. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type TextMalformed = "text_malformed";
/** A list holds more than its bound in `DRAFT_LIMITS`, or the same thing twice; or the draft would be longer than a
 *  case document may be. That a hidden thing is given twice is not told: two cites kept from two places (`CiteKept`) are
 *  both held, whatever they name. */
export type TooMany = "too_many";
/** The position given is not one the read gave. */
export type PositionMalformed = "position_malformed";

/** What a refusal of a member's act on a draft begins with. Whoever writes or edits a draft has joined its project and
 *  holds contribute; that is the project's edit permission. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
type EditRefused = ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing;

/** The bounds: in characters, a sentence, a one-line text (a title, a name, an address) and a comment or a reader's
 *  words; and in number, the sentences of one part, the cites of one sentence, the findings, the entries of any other
 *  list, the live grants of one draft, and the proposals open on one draft. */
export const DRAFT_LIMITS: {
  readonly sentence: 2000;
  readonly line: 300;
  readonly comment: 2000;
  readonly sentences: 500;
  readonly cites: 50;
  readonly findings: 200;
  readonly entries: 500;
  readonly liveGrants: 50;
  readonly openProposals: 100;
} = DRAFT_LIMITSImpl;

/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export const DRAFTS_PAGE_MAX: 200 = DRAFTS_PAGE_MAXImpl;
/** A page of a read: its items, and the opaque position to read the next page after, or `null` when nothing more
 *  follows. */
export type DraftsPage<T> = { readonly items: readonly T[]; readonly next: string | null };

/** Which edition of which case a draft would be. It is read from the published record each time and never kept:
 *  `new_case` names none, and its case is given an id when it is prepared; `next_edition` is one more than the last
 *  published of the case it names, whichever draft that came from; `published` is the edition a case became from this
 *  draft. */
// canon:krb8v7 — A published case is revised only as a new edition
// canon:982f2g — Edition
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export type DraftStands =
  | { readonly as: "new_case" }
  | { readonly as: "next_edition"; readonly case: Id<"CASE">; readonly edition: number }
  | { readonly as: "published"; readonly case: Id<"CASE">; readonly edition: number };

// ---- what a draft's sentence is ----

/** What a sentence of a draft rests on, by the record's own ids, since the places a case document gives them exist only
 *  once it is composed: a question, or one of its legs by inquiry's key; a document or observation, in the capture read
 *  or `null` for whichever the case comes to cite; a calculation; an occurrence of the timeline; an act of the team's;
 *  a determination; an outcome a member carried to the case, by the act that carried it;
 *  a level searched or one look; what the draft leaves out, by its key; a bias statement; a contradiction; or the
 *  edition before. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
export type DraftCite =
  | { readonly to: "finding"; readonly question: Id<string> }
  | { readonly to: "leg"; readonly question: Id<string>; readonly leg: string }
  | { readonly to: "material"; readonly document: Id<string>; readonly capture: Sha256Hex | null }
  | { readonly to: "calculation"; readonly calculation: Id<string> }
  | { readonly to: "timeline"; readonly occurrence: Id<string> }
  | { readonly to: "action"; readonly action: Id<string> }
  | { readonly to: "determination"; readonly determination: Id<string> }
  | { readonly to: "outcome"; readonly carried: string }
  | { readonly to: "level"; readonly level: SearchLevel }
  | { readonly to: "look"; readonly look: string }
  | { readonly to: "exclusion"; readonly key: EntryKey }
  | { readonly to: "lens"; readonly statement: StatementRef }
  | { readonly to: "contradiction"; readonly contradiction: Id<string> }
  | { readonly to: "previous_edition" };
/** A cite as an op is given it, unchecked. */
export type DraftCiteAsked = AsData<DraftCite>;
/** Something the caller may not see, in the place where it would be named, with nothing said of it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type Unseen = { readonly unseen: true };
/** A cite names nothing held, or something the caller may not see; the two answer alike. While no composer is
 *  registered, so is a cite of anything but a question, a level, an exclusion or the edition before. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CiteUnknown = "cite_unknown";

/** How a draft's author states a sentence: as a case may, or as commentary or narrative, which only a draft may hold
 *  and no case carries. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type DraftStatedAs = Sentence["as"] | "commentary" | "narrative";
/** A sentence is framed under a bias statement that is not in force for the project, or this cannot be told. */
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export type FramingUndeclared = "framing_undeclared";

/** One sentence of a draft: its words; what it cites; how it is stated; and the bias statement whose framing it
 *  carries, or `null`. Commentary, narrative and framing are shown as such to whoever reads the draft, and each is
 *  among what is missing until it is taken out. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export type DraftSentence = {
  readonly text: string;
  readonly cites: readonly (DraftCite | Unseen)[];
  readonly as: DraftStatedAs;
  readonly framedBy: StatementRef | null;
};
/** A cite answered as `Unseen`, given back to stay what it was: `in` is the place, from zero, of the sentence or the
 *  person that held it, and `cite` its place among that one's cites, both in the part as it stood at the stamp the
 *  write is over. The writer says so for each, so a sentence may be added, moved, reworded or taken out and no hidden
 *  cite goes with another by its place alone. One not given back is dropped. */
// canon:343836 — A write over a stale base is never silently applied
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CiteKept = { readonly keep: { readonly in: number; readonly cite: number } };
/** A sentence as an op is given it. */
export type DraftSentenceAsked = {
  readonly text: string;
  readonly cites: readonly (DraftCiteAsked | CiteKept)[];
  readonly as: DraftStatedAs;
  readonly framedBy: AsData<StatementRef> | null;
};
/** A `keep` names no place, in the part as it stood at the stamp given, whose cite the caller was answered as
 *  unseen. */
export type KeepUnknown = "keep_unknown";

// ---- the parts of a draft ----

/** The key of one entry of a draft's list, given by this package when the entry is first written and stable while it
 *  stays, so that an entry can be named by whoever may not see what it holds. */
export type EntryKey = Branded<string, "EntryKey">;
/** A key names no entry of that list. */
export type EntryUnknown = "entry_unknown";

/** A finding chosen for the case, by its question, and its role. A question may be chosen before the project concludes
 *  it: that it is not concluded is then among what is missing. One the caller may not see keeps its role alone. */
// canon:enk06k — Only a concluded finding may be a member of a case
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export type DraftFinding = {
  readonly key: EntryKey;
  readonly question: Id<string> | Unseen;
  readonly role: FindingRole;
};
/** No question has the id, or the caller may not see it. */
export type QuestionUnknown = "question_unknown";

/** The statement of what was left out: its sentences, and each thing left out, by name and with why. The two are one
 *  part, with one writer, since a reader acknowledges both. An empty list says that nothing is named. */
// canon:e8rc8v — Completeness statement
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
export type LeftOut = {
  readonly sentences: readonly DraftSentence[];
  readonly exclusions: readonly { readonly key: EntryKey; readonly what: string; readonly why: string }[];
};

/** The publisher's words on something the case must disclose, a contradiction or a calculation. That the thing must be
 *  disclosed is the composer's to say, not this list's. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:s6dgdk — Checks other parts assign to publication run with these
export type DraftDisclosure = {
  readonly key: EntryKey;
  readonly of: { readonly contradiction: Id<string> } | { readonly calculation: Id<string> } | Unseen;
  readonly says: string;
};

/** Why the case names a person: who, the recorded basis, and what bears it out. Whether the basis holds is judged as
 *  the case is composed. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
export type DraftPerson = {
  readonly key: EntryKey;
  readonly name: string;
  readonly basis: NamedPerson["basis"];
  readonly cites: readonly (DraftCite | Unseen)[];
};

/** The words and choices of a draft, part by part; `null` for a part that holds none, which is never read as an empty
 *  one, and of which `PartShown` says whether nobody wrote it or it was expunged. The six statements are the case's
 *  about itself, `left_out` with what it names.
 *  - `comments` are the reviewers' comments the case is to carry, by id. A comment not here does not travel. */
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:586dnd — A case is addressed to someone, for something; a finding to no one
// canon:2cw2bn — Every published work product carries the standard metadata
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
export type DraftWords = {
  readonly title: string | null;
  readonly addressed: CaseDocument["addressed"] | null;
  readonly area: string | null;
  readonly findings: readonly DraftFinding[] | null;
  readonly account: readonly DraftSentence[] | null;
  readonly left_out: LeftOut | null;
  readonly disclosures: readonly DraftDisclosure[] | null;
  readonly people: readonly DraftPerson[] | null;
  readonly related_work: readonly RelatedWork[] | null;
  readonly comments: readonly CommentId[] | null;
} & { readonly [Kind in Exclude<StatementKind, "left_out">]: readonly DraftSentence[] | null };

/** The name of a part. */
export type DraftPart = keyof DraftWords;

/** A part as an op is given it. An entry's key is `null` for a new one. Where the caller cannot see what an entry
 *  holds, it is given back by its key alone, with its role for a finding, and stays what it was. */
export type DraftWordsAsked = {
  readonly title: string | null;
  readonly addressed: CaseDocument["addressed"] | null;
  readonly area: string | null;
  readonly findings:
    | readonly ({ readonly role: FindingRole } & ({ readonly question: string } | { readonly key: string }))[]
    | null;
  readonly account: readonly DraftSentenceAsked[] | null;
  readonly left_out: {
    readonly sentences: readonly DraftSentenceAsked[];
    readonly exclusions: readonly { readonly key: string | null; readonly what: string; readonly why: string }[];
  } | null;
  readonly disclosures:
    | readonly ({ readonly says: string } & (
        | { readonly of: { readonly contradiction: string } | { readonly calculation: string } }
        | { readonly key: string }
      ))[]
    | null;
  readonly people:
    | readonly {
        readonly key: string | null;
        readonly name: string;
        readonly basis: NamedPerson["basis"];
        readonly cites: DraftSentenceAsked["cites"];
      }[]
    | null;
  readonly related_work: readonly RelatedWork[] | null;
  readonly comments: readonly string[] | null;
} & { readonly [Kind in Exclude<StatementKind, "left_out">]: readonly DraftSentenceAsked[] | null };

/** A part as it stood when it was read, opaque: given back with a write of that part, so that two members may write two
 *  parts at once and nobody writes over words they have not seen. It changes with every change of what the part holds,
 *  its words, what a sentence cites, how one is stated or framed, or who wrote it, and never comes back to one it had; a
 *  write that changes nothing leaves it. That of what was left out changes too when the draft moves to another case
 *  (`setDraftCase`), since a reading of it is of that case alone. */
// canon:343836 — A write over a stale base is never silently applied
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export type PartStamp = Branded<string, "PartStamp">;

/** That a part's words began as a machine's draft: one placed in a field a member then saved; a held proposal of
 *  machine work that a member took up; or the words of the edition the draft was begun from, where that edition says so
 *  of the part; and whether the words now differ from the machine's. A proposal a member wrote leaves no mark. A part
 *  keeps it through every later edit, `edited` turning `true` with the first change of words, until the part is
 *  emptied, a member writes their own in place of a proposal, or a newer draft takes its place. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export type Began =
  | DraftMark
  | { readonly proposal: WorkProposalId; readonly edited: boolean }
  | { readonly edition: EditionRef; readonly edited: boolean };

/** The parts in which a machine's draft may stand. The rest are a member's own from the first word: what was left out,
 *  the acknowledgment of bias, why this subject, words on what is disclosed, and why a person is named, each a
 *  statement or a reason somebody stands behind; and the choices. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
// canon:t8gkv3 — The completeness statement is an explicit authored act at publication, never prefilled
// canon:1xppq4 — Case
export type DraftableByMachine = Extract<
  DraftPart,
  "title" | "addressed" | "area" | "account" | "says" | "scope" | "what_changed"
>;
/** A part given with the mark of a machine's draft is not `DraftableByMachine`. */
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type NeverDrafted = "never_drafted";

/** A part as it stands: its words, `null` where nobody has written it or it was expunged, and `removed` then says
 *  which: on what ground, by whom and when, `null` where nothing was; its stamp; who wrote its current words and when,
 *  both `null` where nobody has; and the mark of a machine's draft, or `null`. Who wrote the words changes only when
 *  the words do, or a proposal is taken up into the part: a change of what a sentence cites, or of how it is stated, or a
 *  write of the same words, leaves it. Of a part taken up it is the member who took it up, though the part already held
 *  the same words from another. */
// canon:xx89t3 — Every authored act is attributed
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type PartShown<Part extends DraftPart> = {
  readonly words: DraftWords[Part];
  readonly removed: Removed | null;
  readonly stamp: PartStamp;
  readonly by: Actor | null;
  readonly at: Instant | null;
  readonly began: Began | null;
};
/** Every part of a draft. */
export type DraftParts = { readonly [Part in DraftPart]: PartShown<Part> };

// ---- writing a draft ----

/** A part to be written: its words whole, `null` to empty it; its stamp as the member read it; and the mark of a
 *  machine's draft placed in the field, or `null` for none, which leaves a mark the part already has. */
// canon:343836 — A write over a stale base is never silently applied
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type PartWrite = {
  readonly [Part in DraftPart]: {
    readonly part: Part;
    readonly words: DraftWordsAsked[Part];
    readonly over: string;
    readonly began: DraftMark | null;
  };
}[DraftPart];

/** What an act that writes a draft answers: the draft; the stamp each part it wrote now has; and whether the evidence
 *  this act drew into the copy stands there (`Drawn`), `false` too where another act on the draft overtook it. The
 *  words are kept whether or not it does. */
export type DraftWritten = {
  readonly draft: CaseDraftId;
  readonly stamps: readonly { readonly part: DraftPart; readonly stamp: PartStamp }[];
  readonly drawn: boolean;
};

/** What the words of a draft may be refused for. */
type WordsRefused =
  | TextMalformed
  | TooMany
  | QuestionUnknown
  | CiteUnknown
  | KeepUnknown
  | EntryUnknown
  | CommentUnknown
  | FramingUndeclared
  | NeverDrafted;

/** Takes a project, a published case of its own whose next edition this would be, or `null` for a new case, and a title
 *  or `null`; starts a draft and answers it, or refuses. One that names a case begins from its newest edition: its
 *  findings with their roles, its title unless one is given, whom it is addressed to and for what, its area, its
 *  related work and its scope, save what a court order withholds. The scope comes with what it cites from the draft
 *  that edition was published from; where none was named, or its scope was expunged, it is not begun for the member. A
 *  part begun so is by the member who starts the draft, and keeps the mark of a machine's draft where the edition says
 *  that it had one (`Began`). The account and the other statements are written afresh and never begun for the member. A
 *  case of another project is refused as one not held. Several drafts of one case may stand at once. Nothing of the
 *  case changes. The evidence is drawn as `writeDraft` draws it. Rung: reversible. */
// canon:mhq2kj — Draft a review copy
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:krb8v7 — A published case is revised only as a new edition
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, fresh for each edition
// canon:r61a2m — The acknowledgment is fresh for each edition
// canon:qpfzb5 — Why the acknowledgment is checked for freshness and the manifest is not
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const startDraft: Op<
  { readonly project: string; readonly case: string | null; readonly title: string | null },
  DraftWritten,
  ArgumentsMalformed | NotASession | ProjectUnknown | CapabilityMissing | CaseUnknown | TextMalformed,
  "authored"
> = startDraftImpl;
/** The caller has not joined a project of that id, or none is held; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ProjectUnknown = "project_unknown";

/** Takes a draft and the parts to write, each once, writes them all or none, and answers. A part not named stays as it
 *  is. The acknowledgment of bias is written by an owner of the project alone, since only an owner publishes and it is
 *  the publisher's own account. A changed statement of what was left out begins with no acknowledgment
 *  (`StatementReadings`). It then draws the evidence into the copy again, as this member sees it. Rung: reversible. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:efe179 — A review copy never leaves the team's copy of Civicsmith, and is mutable
// canon:343836 — A write over a stale base is never silently applied
// canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
// canon:ybm701 — The publisher is the owner whose signature commits the case
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:fef1ad — The outside reviewer
export const writeDraft: Op<
  { readonly project: string; readonly draft: string; readonly parts: readonly PartWrite[] },
  DraftWritten,
  EditRefused | DraftPublished | DraftAside | DraftMoved | NotAnOwner | WordsRefused,
  "authored"
> = writeDraftImpl;

/** Takes a draft, the case whose next edition it is to be, or `null` for a new case, and how the member saw it stand;
 *  makes it stand there, draws the evidence again, and answers how many readers lost their link. Every grant ends for
 *  good, and every acknowledgment of what was left out with it, though the draft be moved back; a naming for an edition
 *  not yet published (`nameDraft`) ends too. One that stands there already is answered as it stands, and nothing ends.
 *  While a grant is live only an owner may, since ending a reader's access is the owner's alone. Rung: reversible; the
 *  links and the acknowledgments are not. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
export const setDraftCase: Op<
  {
    readonly project: string;
    readonly draft: string;
    readonly case: string | null;
    readonly from: AsData<DraftStands>;
  },
  {
    readonly draft: CaseDraftId;
    readonly stands: DraftStands;
    readonly grantsEnded: number;
    readonly drawn: boolean;
  },
  EditRefused | NotAnOwner | DraftPublished | DraftAside | DraftMoved | CaseUnknown,
  "authored"
> = setDraftCaseImpl;

/** Takes a draft, draws the evidence into its copy again as this member now sees it (`Drawn`), and answers whether what
 *  it drew stands there. No word of the draft changes. Whoever does it is from then on the member whose sight the copy
 *  is held to. Rung: reversible. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:fef1ad — The outside reviewer
export const drawCopy: Op<
  { readonly project: string; readonly draft: string },
  { readonly draft: CaseDraftId; readonly drawn: boolean },
  EditRefused | DraftPublished | DraftAside,
  "authored"
> = drawCopyImpl;

/** Takes a draft and sets it aside, ending every grant for good, and answers how many; it is kept, listed as set aside,
 *  and may be taken up. While a grant is live only an owner may, as with `setDraftCase`. A draft is never deleted.
 *  Rung: reversible; the links are not. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:fef1ad — The outside reviewer
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
export const setDraftAside: Op<
  { readonly project: string; readonly draft: string },
  { readonly draft: CaseDraftId; readonly grantsEnded: number },
  EditRefused | NotAnOwner | DraftPublished | DraftAside,
  "authored"
> = setDraftAsideImpl;
/** The draft is not set aside. */
export type DraftNotAside = "draft_not_aside";
/** Takes a draft set aside, and takes it up again as it was, with no grant. Rung: reversible. */
export const takeUpDraft: Op<
  { readonly project: string; readonly draft: string },
  { readonly draft: CaseDraftId },
  EditRefused | DraftNotAside,
  "authored"
> = takeUpDraftImpl;

// ---- reading drafts ----

/** What changed last in a draft's copy, when and by whom, for members: its words, the evidence drawn into it, a comment
 *  that joined it, an acknowledgment, or its case. A grant, its end and a reading still waiting in the inbox change
 *  nothing of it. */
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export type LastChange = {
  readonly what: "words" | "evidence" | "comment" | "acknowledgment" | "case";
  readonly at: Instant;
  readonly by: ChangedBy;
};
/** The name of a reader outside the team, as the owner who made their grant wrote it; `null` once it was expunged. */
// canon:dy7gwq — Grant
export type ReaderName = string | null;
/** By whom a change was made: a member; or a reader outside the team, by the name on their grant, with the member who
 *  recorded it. */
// canon:8rgn3f — A review copy's author does not move with its date
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export type ChangedBy = { readonly member: Actor } | { readonly recipient: ReaderName; readonly recordedBy: Actor };

/** A draft as it is listed: which edition it would be, its title or `null`, who started it and when, its author, who is
 *  the member who last changed its words, its last change, whether it is set aside, and how many readers have a live
 *  link. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:8rgn3f — A review copy's author does not move with its date
export type DraftListed = {
  readonly draft: CaseDraftId;
  readonly stands: DraftStands;
  readonly title: string | null;
  readonly startedBy: Actor;
  readonly startedAt: Instant;
  readonly author: Actor;
  readonly lastChange: LastChange;
  readonly aside: boolean;
  readonly readers: number;
};

/** Takes a project, a position (or `null`) and a limit, and answers its drafts, the last changed first, those set aside
 *  and those published included. Admitted to a member who has joined it, and to the assistant in a run over it. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
export const drafts: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  DraftsPage<DraftListed>,
  ArgumentsMalformed | ProjectUnknown | PositionMalformed,
  "look"
> = draftsImpl;

/** Takes a draft, and answers it as it is written: what a list shows, and every part, each finding, cite and disclosure
 *  the caller may not see said to be unseen in its place; and whether words written over now are kept (`keptVersions`),
 *  so that whoever writes knows it. The words are the project's and are given whole. Admitted to a member who has joined
 *  the project, and to the assistant in a run over it. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readDraft: Op<
  { readonly project: string; readonly draft: string },
  DraftListed & { readonly parts: DraftParts; readonly keepsVersions: boolean },
  ArgumentsMalformed | DraftUnknown,
  "look"
> = readDraftImpl;

// ---- the versions kept under a litigation hold ----

/** Whether a litigation hold stands over a project, or over a case of it (`null` for a draft whose case has no id yet),
 *  or `null` where that can't be read: `slice/action`'s `publicationHeld`. It asks no caller and writes nothing. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type DraftHolds = (project: Id<string>, of: Id<"CASE"> | null) => boolean | null;
/** A reader of holds is registered already. */
export type DraftHoldsRegistered = "draft_holds_registered";
/** Takes the handle and the reader of holds, and registers it; there is one, `slice/action`'s. Where it cannot tell, and
 *  until it is registered, a hold is taken to stand: a version kept needlessly can still go, and one not kept is lost. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export const registerDraftHolds: (drafts: CaseDrafts, holds: DraftHolds) => Outcome<true, DraftHoldsRegistered> =
  registerDraftHoldsImpl;
/** Takes the handle and a project, once a litigation hold on it or on a case of it was released, in any call and again if
 *  that was stopped, and removes for good every version kept there that no hold covers any more. Nothing is to be told
 *  when a hold is placed: whether one stands is asked as each act writes. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const draftHoldReleased: (drafts: CaseDrafts, project: Id<string>) => void = draftHoldReleasedImpl;

/** One version of a part of a draft that was kept: which part, and the stamp it had, by which it is named; its words;
 *  who wrote them and when; the mark of a machine's draft, or `null`; and when it was kept and by whose act, which is as
 *  it was written over, or as its draft was moved off the case or lost its name for it. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:xx89t3 — Every authored act is attributed
export type KeptVersion = {
  readonly [Part in DraftPart]: {
    readonly version: PartStamp;
    readonly part: Part;
    readonly words: NonNullable<DraftWords[Part]>;
    readonly by: Actor | null;
    readonly at: Instant | null;
    readonly began: Began | null;
    readonly kept: { readonly at: Instant; readonly by: Actor };
  };
}[DraftPart];
/** Takes a draft, a position (or `null`) and a limit, and answers the versions kept of its parts, the last kept first,
 *  each finding, cite and disclosure the caller may not see said to be unseen in its place; and in `keeping` whether
 *  more would be kept now.
 *
 *  While a litigation hold covers the draft's project or its case, or it can't be told that none does, whatever act
 *  changes a part (`writeDraft`, `takeUpDrafting`) first keeps the part as it stood, so the draft as it was when the
 *  hold was placed and every version saved after it are held: the ones here, and the draft itself. An act that takes the
 *  draft off that case (`setDraftCase`, or naming another for its edition) keeps every part first. Without a hold nothing
 *  is kept, and what was written over before one is gone. Versions kept go for good once no hold covers them, and are
 *  answered no more from that moment. They are not looked at to say who wrote a statement (`statementFacts`).
 *
 *  Admitted to a session of a member who has joined the project, as the draft is, and to nobody else: not to a reader
 *  through a link, who is never told of them, nor to the assistant, which has no work on them. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
export const keptVersions: Op<
  { readonly project: string; readonly draft: string; readonly after: string | null; readonly limit: number },
  DraftsPage<KeptVersion> & { readonly keeping: boolean },
  ArgumentsMalformed | DraftUnknown | PositionMalformed,
  "look"
> = keptVersionsImpl;

// ---- what is missing, and the evidence drawn into a copy ----

/** What a publication would refuse the draft for, in the publication checks' own codes; or `not_factual`: the draft
 *  holds commentary or narrative, which this package judges, since a case document has no form for either. It judges
 *  one of the checks' own too, `framing_carried`, since which sentences are framed is the draft's to say. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
export type MissingCheck = DocumentCheck | RecordCheck | "not_factual";
/** Who may be told that something is missing: whoever reads the copy; the members who have joined the project; or its
 *  owners alone, where why would tell of a person, a source or a tie. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export type MissingToldTo = "readers" | "members" | "owners";
/** One thing missing, and where, as a fault of the case document says it. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export type Missing = { readonly check: MissingCheck } & Omit<CheckFault, "check">;

/** What is missing, as the caller may be told it; `more` where something else is that they may not, with no number and
 *  nothing said of it. It is worked out when the evidence is drawn. While it is undetermined, what this package judges
 *  itself is still listed, and the rest is not known: an empty list then never says that nothing is missing. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:8ghvb1 — Undetermined is a first-class answer
export type MissingShown = {
  readonly judged: "whole" | "undetermined";
  readonly missing: readonly Missing[];
  readonly more: boolean;
};

/** The parts of a case document that come from the record and not from the draft's words. Left out is what exists only
 *  once a case is prepared or signed: its id, its publisher, the acknowledgments as printed with who wrote the
 *  statement, the ties attested, and what the publisher opens of the project's thinking; and the reviewers' comments it
 *  is to carry, which each door to a copy answers for itself (`readReviewCopy`, `CopyForReader`, `ReviewCopyFile`). A
 *  contradiction may be stated here before an owner has acknowledged it (`CopyContradiction`), and a source withheld
 *  before one has said how they know (`CopyMaterial`). */
export type EvidencePart =
  | "method"
  | "team"
  | "risk"
  | "stakes"
  | "previous"
  | "bar"
  | "findings"
  | "chain"
  | "materials"
  | "calculations"
  | "searched"
  | "timeline"
  | "actions"
  | "determinations"
  | "outcomes"
  | "lens"
  | "contradictions"
  | "people";
/** A contradiction as a publication would disclose it, whole but for who acknowledged it and when, `null` while nobody
 *  has, which is then among what is missing. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:kz6rn4 — The disclosure is stated and attributed
export type CopyContradiction = DisclosedContradiction extends infer One
  ? One extends DisclosedContradiction
    ? Omit<One, "acknowledged"> & { readonly acknowledged: One["acknowledged"] | null }
    : never
  : never;
/** A document or an account as a publication would state it, whole but for how a source it withholds knows, `null` while
 *  no owner has said it, which is then among what is missing. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
export type CopyMaterial = Material extends infer One
  ? One extends { readonly source: { readonly knows: HowTheyKnow } }
    ? Omit<One, "source"> & { readonly source: Omit<One["source"], "knows"> & { readonly knows: HowTheyKnow | null } }
    : One
  : never;
/** The evidence of a case as a publication would state it, but for what a contradiction or a withheld source may still
 *  lack, and the parts that could not be composed, each `null` and named in `undrawn`, since some may be `null` in a case too. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export type CopyEvidence = {
  readonly facts: {
    readonly [Part in EvidencePart]: AsData<
      Part extends "contradictions"
        ? readonly CopyContradiction[]
        : Part extends "materials"
          ? readonly CopyMaterial[]
          : CaseDocument[Part]
    > | null;
  };
  readonly undrawn: readonly EvidencePart[];
};

/** Whether the evidence stands in the copy: drawn, and when; or why there is none. What the record gained since then is
 *  not in it until it is drawn again.
 *
 *  Every write of a draft's words, every move to another case and every `drawCopy` draws it again, and is one evidence
 *  with what the draft then holds. The commit that writes, moves or begins to draw takes away what stood there, held as
 *  it was to other words or another member's sight; what is composed after is kept only if no other of these acts was
 *  committed on the draft meanwhile. So an act that fails, is stopped or is overtaken leaves none of its own, and no
 *  copy ever holds one member's evidence beside another's words. Evidence drawn for another edition than the draft now
 *  stands for is not shown either.
 *
 *  `moved` names the findings of the evidence, by the keys it gives them, whose questions changed since it began to be
 *  composed, as the consumer last found; whoever reads the copy is told, and an editor draws it again.
 *
 *  `not_drawn`: it could not be composed when last tried, is being composed, was drawn for another edition, or no
 *  composer is registered. `no_longer_shown`: something it rested on was removed, or its source may no longer be shown
 *  so, or whether it still may cannot be told; nothing drawn is then shown to anyone, and an editor draws it again.
 *  `too_large`: it is larger than a case document may be. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:fef1ad — The outside reviewer
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type Drawn =
  | { readonly drawn: true; readonly at: Instant; readonly moved: readonly string[] }
  | { readonly drawn: false; readonly why: "not_drawn" | "no_longer_shown" | "too_large" };

// ---- the review copy ----

/** A sentence as a copy shows it: its words, how it is stated, whether it carries framing under a declared bias, and
 *  what it cites, by the places of the evidence beside it, `null` for a cite that names nothing there. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export type CopySentence = {
  readonly text: string;
  readonly as: DraftStatedAs;
  readonly framed: boolean;
  readonly cites: readonly (Cite | null)[];
};

/** The statement of what was left out as a copy shows it, or `null` where nobody has written it or it was expunged;
 *  with the stamp an acknowledgment names, so that nobody acknowledges other words than they read. */
// canon:zds795 — The statement of what was left out leads the review copy
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export type StatementShown = {
  readonly stamp: PartStamp;
  readonly sentences: readonly CopySentence[];
  readonly exclusions: readonly { readonly what: string; readonly why: string }[];
} | null;

/** The draft's other words as a copy shows them, `null` for a part nobody has written or that was expunged. */
export type CopyWords = {
  readonly title: string | null;
  readonly addressed: CaseDocument["addressed"] | null;
  readonly area: string | null;
  readonly account: readonly CopySentence[] | null;
  readonly statements: {
    readonly [Kind in Exclude<StatementKind, "left_out">]: readonly CopySentence[] | null;
  };
  readonly relatedWork: readonly RelatedWork[] | null;
};

/** A review copy: a draft as a reader is shown it, marked as what it is, neither published nor signed. It leads with
 *  what the case leaves out and what a publication would still refuse, and then holds the draft's words and the
 *  evidence as a published case would state it. `absent` are the findings chosen whose evidence is not there, by role
 *  alone, because the member who drew the copy could not see them. `began` says which parts began as a machine's draft.
 *  `removed` are the parts of a published draft that were expunged, whose words are `null` here; `readDraft` says how.
 *  `unshown` are the parts somebody wrote whose words stand only within the evidence, the words on what is disclosed
 *  and why a person is named, while that part of it is not drawn. `changed` is the date of the copy: when it last
 *  changed in any way, and never in which.
 *
 *  Every reader of the copy is shown one evidence: what the member who last changed or drew the draft could see, and of
 *  that only what a published case might show. A source who may not be named in public is not named here, to a member
 *  either. No id of the record stands in it but those a case document states. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:zds795 — The statement of what was left out leads the review copy
// canon:fef1ad — The outside reviewer
// canon:rfmt09 — Review copy
// canon:nsags8 — Publication is the only act here that cannot be walked back; a review copy is not a small publication
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type ReviewCopy = {
  readonly is: "review_copy";
  readonly published: false;
  readonly signed: false;
  readonly edition: "first" | { readonly case: Id<"CASE">; readonly edition: number };
  readonly statement: StatementShown;
  readonly missing: MissingShown;
  readonly words: CopyWords;
  readonly evidence: CopyEvidence | null;
  readonly drawn: Drawn;
  readonly absent: readonly FindingRole[];
  readonly began: readonly MachineDraft[];
  readonly removed: readonly DraftPart[];
  readonly unshown: readonly ("disclosures" | "people")[];
  readonly changed: Instant;
};

/** Takes a draft, and answers its review copy as a member who has joined the project reads it: the copy, its author,
 *  what changed last and by whom, who read the statement, and the comments the case is to carry. All its comments, and
 *  its grants, are read apart. Admitted to a member's session. A draft published or set aside still answers. */
// canon:bf2v5e — Read and comment on a review copy
// canon:mxpb5m — Review copy
// canon:8rgn3f — A review copy's author does not move with its date
export const readReviewCopy: Op<
  { readonly project: string; readonly draft: string },
  {
    readonly draft: CaseDraftId;
    readonly copy: ReviewCopy;
    readonly author: Actor;
    readonly lastChange: LastChange;
    readonly readings: StatementReadings;
    readonly carried: readonly CommentShown[];
  },
  ArgumentsMalformed | NotASession | DraftUnknown,
  "look"
> = readReviewCopyImpl;

/** That what leaves the team's copy of Civicsmith can't be called back, and that a grant can be ended: said to the
 *  member before anything can be read outside the team by their act. */
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
export type Leaves = "what_leaves_cannot_be_revoked";

/** The author credited on the file is not the caller, who alone chooses how they are credited. */
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export type CreditNotYours = "credit_not_yours";
/** The caller chose to be credited by their cover, and the roster holds none for them. */
// canon:31kwke — Attribution level
export type CoverAbsent = "cover_absent";

/** The format of a review copy's file. A change of what the file holds is a new one. */
export type ReviewCopyFormat = "civicsmith-review-copy/1";
/** What a review copy's file holds: its format; the copy, whose list of what is missing is as a reader outside the team
 *  is told it, whoever saves the file; and that it leaves out who its readers are, every comment and every
 *  acknowledgment, said whether or not there are any. */
// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type ReviewCopyFile = {
  readonly format: ReviewCopyFormat;
  readonly copy: ReviewCopy;
  readonly leftOut: "readers_and_what_was_said";
};

/** Takes a draft, the level at which the caller is credited as its author, or `null`, and that the member was told what leaves can't
 *  be called back; and answers the file of its review copy: what it holds; `text`, the canonical JSON of exactly that;
 *  and the stamp over the bytes of `text`, which every page made from it carries. Whoever makes the pages puts `text`
 *  in the file too, so that the stamp can be checked. Its date is the copy's. Its author is credited to the team unless
 *  the caller is that author and chooses otherwise: by cover, as the team's roster has it, or by name, which is their
 *  handle. No name is taken here, so none is published that the record doesn't hold.
 *
 *  An op that writes nothing has no weight by which the interface would open the full dialog, so this one asks for
 *  `told`: whoever shows the act opens that dialog, says it there, and only then calls. A call without it is malformed.
 *
 *  Nothing is kept of it: that a file left can't be observed, so nothing here says that one did. A draft of a counsel
 *  matter is refused, since only its members see it. Admitted to a session of a member who has joined the project. */
// canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:31kwke — Attribution level
export const exportReviewCopy: Op<
  { readonly project: string; readonly draft: string; readonly credit: Credit["level"] | null; readonly told: Leaves },
  { readonly file: ReviewCopyFile; readonly text: string; readonly stamp: InBandStamp },
  ArgumentsMalformed | NotASession | DraftUnknown | CounselMatter | CopyNotDrawn | CreditNotYours | CoverAbsent,
  "look"
> = exportReviewCopyImpl;
/** The evidence does not stand in the copy, or what it says of the project's bar or of the team's stakes could not be
 *  composed, so the file could not state them truly: an editor draws it first. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export type CopyNotDrawn = "copy_not_drawn";
/** The project is a counsel matter: nothing of it is shown outside its members. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export type CounselMatter = "counsel_matter";

// ---- grants ----

/** The secret a reader's link carries. It is drawn here, answered once to the owner who made the grant, and kept only
 *  as a digest; one that is lost is replaced by a new grant. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export type ReviewSecret = Branded<string, "ReviewSecret">;

/** Why a grant no longer opens anything: an owner revoked it; its last day passed; the draft moved to another case or
 *  was set aside; or that edition of the case was published, from this draft or another. None is ever undone. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:fef1ad — The outside reviewer
export type GrantEnded =
  | { readonly how: "revoked"; readonly by: Actor; readonly at: Instant }
  | { readonly how: "draft_moved" | "draft_aside"; readonly by: Actor; readonly at: Instant }
  | { readonly how: "last_day_passed" | "edition_published"; readonly at: Instant };

/** A grant as members of the project see it: to whom, in the owner's words, by whom and when it was made, its last day
 *  in the team's zone, or `null` for none, and how it ended, or `null` while it is live. `removed` says how a reader's
 *  name was expunged, here and wherever it stood, or is `null`. It never says whether the link was used: nothing here
 *  records that. */
// canon:dy7gwq — Grant
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
// canon:krxpqp — A review copy, from outside
export type GrantShown = {
  readonly grant: GrantId;
  readonly recipient: ReaderName;
  readonly removed: Removed | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly lastDay: string | null;
  readonly ended: GrantEnded | null;
};

/** The last day is no calendar day, or has passed where the team is. */
export type DayMalformed = "day_malformed";

/** Takes a draft, the reader's name and the last day their link works, or `null` for no end, and makes a grant to read
 *  and comment on the draft as it now stands, for that case and edition alone; and answers it with its secret, this
 *  once. A link is the project's id, the grant's and the secret, and the caller hands it over: nothing is sent from
 *  here. The name is a label: it makes nobody a member and opens no account. Admitted to an owner's session, and to no
 *  administrator in an owner's place. Its weight states that its effect outside can't be taken back (`effectOutside`),
 *  so the full dialog opens and says so first (`Leaves`). Rung: reversible, by
 *  `revokeReview`. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:qeb31g — A grant is not an account, not membership, and not a weaker class of member
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:ym3ysx — Nothing leaves by a system path, and the instance transmits nothing
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export const grantReview: Op<
  {
    readonly project: string;
    readonly draft: string;
    readonly recipient: string;
    readonly lastDay: string | null;
  },
  { readonly grant: GrantShown; readonly secret: ReviewSecret; readonly told: Leaves },
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | NotAnOwner
  | CounselMatter
  | DraftPublished
  | DraftAside
  | TextMalformed
  | DayMalformed
  | TooMany,
  "authored"
> = grantReviewImpl;

/** No grant of that id is of a draft of that project, or the caller has not joined it. */
export type GrantUnknown = "grant_unknown";
/** Takes a grant and ends it: its secret opens nothing from then on. One that ended already keeps how it did, and is
 *  answered so. Admitted to an owner's session, and to no administrator in an owner's place. Rung: terminal. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export const revokeReview: Op<
  { readonly project: string; readonly grant: string },
  GrantShown,
  ArgumentsMalformed | NotASession | GrantUnknown | NotAnOwner,
  "authored"
> = revokeReviewImpl;

/** Takes a draft, a position (or `null`) and a limit, and answers its grants, live and ended, the newest first.
 *  Admitted to a session of a member who has joined the project. */
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export const grants: Op<
  { readonly project: string; readonly draft: string; readonly after: string | null; readonly limit: number },
  DraftsPage<GrantShown>,
  ArgumentsMalformed | NotASession | DraftUnknown | PositionMalformed,
  "look"
> = grantsImpl;

// ---- the reader's door ----

/** A reader's link as it is presented: the project's id, the grant's and the secret. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export type LinkPresented = { readonly project: string; readonly grant: string; readonly secret: string };
/** The link opens nothing. A secret that never existed, one that ended, however it did, a project or a grant that is not
 *  held, and one whose project is a counsel matter since, answer the same, after the same work, and nothing else of the
 *  request is answered first. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export type LinkUnknown = "link_unknown";

/** A review copy as its reader outside the team is shown it: to whom the link was given and until what day; the copy,
 *  with what is missing as a reader is told it; the comments of theirs that a member recorded; and whether their
 *  acknowledgment of the statement as it now stands was recorded. It says nothing of other readers, of members or of
 *  who acknowledged the statement, and that the comments of others are left out it says to every reader alike, whether
 *  or not there are any. Nor does it say what became of something they sent that is not recorded: their receipt says
 *  that it came, and only a member's act shows it here. */
// canon:krxpqp — A review copy, from outside
// canon:bf2v5e — Read and comment on a review copy
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export type CopyForReader = {
  readonly recipient: ReaderName;
  readonly lastDay: string | null;
  readonly copy: ReviewCopy;
  readonly comments: readonly { readonly text: string; readonly on: DraftPart | null; readonly at: Instant }[];
  readonly acknowledged: boolean;
  readonly leftOut: "comments_by_others";
  readonly told: MayBePublished;
};
/** That what a reader sends may be carried in the published case under the name on their grant, if an owner chooses to:
 *  said to the reader before they send anything. */
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
export type MayBePublished = "may_be_published_by_name";

/** Takes a link, and answers the copy as its reader sees it. It reads the project's scope alone, but to ask whether
 *  that edition was published since and whether what was drawn may still be shown, and it writes nothing, not even that
 *  it was read. Admitted to a caller with no credential, and to a member's session, which it treats as the reader's.
 *  The secret comes among the arguments and never in an address the server is sent. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:fef1ad — The outside reviewer
// canon:y3k3tk — The record says who was granted a read and when each grant was withdrawn, not that a file left
export const openReviewCopy: Op<LinkPresented, CopyForReader, ArgumentsMalformed | LinkUnknown, "look"> =
  openReviewCopyImpl;

/** What a reader sends: a comment on the copy or on one part of it; or that they have read what the case leaves out, in
 *  their own words, naming the statement they read by its stamp. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:zds795 — The statement of what was left out leads the review copy
// canon:n55d14 — Who may acknowledge the statement
export type ReadingSent =
  | { readonly is: "comment"; readonly on: DraftPart | null; readonly text: string }
  | { readonly is: "acknowledgment"; readonly statement: string; readonly words: string };

/** The most a reader's words may come: 20 through one link and 100 on one draft, in any 60 minutes, by the inbox's own
 *  counting, in which a sender is a grant and the whole is a draft. So whoever floods one link shuts out no reader of
 *  another draft, and no change of address brings them more. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const READING_BOUNDS: ArrivalBounds = READING_BOUNDSImpl;
/** A bound of `READING_BOUNDS` is reached, so nothing was received; it may be sent again later. Which bound is not
 *  said, since that would tell a reader that others are sending. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
export type ReadingsFull = "readings_full";
/** The caller's session is of a member who has joined the project: they comment and acknowledge as themselves, by
 *  `commentOnDraft` and `acknowledgeStatement`, and never as somebody outside. */
// canon:n55d14 — Who may acknowledge the statement
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
export type ReaderHasJoined = "reader_has_joined";

/** Takes a link and what its reader sends, puts it in the team's inbox, and answers its receipt. It is material and no
 *  act: it joins no copy, counts nowhere and moves no date until a member records it. Admitted as `openReviewCopy` is,
 *  but that a member who has joined the project is refused, and so is an acknowledgment by the member who wrote the
 *  statement, since a recipient's reading is counted as somebody else's. Both are judged by the session the call comes
 *  with; one that comes with none is a reader's, and nothing can tell otherwise. Rung: reversible. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:n55d14 — Who may acknowledge the statement
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
export const sendReading: Op<
  LinkPresented & { readonly sent: ReadingSent },
  { readonly receipt: InboxId; readonly at: Instant },
  | ArgumentsMalformed
  | LinkUnknown
  | ReaderHasJoined
  | OwnStatement
  | DraftMoved
  | StatementMissing
  | TextMalformed
  | ReadingsFull,
  "authored"
> = sendReadingImpl;
/** Nobody has written what the draft leaves out, so there is nothing to acknowledge. */
export type StatementMissing = "statement_missing";

// ---- comments and acknowledgments ----

/** A comment's id, opaque, within its project. */
export type CommentId = Branded<string, "CommentId">;
/** A comment named is not one of this draft's. */
export type CommentUnknown = "comment_unknown";

/** A comment on a draft: its words; the part it is on, or `null` for the whole; its author, a member or a reader by the
 *  name on their grant, with the grant and the member who recorded it; when it was made, which for a reader is when it
 *  came in, and when it joined the copy; and whether the case is to carry it. Its words are `null` once they were
 *  expunged, and `removed` then says on what ground, by whom and when. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
export type CommentShown = {
  readonly comment: CommentId;
  readonly text: string | null;
  readonly removed: Removed | null;
  readonly on: DraftPart | null;
  readonly by:
    | { readonly member: Actor }
    | { readonly recipient: ReaderName; readonly grant: GrantId; readonly recordedBy: Actor };
  readonly at: Instant;
  readonly joined: Instant;
  readonly included: boolean;
};

/** Takes a draft, a part or `null`, and words, and adds a member's comment. Any member who has joined the project may,
 *  with no capability. It is not changed afterwards. Rung: reversible. */
// canon:bf2v5e — Read and comment on a review copy
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export const commentOnDraft: Op<
  { readonly project: string; readonly draft: string; readonly on: DraftPart | null; readonly text: string },
  CommentShown,
  ArgumentsMalformed | NotASession | DraftUnknown | DraftPublished | DraftAside | TextMalformed,
  "authored"
> = commentOnDraftImpl;

/** Takes a draft, a position (or `null`) and a limit, and answers its comments, the oldest first. A reader's comment
 *  still in the inbox is not among them. Admitted to a session of a member who has joined the project. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const commentsOnDraft: Op<
  { readonly project: string; readonly draft: string; readonly after: string | null; readonly limit: number },
  DraftsPage<CommentShown>,
  ArgumentsMalformed | NotASession | DraftUnknown | PositionMalformed,
  "look"
> = commentsOnDraftImpl;

/** Who has read the statement of what was left out as it now stands: who wrote it, `null` where nobody has; and each
 *  acknowledgment of it, by whom, in what words, `null` once expunged, as `removed` then says, and when. An
 *  acknowledgment is of the statement at one stamp (`PartStamp`), so it is empty after every change of the statement,
 *  though it be changed back, and after every move of the draft to another case. The publisher's own reading is among
 *  them until a case names its publisher (`statementFacts`). It is disclosed and required by nothing. */
// canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:mxpb5m — Review copy
export type StatementReadings = {
  readonly writer: Actor | null;
  readonly read: readonly {
    readonly by: CommentShown["by"];
    readonly words: string | null;
    readonly removed: Removed | null;
    readonly at: Instant;
  }[];
};

/** The caller wrote the statement's current words: their own reading is no second one. */
// canon:n55d14 — Who may acknowledge the statement
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
export type OwnStatement = "own_statement";
/** Takes a draft, the stamp of the statement the member read, and what they say of it in their own words, never
 *  suggested to them; and records that they read what the case leaves out. A second by the same member of the same
 *  statement is answered as the first. Admitted to a session of a member who has joined the project. Rung: reasoned. */
// canon:n55d14 — Who may acknowledge the statement
// canon:h5yvqb — Acknowledge the exclusion statement as a second person
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
export const acknowledgeStatement: Op<
  { readonly project: string; readonly draft: string; readonly statement: string; readonly words: string },
  { readonly draft: CaseDraftId; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | DraftUnknown
  | DraftPublished
  | DraftAside
  | StatementMissing
  | DraftMoved
  | OwnStatement
  | TextMalformed,
  "authored"
> = acknowledgeStatementImpl;

/** No inbox item of that id is a reader's, about a draft of that project, that the caller may see. */
export type ReadingUnknown = "reading_unknown";
/** The item was discarded, or what it held was expunged. */
export type ReadingGone = "reading_gone";
/** Takes an inbox item a reader sent, and records it as theirs, naming the grant it came through: a comment joins the
 *  copy, and an acknowledgment joins its readings. It answers whether an acknowledgment counts: one of the statement at
 *  another stamp than it now has, changed or moved to another case since, is kept and does not. What came while the
 *  grant was live is recorded though it has ended since, and on a draft published or set aside too, where it changes
 *  nothing of a case. An item already recorded is answered as it was. The member vouches for nothing in it. Rung:
 *  reversible. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:n55d14 — Who may acknowledge the statement
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
export const recordReading: Op<
  { readonly project: string; readonly item: string },
  { readonly draft: CaseDraftId; readonly comment: CommentId | null; readonly counts: boolean | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | ReadingUnknown | ReadingGone,
  "authored"
> = recordReadingImpl;

// ---- what the assistant may draft ----

/** How a drafted account is ordered: in time, by question, or by rule. */
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
export type AccountFraming = "in_time" | "by_question" | "by_rule";

/** A sentence as a proposal holds it. It keeps no cite of the part as it stands (`CiteKept`), since it was made over no
 *  stamp of that part: whoever takes it up puts its sentences in place of all that were there. */
export type ProposedSentence = Omit<DraftSentenceAsked, "cites"> & { readonly cites: readonly DraftCiteAsked[] };

/** What may be proposed for a draft:
 *  - `account`: the case's account, in one framing;
 *  - `what_changed`: what changed in this edition and, as far as can be told, why; a description and no list of
 *    differences. It is refused of a draft that would be a first edition;
 *  - `flags`: sentences of the account, as it stood at `over`, that what they cite does not support, by place from
 *    zero, each with why. It proposes no words, and is closed for a sentence whose words or cites change; while any is
 *    left, `over` and the places it is read with are those of the account as it now stands.
 *  A drafted sentence is a fact, an opinion or a question; never a reason, which is a member's, nor commentary,
 *  narrative or framing. */
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
// canon:pkszen — The assistant may draft the statement of what changed, labeled as machine work
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export type Drafting = { readonly project: string; readonly draft: string } & (
  | { readonly is: "account"; readonly framing: AccountFraming; readonly sentences: readonly ProposedSentence[] }
  | { readonly is: "what_changed"; readonly sentences: readonly ProposedSentence[] }
  | {
      readonly is: "flags";
      readonly over: string;
      readonly flags: readonly { readonly sentence: number; readonly why: string }[];
    }
);
/** A sentence proposed is stated as something a machine never drafts. */
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
export type StatedAsRefused = "stated_as_refused";
/** The draft would be a case's first edition, which has nothing before it to have changed. */
// canon:kjhgd2 — Every edition after the first states what changed in it, and why
export type FirstEdition = "first_edition";

/** Takes what is proposed and holds it, labeled the machine's where the assistant sent it, apart from the draft until a
 *  member acts; or refuses it. No part of the draft changes. Admitted to a member's session and to the assistant in a
 *  run over the project. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:3c03sk — Proposal
export const proposeDrafting: Op<
  Proposed<Drafting>,
  ProposalHeld,
  | ArgumentsMalformed
  | DraftUnknown
  | DraftPublished
  | DraftAside
  | DraftMoved
  | FirstEdition
  | StatedAsRefused
  | EntryUnknown
  | CiteUnknown
  | TextMalformed
  | TooMany,
  "propose"
> = proposeDraftingImpl;

/** What is asked for: which draft and what of it, with each framing wanted for an account. */
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
export type DraftingAsked = { readonly project: string; readonly draft: string } & (
  | { readonly is: "account"; readonly framings: readonly AccountFraming[] }
  | { readonly is: "what_changed" | "flags" }
);
/** The kind of work by which a member has a draft of the account, or of what changed, made, or their account looked
 *  over. Taking one up vouches for nothing by itself: a case is stood behind when it is signed. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const DRAFTING_WORK: WorkKind<DraftingAsked, Drafting> = DRAFTING_WORKImpl;
/** Takes what is asked for, and asks for it: the request goes to the member, who may do it or hand it to the assistant
 *  by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForDrafting: Op<
  DraftingAsked,
  { readonly request: string },
  EditRefused | DraftPublished | DraftAside | FirstEdition | ForeignCode,
  "authored"
> = askForDraftingImpl;

/** Takes a project and what `kernel/work` asks of such a read, and answers the proposals no member has decided on, the
 *  oldest first. One that cites what the caller may not see is left out. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openDraftings: Op<
  OpenProposalsAsked & { readonly project: string },
  readonly OpenProposal<Drafting>[],
  ArgumentsMalformed | ProjectUnknown,
  "look"
> = openDraftingsImpl;

/** No open proposal of that id is in the project, or the caller may not see all it names; or it is `flags`, which a
 *  member answers by changing the sentence. */
export type DraftingUnknown = "drafting_unknown";
/** Takes a proposal of words, how it is taken up and the stamp of the part it is for, and writes that part: as
 *  proposed, edited, or in the member's own words in its place. The part is this member's from then on. Where the
 *  proposal was machine work, the part keeps that it began as a machine's draft and whether it was edited, save where
 *  they wrote their own; words sent as their own in which any sentence is one the machine proposed, word for word, keep
 *  the mark. Where a member wrote the proposal, the part has none, but one it had already for the same words stays.
 *  Words given in the proposal's place are of the same draft and the same part, or malformed, and are judged as
 *  `writeDraft` judges them; but words edited are the draft proposed still, so each is stated as a proposal may state
 *  one. Then the evidence is drawn again.
 *  Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:m115rj — The system may draft a case's account in more than one framing; the member writes the account, and it is published as theirs
// canon:pkszen — The assistant may draft the statement of what changed, labeled as machine work
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export const takeUpDrafting: Op<
  Acceptance<Drafting> & { readonly project: string; readonly over: string },
  DraftWritten,
  | EditRefused
  | DraftingUnknown
  | DraftPublished
  | DraftAside
  | DraftMoved
  | StatedAsRefused
  | Exclude<WordsRefused, KeepUnknown>,
  "authored"
> = takeUpDraftingImpl;
/** Takes a proposal, flags included, and why or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setDraftingAside: Op<
  SettingAside & { readonly project: string },
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProjectUnknown | DraftingUnknown,
  "authored"
> = setDraftingAsideImpl;

// ---- removing what may not be held ----

/** Something held here that no other act takes away: a comment's words; an acknowledgment's words, by its member or its
 *  grant and when it was made; a reader's name, wherever it stands; a proposal, open or decided; a version kept under a
 *  litigation hold, by its stamp; or, once a case was published from the draft, one of its parts, with every version kept
 *  of that part. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "comment"; readonly comment: string }
  | {
      readonly at: "acknowledgment";
      readonly by: { readonly member: string } | { readonly grant: string };
      readonly when: string;
    }
  | { readonly at: "recipient"; readonly grant: string }
  | { readonly at: "proposal"; readonly proposal: string }
  | { readonly at: "part"; readonly part: DraftPart }
  | { readonly at: "kept_version"; readonly version: string };
/** The draft holds nothing at a place named. */
export type NothingThere = "nothing_there";
/** A part of a draft that can still be written is changed first: nothing of its earlier words is kept, but where a
 *  litigation hold covers the case, and the version kept is then named by itself. */
export type ChangedFirst = "changed_first";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes a draft, what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground,
 *  by whom and when. Every read then says so where it stood (`PartShown`, `CommentShown`, `StatementReadings`,
 *  `GrantShown`); a proposal is simply gone from `openDraftings`. With the account go the flags on its
 *  sentences, open and decided, whose reasons may repeat it; a proposal the part was taken up from is a place of its
 *  own, to be named in the same act (`Began`). The evidence drawn into the copy goes too, and is drawn again. It answers
 *  the inbox items that still hold the same words, which `intake/inbox` expunges. A grant
 *  whose reader's name goes stays as it is, and says that the name was removed. A published edition does not change.
 *  Under a litigation hold the confidential ground waits, and the other three go on; a lawful demand only of a kind an
 *  active profile lists (`DemandKindReader`). Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromDraft: Op<
  {
    readonly project: string;
    readonly draft: string;
    readonly places: readonly ExpungedPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly draft: CaseDraftId; readonly stillInInbox: readonly InboxId[] },
  | EditRefused
  | NothingThere
  | ChangedFirst
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromDraftImpl;

/** Takes the handle and returns the reader of which drafts rest on a document, for the composition root to give
 *  `intake/withholding`'s `registerRestingReader`: those of other projects than the ones named whose sentences, or whose
 *  grounds for naming a person, cite it, or whose copy's evidence states it. A draft's words count as they stand and in
 *  every version still kept of them, and so does every proposal still held for it, decided on or not. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const draftsResting: (drafts: CaseDrafts) => RestingReader = draftsRestingImpl;

/** A position in one of a project's feeds: of expungings, or of work on its drafts. */
export type DraftFeedPosition = Branded<number, "DraftFeedPosition">;
/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the drafts of
 *  that project something was expunged from while a litigation hold covered it, or could not be asked, in order, for
 *  the package that keeps the holds. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const draftsExpungedUnderHold: (
  drafts: CaseDrafts,
  project: Id<string>,
  after: DraftFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DraftFeedPosition;
    readonly draft: CaseDraftId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DraftFeedPosition | null;
} = draftsExpungedUnderHoldImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns on which of the
 *  project's drafts a member worked since, in order: by starting one, changing what it says or its case, drawing its
 *  evidence, commenting on it or acknowledging it, recording what a reader sent, expunging from it, or setting it aside
 *  or taking it up. Of one day of UTC only the last of each draft is told. It is for whoever counts the weeks in which
 *  a project's members worked, and says nothing of who did or what. Internal: it applies no sight. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const draftsWorkedAfter: (
  drafts: CaseDrafts,
  project: Id<string>,
  after: DraftFeedPosition | null,
  limit: number,
) => {
  readonly worked: readonly {
    readonly position: DraftFeedPosition;
    readonly draft: CaseDraftId;
    readonly at: Instant;
  }[];
  readonly next: DraftFeedPosition | null;
} = draftsWorkedAfterImpl;

// ---- what members are told ----

/** What an item about something a reader sent says it is. */
export type ReadingWaitsCode = "comment_waits" | "acknowledgment_waits";
/** What an item about a shared copy says: that its evidence is no longer shown to its readers; or that a finding it
 *  states has changed since it was drawn. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type CopyEvidenceCode = "evidence_no_longer_shown" | "findings_changed";

/** The kinds of item case-drafts puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who has joined the project.
 *
 *  A To-do for each thing a reader sent that waits in the inbox, to the project's owners; any member who has joined and
 *  holds contribute may resolve it. It leaves by `recordReading`, or by the inbox's `discardItems`.
 *
 *  A To-do for each draft with a live grant whose evidence is `no_longer_shown`, or names a finding in `Drawn.moved`,
 *  to the member whose sight it was drawn with and the owners. It leaves by `drawCopy`, and by itself once no grant is
 *  live. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const CASE_DRAFTS_ITEMS: readonly [ItemKind<ReadingWaitsCode>, ItemKind<CopyEvidenceCode>] =
  CASE_DRAFTS_ITEMSImpl;

// ---- the slot: composing a case from a draft ----

/** A draft as the package that composes and prepares a case is given it: which it is and its project; which edition it
 *  would be; its parts, none of them unseen; the comments it is to carry, whole; and what of it began as a machine's
 *  draft, in the case document's own form. It is given whole whatever the caller may see: whoever holds it answers no
 *  caller with what they may not. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:nw5e3w — The publisher decides which evidence to cite and states what was left out; a reviewer's objection does not travel with the case automatically
export type DraftWhole = {
  readonly project: Id<string>;
  readonly draft: CaseDraftId;
  readonly stands: DraftStands;
  readonly parts: DraftParts;
  readonly comments: readonly CommentShown[];
  readonly began: readonly MachineDraft[];
};

/** What a composer makes of a draft, for a copy: the evidence, its cites resolved to the places a case document gives;
 *  what is missing, each with who may be told; the findings it left out because the caller cannot see them, by their
 *  keys; and what it all rests on, in the composer's own terms, for `stands`. Cites are given for each part of
 *  sentences, for each sentence in order, `null` for one that resolves to nothing. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export type Composed = {
  readonly evidence: CopyEvidence;
  readonly cites: Readonly<Record<"account" | StatementKind, readonly (readonly (Cite | null)[])[]>>;
  readonly missing: readonly (Missing & { readonly told: MissingToldTo })[];
  readonly absent: readonly EntryKey[];
  readonly rests: JsonValue;
};
/** It could not be composed as the record stands; or it is larger than a case document may be. */
export type ComposeRefused = "not_composed" | "composed_too_large";

/** What `slice/case-preparation` gives.
 *  - `compose` takes a member's context and a draft, and returns what a publication of it would state and refuse, by
 *    the checks a preparation runs and in their own codes, all of them and not the first alone. It writes nothing. It
 *    holds to what that member may see, and shows only what a published case might: a source as the public may be shown
 *    them, and nothing limited to projects this one is not among.
 *  - `stands` takes what a composed copy rested on, and answers whether all of it may still be shown so: nothing of it
 *    removed, taken out of use, limited since, or of a source who withdrew. It asks no caller and waits for nothing,
 *    since a reader with no account is answered by it. `false` where it cannot tell.
 *  - `sees` takes a context, a project and cites, and answers for each whether that caller may see what it names,
 *    `false` for one that names nothing. Questions, levels, exclusions and the edition before are judged here and never
 *    asked. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:fef1ad — The outside reviewer
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:x4f8n3 — A sentence the record contradicts is refused, and the refusal is final in any medium
export type DraftComposer = {
  readonly compose: (ctx: CallContext, draft: DraftWhole) => Promise<Outcome<Composed, ComposeRefused>>;
  readonly stands: (rests: JsonValue) => boolean;
  readonly sees: (ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
};
/** A composer is already registered. */
export type ComposerRegistered = "composer_registered";
/** Takes the handle and the composer, and registers it; there is one. Called by the composition root at startup. Until
 *  it is, a copy shows its words with no evidence, what is missing is undetermined, and most cites are refused
 *  (`CiteUnknown`). */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const registerDraftComposer: (drafts: CaseDrafts, composer: DraftComposer) => Outcome<true, ComposerRegistered> =
  registerDraftComposerImpl;

// ---- for the packages that prepare and sign ----

/** How a draft's words stood, opaque: the stamps of all its parts and which edition it would be. A case prepared from
 *  the draft keeps it, and knows by it that the draft has not moved. */
// canon:343836 — A write over a stale base is never silently applied
export type DraftSeen = Branded<string, "DraftSeen">;

/** Takes the handle, the context of a member who has joined the project, the project and a draft, and returns the draft
 *  whole with how it stood, or refuses. */
export const draftFor: (
  drafts: CaseDrafts,
  ctx: CallContext,
  project: Id<string>,
  draft: unknown,
) => Outcome<{ readonly draft: DraftWhole; readonly seen: DraftSeen }, DraftUnknown> = draftForImpl;

/** The case and edition given are not what the draft stands for. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export type DraftStandsElsewhere = "draft_stands_elsewhere";
/** The draft is not the one named for that edition. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export type DraftNamedElsewhere = "draft_named_elsewhere";
/** Takes the handle, the open transaction of the act that prepares the case, in that project's scope, an owner's
 *  context, a project, a draft as it was read, and the case and edition being prepared
 *  from it, and records that this member named the draft as that case's, and when; or refuses. It is the publisher's
 *  own act: the naming and the prepared case, whose document states the link, stand together or not at all.
 *
 *  The edition is the one the draft stands for (`DraftStands`): the next of the case it names; or, for a draft of a new
 *  case, the first of a case with none published, whose id the preparing package has just given. A draft meant for
 *  another case is moved there first (`setDraftCase`), which ends its grants and its readings. Until the edition is
 *  published the draft may be named again, and only the last naming stands, of the draft and of the edition both: of
 *  two drafts named for one edition, the later is the one it is published from. One draft produces one case and one
 *  edition of it, so one already published is refused, for its own case too. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const nameDraft: (
  drafts: CaseDrafts,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  draft: CaseDraftId,
  seen: DraftSeen,
  as: EditionRef,
) => Outcome<
  { readonly by: Actor; readonly at: Instant },
  DraftUnknown | NotAnOwner | DraftPublished | DraftMoved | DraftAside | DraftStandsElsewhere
> = nameDraftImpl;

/** Takes the handle, a project, a draft and the edition published from it, and closes the draft: it stands as
 *  `published`, its words are fixed, and its grants have ended. Called once the edition is in the published record, in
 *  any call and again if it was stopped: a second call changes nothing. It refuses an edition not published, or one the
 *  draft was not named for. A grant has ended from the commit of the edition whether or not this has run, for a named
 *  draft and for every other draft that stood at that edition. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const draftWasPublished: (
  drafts: CaseDrafts,
  project: Id<string>,
  draft: CaseDraftId,
  as: EditionRef,
) => Outcome<true, DraftUnknown | EditionUnknown | DraftNamedElsewhere> = draftWasPublishedImpl;

/** What is asked of who wrote and who read a statement of what was left out: the project; the statement a case is to
 *  state; the draft the publisher named and the case and edition it was named for, or `null` where they named none; and
 *  the publisher. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export type StatementAsked = {
  readonly project: Id<string>;
  readonly statement: LeftOut;
  readonly named: { readonly draft: CaseDraftId; readonly as: EditionRef } | null;
  readonly publisher: Actor;
};
/** Who wrote a statement and who else read it, for a case document to state. How each member is credited is the asker's
 *  to settle.
 *  - `writer`: whoever wrote them in the named draft, where its current words are the statement's; else whoever wrote
 *    the same words in another draft of the project, undetermined where two that hold them have different writers; and
 *    else the publisher, from the act of publishing.
 *  - `read`: every acknowledgment, by members and by readers whose words a member recorded, that stands in the named
 *    draft (`StatementReadings`), where that draft's current words are the statement's; else none. One of the statement
 *    at an earlier stamp, or before the draft was moved, has ended, and is neither listed nor counted anywhere here.
 *  - `leftOut`: how many were not listed, by why: the writer's own, the publisher's own, and those that cannot be
 *    bound, with any by a reader whose name was expunged. With no draft named, or one that does not hold these words,
 *    every acknowledgment that stands in the project's drafts of the same words is one of these, since words do not bind a reading to a case. With the writer
 *    undetermined, every member's is, and no reader's.
 *  - `draft`: who named the draft and when. */
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export type StatementFacts = {
  readonly writer: { readonly by: Actor; readonly from: "draft" | "publishing" } | { readonly undetermined: true };
  readonly read: readonly {
    readonly by: { readonly member: Actor } | { readonly recipient: string };
    readonly at: Instant;
  }[];
  readonly leftOut: { readonly writer: number; readonly publisher: number; readonly undetermined: number };
  readonly draft: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes the handle and what is asked, and returns who wrote the statement and who read it. An acknowledgment is never
 *  required, so it refuses nothing for want of one. Internal: it applies no sight. A draft named that is not held, or
 *  not named for that edition, is answered as none. */
// canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
// canon:n55d14 — Who may acknowledge the statement
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
export const statementFacts: (drafts: CaseDrafts, asked: StatementAsked) => StatementFacts = statementFactsImpl;
