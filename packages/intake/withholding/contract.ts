// The contract of `intake/withholding`: what is held back, and what is taken away. It limits a document to named
// projects, shares it with more, opens it to the team and hands it on; flags what may need redacting, makes the redacted copy and approves
// it; removes a document that may not be held, and says what was removed and who still holds its bytes; and cuts back
// the address of a paid result.
//
// Each of these acts is one transaction, opened here or, for a cut, by the package that keeps the mark. It judges the
// whole and then calls what `intake/capture`, `intake/gathering` and `intake/review` hold of it, `intake/attestations`
// by its one door for each act, and every package above that keeps something, by the slots below. A throw anywhere in
// it undoes all of it. This package has the captured bytes by `keptFiles` of `intake/captured-files`, for the redactor
// alone, and gives out none of them. It lives in the corpus, and every read is answered under the call's sight, but one
// that says it is internal.
//
// **The order within an act.** Each judges all that it judges itself before it writes; where a package below then
// refuses, after something was written, the act undoes the whole transaction and answers that refusal, or for a cut,
// whose transaction is another's and of which all is judged first, throws. Once an act has committed, the alarm is
// armed by `armCapture` of `intake/capture`: here, or for a cut by the package that opened the transaction.
// - An expunging, with what `askHold` of `kernel/store` answered: `PublishedReader`; the forgetters
// (`registerDocumentForgetter`); `forgetGathered`; `forgetReviewed`; `forgetDocument` of `intake/attestations`;
// `forgetCaptured`; and this package's own rows.
// - A passage that goes from a document that stays: the forgetters; of a page or an archive `forgetGathered` and
// `forgetReviewed`; what this package has of the document's file; and `replaceFile`. Where nothing was sent after all, `coverCame` before it.
// - A cut: `cutArrivals`, `cutGathered`, `cutReviewed`; this package's own rows; and, unless the longer address stands
// whole elsewhere (`AddressShortened.wholeElsewhere`), `cutAddress` of `intake/attestations` and `cutLookAddress` of
// `slice/looks`.
// - A limiting: `fitLinks`, then `limitDocuments`. An opening, or a sharing with more projects: `openDocuments`, then
// `fitLinks`, once for all the documents that are then limited alike.

import type { Extent } from "@civicsmith/found-passages";
import type { Redacted, RedactRefusal, StillStands } from "@civicsmith/found-redaction";
import type { Attesting } from "@civicsmith/intake-attestations";
import type {
  CaptureHold,
  CapturePage,
  Capturing,
  DocumentNotInUse,
  DocumentUnknown,
  HeldOpenly,
  InformationId,
  LetterAsSent,
  LimitRefused,
  NothingCaptured,
  NotTheCapturer,
  PositionMalformed,
  RegistrationRefused,
  RemovalClass,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type {
  CaptureFeedPosition,
  DigestMismatch,
  FileHold,
  FilesUnavailable,
  HeldFrom,
  OverLimit,
} from "@civicsmith/intake-captured-files";
import type { Gathering, UploadIncomplete, UploadUnknown } from "@civicsmith/intake-gathering";
import type { Reviewing } from "@civicsmith/intake-review";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ConfidentialReader,
  ContributeReader,
  EveryProjectReader,
  JoinedReader,
  NotASession,
  ProjectFence,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ItemOutcome,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RestingReader as RestsOnDocuments } from "@civicsmith/kernel-passages";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold, RestrictionMalformed, RestrictionUnseen } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldAnswer,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { FreeWords, WorkHold } from "@civicsmith/kernel-work";
import type { Looks } from "@civicsmith/slice-looks";
import {
  heldInConfidence as heldInConfidenceImpl,
  heldInProject as heldInProjectImpl,
  heldToShare as heldToShareImpl,
  limitedHeld as limitedHeldImpl,
  whoMayOpen as whoMayOpenImpl,
} from "./src/confiding.ts";
import { cutPaidAddress as cutPaidAddressImpl } from "./src/cutting.ts";
import {
  approveRedaction as approveRedactionImpl,
  expungeDocument as expungeDocumentImpl,
  flagForRedaction as flagForRedactionImpl,
  handOver as handOverImpl,
  limitedDocuments as limitedDocumentsImpl,
  limitToProjects as limitToProjectsImpl,
  openToTeam as openToTeamImpl,
  passOverCandidates as passOverCandidatesImpl,
  redactDocument as redactDocumentImpl,
  redactionsOf as redactionsOfImpl,
  removalTold as removalToldImpl,
  shareWithProjects as shareWithProjectsImpl,
  WITHHOLDING_PACKAGE as WITHHOLDING_PACKAGEImpl,
} from "./src/declare.ts";
import { giveWayToCopy as giveWayToCopyImpl } from "./src/giving-way.ts";
import { documentsGone as documentsGoneImpl, expungedUnderHold as expungedUnderHoldImpl } from "./src/gone.ts";
import { WITHHOLDING_ITEMS as WITHHOLDING_ITEMSImpl } from "./src/items.ts";
import {
  asItCame as asItCameImpl,
  forgetAsItCame as forgetAsItCameImpl,
  MACHINE_BEGINS as MACHINE_BEGINSImpl,
  MACHINE_ENDS as MACHINE_ENDSImpl,
  passageToldOf as passageToldOfImpl,
  removePassage as removePassageImpl,
} from "./src/passages.ts";
import { WITHHOLDING_READINGS as WITHHOLDING_READINGSImpl } from "./src/readings.ts";
import { FLAG_FREE_WORDS as FLAG_FREE_WORDSImpl } from "./src/redacting.ts";
import {
  registerDocumentForgetter as registerDocumentForgetterImpl,
  registerPlaceJudge as registerPlaceJudgeImpl,
  registerPublishedReader as registerPublishedReaderImpl,
  registerRestingReader as registerRestingReaderImpl,
  registerSentLetters as registerSentLettersImpl,
  startWithholding as startWithholdingImpl,
} from "./src/start.ts";
import { HIDDEN_FIELDS as HIDDEN_FIELDSImpl } from "./src/values.ts";
import { wayOfText as wayOfTextImpl } from "./src/way.ts";

// ---- binding ----

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its
 *  tables, no id kind, and its dependencies. In either kind of a team's copy, why a redacted copy could not be made for
 *  a member travels as never exported, with no rows. What was removed, that other documents still hold the bytes of one
 *  removed on any ground but the confidential, the places in public that carried those, and the last number given to
 *  the rows of each table that numbers them, are exported for administrators only; what is kept of one removed as
 *  confidential, of whom it was limited to, or of a copy that a letter's file gave way to, is never exported. Redactions and flagged places are exported. No table
 *  here says who a source is, and none is derived. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WITHHOLDING_PACKAGE: PackageDeclaration<CorpusScope> = WITHHOLDING_PACKAGEImpl;

/** What this package's exported rows name, for an export: each redacted copy that waits, as a captured file. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const WITHHOLDING_READINGS: OwnerReadings = WITHHOLDING_READINGSImpl;

/** This package's handle, given by the composition root to the packages that remove documents, that keep something of
 *  them, or that ask who may open one. */
export type WithholdingActs = Branded<object, "WithholdingActs">;

