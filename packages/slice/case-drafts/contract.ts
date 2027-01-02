// The contract of `slice/case-drafts`: a case as its project writes it, before it is prepared. Members write its words
// part by part and choose its findings, and the assistant may draft the account or what changed, as a proposal.
//
// A draft is mutable and keeps no history of its words, but while a litigation hold covers its case: then each version
// of a part is kept as it is written over, until the hold is released. It is never a publication: nothing here signs,
// prepares or publishes, and no act here is refused because the case could not be published. The form of a sentence, a
// statement and a case is `slice/case-document`'s. It lives in a project's scope, so every act and read names the
// project, and the handle holds none.
//
// This package alone writes a draft's words. The copy of a draft that its readers are given is `slice/review-copies`':
// the evidence in it, who outside the team may read it, and what readers say. What of that an act here must change or
// know is asked there, by the one slot (`CopyKeeper`); this package keeps none of it.
//
// A draft is seen by members who have joined its project, its owners among them. To everyone else, an administrator who
// has not joined included, a draft and a project answer as ones that do not exist. An item said to be internal applies
// no sight and may answer what a member may not see: whoever calls it judges first, and tells no caller more than they
// may see.
//
// Rule: what a refusal tells. Beyond its code a refusal tells, as facts (`RefusalFact` of `kernel/ops`), what the
// caller needs to mend what they sent: the part it concerns (`part`); which sentence, entry or thing given is at fault,
// from 0 (`place`), and which of its cites (`cite`); which text (`field`), why it can't be kept (`reason`), and of a
// text or a list over its limit its `size` and the `bound`; that readers' links still live want an owner (`links`, how
// many); and what a package beneath told as it refused. It tells only what the caller sent or may see. What names
// nothing and what names a thing they may not see are told alike, by the place alone; and where a figure would count
// what they may not see, the bound is told without it.
//
// Rule: the states of a draft. It is being written, set aside, or published; and it is for a new case or for the next
// edition of one (`DraftStands`). Each act is one commit, with all that its row says; the evidence is drawn again after
// it. An act that no row allows is refused (`DraftAside`, `DraftNotAside`, `DraftPublished`).
//
// | Act | The draft | Its words | The evidence in its copy | Its readers' links | Kept first, under a hold |
// |---|---|---|---|---|---|
// | `startDraft` | is being written | begun | drawn | it has none | nothing |
// | `writeDraft`, `takeUpDrafting` | is being written still | the parts given | taken away, drawn again | stay | each part changed |
// | `setDraftCase`, to another case | is for that case; a naming ends | stay; the statement of what was left out has a new stamp | taken away, drawn again | all end | every part, for the case it leaves |
// | `nameDraft` | is the one named for the edition | stay | stays | stay | every part of a draft that so loses its name |
// | `setDraftAside` | is set aside | stay | stays, for members | all end | nothing |
// | `takeUpDraft` | is being written again | stay | stays | none comes back | nothing |
// | the edition it is named for is published (`draftWasPublished`) | is published, for good | are fixed | stays, for members | have all ended | nothing |
// | that edition is published from another draft | is for the edition after it | stay | shown no more, until drawn again | those for that edition have ended | nothing |
// | `takeOutWords`, for an expunging | stays as it is | what is named goes; of a part, once published | taken away by the caller, drawn again | stay | nothing; a version named goes |
// | a hold ends (`draftHoldReleased`, or the consumer) | stays as it is | stay | stays | stay | what no hold covers any more goes |

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Removed } from "@civicsmith/intake-inbox";
import type { RestingReader } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  RefusedWhy,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { DespiteHold } from "@civicsmith/kernel-passages";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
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
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Bias, StatementRef } from "@civicsmith/slice-bias";
import type {
  CaseDocument,
  FindingRole,
  MachineDraft,
  NamedPerson,
  OpenTells,
  RelatedWork,
  Sentence,
  StatementKind,
} from "@civicsmith/slice-case-document";
import type { SearchLevel } from "@civicsmith/slice-case-facts";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { CaseUnknown, EditionRef, EditionUnknown } from "@civicsmith/slice-public-docket";
import type { Publication, RemovedFrom } from "@civicsmith/slice-publication";
import {
  askForDrafting as askForDraftingImpl,
  CASE_DRAFTS_PACKAGE as CASE_DRAFTS_PACKAGEImpl,
  DRAFTING_WORK as DRAFTING_WORKImpl,
  drafts as draftsImpl,
  keptVersions as keptVersionsImpl,
  openDraftings as openDraftingsImpl,
  proposeDrafting as proposeDraftingImpl,
  readDraft as readDraftImpl,
  setDraftAside as setDraftAsideImpl,
  setDraftCase as setDraftCaseImpl,
  setDraftingAside as setDraftingAsideImpl,
  startDraft as startDraftImpl,
  takeUpDraft as takeUpDraftImpl,
  takeUpDrafting as takeUpDraftingImpl,
  writeDraft as writeDraftImpl,
} from "./src/declare.ts";
import { draftsWorkedAfter as draftsWorkedAfterImpl } from "./src/drafts.ts";
import {
  DRAFTING_FREE_WORDS as DRAFTING_FREE_WORDSImpl,
  draftingWordsExpungedUnderHold as draftingWordsExpungedUnderHoldImpl,
} from "./src/free-words.ts";
import {
  copyJoined as copyJoinedImpl,
  draftHeld as draftHeldImpl,
  draftReached as draftReachedImpl,
  draftsStating as draftsStatingImpl,
} from "./src/held.ts";
import { CASE_DRAFT_ID as CASE_DRAFT_IDImpl } from "./src/ids.ts";
import {
  isNameOf as isNameOfImpl,
  nameFinder as nameFinderImpl,
  namesInside as namesInsideImpl,
  nameWords as nameWordsImpl,
} from "./src/inside.ts";
import { textKept as textKeptImpl } from "./src/judge.ts";
import {
  draftHoldReleased as draftHoldReleasedImpl,
  registerDraftHolds as registerDraftHoldsImpl,
} from "./src/keeping.ts";
import { DRAFT_LIMITS as DRAFT_LIMITSImpl, DRAFTS_PAGE_MAX as DRAFTS_PAGE_MAXImpl } from "./src/limits.ts";
import {
  draftNaming as draftNamingImpl,
  draftWasPublished as draftWasPublishedImpl,
  nameDraft as nameDraftImpl,
} from "./src/naming.ts";
import { CASE_DRAFTS_READINGS as CASE_DRAFTS_READINGSImpl } from "./src/readings.ts";
import { draftsResting as draftsRestingImpl } from "./src/resting.ts";
import { registerCopyKeeper as registerCopyKeeperImpl, startCaseDrafts as startCaseDraftsImpl } from "./src/start.ts";
import { runWordsAt as runWordsAtImpl, takeOutWords as takeOutWordsImpl } from "./src/taking-out.ts";

