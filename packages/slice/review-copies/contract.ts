// The contract of `slice/review-copies`: the copy of a draft that its readers are given. The evidence drawn into it and
// what is missing; the copy as members see it, and its file; who outside the team may read it, and by which link; what
// readers say, and who has read the statement of what was left out; removing what may not be held; and the slot by
// which a case is composed from a draft.
//
// The draft itself, its words, who wrote them, its versions and its proposals are `slice/case-drafts`', which this
// package asks and which it answers by one slot (`CopyKeeper`); it writes none of the words. A copy is never a
// publication. What a publication would refuse is shown as what is missing. How a case is composed from the record, and
// every check on it, are `slice/case-checks`', which fills the one slot here (`DraftComposer`). It lives in a project's
// scope, so every act and read names the project, and the handle holds none.
//
// A copy is seen by members who have joined its project, its owners among them, and by a reader through a live grant.
// To everyone else, an administrator who has not joined included, a draft, a grant and a project answer as ones that do
// not exist. The copy's date moves with every change of any kind, and nothing tells a reader outside what it was.
//
// Rule: what a refusal tells. As in `slice/case-drafts`: beyond its code a refusal tells, as facts (`RefusalFact` of
// `kernel/ops`), what the caller needs to mend what they sent, such as which place given is at fault, from 0 (`place`),
// or of a text over its limit its `size` and the `bound`; and what a package beneath told as it refused. It tells only
// what the caller sent or may see. To whoever comes by a link that opens nothing, and of a bound that readers have
// reached together, nothing is told but the code.
//
// Rule: the states of a link. A link is live from `grantReview` until the first of these ends it, for good. Live, it
// opens the copy, but while its project is a counsel matter, when it opens nothing. What came through it while it was
// live may be recorded whatever ended it (`recordReading`).
//
// | Ended (`GrantEnded`) | By what, and when | The digest of its secret |
// |---|---|---|
// | `revoked` | `revokeReview` | goes in that act |
// | `draft_moved`, `draft_aside` | `setDraftCase` or `setDraftAside` of `slice/case-drafts`, in its commit | goes in that act |
// | `last_day_passed` | the clock, as its last day ends in the team's zone, by the instant fixed as it was made | opens nothing; goes with the next act that would end it |
// | `edition_published` | the commit that publishes the edition it is for, from this draft or another | the same |
// | `copy_put_back` | `reviewCopiesRebuild`, since no digest leaves with a team's copy | is not there |
//
// Rule: what a reader outside is shown. By a link (`openReviewCopy`) and in a file (`exportReviewCopy`), whoever saves
// it, the copy is the same, and all of it is judged as the link is opened or the file saved, never by how things stood
// when the evidence was drawn. A member's own copy has the words whole, and says what of them is covered outside
// (`WordsCovered`).
//
// | Of | Is shown | Is not |
// |---|---|---|
// | the draft's words | what a case states of itself and what it leaves out, with its title, area, related work and whom it is addressed to, and what it says of a thing it discloses, though that stands within the evidence, as they now stand | a telephone number, a street address or an e-mail address in them (`contact` of `WordsCovered`), unless a member wrote it among the draft's `offices` (`DraftWords`): `COVER_MARK` stands in its place, as for the name of whom it tells of by title alone. A sentence that cites what may not be shown now, a finding that rests on such a thing included, or of which that can't be told (`DraftComposer.mayShow`): `COVER_MARK` stands for the whole of it |
// | the evidence | what the member who last changed or drew the draft could see, and of that what a published case might state | all of it, once any of it may be shown so no longer (`DraftComposer.stands`): a document removed, taken out of use or limited to other projects; words it quotes covered since, read otherwise since, or found since to have been read only in part; a source who withdrew |
// | a finding that member could not see | its role | anything else of it |
// | names | the persons the case names, by their title alone where its owners chose that; members as the case would credit them; a source as the public may be told of them; to the reader, their own | a source who may not be named, who is said to be withheld; and who wrote or drew the copy, made the link, reads, comments or acknowledged |
// | what is missing | what any reader may be told | the rest, of which it says that there is more, and no number |
// | what was said | by a link, that reader's own comments once recorded, and that their acknowledgment was | everything else, which is said to be left out whether or not there is any |
//
// Nor is a reader shown a proposal, a kept version, what the last change was, or an id of the record but those a case
// document states. They may read, comment, and acknowledge the statement of what was left out, while the link is live.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { View } from "@civicsmith/found-jurisdictions";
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
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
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
  OwnerRebuild,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type {
  AgainstOfficePlace,
  CaseDocument,
  Cite,
  DisclosedContradiction,
  FindingRole,
  LeftOutOfCase,
  MachineDraft,
  PersonFact,
  RelatedWork,
  StatementKind,
} from "@civicsmith/slice-case-document";
import type {
  CaseDraftId,
  CaseDrafts,
  ChangedFirst,
  CommentId,
  DraftAside,
  DraftCite,
  DraftFeedPosition,
  DraftMoved,
  DraftPart,
  DraftParts,
  DraftPerson,
  DraftPublished,
  DraftSeen,
  DraftStands,
  DraftStatedAs,
  DraftsPage,
  DraftUnknown,
  EditRefused,
  EntryKey,
  LastChange,
  LeftOut,
  NothingThere,
  PartStamp,
  PositionMalformed,
  ReaderName,
  TextMalformed,
  TooMany,
  WordsPlace,
} from "@civicsmith/slice-case-drafts";
import type { Credit, HowTheyKnow, Material } from "@civicsmith/slice-case-facts";
import type { CheckFault, DocumentCheck, RecordCheck, StatedCheck } from "@civicsmith/slice-case-judging";
import type { Inquiries, QuestionChanged } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { InBandStamp, PublicRead } from "@civicsmith/slice-public-read";
import type { EditionRefusal, Publication } from "@civicsmith/slice-publication";
import { COVER_MARK as COVER_MARKImpl, contactsOutside as contactsOutsideImpl } from "./src/cover.ts";
import {
  acknowledgeStatement as acknowledgeStatementImpl,
  commentOnDraft as commentOnDraftImpl,
  commentsOnDraft as commentsOnDraftImpl,
  drawCopy as drawCopyImpl,
  exportReviewCopy as exportReviewCopyImpl,
  expungeFromDraft as expungeFromDraftImpl,
  grantReview as grantReviewImpl,
  grants as grantsImpl,
  openReviewCopy as openReviewCopyImpl,
  REVIEW_COPIES_PACKAGE as REVIEW_COPIES_PACKAGEImpl,
  readingsWaiting as readingsWaitingImpl,
  readReviewCopy as readReviewCopyImpl,
  recordReading as recordReadingImpl,
  revokeReview as revokeReviewImpl,
  sendReading as sendReadingImpl,
} from "./src/declare.ts";
import {
  draftsExpungedUnderHold as draftsExpungedUnderHoldImpl,
  saidExpunged as saidExpungedImpl,
} from "./src/expunge.ts";
import { draftFor as draftForImpl, statementFacts as statementFactsImpl } from "./src/facts.ts";
import { GRANT_ID as GRANT_IDImpl } from "./src/ids.ts";
import { CASE_DRAFTS_ITEMS as CASE_DRAFTS_ITEMSImpl } from "./src/items.ts";
import { READING_BOUNDS as READING_BOUNDSImpl } from "./src/limits.ts";
import { REVIEW_COPIES_READINGS as REVIEW_COPIES_READINGSImpl } from "./src/readings.ts";
import { reviewCopiesRebuild as reviewCopiesRebuildImpl } from "./src/rebuild.ts";
import { copiesResting as copiesRestingImpl, wasLetOut as wasLetOutImpl } from "./src/resting.ts";
import {
  registerDraftComposer as registerDraftComposerImpl,
  startReviewCopies as startReviewCopiesImpl,
} from "./src/start.ts";

