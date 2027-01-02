// The contract of `intake/inbox`: what arrives from people who are not members, and waits until a member acts on it.
// The doorbell with its bounds; every item with its file, its words and a way to reach its sender; the secret by which
// a sender is known again, and so the sender's id and pseudonym; what members did with an item; the gatekeeper; and the
// removal of an item, with what still holds its file.
//
// Who a source is, what they consent to and what may be told of them are `intake/sources`'s, which stands above this
// package and asks it here. This one knows no name and no detail of a source beyond what a sender handed in, and says
// of an item to nobody more than the owner of its kind allows. Every op admits a member's own session alone, but for
// the two a person with no account reaches (`doorbell`, `knock`); none admits the assistant or the operator's token,
// since what an AI or a tool reads has left the inbox; and what is refused never says why where that would tell of a
// sender. It lives in the corpus, in tables no other package reads.

// Rule: for `intake/sources`. An item so marked is for that package alone and is internal: it applies no sight but
// where it takes a call's context, and what it answers is told to nobody by itself. One that takes a transaction joins
// the caller's, open in the corpus, writes there with this package's own store handle and awaits nothing; what it wrote
// goes with that transaction where it is undone.

// Rule: a source's answer. What a source answers by their secret is an item of the kind `answer`. It waits here and
// nowhere else; `intake/sources` alone says what it means, who sees it and that it is recorded (`AnswerHold`). A
// withdrawal by a secret known here is never lost, refused or hidden. What comes, and what each does to
// `intake/sources`:
//
// | What happens | Here | Counted | For `intake/sources` |
// |---|---|---|---|
// | a withdrawal, the same not waiting | a new item, which waits | no | it holds publication from this commit on |
// | the same withdrawal again while it waits | its time moves on (`SourceAnswer.at`); no second item | no | it ends a consent that came between the two |
// | a consent | a new item, which waits | yes | nothing until it is recorded |
// | an answer that isn't recognized | nothing is kept | yes | it refuses the sender, saying no more |
// | a consent, or one not recognized, while a bound is reached | nothing is kept | no | the bound is told |
// | a member records it (`recordAnswerItem`) | recorded, and kept for good | | it stands in the source's history from this same commit on, and a withdrawal's waiting ends there |
// | a member discards a consent | discarded; cleared after `DISCARDS_KEPT_DAYS`; until then it can be returned, and waits again | | nothing |
// | a member would discard, clear or expunge a withdrawal, or expunge any answer | refused (`item_standing`) | | nothing |
// | something its sender gave is expunged, or a detail of theirs is | it stays as it is | | nothing |
// | it is put back from a team's copy (rule: a copy put back) | as it stood in the copy, waiting or recorded | | a withdrawal that waited holds publication again |
//
// While no package has bound the kind, nobody can be told who may see an answer: `inbox` and `inboxItem` then throw,
// whether or not one waits, so that a withdrawal is never passed over in silence. `startSources` binds it before any
// call is served.

// Rule: a copy put back. What a sender gave is a source's: the items with their words and contact, the senders with
// their pseudonyms, and what was removed of an item leave the team in a complete copy alone, and there only locked
// (`LeavesLocked` of `kernel/store`); while no complete copy is made, they leave in none. They come back member by
// member, as each opens their part (`intake/source-parts`); until then, and in a reduced copy, nothing here says that there were any: `kernel/store`
// keeps back the mark of what was expunged in such a table too, and the totals of knocks turned away stay behind in
// both kinds.
//
// The bytes of a file that waited stay behind in both kinds (`InboxItem.fileStayed`), being no part of the record.
// Whoever asks for a copy, signs it or learns of it is to be told so beforehand, by `slice/export`, so that members
// first pull what is to go along.
//
// The key that senders' secrets are digested under (`InboxStart.secretKey`) leaves in a complete copy alone, locked: a
// member's part holds it where it holds a sender with a secret, and so it does each earlier key such a sender was known
// by. Where a part is opened in another installation, the key is kept there beside its own, encrypted under it, and both
// serve. Until a part that holds them is opened, and after a reduced copy, senders from before are known nowhere: a
// withdrawal by the right secret is not recognized then, and is refused like any other failure, which the sender is
// told, and can then reach a member another way. A secret presented here meanwhile makes a new sender, as any does. When
// a part brings the earlier one back, each keeps their id, their pseudonym and what is told of them. That they are one
// is known from the same digest, or, where the two came by different keys, once the secret next comes with a knock or
// with an answer that is taken (`takeAnswer`), and stays known whichever part is opened after it; from then on what the
// secret says is said by both (`Sender.same`).
//
// What members did here stands, whichever part is opened after it. What was last done with an item governs, by when it
// was done, but that one pulled or recorded stays so: one that was returned here isn't discarded again by a part, and
// one that was cleared here doesn't come back. What was expunged stays expunged: a part brings
// back nothing of it, and what one part says was expunged is taken out of what another brought before. An address that
// was cut back here in every reason (`cutInReasons`) comes back cut. A part that is still closed can't be looked into,
// and may hold such a thing, sealed, until it is opened.