// ---- binding ----

/** What case-drafts declares to the store and to ops: its name, a project's scope, its tables, its id kind and its
 *  dependencies. Drafts, the versions kept of them under a litigation hold and proposals decided on are exported.
 *  Proposals no member has decided on never are, nor on which days members worked. None is a source's: no table here
 *  tells who gave the team something. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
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

/** The handle of case-drafts, given by the composition root to the packages that prepare and sign a case. */
export type CaseDrafts = Branded<object, "CaseDrafts">;

/** What case-drafts is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler
 *  and work, bound with `DRAFTING_WORK`; the handles of inquiry, bias and the published record; authority's readers;
 *  the team's jurisdiction, by which a telephone number or a street address is told in a name; the clock and the
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseDraftsStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly inquiries: Inquiries;
  readonly bias: Bias;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly projects: EveryProjectReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what case-drafts is given; registers its one consumer and what removes an AI's words (`WordsForgetter` of
 *  `kernel/work`); provides every op below; and returns the handle, or refuses. Called once by the composition root, at startup.
 *
 *  The consumer, `kept-versions`, removes the versions kept under a litigation hold that covers them no more, should
 *  `draftHoldReleased` never have been called. It wants no wake while nothing is kept that no hold covers. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:aqe6nw — What a consumer costs a team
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
 *  An act that writes several parts is refused whole where one has moved, and told which (rule: what a refusal
 *  tells). */
// canon:343836 — A write over a stale base is never silently applied
export type DraftMoved = "draft_moved";

/** A case was published from the draft, so its words are fixed. A next edition is written in a new draft. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:krb8v7 — A published case is revised only as a new edition
export type DraftPublished = "draft_published";

/** The draft is set aside: it is taken up first. */
export type DraftAside = "draft_aside";

/** A text is blank, longer than its bound in `DRAFT_LIMITS`, on more than one line where it is one line, or not one
 *  that can be kept as it stands: it holds a control character; it is a title that has the person's name in it
 *  (`PersonTold`); or it names a person, or whom the case is addressed to, who may be one, and holds a telephone number or
 *  a street address, by `found/jurisdictions`' `contactFinder`. It is never cut (rule: what a refusal tells). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export type TextMalformed = "text_malformed";

/** A list holds more than its bound in `DRAFT_LIMITS`, or the same thing twice; or the draft would be longer than a
 *  case document may be. That a hidden thing is given twice is not told: two cites kept from two places (`CiteKept`)
 *  are both held, whatever they name (rule: what a refusal tells). */
export type TooMany = "too_many";

/** The position given is not one the read gave. */
export type PositionMalformed = "position_malformed";

/** What a refusal of a member's act on a draft begins with. Whoever writes or edits a draft has joined its project and
 *  holds contribute; that is the project's edit permission. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export type EditRefused = ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing;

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

/** A cite names nothing held, or something the caller may not see; the two answer alike. While `slice/review-copies`
 *  has no composer (`registerDraftComposer`), so is a cite of anything but a question, a level, an exclusion or the
 *  edition before (rule: what a refusal tells). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CiteUnknown = "cite_unknown";

/** How a draft's author states a sentence: as a case may, or as commentary or narrative, which only a draft may hold
 *  and no case carries. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
// canon:x4f8n3 — A case isn't signed while a sentence of fact in it is unsupported, and one the record contradicts is refused in any medium
export type DraftStatedAs = Sentence["as"] | "commentary" | "narrative";

/** A sentence is framed under a bias statement that is not in force for the project, or this cannot be told. */
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
export type FramingUndeclared = "framing_undeclared";

/** One sentence of a draft: its words; what it cites; how it is stated; and the bias statement whose framing it
 *  carries, or `null`. Commentary, narrative and framing are shown as such to whoever reads the draft, and each is
 *  among what is missing until it is taken out. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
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

/** A `keep` names no place, in the part as it stood at the stamp given, whose cite the caller was answered as unseen
 *  (rule: what a refusal tells). */
export type KeepUnknown = "keep_unknown";

// ---- the parts of a draft ----

/** The key of one entry of a draft's list, given by this package when the entry is first written and stable while it
 *  stays, so that an entry can be named by whoever may not see what it holds. */
export type EntryKey = Branded<string, "EntryKey">;

/** A key names no entry of that list (rule: what a refusal tells). */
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

