// The contract of `intake/sources`: who a source is and what may be told of them, and the inbox where what a person who
// is not a member sends waits until a member acts on it, the doorbell's knocks among it.
// These are the most dangerous facts a team holds. So every op here admits a member's own session alone, but for the
// three a person with no account reaches; nothing here admits the assistant or the operator's token, since what an AI
// or a tool reads has left the inbox; no read tells a detail of a source beside other things, but only by itself, to
// the members named for it, each time written down; and what is refused never says why where that would tell of a
// source. It lives in the corpus, in tables no other package reads, none of which is ever exported.

import type {
  AlreadyHeld,
  ArrivalMalformed,
  Captured,
  CapturePage,
  Capturing,
  DocumentUnknown,
  FileNotWaiting,
  FileStated,
  FilesUnavailable,
  HeldOpenly,
  HoldCheckRegistered,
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
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAnAdministrator,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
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
  HoldCheck,
  HoldInPlace,
  HoldUnknown,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";

// ---- binding ----

/** What sources declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its tables,
 *  its id kinds and its dependencies. Every table is exempt from purge, the inbox included, since a source's
 *  withdrawal may be waiting there; and none is ever exported: an export names each and carries no row. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's disclosures, details, read log and marks are never exported
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export declare const SOURCES_PACKAGE: PackageDeclaration<CorpusScope>;

/** Sources' handle, given by the composition root to the packages that depend on sources. */
export type Sources = Branded<object, "Sources">;

/** Answers whether a member is active on the team now. The shape of `kernel/authority`'s reader. */
export type ActiveMember = (member: Actor) => boolean;

/** What sources is given at startup: its store handle; the files that wait, which no other package is given; its holds
 *  on ops, the record and the scheduler; the handles of provenance and of capture; the key knockers' secrets are
 *  digested under, a binding of this team's alone, kept the same across restarts and shared with nothing else; the
 *  readers of the contribute capability and of active members; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type SourcesStart = {
  readonly store: PackageStore;
  readonly waiting: WaitingFiles;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly capturing: Capturing;
  readonly secretKey: unknown;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMember;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** The key given for knockers' secrets is not text of at least 32 characters. Without one no sender could be known
 *  again, nor a source withdraw, so sources does not start. */
export type SecretKeyMalformed = "secret_key_malformed";

/** Takes what sources is given; registers with capture the reader of paid marks (`paidReader`); registers the
 *  consumers `sources-clear`, `sources-tell` and `sources-gatekeeper`; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup.
 *
 *  `sources-clear` clears what was discarded (`DISCARDS_KEPT_DAYS`), and takes from an item whose document was expunged
 *  everything its sender gave. `sources-tell` flags what cites a source's documents for re-evaluation (`SourceRung`).
 *  `sources-gatekeeper` does what `Gatekeeper` says, while it is on. Each re-derives what is due from what is held, may
 *  run twice or be stopped at any instant, and does what has waited longest first. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export declare const startSources: (
  start: SourcesStart,
) => Outcome<
  Sources,
  SecretKeyMalformed | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly code?: string }
>;

/** Takes the handle and the check `kernel/store` is given of whether a litigation hold stands, and registers it; there
 *  is one. Until it is, whether a hold stands cannot be told, and nothing discarded is cleared. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export declare const registerHoldCheck: (sources: Sources, check: HoldCheck) => Outcome<true, HoldCheckRegistered>;

// ---- what arrives, and its limits ----

/** An inbox item's id kind: prefix `INBX`, opaque. It is the receipt its sender is given. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export declare const INBOX_ID: IdKind<"INBX">;
/** An inbox item's id. */
export type InboxId = Id<"INBX">;

/** The most arrivals of one kind: from one sender, and in all, in any stretch of so many minutes. How many came is
 *  estimated by a sliding window: those of the stretch before, in proportion to how much of it the last minutes still
 *  reach, and those of this one. The method is published with the figures. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export type ArrivalBounds = {
  readonly perSender: number;
  readonly inAll: number;
  readonly minutes: number;
};

/** The doorbell's bounds: 5 from one sender and 10 in all, in any 10 minutes. */
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export declare const KNOCK_BOUNDS: ArrivalBounds;
/** The bounds on a source's answers (`answerAsSource`), the same figures counted apart from knocks, so that a flood at
 *  the doorbell never keeps a source from withdrawing. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export declare const ANSWER_BOUNDS: ArrivalBounds;
/** The largest file a knock holds: 8 MiB. */
export declare const KNOCK_BYTES_MAX: 8_388_608;
/** The fewest characters a knocker's own secret has. */
// canon:hd7czd — Hand material to the team
export declare const SECRET_CHARACTERS_MIN: 20;
/** The longest contact a sender leaves, in characters; a longer one is refused as words are, never cut. Their note has
 *  `intake/capture`'s `WORDS_MAX`. */
export declare const CONTACT_MAX: 300;

/** This sender has reached the bound on one sender (`_sender`), or the whole door has reached the bound in all
 *  (`_all`). Nothing was received, and nothing of it is kept but the day's total. `until` is the first instant at which
 *  one more would be let in if nothing else came. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:54cr6t — Knocks turned away are counted as totals only
export type BoundReached = "bound_reached_sender" | "bound_reached_all";

/** Takes nothing, and answers what someone about to knock is told: the bounds; the largest file and the fewest
 *  characters of a secret; and the bound in effect for them now, with until when, `null` for none. Admitted to a
 *  person with no account, and to a member's session. It counts as no knock. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:hd7czd — Hand material to the team
export declare const doorbell: Op<
  Record<never, never>,
  {
    readonly bounds: ArrivalBounds;
    readonly bytesMax: number;
    readonly secretMin: number;
    readonly inEffect: { readonly bound: BoundReached; readonly until: Instant } | null;
  },
  ArgumentsMalformed,
  "look"
>;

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

/** What a sender is told once their material is held: the receipt's id; the file's digest and size; when it came; their
 *  pseudonym, `null` where they gave no secret; and the secret made for them, told here and never again. */
// canon:sx5m84 — Hand the team material through the doorbell
// canon:hd7czd — Hand material to the team
export type KnockReceipt = {
  readonly receipt: InboxId;
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly received: Instant;
  readonly pseudonym: Pseudonym | null;
  readonly secret: string | null;
};

/** What was handed over holds nothing. */
export type KnockEmpty = "knock_empty";
/** The file is larger than `KNOCK_BYTES_MAX`. */
export type KnockTooLarge = "knock_too_large";
/** The sender's own secret is shorter than `SECRET_CHARACTERS_MIN`. */
export type SecretWeak = "secret_weak";

/** Takes what is handed over, a note and a way to reach the sender (`null` for none), and a secret or none, and keeps
 *  them in the inbox, answering the receipt; or refuses, keeping nothing. Admitted to a person with no account, and to
 *  no one else: a member uploads.
 *
 *  It writes one inbox item and its file, and touches nothing of the record. The bound is counted in the commit that
 *  writes the item, by the sender's opaque source and never their address; senders whose address is unknown count as
 *  one. The secret is held only as a digest under the team's key. Nothing the answer says tells whether the bytes, the
 *  secret or the pseudonym were known before. Where the files cannot be reached it says so, and is neither a bound
 *  reached nor a receipt. */
// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
// canon:kdt899 — What arrives at the doorbell is material, never an act
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export declare const knock: Op<
  {
    readonly material: Handed;
    readonly note: string | null;
    readonly contact: string | null;
    readonly secret: KnockerSecret;
  },
  KnockReceipt,
  ArgumentsMalformed | KnockEmpty | KnockTooLarge | WordsMalformed | SecretWeak | BoundReached | FilesUnavailable,
  "authored"
>;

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
export declare const bindInboxKind: (
  sources: Sources,
  kind: InboxKindSpec,
) => Outcome<InboxHold, InboxKindMalformed | InboxKindTaken>;

/** Takes the owner's hold, the context of the call that brought the item, what it is about, and its words, contact and
 *  file (`null` for what there is none of, but not all three), and keeps it in the inbox, answering its id and when it
 *  came; or refuses, keeping nothing. The owner has judged that its sender may send it. Nothing the sender gave becomes
 *  part of the record by it. */
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export declare const receiveItem: (
  hold: InboxHold,
  ctx: CallContext,
  about: string,
  sent: {
    readonly words: string | null;
    readonly contact: string | null;
    readonly file: Extract<Handed, { readonly file: Uint8Array }> | null;
  },
) => Promise<
  Outcome<
    { readonly receipt: InboxId; readonly received: Instant },
    KnockEmpty | KnockTooLarge | WordsMalformed | BoundReached | FilesUnavailable
  >
>;

/** Takes the owner's hold, a member's context and an item of its kind, and marks the item as recorded by that member;
 *  or refuses. The owner calls it after its own act is committed, naming the item in what it writes: where the instance
 *  is stopped between the two, the item still waits, the owner finds its act done, and calls again. A second call
 *  changes nothing. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, recorded with when and by whom
// canon:p832q6 — No transaction spans two scopes
// canon:rmtktn — The consequences of a change are written before the record of the change
export declare const itemRecorded: (
  hold: InboxHold,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<true, NotASession | ItemUnknown | ItemStanding>;

// ---- the inbox, as members see it ----

/** The item is not held, or the call may not see it; the two answer alike. */
export type ItemUnknown = "item_unknown";
/** The item does not stand as the act needs: it was handled already, was not discarded, holds no file, or is one that
 *  only being recorded ends, as a source's withdrawal is. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type ItemStanding = "item_standing";

/** Why the gatekeeper discarded an item. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export type GatekeeperReason =
  /** The same bytes already wait, or were discarded and are still kept. */
  | "same_again"
  /** It is words alone, and they are nothing but web addresses. */
  | "only_addresses";

/** The last thing done with an item: what; by whom, or that the gatekeeper did it, which is machine work, and why; when;
 *  and the member's reason, `null` for the gatekeeper's. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, recorded with when and by whom
// canon:zs2kg2 — Inbox
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type ItemHandled = {
  readonly act: "pulled" | "recorded" | "discarded" | "returned";
  readonly by: { readonly member: Actor } | { readonly gatekeeper: GatekeeperReason };
  readonly at: Instant;
  readonly reason: string | null;
};

/** An inbox item, as the call may see it. `status` is `new` until a member handled it, and again once one returned it;
 *  a handled one stays in the list, and a discarded one until it is cleared. `file` is what it holds, with the name and
 *  type its sender gave; `words` and `contact` are the sender's own, shown as theirs and never as evidence that they are
 *  so. `source` is who sent it, for a knock and an answer, and `pseudonym` the secret they presented. `answer` is what a
 *  source answered. `about` is what an item of another package's kind is about, in that package's terms. `document` is
 *  what a pulled one became, and `project` the project it was pulled for, told only to a call that sees that project in
 *  full. `holdsPublication` marks a source's withdrawal nobody has recorded.
 *
 *  Every member sees a knock, and an answer whose source they see; an item of another kind is seen as its owner says.
 *  Once pulled, an item is seen by whoever may see the document: one that was limited to projects is absent for everyone
 *  else, from here, from every count and from its sender's other material. */
// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:zs2kg2 — Inbox
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
export type InboxItem = {
  readonly item: InboxId;
  readonly kind: InboxKindName;
  readonly received: Instant;
  readonly status: "new" | "handled" | "discarded";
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
export declare const inbox: Op<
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
>;

/** Takes an item, and answers it. Admitted to a member's session. */
// canon:tyc11w — Move a knock into the record, or discard it
export declare const inboxItem: Op<
  { readonly item: string },
  InboxItem,
  ArgumentsMalformed | NotASession | ItemUnknown,
  "look"
>;

/** Takes the handle, the call's context and an item, and returns the file that waits with it, or refuses; for the
 *  package that shows a file in safe view, which is the one way a waiting file is looked at. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export declare const waitingFile: (
  sources: Sources,
  ctx: CallContext,
  item: Id<string>,
) => Outcome<NonNullable<InboxItem["file"]>, ItemUnknown | ItemStanding>;

/** One day's arrivals turned away at the doorbell, by the UTC day: how many in all, whatever the reason; and how many of
 *  them when the bound in all was reached. */
// canon:54cr6t — Knocks turned away are counted as totals only
export type TurnedAway = { readonly day: string; readonly count: number; readonly whileFull: number };

/** Takes nothing, and answers the last 30 days' totals of knocks turned away, the latest first, leaving out a day with
 *  none. No sender, time or content is kept of any. It is read on the inbox page and never notified. Admitted to a
 *  member's session. */
// canon:54cr6t — Knocks turned away are counted as totals only
export declare const knocksTurnedAway: Op<
  Record<never, never>,
  readonly TurnedAway[],
  ArgumentsMalformed | NotASession,
  "look"
>;

/** Takes an item with a file, how the member states and weighs it, what it is for, the projects it is limited to
 *  (`null` for the whole team) and a reason, and files it as a document held for review, answering that. In one commit
 *  the item is marked pulled by the member, and the document is made with an unnamed sender as its source, known by the
 *  item's id, and the sender's note as their words. Their contact goes nowhere. The member vouches for nothing by it.
 *  Admitted to a session of a member who holds contribute. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, recorded with when and by whom
// canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export declare const pullItem: Op<
  {
    readonly item: string;
    readonly stated: Pick<FileStated, "evidence" | "letter" | "weighing" | "purpose" | "limitedTo">;
    readonly reason: string;
  },
  { readonly item: InboxId; readonly filed: Captured | AlreadyHeld },
  | ArgumentsMalformed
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
  | HeldOpenly,
  "authored"
>;

/** How many days after it was discarded an item is kept: 7. It is then cleared with its file, its words and its
 *  contact, unless any litigation hold stands in the team or whether one does cannot be told. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export declare const DISCARDS_KEPT_DAYS: 7;

/** Takes items and one reason, and discards each, answering each by itself. One stays in the inbox, with the reason,
 *  until it is cleared. A source's withdrawal cannot be discarded, nor can one a kind's owner alone ends. Admitted to a
 *  session of a member who holds contribute. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, recorded with when and by whom
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, except while a litigation hold is in place
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export declare const discardItems: Op<
  { readonly items: readonly string[]; readonly reason: string },
  readonly ItemOutcome<{ readonly clears: Instant }, ItemUnknown | ItemStanding>[],
  ArgumentsMalformed | NotASession | CapabilityMissing | WordsMalformed,
  "authored"
>;

/** Takes a discarded item and a reason, and returns it to new. Admitted to a session of a member who holds
 *  contribute. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, recorded with when and by whom
// canon:tyc11w — Move a knock into the record, or discard it
export declare const returnItem: Op<
  { readonly item: string; readonly reason: string },
  InboxItem,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | ItemStanding | WordsMalformed,
  "authored"
>;

/** Whether the gatekeeper is on, who last turned it on or off, and when; the last two `null` where nobody has: it is
 *  off until someone turns it on. While it is on it discards a new knock for a `GatekeeperReason` and no other, never one
 *  from a sender who presented a secret or left a contact. It works by fixed rules inside the team's own copy, and
 *  sends nothing anywhere. What it discards stays as long as what a member does, and any member may return it, after
 *  which it is never discarded by the gatekeeper again. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type Gatekeeper = { readonly on: boolean; readonly by: Actor | null; readonly at: Instant | null };

/** Takes nothing, and answers how the gatekeeper stands. Admitted to a member's session. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export declare const gatekeeper: Op<Record<never, never>, Gatekeeper, ArgumentsMalformed | NotASession, "look">;

/** Takes whether the gatekeeper is on, and turns it so, answering how it stands. Admitted to an administrator's
 *  session. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export declare const setGatekeeper: Op<
  { readonly on: boolean },
  Gatekeeper,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
>;

// ---- a source ----

/** A source's id kind: prefix `SRC`, opaque. */
// canon:dcw5xt — An id carries no count and is never issued again
export declare const SOURCE_ID: IdKind<"SRC">;
/** A source's id. A source is the person behind something given to the team: one for each secret presented at the
 *  doorbell, one for each knock without one, and one for each giver a member states (`recordGiver`). */
// canon:d5fzkw — Source and disclosure
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export type SourceId = Id<"SRC">;

/** The source is not held, or the call may not see it; the two answer alike. A member sees a source while they may see
 *  something it gave, in the inbox or in the record, or are named to read a detail of it, or recorded something of it
 *  themselves. An administrator sees no more than any member does. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:m3nb22 — A count is a disclosure
export type SourceUnknown = "source_unknown";

/** Whom something is known or shown to: the team, or everyone. What may be shown to everyone may be shown to the
 *  team. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type Audience = "team" | "public";

/** How far a source is known, from its standing entries:
 *  `unknown`; `same_knocker`, a secret by which they are known again came with more than one item the call may see;
 *  `partly_known`, something about them, or a name that one member alone knows; `known_to_team`, a name the team knows;
 *  `publicly_known`, a name the public knows. A hostile claim raises none, and no rung says that a detail is stored.
 *
 *  Where a member's act changes how far a source is known, each finding or fact that cites a document of theirs is
 *  flagged for re-evaluation, whoever may see that document, naming the document and never the source. No grade changes
 *  by it. */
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
 *  kind of thing was revealed, a link naming the other source; how, and to whom it is known; whether the detail itself
 *  is held, or is known and was not stored, or was expunged; whether it is confirmed, which a hostile claim never is; who
 *  may read the detail and its evidence, and whether the caller may; the entry it takes the place of or the claim it
 *  confirms, and the one that took its place, `null` for none; and the audiences a consent stands for now. An entry that
 *  links to a source the call may not see is absent, and nothing refers to it. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export type SourceEntry = {
  readonly entry: EntryId;
  readonly at: Instant;
  readonly by: Actor;
  readonly revealed:
    | { readonly kind: "name" }
    | { readonly kind: "attribute"; readonly attribute: SourceAttribute }
    | { readonly kind: "link"; readonly to: SourceId }
    | { readonly kind: "mistaken" };
  readonly how: Revealing["how"];
  readonly knownTo: "member" | Audience;
  readonly detail: "held" | "not_stored" | "expunged" | "none";
  readonly confirmed: boolean;
  readonly readers: readonly Actor[];
  readonly mayRead: boolean;
  readonly supersedes: EntryId | null;
  readonly confirms: EntryId | null;
  readonly supersededBy: EntryId | null;
  readonly consented: readonly Audience[];
};

/** A source, as the call may see it: its id; its pseudonym, `null` where it presented no secret; how far it is known, and
 *  the entries that rests on; the audiences a consent to show the pseudonym stands for; its history, oldest first; and
 *  whether a withdrawal of theirs waits in the inbox. */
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
};

/** Takes a source, and answers it. It tells no detail (`readDetail`). There is no list of the sources a team has: one
 *  is reached from what it gave. Admitted to a member's session. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export declare const source: Op<
  { readonly source: string },
  Source,
  ArgumentsMalformed | NotASession | SourceUnknown,
  "look"
>;

/** Takes a source, a position (or `null`) and a limit, and answers what it gave that the call may see, newest first: the
 *  inbox item, the document, or both, and when it came. Where the source has a pseudonym, what this says is that the same
 *  secret was presented, and nothing of who. Admitted to a member's session. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:m38p0q — Show that several knocks came from one person, without saying who
// canon:zs2kg2 — Inbox
export declare const givenBy: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<{ readonly item: InboxId | null; readonly document: InformationId | null; readonly at: Instant }>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
>;

/** Takes the handle, and returns the reader `substrate/organisations` asks whether a source is held and the call may see
 *  it. It answers false for every class but a member's own session. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export declare const sourceReader: (sources: Sources) => (ctx: CallContext, source: Id<string>) => boolean;

// ---- who gave a document ----

/** The document was not given to the member as an upload says: it was fetched, made in person, said to be published at
 *  an address, or pulled from the inbox, where its source is its sender's for good. */
export type NotGiven = "not_given";
/** Another member brought the document in, and is still on the team. */
export type NotTheBringer = "not_the_bringer";

/** Takes an uploaded document that was given to the member, who gave it, and why the member says so, and records it:
 *  a source already held, since the same person gave both; a source not held before, unnamed until something is known;
 *  or that no person gave it, as when the member took it from a public counter. What the capture itself states of where
 *  it came from never changes. A later statement governs, and none is removed. No one is ever taken to be the source
 *  by default, and never the member who brought it in. Admitted to a session of the member who brought the document in,
 *  holding contribute; or, once they have left the team, of any member who holds it and may see the document. */
// canon:d5fzkw — Source and disclosure
// canon:zaczyy — A source may be named or unnamed; a capture's stated source never changes
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:gd690k — A source is held as a dated, attributed history of disclosures
export declare const recordGiver: Op<
  {
    readonly document: string;
    readonly giver: { readonly source: string } | "someone_new" | "no_one";
    readonly reason: string;
  },
  { readonly document: InformationId; readonly source: SourceId | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | NotGiven
  | NotTheBringer
  | SourceUnknown
  | WordsMalformed,
  "authored"
>;

/** Takes a document, and answers the sources behind it that the call may see, and whether a member has still to say who
 *  gave it. A file cut from an archive, a part of a page and a redacted copy have the sources of what they came from.
 *  None for one the record fetched. Admitted to a member's session. */
// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export declare const sourcesOf: Op<
  { readonly document: string },
  { readonly sources: readonly SourceId[]; readonly unstated: boolean },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
>;

// ---- what becomes known of a source ----

/** What an attribute of a source is of. */
export type SourceAttribute = "occupation" | "employer" | "role" | "other";

/** The longest detail of a source, in characters. */
export declare const DETAIL_MAX: 400;

/** What was revealed: a name; something about them; that they and another source are one person, which merges nothing;
 *  or that an earlier entry was mistaken. `value` is the detail, or `null` for one the team records as known and does not
 *  store, which no read then answers. */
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
 *  inbox item, `null` for none. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type SourceEvidence = {
  readonly words: string;
  readonly cites: { readonly document: string } | { readonly address: string } | { readonly item: string } | null;
};

/** What was revealed or how is not as its type says: a link to the source itself; a detail blank or too long; a claimed
 *  day that is no day or is still to come; an entry that is mistaken and names none; or a confirmation of what is no
 *  hostile claim, or that is one itself. */
export type DisclosureMalformed = "disclosure_malformed";
/** The evidence is blank or longer than `intake/capture`'s `WORDS_MAX`, or cites what is not held or the call may not see, or what is no address. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type EvidenceMissing = "evidence_missing";
/** No member is named to read the detail and its evidence, or one named is not active on the team. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type ReadersMissing = "readers_missing";
/** The source's history holds no such entry that the call may see, or another took its place; or the act is about a
 *  detail, and the entry reveals none of its own, being a link or a mistake. */
export type EntryUnknown = "entry_unknown";
/** A hostile claim is confirmed only with the source's consent, and no evidence of it was given. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentMissing = "consent_missing";

/** Takes a source; what was revealed, how, and to whom it is known; its evidence; the members who may read the detail
 *  and the evidence, at least one; the entry it takes the place of, `null` for none; and the hostile claim it confirms
 *  with the evidence of the source's consent to that, `null` for neither; and adds the entry to the source's history,
 *  answering it. No entry is ever changed.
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
export declare const recordDisclosure: Op<
  {
    readonly source: string;
    readonly revealed: Revealed;
    readonly revealing: Revealing;
    readonly knownTo: "member" | Audience;
    readonly evidence: SourceEvidence;
    readonly readers: readonly string[];
    readonly supersedes: string | null;
    readonly confirms: { readonly claim: string; readonly consent: SourceEvidence } | null;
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
>;

/** The caller is not one of the members named to read the detail. An administrator is told the same. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailWithheld = "detail_withheld";

/** Takes a source and an entry of its history, and answers what only its readers are told: the detail, `null` where none
 *  is stored; the evidence, what it cites read as `not_seen` where the reader may not see it; and, for a hostile claim,
 *  who made it and when. The reading is logged in the same commit, and where it cannot be, nothing is answered. A read,
 *  whose record is an observation and no act on the source. Admitted to a session of an active member named to read
 *  it. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export declare const readDetail: Op<
  { readonly source: string; readonly entry: string },
  {
    readonly entry: EntryId;
    readonly value: string | null;
    readonly evidence: {
      readonly words: string;
      readonly cites: SourceEvidence["cites"] | "not_seen";
    } | null;
    readonly claim: { readonly by: string; readonly on: string } | null;
  },
  ArgumentsMalformed | NotASession | SourceUnknown | EntryUnknown | DetailWithheld,
  "authored"
>;

/** One reading of a source's detail: which entry, by whom and when. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailRead = { readonly entry: EntryId; readonly by: Actor; readonly at: Instant };

/** Takes a source, a position (or `null`) and a limit, and answers the readings of its details, newest first: to an
 *  administrator who may see the source, all of them; to any other member, those of the entries they may read
 *  themselves. Admitted to a member's session. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export declare const detailReads: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<DetailRead>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
>;

// ---- consent ----

/** A question put to a source: its id, which the member gives the source by whatever way they have of reaching them. It
 *  is no credential: it answers nothing without the source's secret. */
export type AskId = Branded<string, "AskId">;

/** The source has no secret by which it could answer; a member records what it says (`recordConsent`). */
export type NoSecret = "no_secret";
/** The entry is a hostile claim. Its detail is confirmed by an entry of its own, and that one is consented to. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ClaimUnconfirmed = "claim_unconfirmed";

/** Takes a source, a detail and an audience, and makes a question the source can answer with their secret. Civicsmith
 *  sends it to no one. Admitted to a session of a member who holds contribute and may see the source. */
// canon:67vap4 — Record how a source's identity became known, and publish it only with consent
// canon:f5684r — A consent covers one entry for one audience
// canon:e7sb3z — A source with no account consents by presenting their secret
export declare const askConsent: Op<
  { readonly source: string; readonly detail: Detail; readonly audience: Audience },
  { readonly ask: AskId; readonly source: SourceId; readonly detail: Detail; readonly audience: Audience },
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown | EntryUnknown | NoSecret | ClaimUnconfirmed,
  "authored"
>;

/** What a source answered by their secret: which detail and audience, or everything about them; whether they consent or
 *  withdraw, which is also how they decline; and when. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:f5684r — A consent covers one entry for one audience
export type SourceAnswer = {
  readonly to: { readonly detail: Detail; readonly audience: Audience } | "everything";
  readonly answer: "consent" | "withdraw";
  readonly at: Instant;
};

/** The answer was not taken. It is the one answer to every failure but a bound reached: a secret nobody presented here,
 *  a question that is not that source's, a consent with no question, arguments that cannot be read. */
// canon:e7sb3z — A source with no account consents by presenting their secret
export type AnswerUnrecognized = "answer_unrecognized";

/** Takes a secret, a question or `null` for everything about the source, and whether they consent or withdraw, and keeps
 *  it in the inbox until a member records it, answering when it came; or refuses. Everything may be withdrawn, never
 *  consented to. From that moment a withdrawal holds publication (`withdrawalsWaiting`). It is counted by
 *  `ANSWER_BOUNDS` in the commit that writes it, recognized or not. It never says what the question was about, and
 *  takes as long whether or not the secret is known. Admitted to a person with no account, and to no one else. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export declare const answerAsSource: Op<
  { readonly secret: string; readonly ask: string | null; readonly answer: "consent" | "withdraw" },
  { readonly received: Instant },
  AnswerUnrecognized | BoundReached,
  "authored"
>;

/** A consent or a withdrawal as the history holds it: which source; of which detail, or of everything; for whom, a
 *  withdrawal of everything being for everyone; which; when it was given, for one that came by the source's secret when
 *  it arrived and else when it was recorded; whether it came by their secret; and who recorded it.
 *
 *  A consent covers one detail for one audience, and nothing published under it is ever unpublished. It stands from when
 *  it was given until a withdrawal given later, whichever was recorded first. A withdrawal for an audience ends every
 *  consent for it and for any wider one. */
// canon:f5684r — A consent covers one entry for one audience
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
export type ConsentEntry = {
  readonly source: SourceId;
  readonly of: { readonly detail: Detail; readonly audience: Audience } | "everything";
  readonly gives: "consent" | "withdrawal";
  readonly given: Instant;
  readonly bySecret: boolean;
  readonly recordedBy: Actor;
};

/** Takes an item that is a source's answer, and a reason, and records it in the source's history as the source's own,
 *  the secret they presented being its evidence. A consent to an entry another has taken the place of is refused, and
 *  may be discarded; a withdrawal never is. Admitted to a session of a member who holds contribute and may see the
 *  item. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export declare const recordAnswer: Op<
  { readonly item: string; readonly reason: string },
  ConsentEntry,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | ItemStanding | EntryUnknown | WordsMalformed,
  "authored"
>;

/** Takes a source, a detail, an audience and the evidence, and records the consent the source gave a member, by any way
 *  but their secret. Its evidence is told to whoever may read the entry, and for a pseudonym to whoever recorded it.
 *  Whether it was asked as the case is published is seen to by the package that publishes. Admitted to a session of a
 *  member who holds contribute and may see the source. */
// canon:f5684r — A consent covers one entry for one audience
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export declare const recordConsent: Op<
  {
    readonly source: string;
    readonly detail: Detail;
    readonly audience: Audience;
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | ClaimUnconfirmed
  | EvidenceMissing,
  "authored"
>;

/** Takes a source, a detail with an audience or everything, and the evidence, and records that the source took their
 *  consent back, or gave none. It is never refused for want of a consent. Admitted to a session of a member who holds
 *  contribute and may see the source. */
// canon:f5684r — A consent covers one entry for one audience
export declare const recordWithdrawal: Op<
  {
    readonly source: string;
    readonly of: ConsentEntry["of"];
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown | EntryUnknown | EvidenceMissing,
  "authored"
>;

// ---- what may be shown ----

/** A detail that may be shown to an audience, and why: a consent stands; or it is public already, with where. A source's
 *  pseudonym is one; a link between two sources is none. Only an entry that is known to the public and cites a document or an address is public already. A
 *  hostile claim never is, wherever it was published, and nor is an entry that confirms one: to repeat it would tell
 *  that it is true. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export type Shown = {
  readonly detail: Detail;
  readonly is: "name" | "pseudonym" | SourceAttribute;
  readonly value: string;
} & (
  | { readonly basis: "consent" }
  | { readonly basis: "already_public"; readonly where: { readonly document: string } | { readonly address: string } }
);

/** Takes a source and an audience, and answers the details that may be shown to it. Nothing is said of the rest, not
 *  even that there is any. It answers only what consent or the public record opens, so it is no reading of a withheld
 *  detail and is not logged. A detail known and not stored is never here. Admitted to a member's session. */
// canon:k6sc1p — A source's identity is a ladder
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:97pwfh — The team may record that a detail is known without storing it
export declare const mayBeShown: Op<
  { readonly source: string; readonly audience: Audience },
  readonly Shown[],
  ArgumentsMalformed | NotASession | SourceUnknown,
  "look"
>;

/** What may be told of who gave a document, for an audience. `rests` is what the document stands on:
 *  `no_source`, the record fetched it, or a member made it or states that no one gave it;
 *  `named`, at least one source of it may be named;
 *  `withheld`, none may, whether or not the team knows who they are;
 *  `undetermined`, a member has still to say who gave it, and it is to be treated as withheld.
 *  `sources` is each source with what may be shown of it, which for one that shows nothing is "an unnamed source" and
 *  no more. What a document's own words, its name, its note or its custody tell of a source is not judged here. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type Attribution = {
  readonly rests: "no_source" | "named" | "withheld" | "undetermined";
  readonly sources: readonly { readonly source: SourceId; readonly shown: readonly Shown[] }[];
};

/** Takes the handle, the call's context, a document and an audience, and returns what may be told of who gave it now,
 *  or refuses. The package that publishes asks it, and `withdrawalsWaiting`, last, in the turn in which the case
 *  becomes public: both answer at once and wait for nothing. The sources' ids are for that package to judge by, and
 *  never to be published. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export declare const attributionOf: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
) => Outcome<Attribution, DocumentUnknown>;

/** Takes the handle and documents, and returns those behind which a source stands whose withdrawal waits in the inbox.
 *  While any does, a case that shows anything of the source is not published, a scheduled one included. Internal: it
 *  applies no sight, so that a withdrawal holds a publisher who may not see it. Its caller tells only that one
 *  waits. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export declare const withdrawalsWaiting: (sources: Sources, documents: readonly Id<string>[]) => readonly Id<string>[];

/** A position in a feed of this package's, read back only by the feed that gave it. Positions only increase. */
export type SourceFeedPosition = Branded<number, "SourceFeedPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the documents for which
 *  what may be told of who gave them may have changed, each time it may have, in order, with the position to read on
 *  from, for the packages that keep a case still to be published. It says neither what changed nor which source.
 *  Internal: it applies no sight. */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:xvmk0h — A source's records are exempt from purge and never leak
export declare const attributionsChanged: (
  sources: Sources,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly changed: readonly { readonly position: SourceFeedPosition; readonly document: InformationId }[];
  readonly next: SourceFeedPosition | null;
};

// ---- a result from a paid service ----

/** The longest name of a service, in characters; a longer or a blank one is refused as words are. */
export declare const SERVICE_MAX: 200;
/** The document has no arrival at that instant that the call may see. */
export type ArrivalUnknown = "arrival_unknown";
/** A mark that one arrival of a document is a result of a paid or account-gated service: when it arrived; who captured
 *  it, whose mark it is; the service; and when it was marked. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type PaidMark = {
  readonly arrived: Instant;
  readonly by: Actor;
  readonly service: string;
  readonly at: Instant;
};

/** Takes a document, the instant of the caller's own arrival of it, and the service it is a result of, or `null` for
 *  none, which takes back a mark made in error; and marks that one arrival. The latest governs, and none is removed.
 *  What was searched for is not asked, and is not to be written. Admitted to a session of the member who captured
 *  it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
export declare const markPaidResult: Op<
  { readonly document: string; readonly arrived: Instant; readonly service: string | null },
  { readonly document: InformationId; readonly mark: PaidMark | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | ArrivalUnknown
  | NotTheCapturer
  | WordsMalformed,
  "authored"
>;

/** Takes a document, and answers the marks standing on it. Admitted to a member's session. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export declare const paidMarks: Op<
  { readonly document: string },
  readonly PaidMark[],
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
>;

/** Takes the handle, and returns the reader capture asks whether an arrival is a paid result: true where a mark stands
 *  on it, and false where none does. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export declare const paidReader: (sources: Sources) => PaidReader;

// ---- expunging ----

/** What an expunging here removed: what it was, the ground, and whether a litigation hold stood. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type SourceExpunged = {
  readonly expunged: { readonly item: InboxId } | { readonly source: SourceId; readonly entry: EntryId };
  readonly ground: ExpungeGround;
  readonly underHold: boolean;
};

/** Takes an item, a ground and a reason, and removes its file, its words and its contact, leaving that it came, that this
 *  was done, on what ground, by whom and when. The document a pulled one became stays, and is expunged by itself; when a
 *  document is expunged, its item loses the same by itself. A source's answer cannot be expunged. The reason is kept for
 *  good, so it never holds what was removed.
 *
 *  While any litigation hold stands in the team, or none can be asked about, the confidential ground is refused; the
 *  other three proceed and record it. Its rung is irreversible. Admitted to a session of a member who holds contribute
 *  and may see the item. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const expungeItem: Op<
  { readonly item: string; readonly ground: ExpungeGround; readonly reason: string },
  SourceExpunged,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ItemUnknown
  | ItemStanding
  | GroundIncomplete
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
>;

/** Takes a source, an entry, a ground and a reason, and removes the entry's detail and its evidence, and that of every
 *  consent to it, for every reader, under the same rules as `expungeItem`. That something of its kind became known
 *  stays, with who recorded it and the readings of it, and it counts on the ladder as before. Admitted to a session of a
 *  member who holds contribute and may see the source, a reader of the detail or not. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:97pwfh — The team may record that a detail is known without storing it
export declare const expungeDetail: Op<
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
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
>;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings made here
 *  while a litigation hold stood, or could not be asked, for the package that tells the hold's placer and the
 *  administrators: that one was made, on what ground, by whom and when, and never of which source. Internal: it applies
 *  no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:xvmk0h — A source's records are exempt from purge and never leak
export declare const expungedUnderHold: (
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
};