/** Takes the kind of a lawful demand, and answers whether an active jurisdiction profile lists it, one that others
 *  describe otherwise included. Given by the composition root, from the team's active jurisdiction profiles. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:sqnf2v — No jurisdiction in the product's code
export type KnownDemand = (kind: string) => boolean;

/** What this package is given at startup: its store handle; its holds on ops, the record (of no bundle type, to read
 *  by), the scheduler and the catalog of what is put before members, bound with `WITHHOLDING_ITEMS`; its hold
 *  on work, bound with no kind; the handles of provenance, attestations and the log of looks; the hold on the captured files (`fileHold` of
 *  `intake/captured-files`), capture's handle with its hold (`captureHold` of `intake/capture`), and the handles of
 *  gathering and review; the readers of the contribute capability, of active members, of whether a member has joined a
 *  project, of every project, and of which demands are lawful; the maker of redacted copies, `null` where the runtime
 *  has none; the packages that keep something of a document and must forget it when it goes
 *  (`registerDocumentForgetter`); those among them that keep of a document its id alone, with places, codes and what
 *  members said of it, and nothing that its file says, so that they aren't asked where a passage goes from it
 *  (`removePassage`), none where that is left out; those that keep what may rest on a document by something other than an edge of the
 *  record (`registerRestingReader`); the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type WithholdingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly work: WorkHold;
  readonly provenance: Provenance;
  readonly attesting: Attesting;
  readonly looks: Looks;
  readonly fileHold: FileHold;
  readonly capturing: Capturing;
  readonly captureHold: CaptureHold;
  readonly gathering: Gathering;
  readonly reviewing: Reviewing;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly joined: JoinedReader;
  readonly everyProject: EveryProjectReader;
  readonly fence: ProjectFence;
  readonly demandKnown: KnownDemand;
  readonly redactor: Redactor | null;
  readonly forgetters: readonly PackageName[];
  readonly namesAlone?: readonly PackageName[];
  readonly resting: readonly PackageName[];
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what this package is given; registers the producers of `WITHHOLDING_ITEMS`, the consumer `withholding-clear`
 *  and what arms it (`registerWake` of `intake/capture`), and what removes a machine's reasons for flagged places
 *  (`registerWordsForgetter` of `kernel/work`); provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup, after `startReview` of `intake/review`; the packages it names in
 *  `forgetters` and `resting` register themselves as each starts.
 *
 *  `withholding-clear` clears what is kept beside a removal (`documentsGone`), and of a copy that a letter's file gave way
 *  to (`removePassage`), once nothing holds the bytes any longer,
 *  within a day of that, and is due only while something is kept so. It takes a claim, which expires by itself, and
 *  leaves nothing that a second run would double. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startWithholding: (
  start: WithholdingStart,
) => Outcome<
  WithholdingActs,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startWithholdingImpl;

// ---- material another package brings ----

/** A document that gives way to a redacted copy of itself: which; on what ground, and why, as for an expunging; and
 *  what was removed, by its class and the words told to readers of the copy, neither of which holds it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type GivingWay = {
  readonly document: InformationId;
  readonly ground: ExpungeGround;
  readonly reason: string;
  readonly removed: { readonly class: RemovalClass; readonly reason: string };
};

/** Takes the handle, the context of a member's own call, a document giving way, the copy as its bytes arrive, and what
 *  the calling package writes in the same commit once the copy is filed and before the document goes; and files the
 *  copy as a redacted copy at the document's letter, sight and weighing, expunging the document as `expungeDocument`
 *  does; or refuses, as where the copy is over its kind's limit or every arrival of the document is kept from the
 *  caller (`document_unknown`, as `approveRedaction` has it), and leaves both as they were. It answers the copy,
 *  which waits for its own verdict, and whether a litigation hold covered the document or could not be asked. The
 *  calling package has seen that the member may expunge, that an active profile lists a demand named, that the words
 *  can be kept, the reason beginning with no web address, and that the copy holds nothing of what was removed. What the hold's check answered is handed whole to
 *  that package's own forgetter (`DocumentForgetter`), in the same commit. For the package that keeps the rows of
 *  public registers. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:tnxf4b — The removal of cited material is never silent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const giveWayToCopy: (
  withholding: WithholdingActs,
  ctx: CallContext,
  given: GivingWay,
  file: AsyncIterable<Uint8Array>,
  also: (tx: Transaction, copy: InformationId) => void,
) => Promise<
  Outcome<
    { readonly copy: InformationId; readonly underHold: boolean },
    DocumentUnknown | GroundIncomplete | HoldInPlace | HoldUnknown | OverLimit | FilesUnavailable
  >
> = giveWayToCopyImpl;

// ---- a passage that goes from a document that stays ----

/** Takes a document, and answers whether it holds a letter that the team sent, the bytes as they went out; and goes on
 *  answering so once a passage has gone from it. It awaits nothing and writes nothing, and says nothing of whether the
 *  document may be seen, which is judged first. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export type SentLetterReader = (document: Id<string>) => boolean;

/** A reader of which documents are letters sent is already registered. */
export type SentLettersRegistered = "sent_letters_registered";

/** Takes the handle and the reader that the package that keeps the sendings offers (`slice/filings`), and registers it;
 *  there is one. Until it is, no document is known to be a letter that was sent, and `removePassage` refuses each. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const registerSentLetters: (
  withholding: WithholdingActs,
  reader: SentLetterReader,
) => Outcome<true, SentLettersRegistered> = registerSentLettersImpl;

/** A passage of an expunged document that is to go from a letter that was sent, which stays: the document that holds the
 *  letter; and all its words, in order, with the document it is of in the place of each passage. A passage is of the
 *  document whose words it is, however they came into the letter: words that were taken over from another letter, which
 *  had them from a document, are named by that document and never by the letter they were taken over from, which stays;
 *  only words that were that letter's own are named by it, once it is expunged. So a passage goes by the expunging of its
 *  own source alone, and never by an act on something else that stood beside it. Words of two documents are two passages.
 *  All that a letter holds of one document goes at once. Every passage that went before is named again in its place. One
 *  that is to stay, as while a hold keeps it, is given as its words.
 *
 *  `again` is for a passage of a document of which another went before, and that stands in the file yet, as where it is
 *  known only later whose words those were: it goes as any that goes now, where the words given aren't those of the copy.
 *  Without it a document that went before is one that went, whatever words are given, and nothing more goes for it.
 *
 *  `machineRead` is words that a machine read, as those of a scanned page in the letter. They are given so each time, as
 *  `intake/text` tells them (`machineRead` of a part), and never as the letter's own. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type PassageGoing = {
  readonly document: InformationId;
  readonly words: readonly (
    | string
    | { readonly of: Id<string>; readonly again?: true }
    | { readonly machineRead: string }
  )[];
};

/** The note, a paragraph of its own, after which a copy has words that a machine read. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const MACHINE_BEGINS: "[A machine read what follows, to the next such note.]" = MACHINE_BEGINSImpl;
/** The note at which those words end. Both are written by `removePassage` alone, which takes neither from the words it is
 *  given; in no file but a copy in the place of a letter's do they say anything. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const MACHINE_ENDS: "[What a machine read ends here.]" = MACHINE_ENDSImpl;

/** A document that a passage is said to be of was not expunged. A letter whose own file gave way was not. */
export type NotExpunged = "not_expunged";

/** The document is no letter that the team sent, or there is nobody to ask (`registerSentLetters`). Of any other the digest
 *  of what it was may not stay, so what may not be held of it goes with the whole of it (`expungeDocument`). */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export type NotASentLetter = "not_a_sent_letter";

/** A passage that is gone: whether it went now or was gone before; the digest of the file that came, `null` once it was forgotten (`forgetAsItCame`); and the documents
 *  that may hold the passage still, whoever may see them: those cut or made from the document, at any depth; those whose
 *  file is one that went from it, as it came, or as a copy since that something else has held ever since it went, or is
 *  one of these; every archive that holds such a
 *  file, at any depth; and the redacted copies of those. They are for the calling package, and each goes only by an act
 *  of its own. */
export type PassageRemoved = {
  readonly removed: "now" | "before";
  readonly came: Sha256Hex | null;
  readonly elsewhere: readonly InformationId[];
};