/** A rule beside an act that the owners put into the case: a determination, and one norm of it with its portion, `null` for
 *  the whole. The case states of it what the evidence shows, whole, and of none that isn't here. It chooses no outcome,
 *  and names none. Whether the determination has that norm isn't judged here: whoever composes the case passes over one it
 *  hasn't, and tells the owners. */
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export type RuleChosen = {
  readonly determination: Id<string>;
  readonly norm: Id<string>;
  readonly portion: string | null;
};
/** What the owners say of words that the rule leaves open, as `OpenWords` of `slice/case-document` states it: the words, one
 *  piece at least, each on one line as the rule has it, which isn't held to the rule here: the draft's page refuses one that doesn't stand in
 *  it as it is entered, where the draft's copy gives the rule's whole words, and the checks of the case do; statements
 *  of fact, each once and with one cite at least, of a finding, a leg, a material, a calculation or the timeline; and the
 *  day, none still to come, on which the team's record held nothing binding that settles the words, by the writer's own
 *  word, or `null`. No machine drafts it, a motive stands in it only as a document's words, quoted, and it has no place
 *  for what the rule is for. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export type DraftOpen = {
  readonly words: readonly string[];
  readonly says: readonly {
    readonly is: OpenTells;
    readonly says: string;
    readonly cites: readonly (DraftCite | Unseen)[];
  }[];
  readonly unsettledOn: string | null;
};
/** The same as an entry of the draft, with what its owners say of its open words, if anything; one whose determination the
 *  caller may not see is told as unseen, and nothing of what is said there. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DraftRule = {
  readonly key: EntryKey;
  readonly rule: RuleChosen | Unseen;
  readonly open?: DraftOpen;
};

/** An event of what they did that the owners leave out of the case's timeline, by the id by which a cite names it
 *  (`timeline` of `DraftCite`); one that the caller may not see is told as unseen. What the team itself published can't be
 *  left out, and is `CiteUnknown`. That an event bears on a claim isn't judged here: whoever composes the case tells the
 *  owners, and names such an event as left out. One that the timeline wouldn't tell anyway changes nothing. */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:1xppq4 — Case
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DraftEvent = { readonly key: EntryKey; readonly event: Id<string> | Unseen };

/** No question has the id, or the caller may not see it (rule: what a refusal tells). */
export type QuestionUnknown = "question_unknown";

/** The statement of what was left out: its sentences, and each thing left out, by name and with why. The two are one
 *  part, with one writer, since a reader acknowledges both. An empty list says that nothing is named. */
// canon:e8rc8v — Completeness statement
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
export type LeftOut = {
  readonly sentences: readonly DraftSentence[];
  readonly exclusions: readonly { readonly key: EntryKey; readonly what: string; readonly why: string }[];
};

/** The publisher's words on something the case discloses: a contradiction, or a workbook that wasn't recomputed. That
 *  it is disclosed is the composer's to say, not this list's. Words on a calculation that differs or is tied to no source
 *  let no case be published with it. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:s6dgdk — Checks other parts assign to publication run with these
export type DraftDisclosure = {
  readonly key: EntryKey;
  readonly of: { readonly contradiction: Id<string> } | { readonly calculation: Id<string> } | Unseen;
  readonly says: string;
};

/** How the case tells of a person: by their name, by a title or a role in the team's own words ("the head of the building
 *  department"), or by both. Where it is by title the name is for the team alone: neither the case nor a copy for a
 *  reader outside has it, but in what a document that goes with them says itself, or a member in an account of theirs that
 *  the case carries; and a write by anybody but an owner that
 *  changes the name, takes the person out or tells somebody new by a name that has a word of it, whoever that is, is
 *  `NotAnOwner`; another name of theirs that has none isn't noticed. A title is one line, never blank, and doesn't hold
 *  the name; else it is `TextMalformed`. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export type PersonTold = { readonly is: "by_name" } | { readonly is: "by_title" | "by_both"; readonly title: string };

/** Why the case tells of a person: who, how they are told of, the recorded basis, and what bears it out. Whether the
 *  basis holds is judged as the case is composed, however they are told of. `beside` says why the case names a private
 *  person beside their race, ethnicity, sex, age or the like, `null` where nobody said: an owner alone writes it, and it is
 *  of the person as the entry then names them, so a write by anybody else that gives another reason, or another name, title
 *  or basis to an entry that has one, is `NotAnOwner`. */
// canon:277yj4 — Every person a case names has a recorded basis, checked before publication
// canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
export type DraftPerson = {
  readonly key: EntryKey;
  readonly name: string;
  readonly told: PersonTold;
  readonly basis: NamedPerson["basis"];
  readonly beside: string | null;
  readonly cites: readonly (DraftCite | Unseen)[];
};

/** Takes the persons a draft tells of, and returns the names that stay inside the team: of each told of by title alone,
 *  unless another entry gives the same name. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const namesInside: (people: readonly Pick<DraftPerson, "name" | "told">[]) => readonly string[] =
  namesInsideImpl;
/** Where a name stands in a text. `whole`: it is the name; else it is one word of it by itself, which may be another's, or
 *  no name at all. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export type NameStands = { readonly from: number; readonly to: number; readonly whole: boolean };
/** Takes names, and those that are given beside them, and returns what takes a text and returns where any of the first
 *  stands in it, in their order and none within another. By one rule, whichever word is the surname:
 *
 *  - Two words of a name beside each other, each with a capital, are the name, in either order, one of them also by its
 *    initial and a full stop: with only signs between, or with two words at most, each with a capital or a small one of
 *    a surname, as "de", or one such as "Jr.". So is the whole name just as it is given, with its surname put last, or without "Jr.", "Dr."
 *    and the like, in small letters too.
 *  - One word of it by itself, of two letters or more and with a capital, may be the name; so may two run together.
 *
 *  Both sides are read in one plain form: without capitals but for that, accents, an e after a, o or u ("Mueller"),
 *  apostrophes, hyphens and signs that nobody sees, also over the end of a line; and a surname may be parted after what
 *  one begins with ("Mc Donald", "de la Cruz"). "de" or "van" within a name is no word of it by itself, and a number
 *  that is a word of the name counts as if with a capital. In an address small letters count, words run together are the name, one of four letters
 *  or more counts within another, and before an "@" an initial run together with a word is the name. One has an "@",
 *  "://", "%20" or a full stop as in "port.example", or begins with "/" or "#"; "and/or" and "10 a.m." are none. In a
 *  script without capitals a word counts wherever its letters stand. What stands within a name given is that one's.
 *
 *  Not found: a nickname, another spelling, a word in small letters outside an address, initials alone ("A. R."), an
 *  initial without a full stop, a part of a name written without a space ("王" of "王小明"), and a name of one letter.
 *  The words beside them are. Whoever chooses a title is told so (`ui/case`). */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const nameFinder: (
  names: readonly string[],
  given?: readonly string[],
) => (text: string) => readonly NameStands[] = nameFinderImpl;
/** Takes a name, and returns its words in the plain form in which `nameFinder` compares them. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const nameWords: (name: string) => readonly string[] = nameWordsImpl;
/** Takes what is written where a person is named, and a name of somebody; returns whether all of it is that name, though a
 *  word in the middle is left out or the surname stands first. An initial that the name doesn't have makes it another's. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export const isNameOf: (written: string, name: string) => boolean = isNameOfImpl;

/** A fact about people that this case may tell, since it is material to it: `fact` in the member's own words on one line,
 *  one fact an entry ("race"); why, never blank; and in `cites` the findings it is material to, one at least, and the
 *  calculations that go by it. What stands here is material and whatever doesn't is not: nothing written, and an empty
 *  list, say that nothing is. The same fact twice is `TooMany`, however it is spelled in capitals, and one that names no
 *  finding is `TextMalformed`. No machine drafts it, and a next edition begins without it. */
// canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
export type DraftFact = {
  readonly key: EntryKey;
  readonly fact: string;
  readonly why: string;
  readonly cites: readonly (DraftCite | Unseen)[];
};

/** A comment's id, opaque, within its project. */
export type CommentId = Branded<string, "CommentId">;

/** A comment named is not one of this draft's, or its words were expunged (rule: what a refusal tells). */
export type CommentUnknown = "comment_unknown";

/** The words and choices of a draft, part by part; `null` for a part that holds none, which is never read as an empty
 *  one, and of which `PartShown` says whether nobody wrote it or it was expunged. The six statements are the case's
 *  about itself, `left_out` with what it names.
 *  - `rules` are the rules that the case sets beside an act. One that holds none, or an empty one, gives a case that
 *    states no rule, which it may.
 *  - `timeline_out` are the events that the owners leave out of the timeline. One that holds none, or an empty one, leaves
 *    out none.
 *  - `comments` are the reviewers' comments the case is to carry, by id. A comment not here does not travel.
 *  - `offices` are telephone numbers, street addresses and e-mail addresses in the draft's words that are an office's,
 *    an organization's or a place's, or none at all, as a case's number that only reads as one, and nobody's own or their home's, by the
 *    word of whoever writes this part; each as it is written there. A reader outside is shown these, and no other number or address (`WordsCovered` of `slice/review-copies`), but an e-mail address that the jurisdiction
 *    itself names as an office's or an organization's (`detailFinder` of `found/jurisdictions`), which needs no word here;
 *    and a case whose own words hold another isn't signed. No case states this part.
 *  - `person_facts` are the facts about people that the case gives. */
// canon:pemzc2 — The case's statements about itself are held to the same sentence-by-sentence check
// canon:586dnd — A case is addressed to someone, for something; a finding to no one
// canon:2cw2bn — Every published work product carries the standard metadata
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export type DraftWords = {
  readonly title: string | null;
  readonly addressed: CaseDocument["addressed"] | null;
  readonly area: string | null;
  readonly findings: readonly DraftFinding[] | null;
  readonly rules: readonly DraftRule[] | null;
  readonly timeline_out: readonly DraftEvent[] | null;
  readonly account: readonly DraftSentence[] | null;
  readonly left_out: LeftOut | null;
  readonly disclosures: readonly DraftDisclosure[] | null;
  readonly people: readonly DraftPerson[] | null;
  readonly person_facts: readonly DraftFact[] | null;
  readonly related_work: readonly RelatedWork[] | null;
  readonly comments: readonly CommentId[] | null;
  readonly offices: readonly string[] | null;
} & { readonly [Kind in Exclude<StatementKind, "left_out">]: readonly DraftSentence[] | null };

/** The name of a part. */
export type DraftPart = keyof DraftWords;

/** A part as an op is given it. An entry's key is `null` for a new one. Where the caller cannot see what an entry
 *  holds, it is given back by its key alone, with its role for a finding, and stays what it was. A rule is judged as a cite
 *  of its determination is (`CiteUnknown`), and an event as a cite of it; the same one twice is `TooMany`. A rule given
 *  without `open` keeps what was said of its open words, and `null` takes that away; one the caller can't see is given no
 *  other (`CiteUnknown`). A cite kept there (`CiteKept`) is of a statement of the same rule, by its place in it. */
export type DraftWordsAsked = {
  readonly title: string | null;
  readonly addressed: CaseDocument["addressed"] | null;
  readonly area: string | null;
  readonly findings:
    | readonly ({ readonly role: FindingRole } & ({ readonly question: string } | { readonly key: string }))[]
    | null;
  readonly rules:
    | readonly ((AsData<RuleChosen> | { readonly key: string }) & {
        readonly open?:
          | (Omit<DraftOpen, "says"> & {
              readonly says: readonly {
                readonly is: OpenTells;
                readonly says: string;
                readonly cites: DraftSentenceAsked["cites"];
              }[];
            })
          | null;
      })[]
    | null;
  readonly timeline_out: readonly ({ readonly event: string } | { readonly key: string })[] | null;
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
        readonly told: PersonTold;
        readonly basis: NamedPerson["basis"];
        readonly beside: string | null;
        readonly cites: DraftSentenceAsked["cites"];
      }[]
    | null;
  readonly person_facts:
    | readonly {
        readonly key: string | null;
        readonly fact: string;
        readonly why: string;
        readonly cites: DraftSentenceAsked["cites"];
      }[]
    | null;
  readonly related_work: readonly RelatedWork[] | null;
  readonly comments: readonly string[] | null;
  readonly offices: readonly string[] | null;
} & { readonly [Kind in Exclude<StatementKind, "left_out">]: readonly DraftSentenceAsked[] | null };