// ---- binding ----

/** What review-copies declares to the store and to ops: its name, a project's scope, its tables, its id kind and its
 *  dependencies. Grants with their readers' names, comments, acknowledgments, and that something was expunged, by whom
 *  and on what ground, are exported. The digests of readers' secrets never are, nor the evidence drawn into a copy
 *  (`Drawn`), which is made again from the record. None is a source's: a reader is somebody an owner named, and what
 *  they sent stands here only once a member recorded it, as the project's, for all who joined it to read. So it leaves
 *  open, though what the inbox keeps of the same item leaves locked. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const REVIEW_COPIES_PACKAGE: PackageDeclaration<ProjectScope> = REVIEW_COPIES_PACKAGEImpl;

/** What the rows of review-copies name, for an export: no file and no history of the record's. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const REVIEW_COPIES_READINGS: OwnerReadings = REVIEW_COPIES_READINGSImpl;

/** A grant's id kind: prefix `RVG`, opaque and with no slug. The id is no secret and opens nothing. */
// canon:dcw5xt — An id carries no count and is never issued again
export const GRANT_ID: IdKind<"RVG"> = GRANT_IDImpl;

/** A grant's id. */
export type GrantId = Id<"RVG">;

/** The handle of review-copies, given by the composition root to the packages that compose, prepare and sign a case. */
export type ReviewCopies = Branded<object, "ReviewCopies">;