/** Takes the handle, a call's context, the scheduler's or a member's own, and a passage to go, and takes it out of the
 *  document that stays, as a consequence of the expunging of the one it was of: on that act's ground and by its member,
 *  never the caller's; or refuses, and leaves the document as it was. The document is a letter that the team sent, and
 *  any other is refused. It keeps its id, with how it came, its
 *  letter, its weighing and who may see it. Its file, of whatever kind, gives way to a text of the words given, which
 *  says in English, at its head, that it is not the file that came, that one's digest, and that the
 *  same said in other words may still stand in it; and where each passage stood,
 *  that one was removed there, and the day, by UTC. With it goes all that was read or made of that file: its text and
 *  its place in the index, its views, what members quoted from it, the redactions of it that wait with every place
 *  flagged, and every earlier version. A redaction whose copy was approved stays, as the log of what was withheld. The copy is judged for safety and read as any file is; until then the document is out of use. What
 *  cites the document is flagged. The digest of the file that came stays and is told (`asItCame`), as the
 *  fingerprint of the letter as it was sent, until the letter is expunged itself, or it turns out that nothing was sent (`forgetAsItCame`); and those bytes brought in again are
 *  answered as this document's and not kept. A copy that gives way in its turn was never sent, and its digest goes: the
 *  same bytes brought in again are a new document. Only while something else holds that very file is the digest still kept
 *  here, by which it is told as below; it is cleared within a day of the last that held it, and is in no team's copy.
 *
 *  Where more of one document goes (`again`), its earlier note keeps its day, and the new one has that of the day it goes.
 *  What a machine read stands between two notes that say so (`MACHINE_BEGINS`, `MACHINE_ENDS`), and `intake/text` reads
 *  it there as machine-read.
 *
 *  Asked for again, it changes nothing. Passages of several documents may go at once or one after another; of those that
 *  go at once, the act that the letter follows by `wayOfText` is the one that the tombstones state, that
 *  holders elsewhere are told and that other packages follow, and each is kept with its passage. Whoever may act on another document that holds the
 *  bytes of the file that went is told that they were removed elsewhere, on what ground and the day (`WITHHOLDING_ITEMS`),
 *  and never of this document; on the confidential ground nobody is. Told with them, and once, is whoever may act on one
 *  that holds a file that went from this document before on the confidential ground, since what goes now stood in that
 *  file too. It goes the way
 *  that the document went whose act is followed, whatever hold covers the letter: for good, or, while a litigation hold
 *  stands, with a locked copy of the letter as it was, which is found by that document. Before locks are registered a
 *  hold on the letter stops it, nothing is changed, and the caller asks again later. On a ground that no hold stops it
 *  is destroyed, and `expungedUnderHold` tells of it, or, once locks are registered, `removedWhileHeld` of `kernel/store`
 *  where it is unlawful to hold. The calling package has seen that the words given
 *  are the document's and hold nothing of what goes, and that each passage is of the document it names. To name another
 *  would destroy it by an act that was not its own. To name no passage, or to leave out one that went before, is a
 *  defect and throws. A published edition stays as it is. A file that waits outside
 *  the record with the bytes that went is told of by nobody here; of a document expunged whole
 *  `documentsGone` tells of one. For `slice/filings`, whose letters are filled from documents. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:tnxf4b — The removal of cited material is never silent
export const removePassage: (
  withholding: WithholdingActs,
  ctx: CallContext,
  going: PassageGoing,
) => Promise<
  Outcome<
    PassageRemoved,
    DocumentUnknown | NotASentLetter | NotExpunged | HoldInPlace | HoldUnknown | OverLimit | FilesUnavailable
  >
> = removePassageImpl;

/** Takes the handle, the call's context, a letter and an instant at which its file gave way, and answers what the reader of
 *  `kernel/passages` that it fills is to answer (`WentReader`): whether the call may be told, on a person or an
 *  organisation, that something read in that file went. Of what the act took, each passage of a document removed as
 *  confidential must be of one that the call could see, by what that one was limited to as it was removed; one act that
 *  took passages on a confidence and on another ground is so told to nobody who couldn't see the first. `false` where
 *  nothing is kept of that act, or where that document was limited and a purge has taken to whom, in a copy put back
 *  too; of one that was open all are told still. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const passageToldOf: (
  withholding: WithholdingActs,
  ctx: CallContext,
  document: Id<string>,
  until: Instant,
) => boolean = passageToldOfImpl;

/** Takes the handle, the call's context and a document, and answers whether its bytes are those that came: `null` where
 *  they are; else the digest and the size of the file that came, by which a copy that somebody shows can be told to be
 *  that very file, both `null` once they were forgotten (`forgetAsItCame`); each day on which a passage was removed, as
 *  `YYYY-MM-DD` by UTC; and `head`, the words that the copy begins with before the letter's own, one paragraph. It says
 *  nothing of what the passage was of. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const asItCame: (
  withholding: WithholdingActs,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<
  | ({ readonly removedOn: readonly string[]; readonly head: string } & (
      | { readonly came: Sha256Hex; readonly bytes: number }
      | { readonly came: null; readonly bytes: null }
    ))
  | null,
  DocumentUnknown
> = asItCameImpl;

/** No passage went from the document, so its file is the one that came, and nothing is kept of any other. */
export type NothingWent = "nothing_went";

/** Takes the handle, a call's context, the scheduler's or a member's own, and a document that a passage went from as from
 *  a letter sent, of which it turned out that nothing was sent, every entry of its sending being taken back; and keeps no
 *  plain digest of the file that came any longer, nor its size, nor what was attested of it. A mark under a secret of the
 *  team's copy stays, by which those bytes brought in again are answered as this document's and not kept, as before, and
 *  which no answer tells. The copy is made anew with the same words and days, its head without the digest: so all that
 *  was read in the copy goes and is read again, and what cites the document is flagged, as in `removePassage`. It is a
 *  consequence of the acts by which the passages went, on the ground and by the member of the first that no hold stops,
 *  and goes the way that that one's document did, as in `removePassage`. Nobody else is told.
 *  It answers the documents that may hold the passage still, as `PassageRemoved` does: a file cut from the letter, or a
 *  redacted copy of it, is a document of its own. The digest that such a one's receipt had of the letter goes in the same
 *  commit, by the letter's hold, and the receipt says that this file went, and the day (`SourceStated` of
 *  `kernel/provenance`).
 *
 *  Asked for again, it changes nothing. It is for good: a sending recorded anew brings no plain digest back, and whether a
 *  file that somebody shows is the one that came is then told by bringing it in. Further passages go as before. That
 *  nothing was sent is the calling package's to have seen: the reader of `registerSentLetters` goes on answering that the
 *  document holds a letter. For `slice/filings`. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetAsItCame: (
  withholding: WithholdingActs,
  ctx: CallContext,
  document: Id<string>,
) => Promise<
  Outcome<
    { readonly forgotten: "now" | "before"; readonly elsewhere: readonly InformationId[] },
    DocumentUnknown | NothingWent | HoldInPlace | HoldUnknown | OverLimit | FilesUnavailable
  >
> = forgetAsItCameImpl;

// ---- what was limited to named projects ----

/** What opening a document to the team, or sharing it with more projects, shows their members besides its bytes: */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type OpeningTells =
  /** who or where it came from, as the member stated it; told too where that isn't here, in a team's copy put back, since
   *  an opened part may bring it (`GiverNotCarried` of `kernel/provenance`), and so of `custody` and `note`; */
  | "giver"
  /** who brought it in; */
  | "receiver"
  /** who has held it; */
  | "custody"
  /** the words a stranger sent with it; */
  // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
  | "note"
  /** the name it came with; */
  | "name"
  /** the device it was made with or the setting it was obtained in; */
  | "setting"
  /** the signed accounts of its capture; */
  | "accounts"
  /** the reasons members gave for what they did with it: weighing it, setting it aside, declaring its origin, matching
   *  it with a posted copy, flagging or making a removal; */
  | "reasons"
  /** every release of its files from a scan hold, who gave it and with what reason; always named, since only
   *  `intake/file-safety` can tell whether there is one; */
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  | "releases"
  /** the archive it was cut from, its name and digest; */
  | "container"
  /** the files cut from it, which go with it. */
  | "files";

/** One document limited to projects: its id; the projects it is limited to that the call sees, and for its holder those
 *  too that anybody may learn of, since the holder shared it with them; who brought it in and when; who holds it, and
 *  so may share it (`shareWithProjects`), open it or hand it on (`handOver`), `null` once they have left the team, when
 *  nobody can; whether the caller may share or open it now; and what either tells. Nobody is told that there is a
 *  project they aren't shown. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type LimitedDocument = {
  readonly document: InformationId;
  readonly limitedTo: readonly Id<string>[];
  readonly receivedBy: Actor;
  readonly at: Instant;
  readonly holder: Actor | null;
  readonly mayOpen: boolean;
  readonly tells: readonly OpeningTells[];
};

/** Takes a document or `null` for all of them, whether only those that the caller holds are asked for, a position (or
 *  `null`) and a limit, and answers the documents still limited to projects that the caller may see, newest first. For
 *  one document the position isn't read. To anyone else none of them exists, here or in any count. Admitted to a member's session. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:wtjztg — The evidence stays shared, with named exceptions
export const limitedDocuments: Op<
  { readonly document: string | null; readonly mine: boolean; readonly after: string | null; readonly limit: number },
  CapturePage<LimitedDocument>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = limitedDocumentsImpl;

/** The document is open to the team. */
export type NotLimited = "not_limited";

/** The caller is not the member who holds it: the one who brought it in, or the one it was handed to since; or it is an
 *  archive, and they do not hold every limited document that a file of it is held as, or no longer see one. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type NotTheReceiver = "not_the_receiver";

/** The document, and all that would go with it, is limited to every project named already. */
export type SharedAlready = "shared_already";