/** A part as it stood when it was read, opaque: given back with a write of that part, so that two members may write two
 *  parts at once and nobody writes over words they have not seen. It changes with every change of what the part holds,
 *  its words, what a sentence cites, how one is stated or framed, or who wrote it, and never comes back to one it had; a
 *  write that changes nothing leaves it, unless it confirms the part (`PartShown`). That of what was left out changes too when the draft moves to another case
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
 *  the acknowledgment of bias, why this subject, words on what is disclosed, why a person is named, and why a fact
 *  about people is material, each a statement or a reason somebody stands behind; and the choices. */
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

/** A part given with the mark of a machine's draft is not `DraftableByMachine` (rule: what a refusal tells). */
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type NeverDrafted = "never_drafted";

/** A part as it stands: its words, `null` where nobody has written it or it was expunged, and `removed` then says
 *  which: on what ground, by whom and when, `null` where nothing was; its stamp; who wrote its current words and when,
 *  both `null` where nobody has; and the mark of a machine's draft, or `null`. Who wrote the words changes only when
 *  the words do, or a proposal is taken up into the part: a change of what a sentence cites, or of how it is stated, or a
 *  write of the same words, leaves it. Of a part taken up it is the member who took it up, though the part already held
 *  the same words from another.
 *
 *  Any write of what was left out, or of the acknowledgment of bias, that leaves words in it confirms it for the edition
 *  the draft is to be, in the same words too, where they were last written or confirmed before the newest edition of its
 *  case was published. The part is then that member's, as of now, with a new stamp, so that no reading of it from before
 *  counts. Until then no case can be signed on it (`statement_unconfirmed` of `slice/case-judging`). */
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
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
 *  this act drew into the copy stands there (`Drawn` of `slice/review-copies`), `false` too where another act on the
 *  draft overtook it. The words are kept whether or not it does.
 *
 *  `checked` tells an owner who wrote parts or took them up what `checkCase` of `slice/case-preparation` answers them
 *  with the thinking `closed`, from the one composition that this act made for the copy; it is kept nowhere. It is left
 *  out where that can't be told by it, as where the check couldn't be made, another act on the draft overtook this one,
 *  or a new case has its id already: then it is asked for by itself. */
