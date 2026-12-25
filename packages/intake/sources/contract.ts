// The contract of `intake/sources`: who a source is and what may be told of them, and the inbox where what a person who
// is not a member sends waits until a member acts on it, the doorbell's knocks among it.
// These are the most dangerous facts a team holds. So every op here admits a member's own session alone, but for the
// three a person with no account reaches; no op admits the assistant or the operator's token, since what an AI or a
// tool reads has left the inbox, and of what other packages call only `restsOf`, `withdrawnOf` and `isShownGenuine`,
// which tell of no source, answer for one; no read tells a detail of a source beside other things, but only by itself,
// to the members named for it, each time written down, unless consent or the public record opens it; and what is
// refused never says why where that would tell of a source. It lives in the corpus, in tables no other package reads,
// none of which is ever exported.

// Rule: a copy put back. No table of this package is in a team's copy, so one put back holds no item, source, entry,
// consent, withdrawal or statement of who gave what, and nothing in it says that there were any. `intake/capture`'s
// arrivals are there, under the names they had. So each that a person gave, a knock pulled from the inbox too, reads as
// `unstated` until a member states who gave it anew (`recordGiver`), and what that source had consented to or withdrawn
// counts only once it is recorded anew. A package that kept there that something was withdrawn may not take `none` or
// `unstated` as its having ended.