import type {
  AlreadyHeld,
  ArrivalId,
  Captured,
  CapturePage,
  Capturing,
  HeldOpenly,
  InformationId,
  LetterAsSent,
  LetterMalformed,
  LimitRefused,
  PositionMalformed,
  PurposeUnknown,
  RegistrationRefused,
  WaitingFiles,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { FilesUnavailable, OverLimit } from "@civicsmith/intake-captured-files";
import type { ArrivalMalformed, FileNotWaiting, FileStated, Gathering } from "@civicsmith/intake-gathering";
import type { DemandKindUnlisted, KnownDemand, WithholdingActs } from "@civicsmith/intake-withholding";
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
  OwnerGiven,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import {
  answersHeld as answersHeldImpl,
  bindAnswers as bindAnswersImpl,
  recordAnswerItem as recordAnswerItemImpl,
  takeAnswer as takeAnswerImpl,
} from "./src/answers.ts";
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
  discardItems as discardItemsImpl,
  doorbell as doorbellImpl,
  expungeItem as expungeItemImpl,
  gatekeeper as gatekeeperImpl,
  INBOX_PACKAGE as INBOX_PACKAGEImpl,
  inbox as inboxImpl,
  inboxItem as inboxItemImpl,
  knock as knockImpl,
  knocksTurnedAway as knocksTurnedAwayImpl,
  messagesNaming as messagesNamingImpl,
  pullItem as pullItemImpl,
  returnItem as returnItemImpl,
  setGatekeeper as setGatekeeperImpl,
} from "./src/declare.ts";
import { itemsChanged as itemsChangedImpl } from "./src/feed.ts";
import {
  DISCARDS_KEPT_DAYS as DISCARDS_KEPT_DAYSImpl,
  fileItem as fileItemImpl,
  itemRecorded as itemRecordedImpl,
  itemsWaiting as itemsWaitingImpl,
  waitingFile as waitingFileImpl,
} from "./src/inbox.ts";
import {
  cutInReasons as cutInReasonsImpl,
  itemLetGo as itemLetGoImpl,
  itemSeen as itemSeenImpl,
  itemsKnown as itemsKnownImpl,
} from "./src/known.ts";
import { inboxLocked as inboxLockedImpl } from "./src/locked.ts";
import { INBOX_ID as INBOX_IDImpl, SOURCE_ID as SOURCE_IDImpl } from "./src/names.ts";
import { SOURCES_ITEMS as SOURCES_ITEMSImpl } from "./src/notices.ts";
import { INBOX_READINGS as INBOX_READINGSImpl } from "./src/readings.ts";
import { expungedUnderHold as expungedUnderHoldImpl } from "./src/removing.ts";
import { SECRET_CHARACTERS_MIN as SECRET_CHARACTERS_MINImpl } from "./src/secret.ts";
import {
  makeSender as makeSenderImpl,
  releaseSender as releaseSenderImpl,
  senderBySecret as senderBySecretImpl,
  senderOf as senderOfImpl,
} from "./src/senders.ts";
import { startInbox as startInboxImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables, its two id
 *  kinds and its dependencies. Every table is exempt from purge, since a source's withdrawal may be waiting there. What
 *  a sender gave, who sent it and what became of it, and the keys of earlier Civicsmiths by which senders' secrets are
 *  known, leave locked (rule: a copy put back); whether the gatekeeper is on travels in every copy; and the totals of knocks turned away, which tell when people knocked, the counts by which bounds are held, the
 *  files being put, the addresses cut back, the feed and the places read to never leave. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const INBOX_PACKAGE: PackageDeclaration<CorpusScope> = INBOX_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table whose rows travel: no history, file or text. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const INBOX_READINGS: OwnerReadings = INBOX_READINGSImpl;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type Inbox = Branded<object, "Inbox">;

/** Answers whether a member is active on the team now. The shape of `kernel/authority`'s reader. */
export type ActiveMember = (member: Actor) => boolean;

/** Removes what one package keeps of the file that waits with an item, given the open transaction in which the item
 *  stops holding it, which it joins, and the item. It awaits nothing; a throw undoes the act. The shape of
 *  `intake/file-safety`'s `forgetWaiting`, with its handle given. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type WaitingForgetter = (tx: Transaction, item: Id<string>) => void;

/** What this package is given at startup: its store handle; the files that wait, which no other package is given; what
 *  removes the safe view made of one, called wherever an item is pulled, cleared or expunged; its holds on ops, the
 *  record, the scheduler and the catalog of what is put before members, bound with `SOURCES_ITEMS`; the handles of
 *  `intake/capture`, `intake/gathering` and `intake/withholding`; the key senders' secrets are digested under, a
 *  binding of this team's alone, drawn as Civicsmith is installed, kept the same ever after, shown to nobody, and in
 *  no copy but the locked parts of a complete one; the readers of the contribute capability, of active members and of a project's owners, whom
 *  `SOURCES_ITEMS` may be addressed to; whether an active jurisdiction profile lists a kind of lawful demand; the clock
 *  and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type InboxStart = {
  readonly store: PackageStore;
  readonly waiting: WaitingFiles;
  readonly forgetWaiting: WaitingForgetter;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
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
 *  again, nor a source withdraw, so the inbox does not start. */
export type SecretKeyMalformed = "secret_key_malformed";

/** Takes what this package is given; registers the consumers `inbox-clear` and `inbox-gatekeeper`, and the producer of
 *  `SOURCES_ITEMS`; provides every op below; and returns the handle, or refuses, naming the package that refused a
 *  registration and carrying its code. Called once by the composition root, at startup, before `startSources` of
 *  `intake/sources`; it then gives `waitingFile` to `intake/file-safety`.
 *
 *  `inbox-clear` clears what was discarded (`DISCARDS_KEPT_DAYS`), each batch inside `kernel/store`'s `askHold` of the
 *  whole store and only where that answers that no hold stands, so that while one does, or none can be asked about,
 *  nothing discarded is cleared (`DISCARDS_KEPT_DAYS` says what of this locks change); takes from an item whose document is gone (`documentsGone` of `intake/withholding`)
 *  everything its sender gave; drops the fingerprints of senders that no bound still counts; and drops each waiting
 *  file that no item holds. Two items may hold the same bytes, so a file is dropped only when the last of them has let
 *  it go. A file is named in this package's own rows before it is put, so one put for an item that was then refused, or
 *  never written, is found and dropped, and one that could not be dropped is tried again at every run.
 *  `inbox-gatekeeper` does what `Gatekeeper` says, while it is on. Each re-derives what is due from what is held, may
 *  run twice or be stopped at any instant, and does what has waited longest first. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const startInbox: (
  start: InboxStart,
) => Outcome<
  Inbox,
  SecretKeyMalformed | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startInboxImpl;

/** Takes the handle, and returns what this package offers of its tables that leave locked (rule: a copy put back), for
 *  the composition root to register with `intake/source-parts` before that of `intake/sources`. A member's part holds
 *  each item they may see, with what `inboxItem` would answer them of it in a session of their own, what became of it,
 *  what `ItemKnown` and `ItemFiled` say of it, and its sender; each other sender whom they may see, as they would an answer of theirs of everything
 *  (`bindAnswers`), one whom a member stated among them; of each sender every digest of their secret, and the key each
 *  was made under, by which the member it is for could test a guess at that secret, and nobody else. It is asked with the context of a member who is away, and the
 *  owner of each kind answers for them alike (`InboxKindSpec.seen`); while the kind `answer` isn't bound, it throws.
 *  `expungings` counts the items emptied for good and the reasons in which an address was cut back, and only grows. Put
 *  back, an item or a sender that is held already stays, and takes what the part says more of it, but for what was done,
 *  expunged or cut back here.
 *
 *  Nothing in a part says that there was anything which its member may not see, but for one thing: each says of every
 *  item expunged by itself that one was, by a digest of its id, which tells nobody more who never had the id. So an
 *  earlier copy's part, carried on still closed, brings back nothing of it, though its member could see it then and
 *  sees it no longer; it comes back, empty, with a part that says how it was expunged. Of an item of another package's
 *  kind that was cleared, and that its member no longer sees, their part doesn't say so, and such an earlier part
 *  brings it back. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
export const inboxLocked: (inbox: Inbox) => OwnerGiven<CallContext> = inboxLockedImpl;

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
/** The bounds on a source's answers (`answerAsSource` of `intake/sources`), the same figures counted apart from knocks.
 *  They bound every answer but one: a withdrawal by a secret the team knows is taken whatever came before it, from that
 *  address or any other, so that no flood of knocks or of made-up secrets keeps a source from withdrawing. */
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
 *  different at every other, but that a sender from before a move keeps the one they had. It says only that the same secret was presented. */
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
 *  secret or the pseudonym were known before, but to a sender from before a move, who is told the pseudonym they had
 *  (`Pseudonym`). Where the files cannot be reached it says so, and is neither a bound reached nor a receipt. */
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

/** The name of a kind of inbox item: lower-case words of `[a-z0-9]` joined by underscores. `knock` is this package's
 *  own, and `answer` is `intake/sources`' (`bindAnswers`). */
export type InboxKindName = Branded<string, "InboxKindName">;

/** A kind of inbox item another package owns, such as a recipient's comment on a review copy or a response to a
 *  published case: its name; its bounds, counted apart from every other kind's; the largest file it takes, 0 for none;
 *  whether a member may discard one, rather than only its owner's act end it; and who sees one, by what it is about, in
 *  the owner's own terms. A reader that cannot tell answers false. It only reads, and is asked for a member who is away
 *  too, whose part of a team's copy is made (`inboxLocked`): it then answers as in a session of theirs. */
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
  inbox: Inbox,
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

/** Takes the owner's hold, the context of a member's own session, how what an item is about begins, in the owner's own
 *  terms, a position (or `null`) and a limit, and returns the items of the owner's kind about such a thing that wait,
 *  the oldest first, as the call may see them: none that was handled, discarded or expunged. An owner whose terms begin
 *  with the thing its items are for, such as a draft, so finds those of one of them, and no item about another is read.
 *  Nothing says that an item the call may not see was left out. A position is of the list it was given for alone. */
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:m3nb22 — A count is a disclosure
export const itemsWaiting: (
  hold: InboxHold,
  ctx: CallContext,
  begins: string,
  after: string | null,
  limit: number,
) => Outcome<CapturePage<InboxItem>, NotASession | PositionMalformed> = itemsWaitingImpl;

/** How a member states and weighs what an item's file is, what it is for, and the projects it is limited to (`null` for
 *  the whole team). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export type PullStated = Pick<FileStated, "evidence" | "letter" | "weighing" | "purpose" | "limitedTo">;

/** Why the file of an item can't be made a document: a code of the inbox's, or of `admitPulled` of
 *  `intake/gathering`. */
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
  | HeldOpenly
  | LetterAsSent;

/** The document an item's file became; the name of the arrival by which it came, the same however often it is asked;
 *  and whether the record held the document already. The name is for the item's owner to keep, and `withdrawnOf` of
 *  `intake/sources` is asked by it. */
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
 *  meanwhile. Who gave it is stated as an upload's giver is (`recordGiver` of `intake/sources`), by the member who
 *  filed it. */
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
/** The item does not stand as the act needs: it was handled already, was not discarded, was expunged, holds no file, or
 *  one that stayed behind in a team's copy (`InboxItem.fileStayed`), is of a kind that only its owner's act records, or
 *  is one that only being recorded ends, as a source's withdrawal is. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type ItemStanding = "item_standing";

/** Why the gatekeeper discarded an item. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export type GatekeeperReason =
  /** An earlier knock that every member may see, waiting or discarded and still kept with its file, is of the same
   *  bytes, and this one says nothing new: it has no note, or the same one. */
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
 *  nothing more can be done with it. `file` is what it holds, with the name and type its sender gave; `fileStayed` that
 *  its bytes, which waited, stayed behind when the team's copy was put back, so that it can be neither looked at nor
 *  pulled; `words` and `contact` are the sender's own, shown as theirs and never as evidence that they are so. `source`
 *  is who sent it, for a knock and an answer, and `pseudonym` the secret they presented. `answer` is what a source
 *  answered. `about` is what an item of another package's kind is about, in that package's terms. `document` is what a
 *  pulled one became, and `project` the project it was pulled for, told only to a call that sees that project in full.
 *  `holdsPublication` marks a source's withdrawal nobody has recorded.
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
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
  readonly fileStayed: boolean;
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
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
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

/** Takes an item, whose id its sender has as their receipt's number, or a document, which stands for each item that the
 *  call may see whose file it is; and answers the items sent by people with no account, the newest first and at most 200,
 *  each by the first 200 numbers in it,
 *  that name such a number in what their sender typed or in a plain text that they handed over, as far as the call may see
 *  them, a handled and a discarded one among them, until it is cleared. A number in any other file isn't found, nor one
 *  in an item that came before this was looked for. Whoever names it is not known to be who sent the item, and what they
 *  want with it a member reads: nothing is held back by it. In `names` it answers the other way
 *  round: the items, of the first 200 it names, whose numbers the item asked of gives, as far as the call may see it and
 *  them; of a document none. Whether what is asked of is known isn't said. Admitted to a member's session. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:m3nb22 — A count is a disclosure
export const messagesNaming: Op<
  { readonly of: string },
  { readonly messages: readonly InboxId[]; readonly names: readonly InboxId[] },
  ArgumentsMalformed | NotASession,
  "look"
> = messagesNamingImpl;

/** Takes the handle, the call's context and an item, and returns the file that waits with it, a discarded one's too
 *  until it is cleared; or refuses one that holds none, was pulled or was expunged, or whose file stayed behind in a
 *  team's copy (`item_standing`). It is for `intake/file-safety`, whose safe view is the one way a waiting file is
 *  looked at (`waitingView`), and which the composition root gives it to, bound to the handle. It answers a member's
 *  own session alone: for every other class of caller the item is unknown. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const waitingFile: (
  inbox: Inbox,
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
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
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
 *  contact, unless whether a litigation hold stands cannot be told. Where locks are registered (`registerLocks` of
 *  `kernel/store`) a locked copy stays while one stands, with its file; where none are, a hold keeps the item itself. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export const DISCARDS_KEPT_DAYS: 7 = DISCARDS_KEPT_DAYSImpl;

/** Takes items and one reason, and discards each, answering each by itself. One stays in the inbox, with the reason,
 *  until it is cleared. A source's withdrawal cannot be discarded, nor can one a kind's owner alone ends. Admitted to a
 *  session of a member who holds contribute. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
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

// ---- expunging ----

/** What an expunging here or in `intake/sources` removed: what it was; the ground; whether a litigation hold covered
 *  it, or none could be asked; and what still holds an item's file, of what the caller may see: another item with the
 *  same bytes, or a document, the
 *  one a pulled item became among them. Both are empty for a detail. That others hold it is not told here, but by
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
 *  What a litigation hold does to the confidential ground `slice/litigation-holds` says ("what is covered, and what is
 *  locked"); it is asked of the whole store (`kernel/store`'s `askHold`), since a hold cannot be matched to an inbox
 *  item. The other three proceed and record what was answered, a lawful demand only where its kind is one an active
 *  profile lists. Its rung is terminal, and it can
 *  never be undone, by a part of a team's copy opened later either (rule: a copy put back). Admitted to a session of a
 *  member who holds contribute and may see the item. */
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

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings of an item
 *  made while a litigation hold stood, or could not be asked, for the package that keeps the holds, which alone can
 *  tell the hold's placer and the administrators: that one was made, on what ground, by whom and when, and never of
 *  which item. Those of a detail are `detailsExpungedUnderHold` of `intake/sources`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const expungedUnderHold: (
  inbox: Inbox,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SourceFeedPosition;
    readonly was: "item";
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

/** The kinds of item this package puts before members, for the composition root to bind to the catalog: one, a To-do
 *  for each inbox item that still holds the file of another that was expunged, or of a document that was removed
 *  (`documentsGone` of `intake/withholding`), and for each document that still holds the file of an inbox item that was
 *  expunged. It is addressed, for an inbox item, to the administrators, and for a document as `HolderTold` of
 *  `intake/capture` says, naming to each caller only the projects they see; and is seen only by who may see what
 *  remains, which is the one thing it names. As for the item of `intake/withholding`, where the other was removed as
 *  confidential it is seen only by who could see that one too; and on the other three grounds it says the ground and
 *  when, and nothing else of the other. Where several were removed, what remains has one item still, which tells of the
 *  first removed on the gravest ground, and not that there were others. It offers `expungeItem`, or `expungeDocument`
 *  of `intake/withholding`; it leaves by the general "resolve", and by itself once what remained is gone. A knock
 *  raises no item, and nothing here is ever told of who a source is. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:ta4bwf — The doorbell's inbox and the task inbox share the word and nothing else
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const SOURCES_ITEMS: readonly [ItemKind<FileHeldCode>] = SOURCES_ITEMSImpl;

// ---- a source, as far as the inbox knows them ----

/** A source's id kind: prefix `SRC`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export const SOURCE_ID: IdKind<"SRC"> = SOURCE_IDImpl;
/** A source's id. A source is the person behind something given to the team: one for each secret presented at the
 *  doorbell, and one more where a part of a team's copy brings a sender back whose secret had made another here
 *  (`Sender.same`), one for each knock without one, and one for each person a member states as a giver (`recordGiver`
 *  of `intake/sources`): an office that gave something is none. */
// canon:d5fzkw — Source and disclosure
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type SourceId = Id<"SRC">;

/** Whom something is known or shown to: the team, or everyone. What may be shown to everyone may be shown to the
 *  team. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type Audience = "team" | "public";

/** An entry's id in a source's history. */
export type EntryId = Branded<string, "EntryId">;
/** A detail of a source that may be shown or withheld: what an entry revealed, or their pseudonym. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type Detail = { readonly entry: EntryId } | "pseudonym";

/** What a source may consent to, one thing at a time: that a detail be shown to an audience; or that a hostile claim,
 *  by its entry, be confirmed, which shows nothing to anyone by itself. */
// canon:f5684r — A consent covers one entry for one audience
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentTo = { readonly detail: Detail; readonly audience: Audience } | { readonly confirm: EntryId };

/** What a source answered by their secret: to what, or everything about them; whether they consent or withdraw, which
 *  is also how they decline; and when, the last time where a withdrawal was sent again while it waited. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:f5684r — A consent covers one entry for one audience
export type SourceAnswer = {
  readonly to: ConsentTo | "everything";
  readonly answer: "consent" | "withdraw";
  readonly at: Instant;
};

/** A position in a feed of this package's or of `intake/sources`', read back only by the feed that gave it. Positions
 *  only increase. */
export type SourceFeedPosition = Branded<number, "SourceFeedPosition">;

/** A sender, whoever may see them: their id; their pseudonym, `null` where they presented no secret; whether they would
 *  be known here by their secret, which `false` says of one who presented none, and of one whose key isn't held here, as
 *  where this installation's own was replaced (rule: a copy put back); the others here who presented the same secret, which there are
 *  only where one of them came back after the secret had made another; and whether something of theirs that every
 *  member could see was cleared, so that they are seen by every member still. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
export type Sender = {
  readonly source: SourceId;
  readonly pseudonym: Pseudonym | null;
  readonly answers: boolean;
  readonly same: readonly SourceId[];
  readonly openly: boolean;
};

/** Takes the handle and a source, and returns the sender, or `null` for one that is not held (rule: for
 *  `intake/sources`). That a source exists is held here and nowhere else. */
export const senderOf: (inbox: Inbox, source: Id<string>) => Sender | null = senderOfImpl;

/** Takes the handle and the open transaction in which a member's act names a giver nobody held before, and makes a
 *  source for them with no secret and nothing sent, answering its id (rule: for `intake/sources`). */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:d5fzkw — Source and disclosure
export const makeSender: (inbox: Inbox, tx: Transaction) => SourceId = makeSenderImpl;

/** Takes the handle and a secret as it was presented, and returns whose it is, the one held here longest first: none
 *  for one nobody presented here, and more than one only where they are one (rule: for `intake/sources`). Of two whose
 *  digests were made under different keys `Sender.same` says so only once the secret came with a knock, or with an
 *  answer that was taken (rule: a copy put back). It does the same work, and so takes as long, whether or not the secret is known. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const senderBySecret: (inbox: Inbox, secret: string) => readonly SourceId[] = senderBySecretImpl;

/** Takes the handle, an open transaction and a sender with no secret of whom no item is left, and lets them go, as
 *  `intake/sources` judges what it holds of them (rule: for `intake/sources`): with `nothing`, the sender is removed,
 *  and their id answers as one never held; with `unseen`, they are kept, and what they gave openly no longer shows them
 *  to anybody. One with a secret or an item is a defect and throws. */
// canon:m3nb22 — A count is a disclosure
export const releaseSender: (inbox: Inbox, tx: Transaction, source: SourceId, left: "nothing" | "unseen") => void =
  releaseSenderImpl;

/** An item, whoever may see it: its id and kind; when it came; its sender, `null` for one of another package's kind;
 *  whether a secret came with it; the fingerprint of a knock's receipt, `null` for every other; whether what it held is
 *  gone, expunged with it or with its document; and, once its file was made a document, that, the name and the instant
 *  of the arrival it is, and the member who pulled or filed it, all kept though the document is expunged. */
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:bas156 — Published case
export type ItemKnown = {
  readonly item: InboxId;
  readonly kind: InboxKindName;
  readonly received: Instant;
  readonly source: SourceId | null;
  readonly bySecret: boolean;
  readonly fingerprint: Sha256Hex | null;
  readonly gone: boolean;
  readonly filed: {
    readonly document: InformationId;
    readonly arrival: ArrivalId;
    readonly arrived: Instant;
    readonly by: Actor;
  } | null;
};

/** Takes the handle and an item, a source, a document or an arrival's name, and returns that item, or every item that
 *  sender sent, or one who is the `same` (`Sender`), that became that document or that is that arrival, the first
 *  first; none where there is none, a cleared one among them, which every member could see until it was (rule: for
 *  `intake/sources`). The instants are to judge by, and never to be told. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export const itemsKnown: (
  inbox: Inbox,
  of:
    | { readonly item: Id<string> }
    | { readonly source: Id<string> }
    | { readonly document: Id<string> }
    | { readonly arrival: Id<string> },
) => readonly ItemKnown[] = itemsKnownImpl;

/** Takes the handle, a call's context and an item, and returns whether the call may see it, as `InboxItem` says;
 *  `false` for one that is not held (rule: for `intake/sources`). */
// canon:zs2kg2 — Inbox
export const itemSeen: (inbox: Inbox, ctx: CallContext, item: Id<string>) => boolean = itemSeenImpl;

/** Takes the handle and an item that a part of a team's copy names, and returns why it isn't held here though a part
 *  brought it or may bring it: it was cleared, as every member could see it until then; or it was expunged, of which
 *  only that is known. `null` where it is held, and where nothing here says, as of one that couldn't be read (rule: for
 *  `intake/sources`). */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const itemLetGo: (inbox: Inbox, item: Id<string>) => "cleared" | "expunged" | null = itemLetGoImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns each item of which
 *  something changed that may change what is known or told of a source, in order, with the position to read on from:
 *  its file was made a document; what it held is gone; it was cleared; a source's answer came, was sent again, was
 *  recorded, discarded or returned; it was put back from a team's copy; or its sender turned out to be one with another
 *  (`Sender.same`), which is said of every item of each. With it stand its sender and its document,
 *  as they are or last were, `null` for none. It is written in the commit of the change, and a reader keeps its own
 *  place (rule: for `intake/sources`). */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const itemsChanged: (
  inbox: Inbox,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly changed: readonly {
    readonly position: SourceFeedPosition;
    readonly item: InboxId;
    readonly source: SourceId | null;
    readonly document: InformationId | null;
  }[];
  readonly next: SourceFeedPosition | null;
} = itemsChangedImpl;

/** Takes the handle, the open transaction in which a paid result's address is cut back, that address and the shorter
 *  one kept, and puts the shorter in place of it in every reason given here that is the address and nothing more, and
 *  in each that a part of a team's copy brings later (rule: for `intake/sources`). `intake/sources` has asked the
 *  litigation hold for the whole act. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutInReasons: (inbox: Inbox, tx: Transaction, address: string, kept: string) => void = cutInReasonsImpl;

// ---- a source's answers ----

/** The hold on the kind `answer`, and on no other (rule: a source's answer). It has three rights that the hold on no
 *  other kind has: a withdrawal is taken without being counted; nobody may discard one; and the time of one that waits
 *  moves on when it is sent again. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type AnswerHold = Branded<object, "AnswerHold">;

/** What a source answered: who, to what or everything, and whether they consent or withdraw. */
export type AnswerGiven = Pick<SourceAnswer, "to" | "answer"> & { readonly source: SourceId };

/** Takes the handle and who may see an answer, by its source and by what it is about, and returns the hold; or refuses
 *  a second. It is asked of an answer that nobody gave, of everything, to tell whether a member away sees its source
 *  (`inboxLocked`). A reader that throws lets nobody see the answer in question, and what waits stays. Called by
 *  `startSources` of `intake/sources`. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
export const bindAnswers: (
  inbox: Inbox,
  seen: (ctx: CallContext, of: Pick<AnswerGiven, "source" | "to">) => boolean,
) => Outcome<AnswerHold, InboxKindTaken> = bindAnswersImpl;

/** Takes the hold, the context of the call that brought the answer, what the source answered, once for each sender it is
 *  kept for and none for an answer its owner doesn't recognize, and every sender whose secret came with it
 *  (`senderBySecret`), those it is kept for where they aren't given. It keeps each answer, in one commit, or counts it
 *  as the table says (rule: a source's answer), answering when it came. However many it is, it counts as one. Whoever
 *  presented the secret of an answer that is kept is the `same` (`Sender`) from this commit on, also where different
 *  keys had kept that from being seen (rule: a copy put back). A bound stands in the way of a consent and of what isn't recognized, and never of a withdrawal. The
 *  caller tells whoever sent what isn't recognized so; how long this takes doesn't. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:y34vs4 — Only an authenticated member's act writes record state
export const takeAnswer: (
  hold: AnswerHold,
  ctx: CallContext,
  given: readonly AnswerGiven[],
  presented?: readonly SourceId[],
) => Outcome<{ readonly received: Instant }, BoundReached> = takeAnswerImpl;

/** An answer as it is held: what was answered; its item; when it was first sent, and when last, which is later only for
 *  a withdrawal sent again while it waited; whether it waits; and, for one put back from a team's copy, when the part
 *  it was in was opened, `null` for every other. */
export type AnswerHeld = AnswerGiven & {
  readonly item: InboxId;
  readonly first: Instant;
  readonly last: Instant;
  readonly waits: boolean;
  readonly opened: Instant | null;
};

/** Takes the hold and an item, or `null` for every withdrawal that waits, whoever may see it, and returns the answers,
 *  the first first; none for an item that is no answer. It is asked at each use and never kept, so that what holds a
 *  publication is read from this one place. Internal: it applies no sight. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const answersHeld: (hold: AnswerHold, item: Id<string> | null) => readonly AnswerHeld[] = answersHeldImpl;

/** Takes the hold, the open transaction in which `intake/sources` writes what the source answered into their history,
 *  the context of the member's call, the item and the member's reason, and marks the item recorded by them, or refuses
 *  one that doesn't wait. Whether the member may see and record it is the caller's to have judged. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const recordAnswerItem: (
  hold: AnswerHold,
  tx: Transaction,
  ctx: CallContext,
  item: Id<string>,
  reason: string,
) => Outcome<true, ItemStanding> = recordAnswerItemImpl;