/** Takes the handle, and returns what is done over these tables once a team's copy is put back: every link that was
 *  live ends (`copy_put_back`), since what its secret is known by never left, and an owner makes a new one. No evidence
 *  came with the copy, so each is drawn again by an editor. The composition root registers it with the package that
 *  puts a copy back. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const reviewCopiesRebuild: (copies: ReviewCopies) => OwnerRebuild = reviewCopiesRebuildImpl;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked; one the profiles
 *  differ on is listed. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];

/** The cover the roster has of a member, or `null` for none; given an instant, the one they had then, and `null` where
 *  theirs was given to them later. Whoever holds it tells it to its own member alone, or states it where that member chose
 *  to be credited by it. What is kept of such a choice is the instant and never the cover, or a copy of the team's record
 *  would show the two together. */
// canon:31kwke — Attribution level
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export type CoverReader = (member: Actor, at?: Instant) => string | null;

/** What review-copies is given at startup: the handle of `slice/case-drafts`; its store handle, which names no project
 *  yet; its holds on ops, the scheduler, and items, bound with `CASE_DRAFTS_ITEMS`; the handles of withholding, which
 *  tells of a document removed, of the inbox, which holds what a reader sends, of sources, of inquiry, of the
 *  published record, and of the public door, which stamps a file; authority's readers; the reader of a member's
 *  cover, for the file they save; the team's jurisdiction, in whose zone a day is read, and by which a telephone
 *  number, a street address or an e-mail address is told in a text; the kinds of lawful demand its profiles list; the clock and the
 *  randomness every secret is drawn from. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ReviewCopiesStart = {
  readonly drafts: CaseDrafts;
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly withholding: WithholdingActs;
  readonly inbox: Inbox;
  readonly sources: Sources;
  readonly inquiries: Inquiries;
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

/** Takes what review-copies is given; gives `slice/case-drafts` its keeper of copies (`registerCopyKeeper`); binds its
 *  kind of inbox item, `review_reading`; registers its producer of items and its one consumer; provides every op below;
 *  and returns the handle, or refuses. Called once by the composition root, at startup, after `startCaseDrafts`.
 *
 *  The kind of inbox item is what a reader outside the team sends: words alone and no file, seen by whoever has joined
 *  the project it is about, a member who is away included, which a member may record here or discard there.
 *
 *  The consumer, `review-copies`, removes evidence drawn into a copy once it may no longer be shown, and marks it once
 *  a finding it states has moved. When a document was removed from the record, or what may be told of who gave one
 *  changed, it asks `DraftComposer.stands` of each copy held and clears what no longer stands; where something that it
 *  was drawn from was removed for good, the way that this went (`DraftComposer.went`): for good, or, while a
 *  litigation hold stands, into a locked copy, as where that can't be told, which goes within a day once anything else that it was drawn from was
 *  destroyed. When a question changed
 *  (`slice/inquiry`'s `questionsChangedAfter`) after the evidence stating its finding began to be composed, it notes
 *  that finding on the copy (`Drawn.moved`), where all who read the copy may be told so (`DraftComposer.moved`), and
 *  changes nothing else. Where `stands` fails to tell, the copy keeps that
 *  it is to be asked again, and is, an hour later and until it tells. The consumer keeps its position in the three
 *  feeds, moves it only as the copies are dealt with, takes a bounded batch a firing, and wants no wake while no feed
 *  has moved and nothing is to be asked again. Whether a copy may still be shown is judged when it is read too, so that
 *  never waits for it. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const startReviewCopies: (
  start: ReviewCopiesStart,
) => Outcome<
  ReviewCopies,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startReviewCopiesImpl;

// ---- what is missing, and the evidence drawn into a copy ----

/** What a publication would refuse the draft for, in the publication checks' own codes; or `not_factual`: the draft
 *  holds commentary or narrative, which this package judges, since a case document has no form for either. It judges
 *  one of the checks' own too, `framing_carried`, since which sentences are framed is the draft's to say.
 *  `not_publishable`: the published record would refuse the case as it stands, as for a document in it that was
 *  deleted as unlawful to hold, by the reason `Missing.why` gives. It is told to owners alone. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
export type MissingCheck = DocumentCheck | RecordCheck | StatedCheck | "not_factual" | "not_publishable";

/** Who may be told that something is missing: whoever reads the copy; the members who have joined the project; or its
 *  owners alone, where why would tell of a person, a source or a tie. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export type MissingToldTo = "readers" | "members" | "owners";

/** One thing missing, and where, as a fault of the case document says it. The published record's reason is `null` where
 *  it couldn't be asked what it would refuse. Which word of a sentence is in nothing it cites (`said`) is told of the
 *  draft's own sentences alone, and never to a reader outside, for whom it may be covered. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export type Missing = Omit<CheckFault, "check"> &
  (
    | { readonly check: Exclude<MissingCheck, "not_publishable"> }
    | { readonly check: "not_publishable"; readonly why: EditionRefusal | null }
  );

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
 *  lack, and the parts that could not be composed, each `null` and named in `undrawn`, since some may be `null` in a case
 *  too. `leftOut` is no part of its own: it is there only where something was left out, its `rules` only where
 *  `determinations` is drawn, its `events` only where `timeline` is, and its `ends`, each of a duty that a leg there says
 *  had ended, only where `chain` is;
 *  nor is `personFacts`, which goes with `people`, and is there only where the draft calls such a fact material. */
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
  } & {
    // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
    readonly leftOut?: AsData<LeftOutOfCase> | null;
    // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
    readonly personFacts?: AsData<readonly PersonFact[]> | null;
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
 *  composed, as the consumer last found; whoever reads the copy is told, and an editor draws it again. What only another
 *  project may see changes nothing that a copy states, so nobody is told by it that something moved
 *  (`DraftComposer.moved`).
 *
 *  `not_drawn`: it could not be composed when last tried, is being composed, was drawn for another edition, or no
 *  composer is registered. `no_longer_shown`: something it rested on was removed, or its source may no longer be shown
 *  so, or whether it still may cannot be told (rule: what a reader outside is shown); nothing drawn is then shown to
 *  anyone, and an editor draws it again. `too_large`: it is larger than a case document may be. */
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

// ---- the review copy ----

/** What stands in a copy read outside the team in place of what is covered there (rule: what a reader outside is
 *  shown). */
export const COVER_MARK: "▮▮▮" = COVER_MARKImpl;

/** That something of the draft's own words is covered in the copy a reader outside is shown, and in its file: the part;
 *  which sentence of it, or which entry of its list, from 0, and which text of that, or which list of texts, by its name in `DraftWords`
 *  (`entry` is `null` in a part that is no list), or `null` for a part that is one text; and why. `contact`: a
 *  telephone number, a street address or an e-mail address stands there, by `detailFinder` of `found/jurisdictions` and
 *  not among the draft's `offices`, and it
 *  alone is covered. `name_inside`: the name of somebody whom the draft tells of by title alone stands there, or one word
 *  of it by itself with a capital, which may be another's; and it alone is covered, or a telephone number too. `not_shown`: the sentence, or a statement on a rule's open words, cites something that may not be shown now, or of which
 *  that can't be told, or which names stay inside can't be, and no more is said. The last covers the text whole. A member
 *  rewords it, takes the cite out, or writes `offices`. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:fef1ad — The outside reviewer
export type WordsCovered = {
  readonly part: DraftPart;
  readonly place: { readonly sentence: number } | { readonly entry: number | null; readonly field: string } | null;
  readonly why: "contact" | "name_inside" | "not_shown";
};

/** Takes a team's view and a draft's `offices`, and returns what takes a text and returns each telephone number, street
 *  address and e-mail address in it (`detailFinder`) that none of the offices holds whole, as it is written there and in its order: what is `contact`
 *  above. `of` is `detailFinder`'s, for a text that is a file's name or an address of the web. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const contactsOutside: (
  view: View,
  offices: readonly string[],
  of?: "name",
) => (text: string) => readonly string[] = contactsOutsideImpl;

/** A sentence as a copy shows it: its words, how it is stated, whether it carries framing under a declared bias, and
 *  what it cites, by the places of the evidence beside it, `null` for a cite that names nothing there. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export type CopySentence = {
  readonly text: string;
  readonly as: DraftStatedAs;
  readonly framed: boolean;
  readonly cites: readonly (Cite | null)[];
};

/** The statement of what was left out as a copy shows it, or `null` where nobody has written it or it was expunged;
 *  with the stamp an acknowledgment names (`PartStamp`), so that nobody acknowledges other words than they read
 *  (`StatementCovered`). */
// canon:zds795 — The statement of what was left out leads the review copy
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export type StatementShown = {
  readonly stamp: PartStamp;
  readonly sentences: readonly CopySentence[];
  readonly exclusions: readonly { readonly what: string; readonly why: string }[];
} | null;

/** The draft's other words as a copy shows them, `null` for a part nobody has written or that was expunged. The rules that
 *  its owners put into the case (`DraftWords.rules`) are none of them: the evidence has what is stated of each. Nor are the
 *  events that they leave out of the timeline (`DraftWords.timeline_out`): it has those that the case names (`leftOut`),
 *  and says nothing of the others. */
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
 *  `removed` are the parts of a published draft that were expunged, whose words are `null` here; `readDraft` of
 *  `slice/case-drafts` says how. `unshown` are the parts somebody wrote whose words stand only within the evidence, the
 *  words on what is disclosed, why a person is named and what is said of a rule's open words, while that part of it is
 *  not drawn. `covered` says what of the
 *  draft's words a reader outside is not shown: in a member's copy the words stand whole beside it, and in theirs, and
 *  in its file, `COVER_MARK` stands there. In what the evidence says in the case's own words, as a finding's claim, or in a
 *  member's account, a telephone number, a street address or an e-mail address is covered there by the same rule, and
 *  `covered` doesn't list it: `missing` has it, as what holds the case back. `changed` is the date of the copy: when it last changed in any way, and
 *  never in which.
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
  readonly unshown: readonly ("disclosures" | "people" | "rules")[];
  readonly covered: readonly WordsCovered[];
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
export type ReviewCopyFormat = "civicsmith-review-copy/2";

/** What a review copy's file holds: its format; the copy, whose list of what is missing is as a reader outside the team
 *  is told it, and whose words are covered as in theirs, whoever saves the file (rule: what a reader outside is shown);
 *  and that it leaves out who its readers are, every comment and every acknowledgment, said whether or not there are
 *  any. */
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
 *  composed, so the file could not state them truly: an editor draws it first. It tells which, as a fact: `why`, by the
 *  code `Drawn` gives, or `undrawn`, `bar` or `stakes`. */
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
 *  was set aside; that edition of the case was published, from this draft or another; or the team's copy was put back
 *  since, and the secret is known no more (`reviewCopiesRebuild`). None is ever undone (rule: the states of a link). */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:fef1ad — The outside reviewer
export type GrantEnded =
  | { readonly how: "revoked"; readonly by: Actor; readonly at: Instant }
  | { readonly how: "draft_moved" | "draft_aside"; readonly by: Actor; readonly at: Instant }
  | { readonly how: "last_day_passed" | "edition_published" | "copy_put_back"; readonly at: Instant };

/** A grant as members of the project see it: to whom, in the owner's words, by whom and when it was made, its last day
 *  in the team's zone, or `null` for none, and how it ended, or `null` while it is live. One of a project that became a
 *  counsel matter hasn't ended, and opens nothing meanwhile. `removed` says how a reader's name was expunged, here and
 *  wherever it stood, or is `null`. It never says whether the link was used: nothing here records that. */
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
 *  as a reader outside is shown it and told what is missing (rule: what a reader outside is shown); the comments of
 *  theirs that a member recorded; and whether their acknowledgment of the statement as it now stands was recorded. It
 *  says nothing of other readers, of members or of who acknowledged the statement, and that the comments of others are
 *  left out it says to every reader alike, whether or not there are any. Nor does it say what became of something they
 *  sent that is not recorded: their receipt says that it came, and only a member's act shows it here. `againstOffice` is
 *  where what Civicsmith states against an office stands in the evidence shown, by the finding (`againstOfficePlaces` of
 *  `slice/case-document`), its words being those that stand there, as covered as they are; none where the evidence
 *  doesn't hold the findings or what is stated of rules. */
// canon:krxpqp — A review copy, from outside
// canon:bf2v5e — Read and comment on a review copy
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export type CopyForReader = {
  readonly recipient: ReaderName;
  readonly lastDay: string | null;
  readonly copy: ReviewCopy;
  readonly againstOffice: readonly AgainstOfficePlace[];
  readonly comments: readonly { readonly text: string; readonly on: DraftPart | null; readonly at: Instant }[];
  readonly acknowledged: boolean;
  readonly leftOut: "comments_by_others";
  readonly told: MayBePublished;
};

/** That what a reader sends may be carried in the published case under the name on their grant, if an owner chooses to:
 *  said to the reader before they send anything. */
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
export type MayBePublished = "may_be_published_by_name";

/** Takes a link, and answers the copy as its reader sees it. It reads the project's scope alone, but to ask whether
 *  that edition was published since, and whether what was drawn, and each of the draft's words, may be shown now (rule:
 *  what a reader outside is shown), and it writes nothing, not even that it was read. Admitted to a caller with no
 *  credential, and to a member's session, which it treats as the reader's. The secret comes among the arguments and
 *  never in an address the server is sent. */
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
 *  with; one that comes with none is a reader's, and nothing can tell otherwise. Nor can anybody acknowledge a
 *  statement of which they weren't shown the whole. Rung: reversible. */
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
  | StatementCovered
  | TextMalformed
  | ReadingsFull,
  "authored"
> = sendReadingImpl;

/** Nobody has written what the draft leaves out, so there is nothing to acknowledge. */
export type StatementMissing = "statement_missing";

/** A sentence of the statement is covered whole from this reader (`WordsCovered`: `not_shown`), so nobody could say
 *  that they read it. */
// canon:n55d14 — Who may acknowledge the statement
export type StatementCovered = "statement_covered";

// ---- comments and acknowledgments ----

/** A comment on a draft: its words; the part it is on, or `null` for the whole; its author, a member or a reader by the
 *  name on their grant, with the grant and the member who recorded it; when it was made, which for a reader is when it
 *  came in, and when it joined the copy; and whether the case is to carry it. Its words are `null` once they were
 *  expunged, and `removed` then says on what ground, by whom and when. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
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

/** What a reader sent on a draft that waits: the inbox item, by which `recordReading` takes it in and `discardItems` of
 *  `intake/inbox` puts it away; whether it is a comment, and then the part it is on, or `null` for the whole draft, or
 *  an acknowledgment; the reader, by the name on their grant, and the grant; their words; and when it came. The name is
 *  `null` once it was expunged. The words are `null` where the item came back with a part of a team's copy in which they
 *  couldn't be read: `recordReading` then answers `reading_gone`, and it can only be put away. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export type ReadingWaiting = {
  readonly item: InboxId;
  readonly by: { readonly recipient: ReaderName; readonly grant: GrantId };
  readonly words: string | null;
  readonly at: Instant;
} & ({ readonly is: "comment"; readonly on: DraftPart | null } | { readonly is: "acknowledgment" });

/** Takes a draft, a position (or `null`) and a limit, and answers what its readers sent that waits in the inbox, the
 *  oldest first: all of it, whatever became of the draft or of the link it came by, and nothing that was recorded,
 *  discarded or expunged. An item whose recording was stopped before the inbox was told waits until it is recorded
 *  again. An empty page that has no `next`, asked for from the start, says that nothing waits. Admitted to a session of
 *  a member who has joined the project, whether or not they may record it. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export const readingsWaiting: Op<
  { readonly project: string; readonly draft: string; readonly after: string | null; readonly limit: number },
  DraftsPage<ReadingWaiting>,
  ArgumentsMalformed | NotASession | DraftUnknown | PositionMalformed,
  "look"
> = readingsWaitingImpl;

/** No inbox item of that id is a reader's, about a draft of that project, that the caller may see. */
export type ReadingUnknown = "reading_unknown";

/** The item was discarded, or what it held was expunged or didn't come back with a team's copy. */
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

// ---- removing what may not be held ----

/** Something held here that no other act takes away: a comment's words; an acknowledgment's words, by its member or its
 *  grant and when it was made; a reader's name, wherever it stands; or one of the draft's own (`WordsPlace`): a
 *  proposal, every proposal that names something since gone, a version kept under a litigation hold, or, once a case was
 *  published from it, a part. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "comment"; readonly comment: string }
  | {
      readonly at: "acknowledgment";
      readonly by: { readonly member: string } | { readonly grant: string };
      readonly when: string;
    }
  | { readonly at: "recipient"; readonly grant: string }
  | WordsPlace;

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a draft, what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground,
 *  by whom and when. Every read then says so where it stood (`PartShown` of `slice/case-drafts`, `CommentShown`,
 *  `StatementReadings`, `GrantShown`); a proposal is simply gone. What the draft itself holds goes by `takeOutWords` of
 *  that package, in this one commit. With the account go the flags on its sentences, open and decided, whose reasons
 *  may repeat it; a proposal the part was taken up from is a place of its own, to be named in the same act (`Began`).
 *  The evidence drawn into the copy goes too, and is drawn again. It answers the inbox items that still hold the same
 *  words, which `expungeItem` of `intake/inbox` expunges. A grant whose reader's name goes stays as it is, and says
 *  that the name was removed. A published edition does not change. What a litigation hold does to the confidential
 *  ground, `slice/litigation-holds` says ("what is covered, and what is locked"), and the other three go on. Where
 *  it keeps an AI's own words in a proposal, with why it was set aside, they bar the act if the caller is told them, and
 *  else stay, and nothing says so. A lawful demand goes on only of a kind an active profile lists (`DemandKindReader`). Rung:
 *  terminal; it asks for the password, and can never be undone. */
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

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns the drafts of
 *  that project something was expunged from while a litigation hold covered it, or could not be asked, in order, for
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators: on what ground, by
 *  whom and when, and what the hold was asked of (`over`: the project, whose hold covers all its drafts, as one on any
 *  case of it does; `null` where an AI's own words were among what went, which any in the team covers), by which its
 *  placers are found, and never what went. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const draftsExpungedUnderHold: (
  copies: ReviewCopies,
  project: Id<string>,
  after: DraftFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DraftFeedPosition;
    readonly draft: CaseDraftId;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DraftFeedPosition | null;
} = draftsExpungedUnderHoldImpl;

/** Takes the handle, a project, comments on its drafts and grants of them, and returns whether the words of any of these
 *  comments, or the name of any of these readers, were expunged, or one isn't held: for the package that keeps a case
 *  prepared from a draft, which carries them. It answers at once. Internal: it applies no sight. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const saidExpunged: (
  copies: ReviewCopies,
  project: Id<string>,
  said: { readonly comments: readonly CommentId[]; readonly grants: readonly GrantId[] },
) => boolean = saidExpungedImpl;

/** Takes the handle and returns the reader of which drafts have a copy that rests on a document, for the composition
 *  root to give `intake/withholding`'s `registerRestingReader`: those of other projects than the ones named whose copy
 *  holds evidence that states it. What the drafts' own words cite, `draftsResting` of `slice/case-drafts` tells. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const copiesResting: (copies: ReviewCopies) => RestingReader = copiesRestingImpl;

/** Takes the handle and a project, and returns whether a copy of any of its drafts was ever let out to a reader by a
 *  grant, ended or not, for the composition root to tell litigation holds that others saw something of the project. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const wasLetOut: (copies: ReviewCopies, project: Id<string>) => boolean = wasLetOutImpl;

// ---- what members are told ----

/** What an item about something a reader sent says it is. */
export type ReadingWaitsCode = "comment_waits" | "acknowledgment_waits";

/** What an item about a shared copy says: that its evidence is no longer shown to its readers; or that a finding it
 *  states has changed since it was drawn. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export type CopyEvidenceCode = "evidence_no_longer_shown" | "findings_changed";

/** The kinds of item review-copies puts before members, for the composition root to bind to the catalog. Each is seen
 *  only by who has joined the project.
 *
 *  A To-do for each thing a reader sent that waits in the inbox, to the project's owners; any member who has joined and
 *  holds contribute may resolve it. It leaves by `recordReading`, or by `discardItems` of `intake/inbox`. Its subject is
 *  the draft, and it rests on the inbox item; what waits on one draft is `readingsWaiting`'s to answer.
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
 *  would be; its parts, none of them unseen; the comments it is to carry (`DraftWords.comments`), whole; and what of it
 *  began as a machine's draft, in the case document's own form. It is given whole whatever the caller may see: whoever
 *  holds it answers no caller with what they may not. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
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

/** What changed of a question, as the feed of `slice/inquiry` tells it (`questionsChangedAfter`). */
export type QuestionMoved = Pick<QuestionChanged, "question" | "what" | "at">;

/** How what something states or quotes went that was removed for good since it was made. Nothing did, and it `stands`; or
 *  something was `destroyed`, by which act; or else all that was `removed` went as confidential, or is told on no
 *  ground: then `follows` is the id by which `kernel/store` knows how the first of it went, `null` where it can't be told
 *  how all of it did, so that what goes for it keeps a locked copy while a litigation hold stands. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type WayWent =
  | { readonly is: "stands" }
  | { readonly is: "destroyed"; readonly ground: ExpungeGround; readonly by: Actor }
  | {
      readonly is: "removed";
      readonly follows: Id<string> | null;
      readonly ground: ExpungeGround["ground"] | null;
    };

/** What `slice/case-checks` gives.
 *  - `compose` takes a member's context and a draft, and returns what a publication of it would state and refuse, by
 *    the checks a preparation runs and in their own codes, all of them and not the first alone. It writes nothing.
 *    It holds to what that member may see, and shows only what a published case might: a source as the public may be
 *    shown them, and nothing limited to projects this one is not among; and of what it quotes every telephone number
 *    and home address is covered, as in the copies a case carries, but one that a member said is no person's. Where
 *    nobody has looked, each is covered that is found by its form, and so is an e-mail address in a member's words that
 *    may repeat what stands there. `checked`, where it is given, is told the case
 *    checked from this very composition, as `CopyKeeper.evidence` of `slice/case-drafts` asks it, if that can be told.
 *  - `stands` takes what a composed copy rested on, and answers whether all of it may still be shown so, to a reader
 *    outside the team too: nothing of it removed, destroyed or taken out of use since, limited to projects this one
 *    is not among, or of a source who withdrew; and no words it quotes covered since, read otherwise since, or found
 *    since to have been read only in part. It asks no caller and waits for nothing, since a reader with no account
 *    is answered by it. `false` where it cannot tell.
 *  - `went` takes the same, and answers how what the copy was drawn from went that was removed for good since it was
 *    composed (`WayWent`), so that the evidence goes the same way. It asks no caller. `null` where it cannot tell.
 *  - `sees` takes a context, a project and cites, and answers for each whether that caller may see what it names,
 *    `false` for one that names nothing. Questions, levels, exclusions and the edition before are judged by
 *    `slice/case-drafts` and never asked.
 *  - `knownAs` takes a context and an event of the timeline, and answers the id by which that caller knows it. An event is
 *    kept in a draft by that, so that it is told to whoever knew it, and to nobody by another that was joined to it. A
 *    throw answers nothing, and the id then stays as it was given.
 *  - `gone` takes a project and cites, questions among them, and answers for each whether it is known that nobody at all
 *    may see what it names any more, as where that was removed; `false` where somebody may, and where it cannot tell. It
 *    asks no caller. By it a proposal that names such a thing is taken out (`WordsPlace` of `slice/case-drafts`).
 *  - `mayShow` takes a project and cites of any kind but an exclusion and the edition before, which this package
 *    judges, and answers for each whether what it names, and what that rests on, may be shown now to a reader
 *    outside: a finding or a leg by all it rests on. What was removed, destroyed or taken out of use, limited to
 *    projects this one is not among, or is of a source who withdrew, may not. So a sentence that may repeat it is
 *    covered. It asks no caller and waits for nothing. `false` where it cannot tell, and so is a throw.
 *  - `moved` takes a project, when a copy of a draft of it began to be composed, and what changed of the question of a finding that
 *    the copy states, and answers whether all who read the copy may be told that it moved, by the project's own sight:
 *    not where it came of what only another project may see. It asks no caller and waits for nothing. `false` where it
 *    cannot tell, and so is a throw.
 *  - `names` takes the persons a draft tells of, and returns every name, the record's others too, of those whom it tells
 *    of by title alone, by which the draft's words are covered. The evidence that `compose` gives has none of them in
 *    what the case says itself, nor in a member's signed account. It asks no caller; where it throws, no reader outside is shown the draft's words.
 *  - `ownWords` takes the facts of a composed evidence and what puts a text anew, and returns them with each text put so
 *    in which somebody's address or telephone holds a case back: the case's own words, and a member's account. By it
 *    these are covered for a reader outside. Of documents' own words it says nothing. Pure. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
// canon:fef1ad — The outside reviewer
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type DraftComposer = {
  readonly went: (rests: JsonValue) => WayWent | null;
  readonly compose: (
    ctx: CallContext,
    draft: DraftWhole,
    checked?: (answer: JsonValue) => void,
  ) => Promise<Outcome<Composed, ComposeRefused>>;
  readonly stands: (rests: JsonValue) => boolean;
  readonly sees: (ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
  readonly gone: (project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
  readonly knownAs?: (ctx: CallContext, event: Id<string>) => Id<string>;
  readonly mayShow: (project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
  readonly moved: (project: Id<string>, since: Instant, change: QuestionMoved) => boolean;
  readonly names: (people: readonly Pick<DraftPerson, "name" | "told">[]) => readonly string[];
  readonly ownWords: (facts: CopyEvidence["facts"], as: (text: string) => string) => CopyEvidence["facts"];
};

/** A composer is already registered. */
export type ComposerRegistered = "composer_registered";

/** Takes the handle and the composer, and registers it; there is one. Called by the composition root at startup. Until
 *  it is, a copy shows its words with no evidence, what is missing is undetermined, a reader outside is shown no
 *  sentence that cites anything but an exclusion or the edition before, since nobody can tell whether it may be shown,
 *  and most cites are refused (`CiteUnknown` of `slice/case-drafts`). */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const registerDraftComposer: (
  copies: ReviewCopies,
  composer: DraftComposer,
) => Outcome<true, ComposerRegistered> = registerDraftComposerImpl;

// ---- for the packages that prepare and sign ----

/** Takes the handle, the context of a member who has joined the project, the project and a draft, and returns the draft
 *  whole with how it stood, or refuses. */
export const draftFor: (
  copies: ReviewCopies,
  ctx: CallContext,
  project: Id<string>,
  draft: unknown,
) => Outcome<{ readonly draft: DraftWhole; readonly seen: DraftSeen }, DraftUnknown> = draftForImpl;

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
 *  - `read`: every acknowledgment, by members and by readers whose words a member recorded, each with the grant it came
 *    through, which no case states, that stands in the named draft (`StatementReadings`), where that draft's current words are the statement's; else none. One of the statement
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
    readonly by: { readonly member: Actor } | { readonly recipient: string; readonly grant: GrantId };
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
export const statementFacts: (copies: ReviewCopies, asked: StatementAsked) => StatementFacts = statementFactsImpl;