import type {
  AlreadyHeld,
  ArrivalId,
  Captured,
  CapturePage,
  Capturing,
  DocumentUnknown,
  FilesUnavailable,
  HeldOpenly,
  InformationId,
  LetterMalformed,
  LimitRefused,
  NotTheCapturer,
  OverLimit,
  PaidReader,
  PositionMalformed,
  PurposeUnknown,
  RegistrationRefused,
  WaitingFiles,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { ArrivalMalformed, FileNotWaiting, FileStated, Gathering } from "@civicsmith/intake-gathering";
import type {
  AddressKept,
  AddressNotCut,
  DemandKindUnlisted,
  KnownDemand,
  WithholdingActs,
} from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAnAdministrator,
  NotASession,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ItemOutcome,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { arrivalsGiven as arrivalsGivenImpl, withdrawnOf as withdrawnOfImpl } from "./src/arrivals.ts";
import {
  ANSWER_BOUNDS as ANSWER_BOUNDSImpl,
  bindInboxKind as bindInboxKindImpl,
  boundOfKind as boundOfKindImpl,
  CONTACT_MAX as CONTACT_MAXImpl,
  KNOCK_BOUNDS as KNOCK_BOUNDSImpl,
  KNOCK_BYTES_MAX as KNOCK_BYTES_MAXImpl,
  receiveItem as receiveItemImpl,
} from "./src/arriving.ts";
import {
  attributionOf as attributionOfImpl,
  restsOf as restsOfImpl,
  sameGiver as sameGiverImpl,
  withdrawalsWaiting as withdrawalsWaitingImpl,
} from "./src/attribution.ts";
import {
  answerAsSource as answerAsSourceImpl,
  askConsent as askConsentImpl,
  consents as consentsImpl,
  detailReads as detailReadsImpl,
  discardItems as discardItemsImpl,
  doorbell as doorbellImpl,
  expungeDetail as expungeDetailImpl,
  expungeItem as expungeItemImpl,
  gatekeeper as gatekeeperImpl,
  givenBy as givenByImpl,
  giversStated as giversStatedImpl,
  inbox as inboxImpl,
  inboxItem as inboxItemImpl,
  knock as knockImpl,
  knocksTurnedAway as knocksTurnedAwayImpl,
  markPaidResult as markPaidResultImpl,
  mayBeShown as mayBeShownImpl,
  paidMarks as paidMarksImpl,
  pullItem as pullItemImpl,
  readConsentEvidence as readConsentEvidenceImpl,
  readDetail as readDetailImpl,
  recordAnswer as recordAnswerImpl,
  recordConsent as recordConsentImpl,
  recordDisclosure as recordDisclosureImpl,
  recordGiver as recordGiverImpl,
  recordShownGenuine as recordShownGenuineImpl,
  recordWithdrawal as recordWithdrawalImpl,
  returnItem as returnItemImpl,
  SOURCES_PACKAGE as SOURCES_PACKAGEImpl,
  sayKnowsSource as sayKnowsSourceImpl,
  setGatekeeper as setGatekeeperImpl,
  shownGenuineStated as shownGenuineStatedImpl,
  source as sourceImpl,
  sourcesOf as sourcesOfImpl,
} from "./src/declare.ts";
import { DETAIL_MAX as DETAIL_MAXImpl } from "./src/disclose.ts";
import { isShownGenuine as isShownGenuineImpl } from "./src/genuine.ts";
import {
  DISCARDS_KEPT_DAYS as DISCARDS_KEPT_DAYSImpl,
  fileItem as fileItemImpl,
  itemRecorded as itemRecordedImpl,
  waitingFile as waitingFileImpl,
} from "./src/inbox.ts";
import { INBOX_ID as INBOX_IDImpl, SOURCE_ID as SOURCE_IDImpl } from "./src/names.ts";
import { SOURCES_ITEMS as SOURCES_ITEMSImpl } from "./src/notices.ts";
import { paidReader as paidReaderImpl, SERVICE_MAX as SERVICE_MAXImpl } from "./src/paid.ts";
import { expungedUnderHold as expungedUnderHoldImpl } from "./src/removing.ts";
import { SECRET_CHARACTERS_MIN as SECRET_CHARACTERS_MINImpl } from "./src/secret.ts";
import { startSources as startSourcesImpl } from "./src/start.ts";
import { attributionsChanged as attributionsChangedImpl } from "./src/telling.ts";
import { sourceReader as sourceReaderImpl } from "./src/view.ts";

// ---- binding ----

/** What sources declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its tables,
 *  its id kinds and its dependencies. Every table is exempt from purge, the inbox included, since a source's
 *  withdrawal may be waiting there; and none is ever exported: an export names each and carries no row. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's disclosures, details, read log and marks are never exported
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const SOURCES_PACKAGE: PackageDeclaration<CorpusScope> = SOURCES_PACKAGEImpl;

/** Sources' handle, given by the composition root to the packages that depend on sources. */
export type Sources = Branded<object, "Sources">;

/** Answers whether a member is active on the team now. The shape of `kernel/authority`'s reader. */
export type ActiveMember = (member: Actor) => boolean;

/** Removes what one package keeps of the file that waits with an item, given the open transaction in which the item
 *  stops holding it, which it joins, and the item. It awaits nothing; a throw undoes the act. The shape of
 *  `intake/file-safety`'s `forgetWaiting`, with its handle given. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type WaitingForgetter = (tx: Transaction, item: Id<string>) => void;

/** What sources is given at startup: its store handle; the files that wait, which no other package is given; what
 *  removes the safe view made of one, called wherever an item is pulled, cleared or expunged; its holds on ops, the
 *  record, the scheduler and the catalog of what is put before members, bound with `SOURCES_ITEMS`; the handles of
 *  provenance, of capture, of gathering (by which an item is pulled) and of withholding (the address of a paid result,
 *  and the documents gone); the key knockers' secrets are digested under, a binding of this team's alone, kept the same
 *  across restarts and shared with nothing else; the readers of the contribute capability, of active members and of a
 *  project's owners, whom `SOURCES_ITEMS` may be addressed to; whether an active jurisdiction profile lists a kind of
 *  lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type SourcesStart = {
  readonly store: PackageStore;
  readonly waiting: WaitingFiles;
  readonly forgetWaiting: WaitingForgetter;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly provenance: Provenance;
  readonly capturing: Capturing;
  readonly gathering: Gathering;
  readonly withholding: WithholdingActs;
  readonly secretKey: unknown;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMember;
  readonly owners: ProjectReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The key given for knockers' secrets is not text of at least 32 characters. Without one no sender could be known
 *  again, nor a source withdraw, so sources does not start. */
export type SecretKeyMalformed = "secret_key_malformed";

/** Takes what sources is given; registers with capture the reader of paid marks (`paidReader`); registers the consumers
 *  `sources-clear`, `sources-tell` and `sources-gatekeeper`, and the producer of `SOURCES_ITEMS`; provides every op
 *  below; and returns the handle, or refuses, naming the package that refused a registration and carrying its code.
 *  Called once by the composition root, at startup, which then gives `waitingFile` to `intake/file-safety`.
 *
 *  `sources-clear` clears what was discarded (`DISCARDS_KEPT_DAYS`), each batch inside `kernel/store`'s `askHold` of
 *  the whole store and only where that answers that no hold stands, so that while one does, or none can be asked about,
 *  nothing discarded is cleared; takes from an item whose document is gone (`intake/withholding`'s `documentsGone`)
 *  everything its sender gave, and removes all that was said to show that document genuine; drops the fingerprints of
 *  senders that no bound still counts; and drops each waiting file that no item holds. Two items may hold the same bytes, so a file is dropped only when the last of them has let
 *  it go. A file is named in this package's own rows before it is put, so one put for an item that was then refused, or
 *  never written, is found and dropped, and one that could not be dropped is tried again at every run. `sources-tell`
 *  flags what cites a source's documents for re-evaluation (`SourceRung`), and keeps what each document was made from, by
 *  which that is known once one between them is expunged. `sources-gatekeeper` does what `Gatekeeper`
 *  says, while it is on. Each re-derives what is due from what is held, may run twice or be stopped at any instant, and
 *  does what has waited longest first. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export const startSources: (
  start: SourcesStart,
) => Outcome<
  Sources,
  SecretKeyMalformed | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSourcesImpl;

// ---- what arrives, and its limits ----

/** An inbox item's id kind: prefix `INBX`, opaque. It is the receipt its sender is given. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export const INBOX_ID: IdKind<"INBX"> = INBOX_IDImpl;
/** An inbox item's id. */
export type InboxId = Id<"INBX">;

/** The most arrivals of one kind: from one sender, and in all, in any stretch of so many minutes. How many came is
 *  estimated by a sliding window: those of the stretch before, in proportion to how much of it the last minutes still
 *  reach, and those of this one. The method is published with the figures.
 *
 *  A sender is counted by the call's `CallerSource`, never an address. It is kept with the count alone, never on an
 *  item nor beside one, since there it would join two knocks sent with no secret, or let whoever holds the key try a
 *  person's address against a knock; and it is dropped at the next run once no stretch still counted reaches it. */
// canon:hd7czd — Hand material to the team
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export type ArrivalBounds = {
  readonly perSender: number;
  readonly inAll: number;
  readonly minutes: number;
};

/** The doorbell's bounds: 5 from one sender and 10 in all, in any 10 minutes. */
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export const KNOCK_BOUNDS: ArrivalBounds = KNOCK_BOUNDSImpl;
/** The bounds on a source's answers (`answerAsSource`), the same figures counted apart from knocks. They bound every
 *  answer but one: a withdrawal by a secret the team knows is taken whatever came before it, from that address or any
 *  other, so that no flood of knocks or of made-up secrets keeps a source from withdrawing. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const ANSWER_BOUNDS: ArrivalBounds = ANSWER_BOUNDSImpl;
/** The largest file a knock holds: 8 MiB. */
export const KNOCK_BYTES_MAX: 8_388_608 = KNOCK_BYTES_MAXImpl;
/** The fewest characters a knocker's own secret has. */
// canon:hd7czd — Hand material to the team
export const SECRET_CHARACTERS_MIN: 20 = SECRET_CHARACTERS_MINImpl;
/** The longest contact a sender leaves, in characters; a longer one is refused as words are, never cut. Their note has
 *  `intake/capture`'s `WORDS_MAX`. */
export const CONTACT_MAX: 300 = CONTACT_MAXImpl;

/** This sender has reached the bound on one sender (`_sender`), or the whole door has reached the bound in all
 *  (`_all`). Nothing was received, and nothing of it is kept but the day's total of knocks. The refusal is the code
 *  alone; until when the bound holds is answered by `doorbell`. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:54cr6t — Knocks turned away are counted as totals only
export type BoundReached = "bound_reached_sender" | "bound_reached_all";

/** A bound as it is published, and whether it is in effect for whoever asks: the figures; and which has been reached,
 *  `null` for none, with the first instant at which one more would be let in if nothing else came. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export type BoundTold = {
  readonly bounds: ArrivalBounds;
  readonly inEffect: { readonly bound: BoundReached; readonly until: Instant } | null;
};

/** Takes nothing, and answers what someone about to knock, or to answer about consent, is told: the bound on knocks and
 *  the bound on answers, with which of them is in effect for them now; and the largest file and the fewest characters
 *  of a secret. Admitted to a person with no account, and to a member's session. It counts as neither. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:hd7czd — Hand material to the team
export const doorbell: Op<
  Record<never, never>,
  {
    readonly knocks: BoundTold;
    readonly answers: BoundTold;
    readonly bytesMax: number;
    readonly secretMin: number;
  },
  ArgumentsMalformed,
  "look"
> = doorbellImpl;

/** What a sender hands over: a file as they have it, with the name and media type they give it (`null` for none); or
 *  words, which are kept as a plain text file. The name and the type are statements, checked against nothing. */
// canon:cv1td4 — Knock
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
export type Handed =
  | { readonly file: Uint8Array; readonly name: string | null; readonly mediaType: string | null }
  | { readonly text: string };

/** Whether the sender is to be known again: by a secret of their own; by one made for them, told once and kept
 *  nowhere; or not at all (`null`). */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:hd7czd — Hand material to the team
export type KnockerSecret = { readonly own: string } | "make_one" | null;

/** A sender's pseudonym: words drawn from the digest of their secret, the same for the same secret at this team and
 *  different at every other. It says only that the same secret was presented. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type Pseudonym = Branded<string, "Pseudonym">;

/** What a sender is told once their material is held: the receipt's id; the file's digest and size; when it came; the
 *  receipt's fingerprint; their pseudonym, `null` where they gave no secret; and the secret made for them, told here
 *  and never again. The fingerprint is the SHA-256 of the id, the digest, the size and the instant together. A
 *  published case names an unnamed source's receipt by it: whoever holds the receipt can recognize it, and nobody can
 *  work back from it to the file. The id is never published, nor given to a package that publishes: with it, anyone
 *  could try each instant of the day a case states until the fingerprint came out, and so learn the hour. */
// canon:sx5m84 — Hand the team material through the doorbell
// canon:bas156 — Published case
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:hd7czd — Hand material to the team
export type KnockReceipt = {
  readonly receipt: InboxId;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly received: Instant;
  readonly fingerprint: Sha256Hex;
  readonly pseudonym: Pseudonym | null;
  readonly secret: string | null;
};

/** What was handed over holds nothing. */
export type KnockEmpty = "knock_empty";
/** The file is larger than `KNOCK_BYTES_MAX`. */
export type KnockTooLarge = "knock_too_large";
/** The sender's own secret is shorter than `SECRET_CHARACTERS_MIN`, counting neither the spaces around it nor characters
 *  that show nothing. */
export type SecretWeak = "secret_weak";

/** Takes what is handed over, a note and a way to reach the sender (`null` for none), and a secret or none, and keeps
 *  them in the inbox, answering the receipt; or refuses, keeping nothing. Admitted to a person with no account, and to
 *  no one else: a member uploads.
 *
 *  It writes one inbox item and its file, and touches nothing of the record. The bound is judged before the file is put
 *  and counted in the commit that writes the item, by the sender's opaque source and never their address; senders whose
 *  address is unknown count as one. A file put for a knock then refused is dropped, at once or at the consumer's next
 *  run. The secret is held only as a digest under the team's key. Nothing the answer says tells whether the bytes, the
 *  secret or the pseudonym were known before. Where the files cannot be reached it says so, and is neither a bound
 *  reached nor a receipt. */
// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
// canon:kdt899 — What arrives at the doorbell is material, never an act
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const knock: Op<
  {
    readonly material: Handed;
    readonly note: string | null;
    readonly contact: string | null;
    readonly secret: KnockerSecret;
  },
  KnockReceipt,
  ArgumentsMalformed | KnockEmpty | KnockTooLarge | WordsMalformed | SecretWeak | BoundReached | FilesUnavailable,
  "authored"
> = knockImpl;

// ---- other kinds of thing that wait in the inbox ----

/** The name of a kind of inbox item: lower-case words of `[a-z0-9]` joined by underscores. `knock` and `answer` are
 *  this package's own. */
export type InboxKindName = Branded<string, "InboxKindName">;

/** A kind of inbox item another package owns, such as a recipient's comment on a review copy or a response to a
 *  published case: its name; its bounds, counted apart from every other kind's; the largest file it takes, 0 for none;
 *  whether a member may discard one, rather than only its owner's act end it; and who sees one, by what it is about, in
 *  the owner's own terms. A reader that cannot tell answers false. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export type InboxKindSpec = {
  readonly name: string;
  readonly bounds: ArrivalBounds;
  readonly bytesMax: number;
  readonly discardable: boolean;
  readonly seen: (ctx: CallContext, about: string) => boolean;
};

/** The name is malformed, or a bound or the largest file is no whole number it may be. */
export type InboxKindMalformed = "inbox_kind_malformed";
/** Another package has a kind of that name, or it is one of this package's own. */
export type InboxKindTaken = "inbox_kind_taken";
/** A package's hold on its own kind of inbox item, and on no other. */
export type InboxHold = Branded<object, "InboxHold">;

/** Takes the handle and a kind, and returns its owner's hold on it, or refuses. Called at startup. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const bindInboxKind: (
  sources: Sources,
  kind: InboxKindSpec,
) => Outcome<InboxHold, InboxKindMalformed | InboxKindTaken> = bindInboxKindImpl;

/** What an item is counted by, where its owner names it, in place of the call's `CallerSource` and of all of its kind:
 *  the sender, such as the link they were given, by which `ArrivalBounds.perSender` is held; and the whole, such as the
 *  draft or the case the item is about, by which `ArrivalBounds.inAll` is. So a flood on one closes no other. Both are
 *  the owner's own names for them, never an address, and are kept with the count alone. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export type Counted = { readonly sender: string; readonly whole: string };

/** Takes the owner's hold, the context of the call of whoever asks and what an item of theirs would be counted by
 *  (`null` for the network source and the whole kind), and returns the kind's bounds and whether one is in effect for
 *  them now. It counts as nothing sent. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
export const boundOfKind: (hold: InboxHold, ctx: CallContext, counted: Counted | null) => BoundTold = boundOfKindImpl;

/** Takes the owner's hold, the context of the call that brought the item, what it is about, its words, contact and
 *  file (`null` for what there is none of, but not all three), and what it is counted by (`null` for the network source
 *  and the whole kind), and keeps it in the inbox, answering its id and when it came; or refuses, keeping nothing. The
 *  owner has judged that its sender may send it. Nothing the sender gave becomes part of the record by it. A call made
 *  for a member who is away brings nothing, so one is a defect and throws. */
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const receiveItem: (
  hold: InboxHold,
  ctx: CallContext,
  about: string,
  sent: {
    readonly words: string | null;
    readonly contact: string | null;
    readonly file: Extract<Handed, { readonly file: Uint8Array }> | null;
  },
  counted: Counted | null,
) => Promise<
  Outcome<
    { readonly receipt: InboxId; readonly received: Instant },
    KnockEmpty | KnockTooLarge | WordsMalformed | BoundReached | FilesUnavailable
  >
> = receiveItemImpl;

/** How a member states and weighs what an item's file is, what it is for, and the projects it is limited to (`null` for
 *  the whole team). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export type PullStated = Pick<FileStated, "evidence" | "letter" | "weighing" | "purpose" | "limitedTo">;

/** Why the file of an item can't be made a document: a code of the inbox's, or of `intake/gathering`'s
 *  `admitPulled`. */
export type FileItemCode =
  | NotASession
  | CapabilityMissing
  | ItemUnknown
  | ItemStanding
  | FileNotWaiting
  | WordsMalformed
  | ArrivalMalformed
  | LetterMalformed
  | PurposeUnknown
  | OverLimit
  | LimitRefused
  | HeldOpenly;

/** The document an item's file became; the name of the arrival by which it came, the same however often it is asked; and
 *  whether the record held the document already. The name is for the item's owner to keep, and `withdrawnOf` is asked by
 *  it. */
export type ItemFiled = {
  readonly document: InformationId;
  readonly arrival: ArrivalId;
  readonly alreadyHeld: boolean;
};

/** Takes the owner's hold, a member's context, an item of its kind that holds a file, and how the member states and
 *  weighs it, and files it as a document held for review, in a commit of its own, as `pullItem` files a knock: from an
 *  unnamed sender known by the item's id, the item's words, the name a sender gave themselves among them, kept as
 *  theirs and their contact going nowhere. Asked again, it answers the document and the arrival it made, and files
 *  nothing. The item waits until its owner says that its own act is done (`itemRecorded`), and can't be discarded
 *  meanwhile. Who gave it is stated as an upload's giver is (`recordGiver`), by the member who filed it. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:rmtktn — The consequences of a change are written before the record of the change
export const fileItem: (
  hold: InboxHold,
  ctx: CallContext,
  item: Id<string>,
  stated: PullStated,
) => Promise<Outcome<ItemFiled, FileItemCode>> = fileItemImpl;

/** Takes the owner's hold, a member's context and an item of its kind, and marks the item as recorded by that member;
 *  or refuses. The owner calls it after its own act is committed, naming the item in what it writes: where the instance
 *  is stopped between the two, the item still waits, the owner finds its act done, and calls again. The owner's act is
 *  done by then, so it governs whatever became of the item meanwhile: one discarded, returned or expunged is marked
 *  recorded too. A second call changes nothing. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:p832q6 — No transaction spans two scopes
// canon:rmtktn — The consequences of a change are written before the record of the change
export const itemRecorded: (
  hold: InboxHold,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<true, NotASession | ItemUnknown> = itemRecordedImpl;

// ---- the inbox, as members see it ----

/** The item is not held, or the call may not see it; the two answer alike. */
export type ItemUnknown = "item_unknown";
/** The item does not stand as the act needs: it was handled already, was not discarded, was expunged, holds no file, is
 *  of a kind that only its owner's act records, or is one that only being recorded ends, as a source's withdrawal
 *  is. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type ItemStanding = "item_standing";

/** Why the gatekeeper discarded an item. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export type GatekeeperReason =
  /** An earlier knock that every member may see, waiting or discarded and still kept, is of the same bytes, and this
   *  one says nothing new: it has no note, or the same one. */
  // canon:m3nb22 — A count is a disclosure
  | "same_again"
  /** It is words alone, and they are nothing but web addresses, ten or more. One link, or a few, may be a tip. */
  | "only_addresses";

/** The last thing done with an item: what; by whom, or that the gatekeeper did it, which is machine work, and why;
 *  when; and the member's reason, `null` for the gatekeeper's. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:zs2kg2 — Inbox
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type ItemHandled = {
  readonly act: "pulled" | "recorded" | "discarded" | "returned";
  readonly by: { readonly member: Actor } | { readonly gatekeeper: GatekeeperReason };
  readonly at: Instant;
  readonly reason: string | null;
};

/** That what something held was expunged: on what ground, with the order or the demand where there is one; by whom; and
 *  when. It never says what was removed. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type Removed = { readonly ground: ExpungeGround; readonly by: Actor; readonly at: Instant };

/** An inbox item, as the call may see it. `status` is `new` until a member handled it, and again once one returned it;
 *  a handled one stays in the list, and a discarded one until it is cleared. It is `expunged` once what it held was, by
 *  itself or with the document it became: `expunged` then says so, `file`, `words` and `contact` are `null`, and
 *  nothing more can be done with it. `file` is what it holds, with the name and type its sender gave; `words` and
 *  `contact` are the sender's own, shown as theirs and never as evidence that they are so. `source` is who sent it, for
 *  a knock and an answer, and `pseudonym` the secret they presented. `answer` is what a source answered. `about` is
 *  what an item of another package's kind is about, in that package's terms. `document` is what a pulled one became,
 *  and `project` the project it was pulled for, told only to a call that sees that project in full. `holdsPublication`
 *  marks a source's withdrawal nobody has recorded.
 *
 *  Every member sees a knock. An answer is seen by whoever sees its source and, where it is about an entry, the entry.
 *  An item of another kind is seen as its owner says. Once pulled, an item is seen by whoever may see the document now:
 *  while that is limited to projects, as it was pulled or since, the item is absent for everyone else, from here, from
 *  every count and from its sender's other material. Where the document is no longer held, being expunged, the item is
 *  seen as the document last was, so a handled item, and a withdrawal by its sender, never go out of everyone's
 *  sight. */
// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:zs2kg2 — Inbox
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
export type InboxItem = {
  readonly item: InboxId;
  readonly kind: InboxKindName;
  readonly received: Instant;
  readonly status: "new" | "handled" | "discarded" | "expunged";
  readonly file: {
    readonly capture: Sha256Hex;
    readonly bytes: number;
    readonly name: string | null;
    readonly mediaType: string | null;
  } | null;
  readonly words: string | null;
  readonly contact: string | null;
  readonly source: SourceId | null;
  readonly pseudonym: Pseudonym | null;
  readonly answer: SourceAnswer | null;
  readonly about: string | null;
  readonly handled: ItemHandled | null;
  readonly expunged: Removed | null;
  readonly document: InformationId | null;
  readonly project: Id<string> | null;
  readonly holdsPublication: boolean;
};

/** Takes a kind or `null` for all, a status or `null` for all, an order and its direction, a position (or `null`) and a
 *  limit, and answers the inbox's items that the call may see. The orders: when it came; its status; whether its sender
 *  presented a secret; and the project it was pulled for, one with none that the call may be told of coming last either
 *  way. Ties go by when it came, the newest first. Nothing says that anything was left out. Admitted to a member's
 *  session. */
// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:m3nb22 — A count is a disclosure
export const inbox: Op<
  {
    readonly kind: string | null;
    readonly status: InboxItem["status"] | null;
    readonly order: "received" | "status" | "secret" | "project";
    readonly descending: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
  CapturePage<InboxItem>,
  ArgumentsMalformed | NotASession | PositionMalformed,
  "look"
> = inboxImpl;

/** Takes an item, and answers it. Admitted to a member's session. */
// canon:tyc11w — Move a knock into the record, or discard it
export const inboxItem: Op<
  { readonly item: string },
  InboxItem,
  ArgumentsMalformed | NotASession | ItemUnknown,
  "look"
> = inboxItemImpl;

/** Takes the handle, the call's context and an item, and returns the file that waits with it, a discarded one's too
 *  until it is cleared; or refuses one that holds none, was pulled or was expunged (`item_standing`). It is for
 *  `intake/file-safety`, whose safe view is the one way a waiting file is looked at (`waitingView`), and which the
 *  composition root gives it to, bound to the handle. It answers a member's own session alone: for every other class
 *  of caller the item is unknown. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const waitingFile: (
  sources: Sources,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<NonNullable<InboxItem["file"]>, ItemUnknown | ItemStanding> = waitingFileImpl;

/** One day's arrivals turned away at the doorbell, by the UTC day: how many in all, whatever the reason; and how many
 *  of them when the bound in all was reached. */
// canon:54cr6t — Knocks turned away are counted as totals only
export type TurnedAway = { readonly day: string; readonly count: number; readonly whileFull: number };

/** Takes nothing, and answers the last 30 days' totals of knocks turned away, the latest first, leaving out a day with
 *  none. No sender, time or content is kept of any. It is read on the inbox page and never notified. Admitted to a
 *  member's session. */
// canon:54cr6t — Knocks turned away are counted as totals only
export const knocksTurnedAway: Op<
  Record<never, never>,
  readonly TurnedAway[],
  ArgumentsMalformed | NotASession,
  "look"
> = knocksTurnedAwayImpl;

/** Takes a knock, how the member states and weighs it, what it is for, the projects it is limited to (`null` for the
 *  whole team) and a reason, and files it as a document held for review, answering that. In one commit the item is
 *  marked pulled by the member, and the document is made with an unnamed sender as its source, known by the item's id,
 *  and the sender's note as their words. Their contact goes nowhere. The member vouches for nothing by it. `filed` names
 *  the arrival by which this item's file came, never an earlier one of the same bytes. An item of
 *  another package's kind is refused: its owner's act files it. Admitted to a session of a member who holds
 *  contribute. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const pullItem: Op<
  {
    readonly item: string;
    readonly stated: PullStated;
    readonly reason: string;
  },
  { readonly item: InboxId; readonly filed: Captured | AlreadyHeld },
  ArgumentsMalformed | FileItemCode,
  "authored"
> = pullItemImpl;

/** How many days after it was discarded an item is kept: 7. It is then cleared with its file, its words and its
 *  contact, unless any litigation hold stands in the team or whether one does cannot be told. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const DISCARDS_KEPT_DAYS: 7 = DISCARDS_KEPT_DAYSImpl;

/** Takes items and one reason, and discards each, answering each by itself. One stays in the inbox, with the reason,
 *  until it is cleared. A source's withdrawal cannot be discarded, nor can one a kind's owner alone ends. Admitted to a
 *  session of a member who holds contribute. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const discardItems: Op<
  { readonly items: readonly string[]; readonly reason: string },
  readonly ItemOutcome<{ readonly clears: Instant }, ItemUnknown | ItemStanding>[],
  ArgumentsMalformed | NotASession | CapabilityMissing | WordsMalformed,
  "authored"
> = discardItemsImpl;

/** Takes a discarded item and a reason, and returns it to new. Admitted to a session of a member who holds
 *  contribute. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:tyc11w — Move a knock into the record, or discard it
export const returnItem: Op<
  { readonly item: string; readonly reason: string },
  InboxItem,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | ItemStanding | WordsMalformed,
  "authored"
> = returnItemImpl;

/** Whether the gatekeeper is on, who last turned it on or off, and when; the last two `null` where nobody has: it is
 *  off until someone turns it on. While it is on it discards a new knock for a `GatekeeperReason` and no other, never
 *  one from a sender who presented a secret or left a contact. It works by fixed rules inside the team's own copy, and
 *  sends nothing anywhere. What it discards stays as long as what a member does, and any member may return it, after
 *  which it is never discarded by the gatekeeper again. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type Gatekeeper = { readonly on: boolean; readonly by: Actor | null; readonly at: Instant | null };

/** Takes nothing, and answers how the gatekeeper stands. Admitted to a member's session. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export const gatekeeper: Op<
  Record<never, never>,
  Gatekeeper,
  ArgumentsMalformed | NotASession,
  "look"
> = gatekeeperImpl;

/** Takes whether the gatekeeper is on, and turns it so, answering how it stands. Admitted to an administrator's
 *  session. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setGatekeeper: Op<
  { readonly on: boolean },
  Gatekeeper,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = setGatekeeperImpl;

// ---- a source ----

/** A source's id kind: prefix `SRC`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SOURCE_ID: IdKind<"SRC"> = SOURCE_IDImpl;
/** A source's id. A source is the person behind something given to the team: one for each secret presented at the
 *  doorbell, one for each knock without one, and one for each giver a member states (`recordGiver`). */
// canon:d5fzkw — Source and disclosure
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type SourceId = Id<"SRC">;

/** The source is not held, or the call may not see it; the two answer alike. A member sees a source while they may see
 *  something it gave, in the inbox or in the record, or are named to read a detail of it, or recorded something of it
 *  themselves. What was limited to projects after it came in is something they may see no longer, unless they see one
 *  of those projects. What is no longer held counts as seen by whoever could see it last. To see a redacted copy, or a
 *  file cut from an archive, is not to see what it came from, nor the source of that. An administrator sees no more
 *  than any member does. To see a source is not to see its history: each entry has a sight of its own
 *  (`SourceEntry`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
export type SourceUnknown = "source_unknown";

/** Whom something is known or shown to: the team, or everyone. What may be shown to everyone may be shown to the
 *  team. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type Audience = "team" | "public";

/** How far a source is known, from the entries the call sees and as they stand to it: `unknown`; `same_knocker`, a
 *  secret by which they are known again came with more than one item the call may see;
 *  `partly_known`, something about them, or a name that one member alone knows; `known_to_team`, a name the team knows;
 *  `publicly_known`, a name the public knows. A hostile claim raises none, and no rung says that a detail is stored.
 *
 *  Where a member's act makes a source better or less well known, or states that a source of whom something is known
 *  gave a document (`recordGiver`), each finding or fact that cites a document this touches is flagged for
 *  re-evaluation, whoever may see that document, naming the document and never the source. That is judged on every
 *  entry, seen or not. No grade changes by it. */
// canon:k6sc1p — A source's identity is a ladder
// canon:srvcd5 — The three ladders members see, and a closed project's
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export type SourceRung = "unknown" | "same_knocker" | "partly_known" | "known_to_team" | "publicly_known";

/** An entry's id in a source's history. */
export type EntryId = Branded<string, "EntryId">;
/** A detail of a source that may be shown or withheld: what an entry revealed, or their pseudonym. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type Detail = { readonly entry: EntryId } | "pseudonym";

/** One entry of a source's history, short of what only its readers are told: when and by whom it was recorded; what
 *  kind of thing was revealed; how, and to whom it is known; whether the detail itself is held, or is known and was not
 *  stored, or was expunged, with that (`expunged`, `null` for none); whether it is confirmed, which a hostile claim
 *  never is, and which an entry confirming one is while the source's consent to that stands; who may read the detail
 *  and its evidence, and whether the caller may; the entry it takes the place of or the claim it confirms, and the
 *  latest that took its place, `null` for none; and the audiences a consent stands for now. That a source is linked
 *  with another is told here; with which is a detail like any other (`readDetail`).
 *
 *  An entry is seen by the member who recorded it, by its readers, and by whoever may see everything the source had
 *  given that its recorder could see then, where they could see any of it: as each thing given is seen now, so that an
 *  entry follows its material when that is opened to the team or limited afterward. So what was learned from material
 *  limited to projects stays with those who may see that material, though the source knocks again or is named as the
 *  giver of an open document; and what was learned from open material is not hidden by material its recorder never saw.
 *  A mistake is seen by whoever sees the entry it is about. A link is absent for whoever may not see the other source,
 *  whatever else they are.
 *
 *  An entry the call does not see is absent, and nothing here tells of it: what refers to it reads `null`, and the
 *  entry it took the place of stands, to that call, as though nothing had. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type SourceEntry = {
  readonly entry: EntryId;
  readonly at: Instant;
  readonly by: Actor;
  readonly revealed:
    | { readonly kind: "name" }
    | { readonly kind: "attribute"; readonly attribute: SourceAttribute }
    | { readonly kind: "link" }
    | { readonly kind: "mistaken" };
  readonly how: Revealing["how"];
  readonly knownTo: "member" | Audience;
  readonly detail: "held" | "not_stored" | "expunged" | "none";
  readonly expunged: Removed | null;
  readonly confirmed: boolean;
  readonly readers: readonly Actor[];
  readonly mayRead: boolean;
  readonly supersedes: EntryId | null;
  readonly confirms: EntryId | null;
  readonly supersededBy: EntryId | null;
  readonly consented: readonly Audience[];
};

/** A source, as the call may see it: its id; its pseudonym, `null` where it presented no secret; how far it is known,
 *  and the entries that rests on; the audiences a consent to show the pseudonym stands for; its history, oldest first,
 *  as far as the call sees it; whether a withdrawal of theirs that the call sees waits in the inbox; and whether the
 *  caller has said that they know who the source is (`sayKnowsSource`), `null` where they haven't said. That another
 *  member has said so isn't told: who knows a source is who could be made to name them. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:k6sc1p — A source's identity is a ladder
// canon:6yvt2d — A source
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type Source = {
  readonly source: SourceId;
  readonly pseudonym: Pseudonym | null;
  readonly rung: SourceRung;
  readonly rests: readonly EntryId[];
  readonly pseudonymConsented: readonly Audience[];
  readonly history: readonly SourceEntry[];
  readonly withdrawalWaiting: boolean;
  readonly known: boolean | null;
};

/** Takes a source, and answers it. It tells no detail (`readDetail`). There is no list of the sources a team has: one
 *  is reached from what it gave. Admitted to a member's session. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const source: Op<{ readonly source: string }, Source, ArgumentsMalformed | NotASession | SourceUnknown, "look"> =
  sourceImpl;

/** Takes a source, a position (or `null`) and a limit, and answers what it gave that the call may see, newest first:
 *  the inbox item, the document, or both, and when it came. Where the source has a pseudonym, what this says is that
 *  the same secret was presented, and nothing of who. Admitted to a member's session. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:m38p0q — Show that several knocks came from one person, without saying who
// canon:zs2kg2 — Inbox
export const givenBy: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<{ readonly item: InboxId | null; readonly document: InformationId | null; readonly at: Instant }>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = givenByImpl;

/** Takes the handle, and returns the reader `substrate/organisations` asks whether a source is held and the call may
 *  see it. It answers false for every class but a member's own session. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const sourceReader: (sources: Sources) => (ctx: CallContext, source: Id<string>) => boolean = sourceReaderImpl;

// ---- who gave a document ----

/** No person gave this arrival to the member, or its source is settled by how it came: it was fetched, in the member's
 *  own browser too, made in person or brought in with another team's case; it is a knock pulled from the inbox, whose
 *  source is its sender for good, which an item of another package's kind (`fileItem`) is not, nor a knock pulled before
 *  the team's copy was put back (rule: a copy put back); or the document was cut from another, whose giver is stated
 *  there. */
export type NotGiven = "not_given";
/** Another member brought this arrival in, and is still on the team. */
export type NotTheBringer = "not_the_bringer";

/** Takes a document, the instant of one arrival of it that was given to the member who brought it in, who gave it, and
 *  why the member says so, and records it: a source already held, since the same person gave both; a source not held
 *  before, unnamed until something is known; or that no person gave it, as when the member took it from a public
 *  counter. The same bytes may come more than once (`AlreadyHeld`), so each arrival has its own giver, and to state
 *  one's changes nothing of another's. One said to be published at an address as well may have been given by a person
 *  all the same.
 *
 *  What the capture itself states of where it came from never changes. For one arrival a later statement governs, and
 *  none is removed (`giversStated`). No one is ever taken to be the source by default, and never the member who brought
 *  it in. Admitted to a session of the member who brought that arrival in, holding contribute; or, once they have left
 *  the team, of any member who holds it and may see the document. */
// canon:d5fzkw — Source and disclosure
// canon:zaczyy — A source may be named or unnamed; a capture's stated source never changes
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export const recordGiver: Op<
  {
    readonly document: string;
    readonly arrived: string;
    readonly giver: { readonly source: string } | "someone_new" | "no_one";
    readonly reason: string;
  },
  { readonly document: InformationId; readonly arrived: Instant; readonly source: SourceId | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | ArrivalUnknown
  | NotGiven
  | NotTheBringer
  | SourceUnknown
  | WordsMalformed,
  "authored"
> = recordGiverImpl;

/** Who gave one arrival of a document: when it arrived; whether the caller brought it in, any other member's name being
 *  no part of the answer; whether a person gave it, no person did, or a member has still to say; and the source, `null`
 *  where no person gave it or none is stated. */
// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export type ArrivalGiver = {
  readonly arrived: Instant;
  readonly own: boolean;
  readonly gave: "person" | "no_one" | "unstated";
  readonly source: SourceId | null;
};

/** Takes a document, and answers who gave each arrival of it, the first first. A file cut from an archive, a part of a
 *  page, a redacted copy, and the part kept of a register's file that the record holds, have the arrivals of what they
 *  came from. Where one of these is expunged, only those of its arrivals are known that came through the inbox or whose
 *  giver was stated, and one more, `unstated`, stands for any others there may have been; and what that one was made from
 *  in its turn is followed still, where it was made in this copy and `sources-tell` has run since. `originUnseen` says
 *  that the document came from one the call may not see: then no arrival is answered, which says neither that a person
 *  gave it nor that none did. Admitted to a member's session. */
// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const sourcesOf: Op<
  { readonly document: string },
  { readonly arrivals: readonly ArrivalGiver[]; readonly originUnseen: boolean },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = sourcesOfImpl;

/** One statement of who gave an arrival of a document (`recordGiver`): which arrival; the source, `null` for no one;
 *  and who said so, when, and why. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
export type GiverStated = {
  readonly arrived: Instant;
  readonly source: SourceId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes a document, a position (or `null`) and a limit, and answers every statement made of who gave it, newest first,
 *  those a later one replaced too. One that names a source the call may not see is absent. Admitted to a member's
 *  session. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const giversStated: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<GiverStated>,
  ArgumentsMalformed | NotASession | DocumentUnknown | PositionMalformed,
  "look"
> = giversStatedImpl;

// ---- what stands behind a source and their document ----

/** Takes a source and whether the caller knows who they are, and records the caller's own word on it, answering it. A
 *  published case that withholds the source says which member knows and vouches for them, credited as that member
 *  chooses; one who opened a letter nobody signed says that they don't know. Their latest word governs, and none is
 *  removed. It is asked in no words, so that nothing here says how they know. It is no entry of the source's history and
 *  changes nothing of how far they are known (`SourceRung`): that a member learned a name is recorded by
 *  `recordDisclosure`, and never read as their word for the source. Nobody says it for another. Admitted to a session of
 *  a member who holds contribute and may see the source. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const sayKnowsSource: Op<
  { readonly source: string; readonly knows: boolean },
  { readonly source: SourceId; readonly knows: boolean; readonly at: Instant },
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown,
  "authored"
> = sayKnowsSourceImpl;

/** What shows, independently of the source and of the team, that a document is genuine: the office that issued it, a
 *  copy from a public source, or something else; which one, by name or address; and how it shows it. That the document
 *  looks right, or that whoever handed it over says so, shows nothing. Whether what is said is independent no code can
 *  judge. A published case that withholds the document's source states it as it stands here, so it says nothing of who
 *  they are. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export type ShownGenuine = {
  readonly by: "issuer" | "public_copy" | "other";
  readonly who: string;
  readonly how: string;
};

/** One statement of what shows a document genuine, `null` where nothing does, or no longer: and who said so, when, and
 *  why. The reason stays with the team. */
export type GenuineStated = {
  readonly shown: ShownGenuine | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes a document, what shows it genuine, or `null` to say that nothing does, and a reason, and records it, answering
 *  the statement. The latest governs. It is of that document alone: of another copy of the same bytes, of a file cut
 *  from it and of a redacted copy it is said again, by a member who judges that it holds there too. It is recorded
 *  whoever the source is and may be before any case is thought of. Admitted to a session of a member who holds
 *  contribute and may see the document. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const recordShownGenuine: Op<
  { readonly document: string; readonly shown: ShownGenuine | null; readonly reason: string },
  GenuineStated,
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | WordsMalformed,
  "authored"
> = recordShownGenuineImpl;

/** Takes a document, a position (or `null`) and a limit, and answers every statement of what shows it genuine, newest
 *  first, so that the first governs; none where nobody has said. Admitted to a member's session. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const shownGenuineStated: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<GenuineStated>,
  ArgumentsMalformed | NotASession | DocumentUnknown | PositionMalformed,
  "look"
> = shownGenuineStatedImpl;

/** Takes the handle, a call's context and a document, and returns whether something is recorded that shows it genuine,
 *  or refuses one the call may not see. Beside `restsOf` it is all that a grade needs; it gives no member's words, and
 *  so answers a call of any class, the assistant's too. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const isShownGenuine: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<boolean, DocumentUnknown> = isShownGenuineImpl;

// ---- what becomes known of a source ----

/** What an attribute of a source is of. */
export type SourceAttribute = "occupation" | "employer" | "role" | "other";

/** The longest detail of a source, in characters. */
export const DETAIL_MAX: 400 = DETAIL_MAXImpl;

/** What was revealed: a name; something about them; that they and another source are one person, which merges nothing;
 *  or that an earlier entry was mistaken. `value` is the detail, or `null` for one the team records as known and does
 *  not store, which no read then answers. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:54kb1a — A claim that two sources are one person does not merge them
export type Revealed =
  | { readonly kind: "name"; readonly value: string | null }
  | { readonly kind: "attribute"; readonly attribute: SourceAttribute; readonly value: string | null }
  | { readonly kind: "link"; readonly to: string }
  | { readonly kind: "mistaken" };

/** How it was revealed: by the source, in a filing, by a third party, or by a hostile party, whose claim it stays: who
 *  made it, and the day, `YYYY-MM-DD`. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type Revealing =
  | { readonly how: "source" | "filing" | "third_party" }
  | { readonly how: "hostile"; readonly claimedBy: string; readonly claimedOn: string };

/** What an entry or a consent rests on: the member's words, and what they cite, a held document, a web address or an
 *  inbox item, `null` for none. The words are never blank and stand by themselves: what they cite may be discarded and
 *  cleared, or expunged, and then reads as gone. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type SourceEvidence = {
  readonly words: string;
  readonly cites: { readonly document: string } | { readonly address: string } | { readonly item: string } | null;
};

/** Where the public can already read a detail: a web address; or a held document that the record itself fetched as the
 *  public can, neither signed in nor given by anyone, so never the source's own material. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type PublicAt = { readonly document: string } | { readonly address: string };

/** What was revealed or how is not as its type says: a link to the source itself; a detail blank or too long; a claimed
 *  day that is no day or is still to come; an entry that is mistaken and names none; a confirmation of what is no
 *  hostile claim, or that is one itself, or that says another kind of thing than the claim, an attribute's kind being
 *  what it is of; or a public citation (`publicAt`) of what is not a name or an attribute known
 *  to the public, is a hostile party's claim or confirms one. */
export type DisclosureMalformed = "disclosure_malformed";
/** The evidence is blank or longer than `intake/capture`'s `WORDS_MAX`; or it, or a public citation, cites what is not
 *  held or the call may not see, or what is no address; or a public citation is of a document the record did not itself
 *  fetch as the public can, or that a person gave as well, or may have. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type EvidenceMissing = "evidence_missing";
/** No member is named to read the detail and its evidence, or one named is not active on the team. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type ReadersMissing = "readers_missing";
/** The source's history holds no such entry that the call may see; or the act needs one that stands, to take its place, to
 *  confirm it or to consent to it, and another that the call may see took its place; or the act is about a detail, and
 *  the entry reveals none that is ever shown, being a link or a mistake; or it is about confirming a hostile claim, and
 *  the entry is none; or it is to be expunged, and nothing of it is left. An entry replaced is still read, and
 *  expunged, by its id. */
export type EntryUnknown = "entry_unknown";
/** A hostile claim is confirmed only while the source's consent to that stands (`ConsentTo`), and none does. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentMissing = "consent_missing";

/** Takes a source; what was revealed, how, and to whom it is known; where the public can already read it (`publicAt`),
 *  `null` for not stated; its evidence; the members who may read the detail and the evidence, at least one; the entry
 *  it takes the place of, `null` for none; and the hostile claim it confirms, `null` for none; and adds the entry to
 *  the source's history, answering it. No entry is ever changed. Only the entry named is replaced: two names, or two
 *  employers, may stand together.
 *
 *  `publicAt` is not evidence. To give it opens the detail, with the citation, to every member who sees the entry, no
 *  reading being logged, and to the public in a case (`Shown`); the evidence stays with the readers.
 *
 *  Every entry names its readers, one with no stored detail too, since its evidence may tell as much. A reader is given
 *  sight of the source by it, and not of any document. A consent given for an entry does not pass to the one that takes
 *  its place. Admitted to a session of a member who holds contribute and may see the source. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:f5684r — A consent covers one entry for one audience
export const recordDisclosure: Op<
  {
    readonly source: string;
    readonly revealed: Revealed;
    readonly revealing: Revealing;
    readonly knownTo: "member" | Audience;
    readonly publicAt: PublicAt | null;
    readonly evidence: SourceEvidence;
    readonly readers: readonly string[];
    readonly supersedes: string | null;
    readonly confirms: string | null;
  },
  SourceEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | DisclosureMalformed
  | EvidenceMissing
  | ReadersMissing
  | EntryUnknown
  | ConsentMissing,
  "authored"
> = recordDisclosureImpl;

/** The caller is not one of the members named to read the detail. An administrator is told the same. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailWithheld = "detail_withheld";

/** Evidence as one of its readers is told it: the words; and what they cite, `not_seen` where the reader may not see
 *  it, `gone` where it was cleared or expunged. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type EvidenceRead = {
  readonly words: string;
  readonly cites: SourceEvidence["cites"] | "not_seen" | "gone";
};

/** Takes a source and an entry of its history, and answers what only its readers are told: the detail, `null` where
 *  none is stored; for a link, the other source; the evidence, what it cites reading `not_seen` where the reader may
 *  not see it and `gone` where it is no longer held; and, for a hostile claim, who made it and when. The reading is
 *  logged in the same commit, and where it cannot be, nothing is answered. A read, whose record is an observation and
 *  no act on the source. Admitted to a session of an active member named to read it. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const readDetail: Op<
  { readonly source: string; readonly entry: string },
  {
    readonly entry: EntryId;
    readonly value: string | null;
    readonly link: SourceId | null;
    readonly evidence: EvidenceRead | null;
    readonly claim: { readonly by: string; readonly on: string } | null;
  },
  ArgumentsMalformed | NotASession | SourceUnknown | EntryUnknown | DetailWithheld,
  "authored"
> = readDetailImpl;

/** One reading of what only readers are told: of an entry (`readDetail`) or of a consent's evidence
 *  (`readConsentEvidence`), by whom and when. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailRead = {
  readonly of: { readonly entry: EntryId } | { readonly consent: ConsentId };
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes a source, a position (or `null`) and a limit, and answers the readings of its details, newest first: to an
 *  administrator who may see the source, those of every entry they see; to any other member, those of what they may
 *  read themselves. Admitted to a member's session. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const detailReads: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<DetailRead>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = detailReadsImpl;

// ---- consent ----

/** What a source may consent to, one thing at a time: that a detail be shown to an audience; or that a hostile claim,
 *  by its entry, be confirmed, which shows nothing to anyone by itself. */
// canon:f5684r — A consent covers one entry for one audience
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentTo = { readonly detail: Detail; readonly audience: Audience } | { readonly confirm: EntryId };

/** A question put to a source: its id, which the member gives the source by whatever way they have of reaching them. It
 *  is no credential: it answers nothing without the source's secret. */
export type AskId = Branded<string, "AskId">;

/** The source has no secret by which it could answer; a member records what it says (`recordConsent`). */
export type NoSecret = "no_secret";
/** The entry is a hostile claim, whose detail is never shown as it stands. The source is asked whether it may be
 *  confirmed (`ConsentTo`); it is then confirmed by an entry of its own, and that one's detail is consented to. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ClaimUnconfirmed = "claim_unconfirmed";

/** Takes a source and what they are asked to consent to, and makes a question the source can answer with their secret.
 *  Civicsmith sends it to no one. Admitted to a session of a member who holds contribute and may see the source. */
// canon:67vap4 — Record how a source's identity became known, and publish it only with consent
// canon:f5684r — A consent covers one entry for one audience
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const askConsent: Op<
  { readonly source: string; readonly to: ConsentTo },
  { readonly ask: AskId; readonly source: SourceId; readonly to: ConsentTo },
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown | EntryUnknown | NoSecret | ClaimUnconfirmed,
  "authored"
> = askConsentImpl;

/** What a source answered by their secret: to what, or everything about them; whether they consent or withdraw, which
 *  is also how they decline; and when, the last time where a withdrawal was sent again while it waited. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:f5684r — A consent covers one entry for one audience
export type SourceAnswer = {
  readonly to: ConsentTo | "everything";
  readonly answer: "consent" | "withdraw";
  readonly at: Instant;
};

/** The answer was not taken. It is the one answer to every failure but a bound reached: a secret nobody presented here,
 *  a question that is not that source's, a consent with no question, arguments that cannot be read. */
// canon:e7sb3z — A source with no account consents by presenting their secret
export type AnswerUnrecognized = "answer_unrecognized";

/** Takes a secret, a question or `null` for everything about the source, and whether they consent or withdraw, and
 *  keeps it in the inbox until a member records it, answering when it came; or refuses. Everything may be withdrawn,
 *  never consented to. From that moment a withdrawal holds publication (`withdrawalsWaiting`). It never says what the
 *  question was about, and takes as long whether or not the secret is known. Admitted to a person with no account, and
 *  to no one else.
 *
 *  A consent, and an answer that is not recognized, is counted by `ANSWER_BOUNDS` in the commit that keeps or refuses
 *  it, and refused while a bound is in effect. A withdrawal that is recognized is neither counted nor ever refused for
 *  a bound. It can fill nothing: one that repeats a withdrawal still waiting makes no second item, and only its time
 *  moves on (`SourceAnswer.at`), so that it still ends a consent that came between the two. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const answerAsSource: Op<
  { readonly secret: string; readonly ask: string | null; readonly answer: "consent" | "withdraw" },
  { readonly received: Instant },
  AnswerUnrecognized | BoundReached,
  "authored"
> = answerAsSourceImpl;

/** A consent's or a withdrawal's id in a source's history. */
export type ConsentId = Branded<string, "ConsentId">;

/** A consent or a withdrawal as the history holds it: its id; which source; to what, or of everything, for everyone;
 *  which; when it was given, for one that came by the source's secret when it arrived, and else as the member who
 *  recorded it states; when it was recorded and by whom; whether it came by their secret; and whether the caller may
 *  read its evidence.
 *
 *  A consent covers one thing, and nothing published under it is ever unpublished. It stands from when it was given
 *  until a withdrawal given at the same instant or later, whichever was recorded first: a consent recorded late never
 *  outlives a withdrawal that came after it was given. A withdrawal for an audience ends every consent for it and for
 *  any wider one, and one of everything ends consents to confirm a claim too. */
// canon:f5684r — A consent covers one entry for one audience
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentEntry = {
  readonly consent: ConsentId;
  readonly source: SourceId;
  readonly of: ConsentTo | "everything";
  readonly gives: "consent" | "withdrawal";
  readonly given: Instant;
  readonly recorded: Instant;
  readonly recordedBy: Actor;
  readonly bySecret: boolean;
  readonly mayRead: boolean;
};

/** Takes a source, a position (or `null`) and a limit, and answers the consents and withdrawals its history holds,
 *  newest recorded first, those no longer standing too. One about an entry the call does not see is absent. Admitted to
 *  a member's session. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:6yvt2d — A source
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const consents: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<ConsentEntry>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = consentsImpl;

/** The source's history holds no such consent or withdrawal that the call may see. */
export type ConsentUnknown = "consent_unknown";

/** Takes a source and a consent or withdrawal of theirs, and answers the evidence it rests on, `null` for one that came
 *  by their secret, which is its evidence, and for one since expunged. It is told to whoever may read the entry it is
 *  about; and, for one about the pseudonym or about everything, to whoever recorded it. The reading is logged as
 *  `readDetail`'s is, and where it cannot be, nothing is answered. Admitted to a session of an active member who may
 *  read it. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:f5684r — A consent covers one entry for one audience
export const readConsentEvidence: Op<
  { readonly source: string; readonly consent: string },
  { readonly consent: ConsentId; readonly evidence: EvidenceRead | null },
  ArgumentsMalformed | NotASession | SourceUnknown | ConsentUnknown | DetailWithheld,
  "authored"
> = readConsentEvidenceImpl;

/** When it was given is no instant, or is still to come. */
export type GivenMalformed = "given_malformed";

/** Takes an item that is a source's answer, and a reason, and records it in the source's history as the source's own,
 *  the secret they presented being its evidence. A consent to an entry another has taken the place of is refused, and
 *  may be discarded; a withdrawal never is. Admitted to a session of a member who holds contribute and may see the
 *  item. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const recordAnswer: Op<
  { readonly item: string; readonly reason: string },
  ConsentEntry,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | ItemStanding | EntryUnknown | WordsMalformed,
  "authored"
> = recordAnswerImpl;

/** Takes a source, what they consented to, the instant they gave it and the evidence, and records the consent the
 *  source gave a member, by any way but their secret. A member who knows only the day gives its first instant, so that
 *  a withdrawal of the same day is never taken for the earlier. Its evidence is read by `readConsentEvidence`. Whether
 *  it was asked as the case is published is seen to by the package that publishes. Admitted to a session of a member
 *  who holds contribute and may see the source. */
// canon:f5684r — A consent covers one entry for one audience
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const recordConsent: Op<
  {
    readonly source: string;
    readonly to: ConsentTo;
    readonly given: string;
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | ClaimUnconfirmed
  | GivenMalformed
  | EvidenceMissing,
  "authored"
> = recordConsentImpl;

/** Takes a source, what they take back or everything, the instant they did so and the evidence, and records that the
 *  source took their consent back, or gave none. A member who knows only the day gives its last instant, or now where
 *  it is today. It is never refused for want of a consent. Admitted to a session of a member who holds contribute and
 *  may see the source. */
// canon:f5684r — A consent covers one entry for one audience
export const recordWithdrawal: Op<
  {
    readonly source: string;
    readonly of: ConsentEntry["of"];
    readonly given: string;
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | GivenMalformed
  | EvidenceMissing,
  "authored"
> = recordWithdrawalImpl;

// ---- what may be shown ----

/** A detail that may be shown to an audience, and why: a consent stands; or it is public already, with where. A
 *  source's pseudonym is one, by consent alone; a link between two sources is none.
 *
 *  Public already is only what an entry known to the public gives a public citation for (`PublicAt`), while a document
 *  cited so is still held and nobody has given it since. A hostile claim never is, wherever it was published, nor an entry that confirms one: to
 *  repeat it would tell that it is true. Nor is a detail of the same kind as any hostile claim ever recorded of the
 *  source, an attribute's kind being what it is of, whoever is said to have revealed it: that takes the source's
 *  consent. An entry whose place another took, one that was mistaken, and one confirming a claim whose consent was
 *  withdrawn are shown to no one, whatever consent was given for them. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export type Shown = {
  readonly detail: Detail;
  readonly is: "name" | "pseudonym" | SourceAttribute;
  readonly value: string;
} & ({ readonly basis: "consent" } | { readonly basis: "already_public"; readonly where: PublicAt });

/** Takes a source and an audience, and answers the details that may be shown to it, of the entries the call sees and as
 *  they stand to it. Nothing is said of the rest, not even that there is any. It answers only what consent or the
 *  public record opens, so it is no reading of a withheld detail and is not logged. A detail known and not stored is
 *  never here. Admitted to a member's session. */
// canon:k6sc1p — A source's identity is a ladder
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:97pwfh — The team may record that a detail is known without storing it
export const mayBeShown: Op<
  { readonly source: string; readonly audience: Audience },
  readonly Shown[],
  ArgumentsMalformed | NotASession | SourceUnknown,
  "look"
> = mayBeShownImpl;

/** What a document stands on, for an audience, by all its arrivals:
 *  `no_source`, one of them at least came from no person: the record or the member's own browser fetched it, a member
 *  made it or states that no one gave it, it came with another team's case, or it is a citation that holds no bytes. A
 *  case cites it by that, and tells nothing of anyone who gave it as well;
 *  `named`, every arrival was given, and at least one of their sources may be named;
 *  `withheld`, every arrival was given and stated, and none of their sources may be named;
 *  `undetermined`, none may be named, and a member has still to say who gave one of them, or what it was made from is
 *  expunged and it can't be told who else gave that: it is to be treated as withheld.
 *
 *  It is judged on everything held, whatever the call may see, so that what is hidden from a caller is never read as no
 *  source. A file cut from an archive, a redacted copy, and the part kept of a register's file that the record holds,
 *  rest on what they came from. A detail that is public already
 *  counts, here and in `SourceTold`, only where everyone who may see the document may see its entry, so that a case
 *  never tells its other readers what some members alone were told. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type Rests = "no_source" | "named" | "withheld" | "undetermined";

/** Why a source is not named: nothing lets the team name them, neither their consent nor a public record of it. It is
 *  the one reason, the same whether or not the team knows who they are or was refused, since to say that would tell a
 *  reader that there is a name to be had. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type WithheldReason = "nothing_allows_naming";

/** One source behind a document, for the package that publishes: the source; the receipts of the knocks by which this
 *  document came from them, each as its fingerprint and the day it came in, by UTC, `YYYY-MM-DD`, none for a source who
 *  came another way; what may be shown of them; why their name is withheld, `null` where it is not; and each member
 *  who has said whether they know who the source is, with their latest word (`sayKnowsSource`). Whoever isn't there
 *  hasn't said, and no one is taken to know for having recorded something of the source. Who they are is for that
 *  package to ask them and to credit them by: it is told to no other member, and in a case only as each chooses. One that shows
 *  nothing is "an unnamed source", with a receipt's fingerprint and day, which are kept though the knock's file is
 *  expunged. The time is not given here: it can point to who was at work, or whose network was used. `arrivalsGiven`
 *  gives it to be judged by, and never published. The source has it on their own receipt. Withholding it hides the hour
 *  from a case's readers, and not from whoever has the timestamp service's log, or watched the request, since the
 *  material's own digest was sent there at that hour. */
// canon:bas156 — Published case
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:zqh104 — The timestamp service has seen the fingerprint of a source's material at the hour it came in
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type SourceTold = {
  readonly source: SourceId;
  readonly receipts: readonly { readonly fingerprint: Sha256Hex; readonly day: string }[];
  readonly shown: readonly Shown[];
  readonly withheld: WithheldReason | null;
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  readonly said: readonly { readonly by: Actor; readonly knows: boolean }[];
};

/** Which of a document's trusted timestamps may be shown to an audience without telling the hour at which someone who
 *  may not be named gave it. `any`: no person gave it, or every one who did may be named. `day_end`: a source of it is
 *  withheld, not yet stated or can't be told, though another may be named, so only the one asked after the day had
 *  ended is shown. Where none such is held, the case says that it has none it can show, and an earlier one is not put
 *  in its place. In both, that an earlier one is held and left out is said only where one is held, since a first
 *  request can fail for good. `since`: it stands on `no_source` and a person gave it as well. Only one that was asked
 *  for an arrival no person gave, or by a member's later act, is shown, and only if asked at that instant or later, the
 *  instant being the first arrival no person gave. Which arrival one was asked for is told by its record and never
 *  judged from its date: a try, however late, of what was owed for a person's arrival is not shown, nor one whose
 *  record does not say. Where none is left, the case says of the document what it says of one that has no timestamp at
 *  all, in the same words, and never that one can't be shown, that an earlier one is held or that one was asked after a
 *  day had ended, since each would tell that somebody gave it. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type TimestampsShown = "any" | "day_end" | { readonly since: Instant };

/** What may be told of who gave a document, for an audience: what it stands on; each source of it, none where it stands
 *  on `no_source`; which of its timestamps may be shown; and what shows it genuine, with the member who
 *  said so, `null` where nobody has said that anything does. The member is told for that package to say to whoever
 *  prepares the case, who judges whether it is independent, as where it is the one who brought the document or knows
 *  its source; only `shown` is for the case. Whether evidence is independent is `sameGiver`'s to say.
 *  What a document's own words, its name, its note or its custody tell of a source, and what else in a case tells the
 *  hour, is not judged here. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type Attribution = {
  readonly rests: Rests;
  readonly sources: readonly SourceTold[];
  readonly timestamps: TimestampsShown;
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  readonly genuine: { readonly shown: ShownGenuine; readonly by: Actor } | null;
};

/** Takes the handle, the context of a member's session, a document and an audience, and returns what may be told of who
 *  gave it now, or refuses; for every other class of caller the document is unknown. The package that publishes asks
 *  it, and `withdrawalsWaiting`, last, in the turn in which the case becomes public: both answer at once and wait for
 *  nothing. The sources' ids, and why only some timestamps may be shown, are for that package to judge by, and never to
 *  be published or told to its caller. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export const attributionOf: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
) => Outcome<Attribution, DocumentUnknown> = attributionOfImpl;

/** Takes the handle, a call's context, a document and an audience, and returns what the document stands on, or refuses
 *  one the call may not see. It is all that a grade needs, tells of no source, and so answers a call of any class, the
 *  assistant's too. */
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export const restsOf: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
) => Outcome<Rests, DocumentUnknown> = restsOfImpl;

/** Takes the handle and documents, and returns each two of them behind which stands one source, or two that a standing
 *  entry says are one person, so that neither is independent evidence beside the other. A document that stands on
 *  `no_source` is in no pair. Internal: it applies no sight, and says nothing of who. */
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
// canon:54kb1a — A claim that two sources are one person does not merge them
export const sameGiver: (
  sources: Sources,
  documents: readonly Id<string>[],
) => readonly (readonly [Id<string>, Id<string>])[] = sameGiverImpl;

/** Takes the handle and documents, and returns those behind which a source stands whose withdrawal waits in the inbox.
 *  While any does, a case that shows anything of the source is not published, a scheduled one included. A document that
 *  stands on an arrival no person gave names no source, and is not held; but a source whom a member stated when the
 *  withdrawal came, or since, stands behind it until the withdrawal is recorded, whatever is stated of its giver
 *  meanwhile. Of one sending, as a response to a case, `withdrawnOf` is asked. Internal: it applies no sight, so that a
 *  withdrawal holds a publisher who may not see it. Its caller tells only that one waits. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const withdrawalsWaiting: (sources: Sources, documents: readonly Id<string>[]) => readonly Id<string>[] =
  withdrawalsWaitingImpl;

/** One arrival in which a person gave a document, or may have: its name, the one name it has however it is asked for; the
 *  document it is an arrival of, which is the page, the archive or the original where the one asked of was made from
 *  another; when it came into the record, no two arrivals of one document at the same instant; when it reached the team,
 *  which for what came through the inbox is when the item came, `null` where that isn't known, as of what was pulled
 *  before the team's copy was put back (rule: a copy put back), and else the same instant; whether it came through the
 *  inbox; whether the caller brought it in; whether it leads to the document asked of only as what the team's redacted copy
 *  was made from; and whether a source is stated for it, or a member has still to say.
 *
 *  `fromCopy` is `true` where the document is itself a redacted copy of what came by this arrival, and no file is known to
 *  have been cut from that: its bytes were sent by nobody then, and this arrival is never taken for how they were. An
 *  archive that was not opened is not told here from what holds no file. It is `false` where the document's bytes are
 *  known to have come by it, as for a file that stood in an archive that was sent, whatever copies hold it too; and for
 *  an arrival of the copy itself, which somebody sent. So it is asked of this arrival, where capture's field of that name
 *  (`Arrived.fromCopy`) is of the cutting.
 *
 *  It is `null` where neither can be told, though `whole` be true and what this is an arrival of be held. So it is where
 *  a redacted copy lies between and files were cut on the way: a file of the team's copy of an archive may have stood
 *  unchanged in the archive that was sent, or been covered, and the copy of a file may have been sent beside it. And so
 *  it is where a document in which the bytes came untold (`arrivalsUntold` of `intake/capture`) is expunged, be it the
 *  one this is an arrival of or one between: it may have held them, or been the original of a redacted copy. */
// canon:d5fzkw — Source and disclosure
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
export type ArrivalGiven = {
  readonly arrival: ArrivalId;
  readonly of: InformationId;
  readonly at: Instant;
  readonly reached: Instant | null;
  readonly throughInbox: boolean;
  readonly own: boolean;
  readonly fromCopy: boolean | null;
  readonly gave: "person" | "unstated";
};

/** Takes the handle, the context of a member's session and a document, and returns each arrival in which a person gave it,
 *  or may have, the first first and each once, through the inbox too; or refuses. For every other class of caller the
 *  document is unknown. One made from another has the arrivals of what it was made from, as `sourcesOf` says, beside
 *  any of its own; being cut from an archive, or made as a redacted copy, is itself no arrival here. The same bytes may
 *  also have come in a limited document though no arrival of this one says so (`arrivalsUntold` of `intake/capture`): the
 *  arrivals of that document are among these as though this one had been made from it, which `sourcesOf` doesn't tell. One
 *  that no person gave, or that a member states no one gave, is absent.
 *
 *  `whole` is false where the document was made from one the call may not see, whose arrivals are left out, or from one
 *  since expunged, of which only those are known that came through the inbox or whose giver was stated, and those of what
 *  it was made from in its turn (`sourcesOf`); and where one in which its bytes came untold is either: there may then be
 *  others, and the caller takes none for the only one. That a document lies behind that is told to nobody who may not
 *  see it.
 *
 *  It is for the package that keeps by which arrival something came. It tells of no source. The names and the instants
 *  are for that package to judge by: it publishes none of them, and shows a member no name (`ArrivalId`), but the
 *  document and the instant, by which `sourcesOf` and `recordGiver` know the same arrival. */
// canon:d5fzkw — Source and disclosure
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const arrivalsGiven: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<{ readonly arrivals: readonly ArrivalGiven[]; readonly whole: boolean }, DocumentUnknown> =
  arrivalsGivenImpl;

/** Whether whoever gave one arrival has taken it back: `stands`, a withdrawal that a member recorded does; `waits`, none
 *  recorded stands, and one of theirs waits in the inbox; `ended`, each recorded one has ended; `none`, none is held here
 *  that counts, or no person gave it; `unstated`, nobody has said who gave it, or its document is expunged and nothing is
 *  kept of who did, so that whether they withdrew can't be told. Neither of the last two says that none was made before
 *  the team's copy was put back (rule: a copy put back). */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type Withdrawn = "stands" | "waits" | "ended" | "none" | "unstated";

/** Takes the handle, a call's context, a document, the name of the arrival it is asked of, the instant from which that was
 *  given, and an audience, and returns whether whoever gave that arrival has withdrawn it, as its giver is stated now; or
 *  refuses a document the call may not see, nor could as it last was, and a name that is no arrival the document stands
 *  on, those among them that `arrivalsGiven` gives of a document in which its bytes came untold. Where the document, or
 *  one of those it stands on, is expunged, that a name of another document was one it stood on is taken from the caller.
 *
 *  It goes by that arrival and no other: neither who else gave the same bytes, nor how they came besides, nor what the same
 *  source gave before or since changes it, nor whether the call may see what the document was made from; and it is
 *  answered still once the document, or what it was made from, is expunged. A source that an entry says is the same person
 *  as another is not taken for them.
 *
 *  `given` counts only for what a member brought in: the first instant at which it may have reached them, `null` for the
 *  arrival's own; one later than the arrival is taken as the arrival's. What came through the inbox was given when the
 *  item came; where that isn't known (`ArrivalGiven.reached`), `given` counts for it as well, and with `null` every
 *  withdrawal of the source counts, whenever it was made. A recorded withdrawal counts where it is of everything, of a
 *  name or of the pseudonym, for that audience or a narrower one, and was made at that instant or later. One of any other detail, or of the consent to confirm a claim,
 *  says nothing of what they gave. It has ended once the source consents, later than they withdrew, that a name be shown
 *  to that audience, or, where it was of the pseudonym, that this be, and while that consent stands (`ConsentEntry`). One
 *  that waits counts whatever it is of and whenever it came, until it is recorded; and a source who was stated as the giver when it came, or since, counts for it too,
 *  whatever is stated meanwhile.
 *
 *  Whether a giver may be named is `attributionOf`'s and `restsOf`'s to say. It tells of no source, and so answers a call of
 *  any class, the scheduler's too. It answers at once, to be asked again in the turn that publishes: `attributionsChanged`
 *  doesn't promise to tell when the answer changes. */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const withdrawnOf: (
  sources: Sources,
  ctx: CallContext,
  of: { readonly document: Id<string>; readonly arrival: Id<string>; readonly given: Instant | null },
  audience: Audience,
) => Outcome<Withdrawn, DocumentUnknown | ArrivalUnknown> = withdrawnOfImpl;

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type SourceFeedPosition = Branded<number, "SourceFeedPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the documents for which
 *  what `attributionOf` answers may have changed, each time it may have, in order, with the position to read on from, for
 *  the packages that keep a case still to be published. It says neither what changed nor which source. What
 *  follows from another arrival of bytes held already, from limiting or opening a document that a detail was learned
 *  from, and what a change of one, or its expunging, makes of the documents made from it, is said at the consumer's next
 *  run (`sources-tell`), so `attributionOf` is asked again before a case is signed or published.
 *  Internal: it applies no sight. */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const attributionsChanged: (
  sources: Sources,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly changed: readonly { readonly position: SourceFeedPosition; readonly document: InformationId }[];
  readonly next: SourceFeedPosition | null;
} = attributionsChangedImpl;

// ---- a result from a paid service ----

/** The longest name of a service, in characters; a longer or a blank one is refused as words are. */
export const SERVICE_MAX: 200 = SERVICE_MAXImpl;
/** The document has no arrival at that instant, or of that name, that the call may see. */
export type ArrivalUnknown = "arrival_unknown";
/** A mark that one arrival of a document is a result of a paid or account-gated service: when it arrived; who captured
 *  it, whose mark it is; the service; and when it was marked. The address kept of it is the document's
 *  (`intake/review`'s `HeldDocument`). */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type PaidMark = {
  readonly arrived: Instant;
  readonly by: Actor;
  readonly service: string;
  readonly at: Instant;
};

/** Takes a document, the instant of the caller's own arrival of it, the service it is a result of, or `null` for none,
 *  which takes back a mark made in error, and, where the captured address' path itself tells what was searched for, the
 *  shorter address the member cuts it back to (`null` where the path tells nothing, and with no service); and marks
 *  that one arrival, answering the address kept of it and whether the longer one still stands whole (`AddressKept`).
 *  The latest mark governs, and none is removed.
 *
 *  In the same commit the address is cut back to where its path ends, or to the one given, in every place that kept it
 *  for them or for whoever was signed in, with what was observed of those fetches (`intake/withholding`'s
 *  `cutPaidAddress`), and where a member gave it here as evidence, a citation, a reason or what shows a document
 *  genuine, and wrote nothing more (`attributionsChanged` names the documents this changes the attribution of). It
 *  stays whole only where another captured it as a public page. The screen shows the member the path that stays, before
 *  and after, and says that the rest is destroyed. A mark made again may cut it further; one taken back brings nothing
 *  back. What was searched for is not asked, and is not to be written: so no reason is taken but the service.
 *
 *  While any litigation hold stands in the team, or none can be asked about, no service can be named, since that
 *  destroys what a hold keeps, and the arrival, where it was signed in, stays lowered as it is; a mark can be taken
 *  back. Its rung is terminal, and what it destroys can never be brought back. Admitted to a session of the member who
 *  captured it, holding contribute. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
export const markPaidResult: Op<
  {
    readonly document: string;
    readonly arrived: Instant;
    readonly service: string | null;
    readonly keep: string | null;
  },
  { readonly document: InformationId; readonly mark: PaidMark | null } & AddressKept,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | ArrivalUnknown
  | NotTheCapturer
  | AddressNotCut
  | HoldInPlace
  | HoldUnknown
  | WordsMalformed,
  "authored"
> = markPaidResultImpl;

/** Takes a document, and answers the marks standing on it. Admitted to a member's session. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const paidMarks: Op<
  { readonly document: string },
  readonly PaidMark[],
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = paidMarksImpl;

/** Takes the handle, and returns the reader capture asks whether an arrival is a paid result: true where a mark stands
 *  on it; `null`, which keeps it lowered, where none does and it came signed in, by a fetch or in the member's browser,
 *  or whether it did cannot be told; and false for every other. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export const paidReader: (sources: Sources) => PaidReader = paidReaderImpl;

// ---- expunging ----

/** What an expunging here removed: what it was; the ground; whether a litigation hold stood; and what still holds an
 *  item's file, of what the caller may see: another item with the same bytes, or a document, the one a pulled item
 *  became among them. Both are empty for a detail. That others hold it is not told here, but by
 *  `SOURCES_ITEMS`. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export type SourceExpunged = {
  readonly expunged: { readonly item: InboxId } | { readonly source: SourceId; readonly entry: EntryId };
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
  readonly stillHeld: { readonly items: readonly InboxId[]; readonly documents: readonly InformationId[] };
};

/** Takes an item, a ground and a reason, and removes its file with the name, the type and the digest it came with, its
 *  words and its contact, leaving that it came, that this was done, on what ground, by whom and when
 *  (`InboxItem.expunged`). The bytes are gone from the files that wait within the consumer's next run, unless another
 *  item holds them, and what still holds them is told (`SourceExpunged`), so that nothing stays in silence. The
 *  document a pulled one became stays, and is expunged by itself; when a document is expunged, its item loses the same
 *  by itself. A source's answer cannot be expunged. The reason is kept for good, so it never holds what was removed.
 *
 *  While any litigation hold stands in the team, or none can be asked about (`kernel/store`'s `askHold`, of the whole
 *  store, since a hold cannot be matched to an inbox item), the confidential ground is refused; the
 *  other three proceed and record it, a lawful demand only where its kind is one an active profile lists. Its
 *  rung is terminal, and it can never be undone. Admitted to a session of a member who holds contribute and may see the
 *  item. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const expungeItem: Op<
  { readonly item: string; readonly ground: ExpungeGround; readonly reason: string },
  SourceExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ItemUnknown
  | ItemStanding
  | GroundIncomplete
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeItemImpl;

/** Takes a source, an entry, a ground and a reason, and removes the entry's detail and its evidence, and that of every
 *  consent to it, for every reader, under the same rules as `expungeItem`. That something of its kind became known
 *  stays, with who recorded it, the readings of it and the expunging (`SourceEntry.expunged`), and it counts on the
 *  ladder as before; its public citation goes too. Admitted to a session of a member who holds contribute and may see
 *  the source, a reader of the detail or not. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:97pwfh — The team may record that a detail is known without storing it
export const expungeDetail: Op<
  {
    readonly source: string;
    readonly entry: string;
    readonly ground: ExpungeGround;
    readonly reason: string;
  },
  SourceExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | GroundIncomplete
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeDetailImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made here
 *  while a litigation hold stood, or could not be asked, for the package that keeps the holds, which alone can tell the
 *  hold's placer and the administrators: that one was made, on what ground, by whom and when, and never of which
 *  source. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const expungedUnderHold: (
  sources: Sources,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SourceFeedPosition;
    readonly was: "item" | "detail";
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SourceFeedPosition | null;
} = expungedUnderHoldImpl;

// ---- what members are told ----

/** What an item about an inbox file removed elsewhere says: that the same file was removed elsewhere, as unlawful to
 *  hold, as confidential, or because an order or a demand required it. */
export type FileHeldCode = "removed_elsewhere" | ExpungeGround["ground"];

/** The kinds of item sources puts before members, for the composition root to bind to the catalog: one, a To-do for
 *  each inbox item that still holds the file of another that was expunged, or of a document that was removed
 *  (`documentsGone`), and for each document that still holds the file of an inbox item that was expunged. It is
 *  addressed, for an inbox item, to the administrators, and for a document as `HolderTold` says, naming to each caller
 *  only the projects they see; and is seen only by who may see what remains, which is the one thing it names. As for
 *  capture's own item, where the other was removed as confidential it is seen only by who could see that one too; and
 *  on the other three grounds it says the ground and when, and nothing else of the other. Where several were removed,
 *  what remains has one item still, which tells of the first removed on the gravest ground, and not that there were
 *  others. It offers `expungeItem`, or
 *  withholding's `expungeDocument`; it leaves by the general "resolve", and by itself once what remained is gone. A
 *  knock raises no item, and nothing here is ever told of who a source is. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:ta4bwf — The doorbell's inbox and the task inbox share the word and nothing else
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const SOURCES_ITEMS: readonly [ItemKind<FileHeldCode>] = SOURCES_ITEMSImpl;