/** Takes limited documents, 1 to 200 and none twice, projects, at least one and none twice, and a reason, and shares
 *  each with those projects besides the ones it is limited to: from then on their members see it as those of the first
 *  do, with all that `OpeningTells` names, and nobody else: not an administrator who reads a project without having
 *  joined it. It is kept from the assistant where any of its projects keeps its material from AI.
 *  An archive goes with every limited document that a file of it is held as, and any document with the limited redacted
 *  copies that the caller holds and sees, made from it or from such a file; a file or a copy named by itself goes alone.
 *  A part kept of a register's file goes by itself alone. Each keeps its own projects beside those named. A project named that a document has already is passed over; the
 *  answer names what was shared.
 *
 *  A project may be named that the call sees in full, or that is discoverable, whether or not the caller is in it
 *  (`ProjectFence`). For any other, a hidden one or an id of nothing alike, the whole is refused with
 *  `restriction_unseen` before any document is judged. That a project named is closed isn't told.
 *
 *  Who holds it stays as it is, and it is still limited: it goes to an outside company, or into a case, no more freely
 *  than before. No project is taken away again. Whoever saw it before isn't told of a project they don't see, nor are
 *  the new readers. What members made of it stays where it is, but a policy whose text was captured from it follows it
 *  (`substrate/norms`). Admitted to whom `openToTeam` is, in their session. Its rung is reasoned. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const shareWithProjects: Op<
  { readonly documents: readonly string[]; readonly projects: readonly string[]; readonly reason: string },
  readonly ItemOutcome<
    { readonly shared: readonly InformationId[] },
    DocumentUnknown | NotLimited | NotTheReceiver | SharedAlready
  >[],
  ArgumentsMalformed | NotASession | WordsMalformed | RestrictionMalformed | RestrictionUnseen,
  "authored"
> = shareWithProjectsImpl;

/** Takes documents, 1 to 200 and none twice, and a reason, and opens each to the whole team, an archive with every
 *  limited document that a file of it is held as, answering each by itself. It is opened too where the record holds the
 *  same bytes open elsewhere: both documents stand, and the later repeats the earlier (`digestsOf` of `intake/review`).
 *  Admitted to the member who holds it, in their session, and to nobody else: once they have left without handing it on
 *  (`handOver`), the members of its projects still read it and nobody opens it. An archive is not opened while another
 *  member holds a limited file of it, whose bytes would open with it, until that one opens the file or hands it back.
 *  Its rung is reasoned. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const openToTeam: Op<
  { readonly documents: readonly string[]; readonly reason: string },
  readonly ItemOutcome<{ readonly opened: readonly InformationId[] }, DocumentUnknown | NotLimited | NotTheReceiver>[],
  ArgumentsMalformed | NotASession | WordsMalformed,
  "authored"
> = openToTeamImpl;

/** The member named can't hold the document: it is the caller, or is no active member of the team, or has joined none
 *  of the projects that it, or something that would go with it, is limited to that the caller sees. What is limited to
 *  other projects than the rest is handed on first, by itself, to a member of those. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export type CannotHold = "cannot_hold";

/** Takes limited documents, 1 to 200 and none twice, another member of a project each is limited to, and a reason, and
 *  hands each to that member, who from then on stands in the caller's place: that member alone can share it with
 *  more projects, open it to the team, hand it on, or let it go to an outside security company. The files cut from it that the caller holds and sees go
 *  with it, those still to be cut included, and so do the limited redacted copies made from any of them. It answers
 *  each by itself, and the giver takes nothing back. Who brought it in stays as it is, and so does who may read it.
 *  Admitted to the member who holds it, in their session. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const handOver: Op<
  { readonly documents: readonly string[]; readonly to: Actor; readonly reason: string },
  readonly ItemOutcome<
    { readonly handed: readonly InformationId[] },
    DocumentUnknown | NotLimited | NotTheReceiver | CannotHold
  >[],
  ArgumentsMalformed | NotASession | WordsMalformed,
  "authored"
> = handOverImpl;

/** Takes the handle, and returns the reader `kernel/authority` asks before a member is deactivated: how many pieces of
 *  confidential material that member holds. An archive is one piece with the files cut from it that they hold. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const heldInConfidence: (withholding: WithholdingActs) => ConfidentialReader = heldInConfidenceImpl;

/** One piece of limited material that the caller holds and could share now: the document they would name to
 *  `shareWithProjects`; when it first arrived; and all that would go with it, itself first, each with every project it
 *  is limited to. */
export type PieceToShare = {
  readonly document: InformationId;
  readonly at: Instant;
  readonly goes: readonly { readonly document: InformationId; readonly limitedTo: readonly Id<string>[] }[];
};

/** Takes the handle and the context of a member's own call, and returns the limited material that they hold and could
 *  share now, what goes along with another piece being no piece of its own; nothing for any other call. Internal: the
 *  projects are named whole, a hidden one the caller is not in among them, so whoever asks tells them to nobody. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
export const heldToShare: (withholding: WithholdingActs, ctx: CallContext) => readonly PieceToShare[] = heldToShareImpl;

/** Takes the handle, the call's context, a position (or `null`) and a limit, and answers a page of the documents limited
 *  now that the call may see, whoever holds them, the last to enter first. For a package that looks through what is
 *  limited, by the scheduler's own context. Internal. */