export type DraftWritten = {
  readonly draft: CaseDraftId;
  readonly stamps: readonly { readonly part: DraftPart; readonly stamp: PartStamp }[];
  readonly drawn: boolean;
  readonly checked?: JsonValue;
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
 *  related work and its scope. The scope comes with what it cites from the draft that edition was published from;
 *  where none was named, or its scope was expunged, it is not begun for the member. A part begun so is by the
 *  member who starts the draft, and keeps the mark of a machine's draft where the edition says that it had one
 *  (`Began`). The account and the other statements are written afresh and never begun for the member, nor are the rules
 *  it sets beside an act and the events it leaves out, which are chosen anew for each edition. A case of
 *  another project is refused as one not held. Several drafts of one case may stand at once. Nothing of the case
 *  changes. The evidence is drawn as `writeDraft` draws it. Rung: reversible. */
// canon:mhq2kj — Draft a review copy
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
// canon:krb8v7 — A published case is revised only as a new edition
// canon:23zjx3 — A case cannot be signed before its statement of what was left out is authored, and confirmed anew for each edition
// canon:r61a2m — The acknowledgment is given anew for each edition, and may say the same as the last
// canon:qpfzb5 — Why the acknowledgment is given anew for each edition and the manifest is not
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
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
 *  (`StatementReadings` of `slice/review-copies`). It then draws the evidence into the copy again, as this member sees
 *  it. Rung: reversible. */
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
 *  link (`CopyKeeper.links`). `withdrawn` is there of one whose edition is published and was withdrawn since, as its
 *  docket has it (`editionStanding` of `slice/public-docket`), and of no other. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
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
  readonly withdrawn?: true;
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
 *  so that whoever writes knows it. `before` is, of a draft that would be a next edition, what was taken since from the
 *  edition before it as a document of it was destroyed, and why; or `null` where nothing was: the draft builds on
 *  that edition's conclusions, which weren't changed by it, though what the edition still carries may support them
 *  no longer. The words are the project's and are given whole. Admitted to a member who has joined the project, and
 *  to the assistant in a run over it. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export const readDraft: Op<
  { readonly project: string; readonly draft: string },
  DraftListed & {
    readonly parts: DraftParts;
    readonly keepsVersions: boolean;
    readonly before: RemovedFrom | null;
  },
  ArgumentsMalformed | DraftUnknown,
  "look"
> = readDraftImpl;

// ---- the versions kept under a litigation hold ----

/** Whether a litigation hold stands over a project, or over a case of it (`null` for a draft whose case has no id yet),
 *  or `null` where that can't be read: `publicationHeld` of `slice/litigation-holds`. It asks no caller and writes
 *  nothing. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type DraftHolds = (project: Id<string>, of: Id<"CASE"> | null) => boolean | null;

/** A reader of holds is registered already. */
export type DraftHoldsRegistered = "draft_holds_registered";

/** Takes the handle and the reader of holds, and registers it; there is one, `slice/litigation-holds`'. Where it cannot
 *  tell, and until it is registered, a hold is taken to stand: a version kept needlessly can still go, and one not kept
 *  is lost. */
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
 *  hold was placed and every version saved after it are held: the ones here, and the draft itself. An act that takes
 *  the draft off that case (`setDraftCase`, or naming another for its edition) keeps every part first. Without a hold
 *  nothing is kept, and what was written over before one is gone. Versions kept go for good once no hold covers them,
 *  and are answered no more from that moment. They are not looked at to say who wrote a statement (`statementFacts` of
 *  `slice/review-copies`).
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
 *    zero, each with why, for which the assistant may give a text of nothing. It proposes no words, and is closed for a sentence whose words or cites change; while any is
 *    left, `over` and the places it is read with are those of the account as it now stands.
 *  A drafted sentence is a fact or a question, and a member's proposal may hold an opinion, which the assistant never gives
 *  of its own; never a reason, which is a member's, nor commentary, narrative or framing. */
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

/** Where a machine's own words stand in what it proposes (`FreeWords` of `kernel/work`, and the rule of its head): the
 *  sentences are the proposal itself; why a sentence is flagged stands beside it. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const DRAFTING_FREE_WORDS: FreeWords = DRAFTING_FREE_WORDSImpl;

/** A sentence proposed is stated as something that no proposal holds, or as an opinion by the assistant. */
// canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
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

/** Takes a project and what `kernel/work` asks of such a read, and answers the proposals no member has decided on, or
 *  with `aside` those set aside, the oldest first; by `about`, all where it names this project, else those made in a run
 *  over a question it names. Left out are one that cites what the caller may not see, one whose words were expunged, and
 *  sentences of a machine's whose run had read more than the caller may see; why such a machine flagged a sentence is
 *  then a text of nothing, and why another member set it aside `null`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const openDraftings: Op<
  ProposalsAsked & { readonly project: string },
  readonly OpenProposal<Drafting>[],
  ArgumentsMalformed | ProjectUnknown,
  "look"
> = openDraftingsImpl;

/** No proposal of that id is in the project; it is taken up, or set aside where the act is to set it aside, or its words
 *  were expunged; or the caller may not see all it names, or all that a machine's sentences rest on; or, to be taken up, it is `flags`, which a member answers by
 *  changing the sentence. */
export type DraftingUnknown = "drafting_unknown";

/** Takes a proposal of words, set aside or not, how it is taken up and the stamp of the part it is for, and writes that part: as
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

/** Takes a proposal, flags included, and why or `null`, and sets it aside: it is open no more, and stands
 *  apart with who set it aside, when and why, until a member takes it up. Rung: reversible. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setDraftingAside: Op<
  SettingAside & { readonly project: string },
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | ProjectUnknown | DraftingUnknown,
  "authored"
> = setDraftingAsideImpl;

// ---- for the packages that prepare and sign ----

/** How a draft's words stood, opaque: the stamps of all its parts and which edition it would be. A case prepared from
 *  the draft keeps it, and knows by it that the draft has not moved. */
// canon:343836 — A write over a stale base is never silently applied
export type DraftSeen = Branded<string, "DraftSeen">;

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

// ---- what rests on a document, and the weeks of work ----

/** Takes the handle and returns the reader of which drafts rest on a document, for the composition root to give
 *  `intake/withholding`'s `registerRestingReader`: those of other projects than the ones named whose sentences, or
 *  whose grounds for naming a person, cite it. A draft's words count as they stand and in every version still kept of
 *  them, and so does every proposal still held for it, decided on or not. What the evidence in a draft's copy states,
 *  `copiesResting` of `slice/review-copies` tells. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const draftsResting: (drafts: CaseDrafts) => RestingReader = draftsRestingImpl;

/** A position in one of a project's feeds: of expungings (`slice/review-copies`), or of work on its drafts. */
export type DraftFeedPosition = Branded<number, "DraftFeedPosition">;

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

// ---- the slot: the copy of a draft ----

/** A draft as an act here names it to `CopyKeeper`: its project, its id, and which edition it stands for: as the act
 *  found it, or, for a draft just begun, as it begins; but for `evidence`, which is asked after the act, as the act
 *  left it. For a read, as it stands. */
export type DraftAt = {
  readonly project: Id<string>;
  readonly draft: CaseDraftId;
  readonly stands: DraftStands;
};

/** Why an act here ends every link of a draft: it moved to another case or was set aside, by whom; or the edition it
 *  was named for was published; and when. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export type LinksEnd =
  | { readonly how: "draft_moved" | "draft_aside"; readonly by: Actor; readonly at: Instant }
  | { readonly how: "edition_published"; readonly at: Instant };

/** What `slice/review-copies` answers of a draft's copy, and does to it within an act here. Which act asks what is in
 *  the table of the head (rule: the states of a draft).
 *
 *  Whatever takes a transaction joins it, waits for nothing, and is part of that commit: a throw undoes the whole act.
 *  What takes none is asked before the act writes or between its commits, and writes nothing, but for `evidence`. Each
 *  is internal: it applies no sight but where it takes a context.
 *
 *  - `takeAway`: the draft changes. What evidence stands in its copy goes in this transaction, and every drawing under
 *    way is overtaken, so that what it composed is never kept. It is asked by every op here that begins or changes a
 *    draft's words or its case, so at no moment, and by no stop between two commits, does one member's evidence stand
 *    beside another's words.
 *  - `evidence`: with `draw`, once the act is committed, draws the evidence again as the caller may see it, and answers
 *    whether it stands. It is kept only if nothing was taken away meanwhile. With `ask` it draws nothing, and only
 *    answers. That it can't be drawn is `false`, and so is a throw, since the words are kept by then. `checked`, where
 *    it is given, is told the case checked as it was composed for this (`DraftWritten`), if that can be told and nothing
 *    overtook it.
 *  - `links`: how many links of the draft are live, and the name on the one by which its last change came: `through` as
 *    `copyJoined` was given it, or `null`, and `named` is then `null`. While any is live only an owner may do what ends
 *    them.
 *  - `endLinks`: ends every link of the draft for good in this transaction, and answers how many were live. One that
 *    had ended by its day or its edition keeps that end.
 *  - `comments`: of each id given, whether it is of a comment on this draft that still has its words. What isn't is
 *    `comment_unknown`.
 *  - `sees`: of each cite, whether this caller may see what it names, `false` where it names nothing or that can't be
 *    told. A question, a level, an exclusion and the edition before are judged here and never asked.
 *  - `knownAs` takes a context and an event of the timeline, and answers the id by which that caller knows it. An event is
 *    kept in a draft by that, so that it is told to whoever knew it, and to nobody by another that was joined to it. A
 *    throw answers nothing, and the id then stays as it was given.
 *  - `gone`: of each cite, a question's too, whether it is known that nobody at all may see what it names any more, as
 *    where that was removed, or is a bias statement in force no longer; `false` where somebody may, and where that can't
 *    be told. It asks no caller. A keeper that can't tell leaves it out, and then nothing is taken for gone. */
// canon:fef1ad — The outside reviewer
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type CopyKeeper = {
  readonly takeAway: (tx: Transaction, of: DraftAt) => void;
  readonly evidence: (
    ctx: CallContext,
    of: DraftAt,
    what: "draw" | "ask",
    checked?: (answer: JsonValue) => void,
  ) => Promise<boolean>;
  readonly links: (of: DraftAt, through: string | null) => { readonly live: number; readonly named: ReaderName };
  readonly endLinks: (tx: Transaction, of: DraftAt, how: LinksEnd) => number;
  readonly comments: (of: DraftAt, asked: readonly string[]) => readonly boolean[];
  readonly sees: (ctx: CallContext, project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
  readonly gone?: (project: Id<string>, cites: readonly DraftCite[]) => readonly boolean[];
  readonly knownAs?: (ctx: CallContext, event: Id<string>) => Id<string>;
};

/** The keeper of copies is registered already. */
export type CopyKeeperRegistered = "copy_keeper_registered";

/** Takes the handle and the keeper of copies, and registers it; there is one, which `slice/review-copies` gives as it
 *  starts. Until it does, whatever would ask the keeper throws and changes nothing, every act that begins, writes,
 *  moves or sets aside a draft among them: evidence and links may be held that nobody here can see, and none is ever
 *  left standing beside other words. So the composition root starts both packages before any call is served. */
export const registerCopyKeeper: (drafts: CaseDrafts, keeper: CopyKeeper) => Outcome<true, CopyKeeperRegistered> =
  registerCopyKeeperImpl;

// ---- for `slice/review-copies` ----

/** A draft whole, as the package that gives its copy needs it: which it is and its project; which edition it would be;
 *  its parts, none of them unseen; what of it began as a machine's draft, in the case document's own form; who last
 *  changed its words; what changed last, and that change by its mark; whether it is set aside; and how it stood
 *  (`DraftSeen`). It is given whole whatever a caller may see: whoever holds it answers no caller with what they may
 *  not. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:8rgn3f — A review copy's author does not move with its date
export type DraftHeld = {
  readonly project: Id<string>;
  readonly draft: CaseDraftId;
  readonly stands: DraftStands;
  readonly parts: DraftParts;
  readonly began: readonly MachineDraft[];
  readonly author: Actor;
  readonly lastChange: LastChange;
  readonly change: DraftChange;
  readonly aside: boolean;
  readonly seen: DraftSeen;
};

/** The mark of a draft's last change, opaque: another for every change that dates its copy. */
export type DraftChange = Branded<number, "DraftChange">;

/** Takes the handle, a context, a project, `null` for whichever project of the caller's holds it, and what was given as
 *  a draft's id, and returns the draft whole with whether the caller owns its project, or refuses. It is for a member's
 *  call, and the assistant's in a run over the project: whoever has not joined it is answered as if there were none. */
// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const draftReached: (
  drafts: CaseDrafts,
  ctx: CallContext,
  project: string | null,
  draft: unknown,
) => Outcome<DraftHeld & { readonly owner: boolean }, DraftUnknown> = draftReachedImpl;

/** Takes the handle, a project and a draft's id, and returns the draft whole, or `null` for one not held: for a
 *  reader's link that was found live, for work that no call makes, and within an open transaction, where it answers as
 *  that has left it. Internal: it applies no sight. */
export const draftHeld: (drafts: CaseDrafts, project: Id<string>, draft: string) => DraftHeld | null = draftHeldImpl;

/** Takes the handle, a project and a draft, and returns the edition the draft was last named for (`nameDraft`), by whom
 *  and when, or `null`. It runs one statement whatever it is given and whatever the answer, `null` for the draft
 *  included, for a door that must do the same work for a link that opens nothing. Internal: it applies no sight. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const draftNaming: (
  drafts: CaseDrafts,
  project: Id<string>,
  draft: CaseDraftId | null,
) => { readonly as: EditionRef; readonly by: Actor; readonly at: Instant } | null = draftNamingImpl;

/** Takes the handle, a project and a statement of what was left out, and returns each draft of the project whose
 *  statement now has the same words, with its stamp and who wrote it. What its sentences cite is no part of the words,
 *  and versions kept under a litigation hold are not looked at. Internal: it applies no sight. */
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
export const draftsStating: (
  drafts: CaseDrafts,
  project: Id<string>,
  statement: LeftOut,
) => readonly { readonly draft: CaseDraftId; readonly stamp: PartStamp; readonly writer: Actor }[] = draftsStatingImpl;

/** What joined a draft's copy, or was done on it, by which member.
 *  - `comment`, `acknowledgment`: `through` is `null` where it is that member's own; else what `CopyKeeper.links` knows
 *    the reader's link by, and the member recorded it.
 *  - `evidence`: drawn after an act on the draft, `over` that act's change, or `null` where drawing it is the act.
 *  - `nothing`: the member worked on the draft and nothing joined its copy, as when they record an acknowledgment of an
 *    earlier statement. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export type JoinedCopy =
  | { readonly what: "comment" | "acknowledgment"; readonly by: Actor; readonly through: string | null }
  | { readonly what: "evidence"; readonly by: Actor; readonly over: DraftChange | null }
  | { readonly what: "nothing"; readonly by: Actor };

/** Takes the handle, the open transaction of an act on a draft's copy, in the project's scope, which it joins, the
 *  project, the draft and what joined; and in that transaction dates the copy by it (`LastChange`), puts the draft
 *  first in the list, and notes that the member worked on it (`draftsWorkedAfter`). Evidence drawn `over` a change that
 *  is the last still leaves what changed as it was told and moves the date alone; after any other it is itself the
 *  change. `nothing` notes the work, and moves no date. The author doesn't move. It asks nothing of `CopyKeeper` and
 *  judges nothing: the caller has. A draft that is not held is a defect, and throws. */
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:8rgn3f — A review copy's author does not move with its date
export const copyJoined: (
  drafts: CaseDrafts,
  tx: Transaction,
  project: Id<string>,
  draft: CaseDraftId,
  joined: JoinedCopy,
) => void = copyJoinedImpl;

/** The draft holds nothing at a place named (rule: what a refusal tells). */
export type NothingThere = "nothing_there";

/** A part of a draft that can still be written is changed first: nothing of its earlier words is kept, but where a
 *  litigation hold covers the case, and the version kept is then named by itself (rule: what a refusal tells). */
export type ChangedFirst = "changed_first";

/** A place in a draft whose words may go in an expunging: a proposal, open or decided; every proposal for the draft,
 *  open or decided, that names something since gone (`proposals_of_gone`, `CopyKeeper.gone`), which no read shows to
 *  anybody and whose ids nobody need know; one of its parts, once a case was published from it, with every version kept
 *  of that part; or one version kept under a litigation hold, by its stamp. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type WordsPlace =
  | { readonly at: "proposal"; readonly proposal: string }
  | { readonly at: "proposals_of_gone" }
  | { readonly at: "part"; readonly part: DraftPart }
  | { readonly at: "kept_version"; readonly version: string };

/** Takes the handle, the open transaction of an expunging, in the project's scope, which it joins, the context of the
 *  member whose act it is, the project, the draft, the places in it, and the ground with what the litigation hold's
 *  check answered (`askHold` of `kernel/store`); and removes for good what stands there, leaving tombstones and, at a
 *  part, that it was done (`PartShown.removed`); or refuses, `place` telling which of the places given, from 0. With
 *  the account go the flags on its sentences, open and decided. A proposal that names what the caller may not see is as
 *  one not there, by its id, whether that is hidden from them or gone; and so, by either place, is one whose sentences a
 *  machine wrote that had read more than they may see. So too, by its id, is one that flags sentences of which they are
 *  told no word, neither why nor why it was set aside, whether none stands there or it is kept from them. Of
 *  `proposals_of_gone` go those alone of which the caller may see all that isn't gone (`CopyKeeper.gone`): one that names
 *  a hidden thing too, or that a machine sent whose run had read what they may not see, whoever took it up since and
 *  whether or not anything of it is kept from them, stays, untold, for somebody who may see that; and where none goes
 *  there is nothing there. Where a part goes, the copy is dated by it, as a change of words; else the caller says what
 *  changed (`copyJoined`). Whether the member may expunge and whether the ground is complete and listed, the caller
 *  judges first, and the caller takes the evidence away, which `CopyKeeper` is not asked to do from here. As
 *  confidential, an AI's own words in a proposal, with why it was set aside, go only by an answer for the whole store
 *  (`runWordsAt`): by one for the project the call is refused as `hold_unknown` where the caller is told them, and else
 *  they stay, and nothing says so: the proposal is then as one gone to whoever may not be told all of it, and one that was
 *  open, of an account that goes, to everybody. A throw or a refusal undoes the whole act. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeOutWords: (
  drafts: CaseDrafts,
  tx: Transaction,
  ctx: CallContext,
  project: Id<string>,
  draft: CaseDraftId,
  places: readonly WordsPlace[],
  removal: { readonly ground: ExpungeGround; readonly hold: HoldAnswer },
) => Outcome<
  true,
  NothingThere | ChangedFirst | GroundIncomplete | HoldInPlace | HoldUnknown,
  Pick<RefusedWhy, "facts">
> = takeOutWordsImpl;

/** Takes the handle, the context of a member who expunges, the project, the draft and the places, and answers whether what
 *  would go there holds an AI's own words that no member made theirs, or why such a proposal was set aside: `told` where the
 *  member may be told all that some proposal among them says, `untold` where they may of none, `null` where there are no
 *  such words. Since they may rest on anything, the litigation hold of the whole team is asked then. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const runWordsAt: (
  drafts: CaseDrafts,
  ctx: CallContext,
  project: Id<string>,
  draft: CaseDraftId,
  places: readonly WordsPlace[],
) => "told" | "untold" | null = runWordsAtImpl;

/** Takes the handle, a project, a position to read after (`null` for the start) and a limit, and returns, in order, what
 *  went of a machine's own words in the project's proposals, since something that their run had read was expunged, while
 *  a litigation hold stood in the team or could not be asked: one for each proposal, by the ground and the member of that
 *  expunging, `over` always `null`, for the package that keeps the holds. What `takeOutWords` takes its caller tells of.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const draftingWordsExpungedUnderHold: (
  drafts: CaseDrafts,
  project: Id<string>,
  after: number | null,
  limit: number,
) => { readonly expunged: readonly DespiteHold<number>[]; readonly next: number | null } =
  draftingWordsExpungedUnderHoldImpl;

/** Takes the handle, a text and what it is, and returns it as it is kept, without the space around it, or refuses it as
 *  a draft's own are (`TextMalformed`): `name` is a person's, on one line and with no telephone number or street
 *  address; `words` are what somebody says, a comment or a reason, within `DRAFT_LIMITS.comment`. It keeps nothing. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const textKept: (
  drafts: CaseDrafts,
  text: string,
  as: "name" | "words",
) => Outcome<string, TextMalformed, Pick<RefusedWhy, "facts">> = textKeptImpl;