export const limitedHeld: (
  withholding: WithholdingActs,
  ctx: CallContext,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<InformationId>, PositionMalformed> = limitedHeldImpl;

/** Takes the handle, and returns the reader `slice/project-journal` asks before a member leaves a project
 *  (`registerConfidential`): how many pieces of the material limited to that project the member holds, counted alike. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const heldInProject: (withholding: WithholdingActs) => (project: Id<string>, member: Actor) => number =
  heldInProjectImpl;

/** Whether the caller could open a limited document to the team now, and whom to ask who can: the member who holds it,
 *  or, for whoever holds an archive a file of which they do not, the member who holds that; or `nobody` once that one
 *  has left the team, or where it is a file that the caller may not see. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export type MayOpen = { readonly caller: boolean; readonly ask: Actor | "nobody" };

/** Takes the handle, the call's context and a document, and returns who may open it, or `null` where it is open; or
 *  refuses. A file cut from an archive is judged as the document it is. For `intake/file-safety`, which sends limited
 *  material to an outside company only as that member asks. */
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const whoMayOpen: (
  withholding: WithholdingActs,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<MayOpen | null, DocumentUnknown> = whoMayOpenImpl;

/** A document named is limited to projects already; the items name it. */
export type LimitedAlready = "limited_already";

/** Another member brought in as well a document named, or a file or a redacted copy that would be limited with it, or
 *  another document that one of these was cut or made from; the items name it. Where that can't be told, as of an
 *  archive that the caller may not see or that is held no more, or of an expunged original, it is `RestsElsewhere`. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type BroughtByAnother = "brought_by_another";

/** Something outside those projects may rest on a document named, on a file cut from it or on a redacted copy made from
 *  any of them. It is said alike whether the member sees what rests on it, doesn't, or it can't be told: the items name
 *  only what they see, and see to be outside those projects, and where they name nothing, nothing more is said. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export type RestsElsewhere = "rests_elsewhere";

/** Takes documents that are open to the team, 1 to 200 and none twice, projects and a reason, and limits them all to
 *  the members of those projects, or none: each with every file cut from it and every open redacted copy made from any
 *  of them, whoever made the copy, all of which the caller then holds. A copy that is limited already stays as it is.
 *  To anyone else they are from then on as documents not held, and what was made of them follows by the record's feed.
 *
 *  Refused where one of them, or what it was cut or made from, was published (`PublicNotLimited` of `intake/capture`)
 *  or was brought in by another member too (`BroughtByAnother`); where one, a file or a copy included, is another
 *  member's to hold since it was handed on (`NotTheReceiver`); where the team holds its bytes openly in a document that
 *  is none of them, whose readers would lose nothing (`HeldOpenly` of `intake/capture`); and while something outside
 *  those projects rests on one: a bundle of the record that cites it by an edge, a hidden project's included, but no
 *  link that a captured page carries, a part kept of it as of a public register's file (`admitRegisterPart` of
 *  `intake/gathering`) that others see, or what `registerRestingReader`'s readers name. The answer says that others may
 *  already have read what was limited, for the screen to say so. Admitted to the member who brought it in, or the one
 *  it was handed to since, in their session. Whoever a fetch presented as counts here as the one who brought it in, and
 *  is told that it is public. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const limitToProjects: Op<
  { readonly documents: readonly string[]; readonly projects: readonly string[]; readonly reason: string },
  { readonly limited: readonly InformationId[]; readonly othersMayHaveRead: true },
  | ArgumentsMalformed
  | NotASession
  | WordsMalformed
  | DocumentUnknown
  | LimitedAlready
  | NotTheReceiver
  | LimitRefused
  | BroughtByAnother
  | HeldOpenly
  | RestsElsewhere,
  "authored"
> = limitToProjectsImpl;

/** Takes documents, the projects they are to be limited to and every project there is, and answers the ids of what of
 *  one package's own rests on any of them and is seen by somebody who sees none of those projects: a norm whose text
 *  one of them states, a published case that carries one; and, where the package keeps facts drawn from documents, of
 *  what cites a fact that goes with one (`kernel/passages`' `restingOutside`, for which every project is given); or
 *  `null` when that can't be told. An edge of the record to the document itself needs no saying here. It is asked in
 *  the transaction that limits them, before they are limited, and awaits nothing; a throw reads as `null`. It judges no
 *  sight: this package names to the member only what they see.
 *
 *  A reader whose package can tell that something of its own rests on a document no more only once it has written so
 *  carries `look`, which writes it. It is asked as the reader is, with no transaction open, where nothing but what
 *  rests on the documents stood in the way of a limiting, and what rests on them is then judged once more. It answers
 *  nothing and awaits nothing, and after a throw the refusal stands. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type RestingReader = RestsOnDocuments & {
  readonly look?: (...asked: Parameters<RestsOnDocuments>) => void;
};

/** The package's reader of what rests on a document is already registered. */
export type RestingReaderRegistered = "resting_reader_registered";

/** The package is not one of `WithholdingStart.resting`. */
export type RestingReaderUnexpected = "resting_reader_unexpected";

/** Takes the handle, a package's name and the reader that package offers, and registers it; there is one for each.
 *  While any package named in `WithholdingStart.resting` has registered none, whether something rests on a document
 *  can't be told, and nothing is limited once it was open (`RestsElsewhere`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const registerRestingReader: (
  withholding: WithholdingActs,
  owner: PackageName,
  reader: RestingReader,
) => Outcome<true, RestingReaderRegistered | RestingReaderUnexpected> = registerRestingReaderImpl;

// ---- redaction ----

/** Where a removal is: a passage of the text by its extent, or the characters `[from, to)` of it; an area from the top
 *  left of a page or a picture as it is shown, in a picture's pixels or in points of a page, 72 to the inch; a whole
 *  page, from zero; or one of the file's own hidden fields. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type RemovalPlace =
  | {
      readonly at: "extent";
      readonly extent: JsonValue;
      readonly chars?: readonly [from: number, to: number];
    }
  | {
      readonly at: "area";
      readonly page: number;
      readonly box: readonly [number, number, number, number];
    }
  | { readonly at: "page"; readonly page: number }
  | { readonly at: "metadata"; readonly field: string };

/** One removal: where, its class, and why in the member's words. The reason and the class are told to readers of the
 *  copy, so neither ever holds what was removed. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export type Removal = { readonly place: RemovalPlace; readonly class: RemovalClass; readonly reason: string };

/** Why a redacted copy cannot be made here. The member may bring one they made. */
export type RedactorCode =
  /** The runtime has no redactor, or it does not redact files of this kind. */
  | "kind_not_redacted"
  /** A place named is not in the file. */
  | "place_unknown"
  /** The file could not be read, or is over what the redactor takes. */
  | "file_unreadable"
  /** What was to be removed could still be found in the copy, by reading the copy again, and none was kept. */
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  | "removal_unproven"
  /** A passage to be removed, or an address, a number or a name in it that counts by itself (`found/redaction`), also
   *  stands elsewhere where a reader sees it, and was neither covered there too nor said to stay. What stands, and
   *  where, is told by `redactionsOf`. */
  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  | "still_shown";

/** What the redactor says of a copy it made, for the member who looks at it, as `found/redaction` states each: what
 *  the copy leaves out that nobody marked; which removals had words that were not looked for in the rest of it, and of which its
 *  page still shows, or may, how wide the words were (`followed`; of a copy of a PDF made before that was told, each
 *  place of words); where something of a removed passage still shows, which the member said stays, or that is too short or too common a word
 *  to stop the copy; and where it may show words that could not be read, so that a
 *  person must look; the last two each by its extent. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export type CopyTold = Pick<Redacted, "leftOut" | "unsought" | "followed"> & {
  readonly stillShown: readonly JsonValue[];
  readonly unread: readonly JsonValue[];
};

/** Makes a redacted copy: takes the original, which the member sees, with its digest and media type, its bytes by range, the removals, and
 *  the keys of the words that the member said stay where they stand elsewhere, and returns a new file from which that data is gone, from its text, its hidden
 *  parts and its earlier saved states, and not merely covered, with what is to be told of it; or refuses, saying what
 *  the refusal rests on, which removal it concerns, and what of a removed passage still shows, and where: no copy is made until the member covered
 *  each such place too or said of those words that they stay, which an address, a telephone number or a mail address
 *  covered as `home_address` or `contact` can't in a document that wasn't public, nor such a passage as a whole, unless
 *  the address or number is within a page taken out whole or a passage of more than forty words. It reads its own copy
 *  back before it answers. Given by the composition root, from `found/redaction`. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type Redactor = (
  original: {
    readonly document: Id<string>;
    readonly sha256: Sha256Hex;
    readonly mediaType: string | null;
    readonly bytes: number;
  },
  read: (offset: number, length: number) => Promise<Uint8Array | null>,
  removals: readonly Removal[],
  stays: readonly string[],
) => Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly mediaType: string } & CopyTold,
    RedactorCode,
    Pick<RedactRefusal, "detail" | "place" | "stands"> & { readonly shownAt: readonly JsonValue[] }
  >
>;

/** The names that the formats themselves give a file's hidden fields: a PDF's, an office file's, an OpenDocument file's
 *  and a picture's, each as its file has it. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const HIDDEN_FIELDS: readonly string[] = HIDDEN_FIELDSImpl;

/** Takes a document and a place, and answers whether the place certainly lies outside it, or has a name in it that is
 *  none of the document's; `false` where that can't be told. It applies no sight: whoever asks has judged that. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type PlaceJudge = (document: Id<string>, place: Extent) => boolean;

/** Takes the handle and that judge, which `intake/text` offers, and registers it, once: a second throws. Until it is, no
 *  place is held to its document here. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export const registerPlaceJudge: (withholding: WithholdingActs, judge: PlaceJudge) => void = registerPlaceJudgeImpl;

/** Takes a document, places that may need redacting, 1 to 1,000, each with its class and why, all of them together at
 *  most 500,000 bytes as JSON in UTF-8, and flags them as candidates, for a member to look at: nothing is removed. A
 *  place that a member flagged, or this caller, is flagged once while it stands, and `flagged` counts what is new. No
 *  machine brings up again a flagged place that a member covered, nor, for the same class, one that they passed over.
 *  One that another run flagged is flagged anew, since not everybody is told of that (`redactionsOf`). A machine may
 *  leave a reason empty, and a member never does: another is refused `words_malformed`. An `extent` is held as
 *  `readExtent` of `found/passages` reads it, and what it can't read is refused; so is, all of it, a flagging with one
 *  that lies outside the document (`PlaceJudge`), `arguments_malformed`. A machine names a hidden field by one of the
 *  names that the formats give theirs (`HIDDEN_FIELDS`): any other is refused `arguments_malformed`, for it could hold
 *  words of the machine's. A member may name any, as an office file's own. Admitted to a member's session and to the
 *  assistant. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const flagForRedaction: Op<
  { readonly document: string; readonly removals: readonly Removal[] },
  { readonly flagged: number },
  ArgumentsMalformed | DocumentUnknown | DocumentNotInUse | WordsMalformed,
  "propose"
> = flagForRedactionImpl;

/** Where a machine's own words stand in a place it flags, each place being a proposal (`FreeWords` of `kernel/work`): its
 *  reason. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const FLAG_FREE_WORDS: FreeWords = FLAG_FREE_WORDSImpl;

/** A redaction's id. */
export type RedactionId = Branded<string, "RedactionId">;

/** A redaction as it stands: its document, seen by whoever sees that; its removals; whether the copy was made here or
 *  by the member; what the redactor says of it, `null` for a member's own; the copy's digest and size, and why it is
 *  out of use, `null` where it is not; who made it and when; and, once approved, by whom, and the copy's own document.
 *  It is left out whole for a reader who may not see that document, and once that is gone. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export type Redaction = {
  readonly redaction: RedactionId;
  readonly document: InformationId;
  readonly removals: readonly Removal[];
  readonly made: "here" | "by_member";
  readonly told: CopyTold | null;
  readonly copy: Sha256Hex;
  readonly bytes: number;
  readonly heldFrom: HeldFrom | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly approved: { readonly by: Actor; readonly at: Instant; readonly document: InformationId } | null;
};

/** A copy that could not be made: when it was asked for; why; what that rests on, as `found/redaction` says; the index
 *  of the removal it concerns, `null` for none; and each place where something of a passage to be removed still stands,
 *  by its extent, with what stands there (`StillStands` of `found/redaction`), for the member to mark too or to say that it
 *  stays. So it holds words of the file: it is told to that member alone while they see the document, never leaves the
 *  team, and goes with the document, with a passage that goes from it, and with their next try. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
export type CopyRefused = {
  readonly at: Instant;
  readonly why: RedactorCode;
  readonly detail: RedactRefusal["detail"];
  readonly place: RedactRefusal["place"];
  readonly shownAt: readonly JsonValue[];
  readonly stands: readonly StillStands[];
};

/** A place flagged to be covered, as it is told: with its class and why; or its place alone, `class` `null` and no reason.
 *  That says to look at it again before the document goes out: the assistant flagged it after it had read something kept
 *  from the caller, and of what kind it is isn't told, since that alone could tell who somebody is. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type FlaggedPlace = Removal | (Pick<Removal, "place"> & { readonly class: null; readonly reason: "" });

/** Takes a document, and answers the places flagged on it that no member has taken up or passed over, whether each was
 *  flagged by the assistant; its redactions, newest first; and why the redactor refused the caller's own last try to
 *  have a copy made here, `null` where it did not, whatever else that try ended in. Of a place that the assistant
 *  flagged a caller who holds contribute is told the place alone where something is kept from them that its run had
 *  read, until they pass it over, and again once one of a further class is kept from them there, and nobody else
 *  anything; nor is anybody of one of a run over what they don't see. Its reason is empty where it gave none, and once
 *  something it had read is gone, and which of the two isn't told. Each place is told once, whoever flagged it too, by
 *  a flag whose class is told where there is one. Admitted to a member's session. */
// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const redactionsOf: Op<
  { readonly document: string },
  {
    readonly candidates: readonly (FlaggedPlace & { readonly candidate: number; readonly byAssistant: boolean })[];
    readonly redactions: readonly Redaction[];
    readonly refused: CopyRefused | null;
  },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = redactionsOfImpl;

/** Takes a flagged document and candidates a member looked at and will not redact, 1 to 1,000, and passes them over,
 *  whoever flagged the same places too for the same class. A flag there of a class that the member wasn't shown stands
 *  for whoever is told of it, and they are told of it next: with its class where they may be, and else by its place alone.
 *  Of a place told alone passing over ends no flag: it isn't told them so again for the classes kept from them there.
 *  `passed` counts those that the member is told of. Admitted to a session of a member who holds contribute. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const passOverCandidates: Op<
  { readonly document: string; readonly candidates: readonly number[] },
  { readonly passed: number },
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown,
  "authored"
> = passOverCandidatesImpl;

/** The copy is the original's own bytes. */
export type CopyUnchanged = "copy_unchanged";

/** Takes a document, its removals, 1 to 1,000 and together at most 500,000 bytes as JSON in UTF-8, and how the copy is
 *  made, and carries the redaction out, answering it for the member to look at: here, by the redactor, with the
 *  keys of the words, at most 1,000, that the member says stay where they stand elsewhere too (`CopyRefused.stands`); or by the member, who brings under an upload of theirs a copy they
 *  made with a tool of their own, and says what it removes. The copy waits, is no document yet, is judged for safety as
 *  any file is, and is then seen by whoever sees the original; an upload taken so is spent. A copy over its kind's
 *  limit is refused, however it is made, and an upload that is one is dropped. Nothing happens to the original. An
 *  `extent` of a removal is held as `readExtent` of `found/passages` reads it; of a copy that the member brings, one
 *  that it can't read, or that lies outside the document (`PlaceJudge`), is refused.
 *  Admitted to a session of a member who holds contribute. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
export const redactDocument: Op<
  {
    readonly document: string;
    readonly removals: readonly Removal[];
    readonly copy:
      | { readonly made: "here"; readonly stays: readonly string[] }
      | { readonly made: "by_member"; readonly upload: string };
  },
  Redaction,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | DocumentNotInUse
  | NothingCaptured
  | WordsMalformed
  | RedactorCode
  | UploadUnknown
  | UploadIncomplete
  | DigestMismatch
  | OverLimit
  | CopyUnchanged
  | FilesUnavailable,
  "authored"
> = redactDocumentImpl;

/** The redaction is not held, or the caller may not see it. */
export type RedactionUnknown = "redaction_unknown";

/** The copy is out of use: not judged for safety yet, or found unsafe. Nobody could have looked at it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export type CopyNotInUse = "copy_not_in_use";

/** The redaction was approved already. */
export type RedactionApproved = "redaction_approved";

/** Takes a redaction, whether the copy opens to the whole team or stays limited as the original is, and a reason, and
 *  approves it. It is refused until the copy is in use, so that the member has seen what they approve. The copy becomes
 *  a document of its own at `collected`, released like any other, with the original's letter and weighing. Its
 *  provenance states the original's digest, who made it and what was removed, by class and reason, with what else the
 *  copy leaves out (`HeldDocument.redacted` of `intake/review`), and tells nothing else of an original its reader may
 *  not see: not the giver, the custody, the note, the name, who put the letter on it or, of one that is limited, who
 *  weighed it and what it was captured for: the weighing is then the approving member's, unless no member had weighed
 *  the original.
 *
 *  The original stays as it is, seen by whoever could already see it; what may not be held at all is expunged
 *  (`expungeDocument`). The copy is filed by the one act of `intake/capture`, `fileDocument`, in the transaction that
 *  approves it. Opening a copy of limited material is refused to whoever could not open the material (`openToTeam`),
 *  and a copy that is to stay limited is refused where the team already holds the same bytes openly (`HeldOpenly` of
 *  `intake/capture`), and any copy as `LetterAsSent` there says. It is refused with `document_unknown` to a caller who sees the original but from whom every
 *  arrival of it is kept, as those of a file cut from an archive that is kept from them, since the copy's receipt rests
 *  on one; whoever sees one may approve it. The same member may redact and approve. Admitted to a session of a member who holds contribute;
 *  its rung is reasoned, and it is never undone. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:xq84nv — Unredacted originals need no restricted tier of their own
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const approveRedaction: Op<
  { readonly redaction: string; readonly copyTo: "team" | "as_original"; readonly reason: string },
  Redaction,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | RedactionUnknown
  | DocumentUnknown
  | RedactionApproved
  | CopyNotInUse
  | NotTheReceiver
  | HeldOpenly
  | LetterAsSent
  | FilesUnavailable
  | WordsMalformed,
  "authored"
> = approveRedactionImpl;

// ---- expunging ----

/** What an expunging removed: the document; the ground; whether a litigation hold covered it or could not be asked,
 *  which the act records; the documents cut from it that the caller may see, each of which still states what it was cut
 *  from until it is expunged itself; and the documents the caller may see that hold its bytes still: one of the same
 *  bytes, an archive it was cut from, or a page it is a part of; and, on any ground but the confidential, so of each
 *  file that gave way in it before (`removePassage`) of which nobody was told. That others hold them is not told here; whom it is
 *  told is said by `WITHHOLDING_ITEMS`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type DocumentExpunged = {
  readonly expunged: InformationId;
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly cutFrom: readonly InformationId[];
  readonly stillHeld: readonly InformationId[];
};

/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";

/** Takes a document, a ground and a reason, and removes the document: its bytes, its parts, its name, its history, its
 *  receipts, its links and what was derived from it, leaving that it was done, on what ground, by whom and when. Beside
 *  that, and only while a document or a file that waits still holds the bytes, it is kept which projects the document
 *  was limited to and, for such files or an archive that holds them, the digests: by them it is judged who is told, no
 *  screen shows them, and they are cleared once nothing holds the bytes (`documentsGone`). On any ground but the
 *  confidential it is kept for good which published editions and docket entries carried the bytes then
 *  (`registerPublishedReader`), as `PublishedPlace` says. Whatever cites it is flagged. The bytes are gone from the
 *  store within the consumer's next run, unless another document holds them still, or a file of the same bytes waits
 *  outside the record or is being brought in just then; the page as it looked goes from there by then too
 *  (`forgetReviewed` of `intake/review`). The caller is told of the documents they may see, and `WITHHOLDING_ITEMS` and
 *  `intake/inbox` tell whoever may act on the rest, as far as the ground allows. All of it goes in one transaction
 *  with what every other package keeps of the document (`registerDocumentForgetter`); a throw by any undoes it whole.
 *  Where it came signed in, what the member's browser remembers of each place that it or its parts were asked for
 *  through is forgotten, and the member signs in there again. The reason is kept for good, so it never holds what was
 *  removed. The document's id and those of its arrivals (`arrivalNamed` of `intake/capture`), its looks in the log and
 *  past published editions stay. Each document made from it stays too, and still states what it was made from
 *  (`Arrived.from` of `intake/capture`), its letter by that and, of a file cut from it, whether it was a redacted copy
 *  the team made (`Arrived.fromCopy`).
 *
 *  The litigation hold is asked of the document through `kernel/store`'s `askHold`. The confidential ground is
 *  refused under one that covers it and that all who see it may see, and while the hold cannot be asked; under any other
 *  it goes, and a locked copy stays. The other three proceed, recording the hold, or that it
 *  could not be asked, a lawful demand only where its kind is one an active profile lists; on the ground that the
 *  material is unlawful to hold, whoever placed the hold and the administrators are told. Admitted to a session of a
 *  member who holds contribute and may see the document. Its rung is terminal, and it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:00hq97 — Lawful but confidential material found on examination may be redacted or expunged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export const expungeDocument: Op<
  { readonly document: string; readonly ground: ExpungeGround; readonly reason: string },
  DocumentExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeDocumentImpl;

/** That a document was removed for good, for a call that could see it as it went: the document; when; and the act, by
 *  whom and on what kind of ground, or `null` where the record has the removal and not its act, so that neither is
 *  guessed. It names no order and no demand, and says nothing of a hold, of the reason, or of what the document was
 *  called or limited to. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type RemovalTold = {
  readonly document: Id<string>;
  readonly at: Instant;
  readonly act: { readonly by: Actor; readonly ground: ExpungeGround["ground"] } | null;
};

/** Takes a document's id, and answers that it was removed for good, when, and by which act, to a call that could see it
 *  as it went, by the projects it was limited to then and the call's sight now (`expungedSeen` of `kernel/record`). So
 *  a member who came later is told of one that was open, or limited to a project they are in now. To any other call, and
 *  for an id that is held, was purged, is of anything but a document or never was, it refuses alike. In a team's copy
 *  put back it answers the same of a document removed before the copy; one that the copy still holds was not removed
 *  there. Admitted to a member's session. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const removalTold: Op<
  { readonly document: string },
  RemovalTold,
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = removalToldImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made while
 *  a litigation hold covered the document, or could not be asked, one for each act though its tombstones are many, and
 *  each passage taken so out of a document that stays (`removePassage`), and each time that a machine's reasons for
 *  places flagged on one that stays went so, both told as that document's, for
 *  the package that keeps the holds, which alone can tell the hold's placer and the administrators. Internal: it
 *  applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungedUnderHold: (
  withholding: WithholdingActs,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: CaptureFeedPosition;
    readonly document: InformationId;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: CaptureFeedPosition | null;
} = expungedUnderHoldImpl;

/** Something that a kept text gives the words of and that was removed for good: by its id; when; by which act, `null`
 *  where nothing tells its ground; and whether all of it went, as a document does, or a part of what bears the id, as a
 *  version of a question. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type QuotedGone = {
  readonly of: Id<string>;
  readonly at: Instant;
  readonly act: { readonly ground: ExpungeGround; readonly by: Actor } | null;
  readonly isWhole: boolean;
};
/** Takes a store handle of any scope, everything that a kept text quotes and that was removed for good, and whether that
 *  is known to be all, and says what becomes of the text. Every package whose text quotes several things asks here and
 *  judges nothing by itself. It is `destroyed`, by which act, where one of them went on a ground that no litigation hold
 *  stops, or proved unlawful to hold since. Else it `follows` one of them, as `askHoldOf` of `kernel/store` takes it: the
 *  first that is locked; where all are told and none is, the first that isn't known to have gone for good while a hold
 *  stood, and where all are, the first. Where none is known to be locked, and of any it can't be told how it went, or
 *  whether it is all, it follows nothing, and the asker has it follow an id of its own, so that it is locked while a hold
 *  stands. With nothing given and all known nothing went, which the asker tells by itself.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8ghvb1 — Undetermined is a first-class answer
export const wayOfText: (
  store: PackageStore,
  gone: readonly QuotedGone[],
  isAll: boolean,
) => { readonly destroyed: NonNullable<QuotedGone["act"]> | null; readonly follows: QuotedGone | null } = wayOfTextImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns every document expunged,
 *  in order: on what ground, by whom and when; and what is kept of it while its bytes are still held elsewhere, `null`
 *  once they are not: the projects it was limited to then, `null` where it was open, by which it is judged who could
 *  see it; and the digest of each file that waits outside the record yet (`waitingFiles` of `intake/capture`) and waited
 *  then, of the same bytes or of a file that gave way in the document before (`removePassage`) of which nobody was told,
 *  none where only documents held them as it was removed, so that nothing tells of a file of the same bytes that
 *  comes to wait later. In a team's copy put back it is `null` for each document removed before: no copy carries whom a
 *  removed document was limited to, that bytes removed as confidential are held elsewhere, or a file that waited;
 *  whoever holds bytes removed on any ground but the confidential is told all the same (`WITHHOLDING_ITEMS`).
 *
 *  `stillHeld` is the documents that held its bytes too as it was removed and hold them yet, counted as `holdersOf` of
 *  `intake/capture` counts them: one of the same bytes, an archive it was cut from, or a page it is a part of. It is
 *  judged as the feed is read, and nothing is told again when one of them goes, but that one's own removal. A redacted
 *  copy that waited then is told of by its original, and once it is approved by the document it is. One that brought
 *  the bytes in later is not among them. It is empty where none does. Of a removal on the confidential ground it is
 *  always `null`, here as in a team's copy put back, whether anything holds the bytes or not: of `null` nobody is told
 *  anything, and whoever could see the removed document hears of one that holds its bytes yet by `WITHHOLDING_ITEMS`
 *  alone. Of a removal on another ground a copy put back answers it as before. Whoever reads it tells of such a
 *  document only to those who may see that document, and of the other nothing but the ground and when.
 *
 *  `publishedIn` is the places in public that carried its bytes as it was removed, whether it was published itself or
 *  the same bytes were, brought in at another time as another document that may be gone long since. It is empty where
 *  none did, where the document held no bytes, and where it was removed before there was a reader to ask
 *  (`registerPublishedReader`). It is kept with the removal and answers the same ever after, in a team's copy put back
 *  too: whether a place stands yet is the reader's to ask. Each names the very file there (`PublishedPlace`), which may
 *  be destroyed alone. No digest is kept here; what the published record states of such a file, its path in an edition
 *  among it, is public whatever is kept here. It is of the document's own bytes alone: of a page's parts nothing is
 *  asked; and a place that carries only an archive the document was cut from, or a covered copy made from it, is not
 *  among them. Of a removal on the confidential ground it is always `null`, whether anything carried the bytes or not.
 *  Whoever reads it tells the owners of such a case the place, the ground and when, and nothing else of the document
 *  removed.
 *
 *  Whether a document is a home of the bytes still is `kernel/provenance`'s to say, by the numbers its
 *  `expungeDocument` answered at the removal (`DocumentExpunged.removals`, read by `removalHolders`). It is for
 *  `intake/inbox`, whose item that brought the document in gives up what its sender sent, and which tells whoever may
 *  act on an item that still holds the bytes; for `intake/sources`, which removes what was said to show the document
 *  genuine; and for the packages that must tell where else what was removed still
 *  stands, as in a published case. Each removal leaves the alarm at hand once its opener has armed it, so a reader's
 *  consumer that asks this feed for its wake is run then. Internal: it applies no sight. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const documentsGone: (
  withholding: WithholdingActs,
  after: CaptureFeedPosition | null,
  limit: number,
) => {
  readonly gone: readonly {
    readonly position: CaptureFeedPosition;
    readonly document: InformationId;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
    readonly remains: {
      readonly limitedTo: readonly Id<string>[] | null;
      readonly waits: readonly Sha256Hex[];
    } | null;
    readonly stillHeld: readonly InformationId[] | null;
    readonly publishedIn: readonly PublishedPlace[] | null;
  }[];
  readonly next: CaptureFeedPosition | null;
} = documentsGoneImpl;

/** One place in public that carries a file: a document of a case's edition, or an entry of its docket, by its captured
 *  copy. Each is what an owner can have destroyed alone, the edition or the entry staying. So a document of an edition
 *  is named by the edition's number and the path at which the edition's own manifest lists it, which is public and
 *  stays; and an entry, which carries one copy, by its number. A document that an edition lists at two paths is two
 *  places. An archive of an edition's files, which its manifest doesn't list, is none. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type PublishedPlace =
  | { readonly case: Id<"CASE">; readonly edition: number; readonly path: string }
  | { readonly case: Id<"CASE">; readonly entry: number };

/** Takes the digest of a document's own bytes as the document is removed, and answers each place in public that carries
 *  those bytes then, each once. It is asked in the transaction that removes the
 *  document, before anything of it goes, and never of a removal on the confidential ground. It awaits nothing, writes
 *  nothing and keeps nothing of the digest; a throw undoes the whole removal. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type PublishedReader = (capture: Sha256Hex) => readonly PublishedPlace[];

/** A reader of what is published is already registered. */
export type PublishedReaderRegistered = "published_reader_registered";

/** Takes the handle and the reader the package that keeps the published files offers (`slice/publication`, from its
 *  `placesCarrying`), and registers it; there is one. Until it is, nothing is asked, and `documentsGone` names no place
 *  of what is removed. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const registerPublishedReader: (
  withholding: WithholdingActs,
  reader: PublishedReader,
) => Outcome<true, PublishedReaderRegistered> = registerPublishedReaderImpl;

/** Removes what one package holds of a document, given the open transaction, which it joins, the document, the ground
 *  of the removal, the member whose act it is, and what the litigation hold's check answered of the document, by which
 *  the package leaves its own tombstones (`kernel/store`'s `expunge`). It awaits nothing; a throw undoes the whole
 *  removal. It is asked too of a document that stays, whose file gives way to a copy without a passage
 *  (`removePassage`), and `goes` then says `file`: all that was read or made of the file goes, and nothing else, such as
 *  how the document was found or what a member said of it; and the copy then arrives as a file of the same document. One
 *  that keeps nothing read of a file isn't asked then (`WithholdingStart.namesAlone`). What the document was is still answered while it is called (`documentFacts`, `arrivalNamed` of
 *  `intake/capture`). */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type DocumentForgetter = (
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
  goes: "document" | "file",
) => void;

/** The package's forgetter is already registered. */
export type DocumentForgetterRegistered = "document_forgetter_registered";

/** The package is not one of `WithholdingStart.forgetters`. */
export type DocumentForgetterUnexpected = "document_forgetter_unexpected";

/** Takes the handle, a package's name and what that package offers to remove all it holds of a document:
 *  `intake/file-safety` its notes, views and copies, `intake/text` the text and its place in the index, and
 *  whichever packages of the corpus above them keep any of it. A package of another scope can't join the transaction
 *  and registers none: it answers nobody of a document held no more, and removes what it kept by `documentsGone`. There
 *  is one for each package. All are called in the transaction that expunges a document, in the order of
 *  `WithholdingStart.forgetters`, before `intake/gathering`, `intake/review`, `intake/attestations` and, last,
 *  `intake/capture` let go of it, so that nothing outlives what it was drawn from. While any package named there has
 *  registered none, no document is removed: the act throws. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerDocumentForgetter: (
  withholding: WithholdingActs,
  owner: PackageName,
  forget: DocumentForgetter,
) => Outcome<true, DocumentForgetterRegistered | DocumentForgetterUnexpected> = registerDocumentForgetterImpl;

// ---- for the packages above ----

/** The address a paid result is to be kept under is not the captured one cut back: it is of another host, or its path
 *  is not where the captured one's begins, or something follows its path; or one was given where there is nothing to
 *  cut, the arrival being of no address or no service being named for it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressNotCut = "address_not_cut";

/** The address kept of a paid result: the shorter one, `null` for an arrival of none; and whether the longer one still
 *  stands whole in the record, by an arrival that is no paid result (`cutPaidAddress`), so that the member is told. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type AddressKept = { readonly address: string | null; readonly wholeElsewhere: boolean };

/** Takes the handle, the open transaction in which the package that keeps paid marks records one, which it joins, what
 *  the litigation hold's check answered of the whole store (`kernel/store`'s `askHold`), the context of the member's
 *  own call, a document, the instant of their own arrival of it, and the shorter address the member cut it back to
 *  (`null` for the captured address as far as its path ends), and keeps the address so from then on, answering it; or
 *  refuses, writing nothing. Given again with one shorter still, it cuts further; nothing brings back what was cut. An
 *  arrival the document does not have is a defect and throws. Once that transaction has committed its opener calls
 *  `armCapture` of `intake/capture`.
 *
 *  What followed is destroyed, as confidential, in every place that kept that very address: the address of each arrival
 *  of it and of its versions, the requests of it, what was observed of each fetch (`Transport` of `intake/capture`), a
 *  name taken from it, the receipts of each document and of each cut from it (`kernel/provenance`'s
 *  `cutReceiptAddress`, given each arrival reached), the addresses beside it (`adjacentFrontier` of `intake/review`), a
 *  reason given with a flagged place, a removal, an approval or a match (`cutReviewed` of `intake/review`) that is the
 *  address and nothing more, and what
 *  `intake/attestations` (its `cutAddress`, which reaches `intake/fetch` and `intake/member-sign-ins`) and the log of
 *  looks (`slice/looks`' `cutLookAddress`) hold under it. So it is not for this arrival alone, but for each other of
 *  that address, in this document or another, that is the same member's, or came signed in, or of which that cannot be
 *  told. Only one that is not the member's, was not signed in and is not marked keeps it whole, being public; then
 *  fetch and the log, which keep an address and not whose it was, keep it too, and `wholeElsewhere` says so. A
 *  reason for a weighing, a release or a retirement, or for limiting, opening, handing on or removing a document stays
 *  as it was given, which is why one that begins with an address, or is one in any spelling of a document that the call
 *  may see, is refused (`words_malformed`). So are, from then on, words given with such a document that begin with its
 *  shorter address and go on (`addressSaid` of `intake/capture`): no later cut would reach them. The captured bytes are never touched, so words that stand in the page itself stay,
 *  and so does what left before in an export or a published case.
 *
 *  A request of an address so cut asks the source nothing more, since what is left names another page: parts still to
 *  be fetched read as not held (`address_cut_back`), a rendering or a login it waited for is given up, what needs
 *  nothing of the source goes on, and one that brought nothing in yet ends `withdrawn`. A document that stands whole at
 *  another address too keeps what it has by that: the parts that a request of that address still brings in, that
 *  request itself, and its place in the folder of that address.
 *
 *  It is no expunging, whose grounds are not asked, but destroys as one does: while any litigation hold stands in the
 *  team, a locked copy of what it takes stays, since the words kept with a look belong to no document a hold could be
 *  asked of; and where none can be asked about, it is refused. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const cutPaidAddress: (
  withholding: WithholdingActs,
  tx: Transaction,
  hold: HoldAnswer,
  ctx: CallContext,
  document: Id<string>,
  arrived: Instant,
  keep: string | null,
) => Outcome<AddressKept, DocumentUnknown | NotTheCapturer | AddressNotCut | HoldInPlace | HoldUnknown> =
  cutPaidAddressImpl;

// ---- what members are told ----

/** What an item about bytes removed elsewhere says: that the same bytes were removed elsewhere, as unlawful to hold, as
 *  confidential, or because an order or a demand required it; each with the day of the removal, `on`, as `YYYY-MM-DD`
 *  by UTC. */
export type BytesHeldCode = "removed_elsewhere" | ExpungeGround["ground"];

/** The kind of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A To-do for each document that still holds the bytes of one that was expunged, or of a file that gave way in one
 *  (`removePassage`): addressed as `HolderTold` of
 *  `intake/capture` says, naming to each caller only the projects they see, and seen only by who may see the document
 *  that remains, which is the one document it names. Where the other was removed as confidential, it is seen only by
 *  who could see that one too, and to anyone else nothing is told; on the other three grounds, which concern whoever
 *  holds the bytes, it says the ground and when, and nothing else of the other: not its id, whom it was limited to or
 *  who removed it. For a document that is a home of the bytes that is what `kernel/provenance`'s `removedElsewhere`
 *  answers. It offers `expungeDocument`; it leaves by the general "resolve", since the document may rightly stay, and
 *  by itself once that is gone too. In a team's copy put back it stands as it did, under the same key, but for bytes
 *  removed as confidential, which no copy tells of. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const WITHHOLDING_ITEMS: readonly [ItemKind<BytesHeldCode>] = WITHHOLDING_ITEMSImpl;
