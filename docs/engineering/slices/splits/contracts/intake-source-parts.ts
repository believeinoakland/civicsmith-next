// The contract of `intake/source-parts`: the source part of a team's copy. It has what is held of sources locked, each
// member's part under a passphrase of their own, for a complete copy; and in a Civicsmith where a copy was put back it
// keeps each part closed until its member opens it, then or later. It knows no source: what a member may see of one,
// and what becomes of it when it is put back, is asked of the packages that hold it (`OwnerLocked` of `kernel/store`).
// How a copy is asked for, signed and carried is `slice/export`'s, and how it is put back `slice/restore`'s. It lives
// in the corpus.
//
// It does no cryptography itself. A passphrase never reaches the program: the member's browser makes of it a lock,
// which opens nothing, and later the opener of that lock (`PartLocks`). Neither a passphrase nor an opener is ever in a
// log, an error, an item, a table or an answer.

// Rule: a member's part. It holds what that member could see of any source as the parts were made, as each owner
// answers it for them, and says nothing of what it leaves out. All parts of a copy are made together, in one turn, of
// what was held at one instant: one for each member active then who had chosen a passphrase, and for each of the others
// one that is filled with chance and locked by a lock nobody has the opener of. They stand in an order drawn by chance.
// So neither who made the copy, nor who signed it, nor who holds or opens it can tell whose a part is, how much it
// holds, how many members chose, or that anything stayed out. Sealed beside its rows is the member it is for, and
// nothing of the others.

// Rule: how long a part is. All parts of a copy are of one length, which goes by none of them: it is `PART_BYTES`, or
// the first fourfold of it, again and again, that would hold all that is held of sources, everything once, whoever may
// see it and whoever chose. So it is the same whoever chooses, and tells at most that more than `PART_BYTES`, or a
// fourfold of it, is held.

// Rule: who is told what. Each member who may see something of a source is told in their own session that a complete
// copy was asked for and by when to choose; and, once the parts are made, whether something they may see is in nobody's
// part, so that it stayed out, and never what. The administrators, whoever makes the copy and whoever reads it are told
// in every complete copy alike, by `slice/export`, that something may have stayed out, and nothing here tells them
// more: no answer to them says who chose, how many did, or that anything did stay out. Every other member is told
// nothing of a copy here. Where a complete copy was put back, a member who hasn't opened a part of it counts as one who
// may see something, since nobody can say that they have none.

// Rule: the states of a copy's parts.
//
// | State | From | Then |
// |---|---|---|
// | asked for | `askForParts`, once `slice/export` was asked for a complete copy | a member chooses, and may choose again, their last choice counting; at the instant given nobody chooses any more, and the parts are made |
// | made | the run after that instant | the pages are taken, in any order and again (`partPage`). They are made anew, and what was taken of the earlier ones is taken again, once something held of a source is expunged; and by chance too, one time in two that the last page of a making is first given out, so that a new making tells nobody that something was expunged |
// | done with | `endParts`: the copy was completed, or given up, or its time ended | the locks and the pages are gone; what a copy holds is out of reach |
//
// And of one part in a Civicsmith where the copy was put back:
//
// | State | From | Then |
// |---|---|---|
// | closed | `copyPutBack` | its member opens it (`openMyPart`), however late |
// | being opened | an owner has put back what it holds, and not every one | it counts as closed, and is opened again from the start, which comes to the same |
// | open | every owner has | its pages are let go, and as many filled with chance stand in their place |
//
// Nobody can say which parts are closed for good, being filled with chance, or that something stayed out of all of
// them. So once any copy was put back, whatever was opened since, members are told that something may be missing
// (`SourcePartStanding`). All parts of a copy put back go along in a further complete one as they stand, sealed, so
// that nobody can tell how many were opened. One still closed can be opened there once its member's part of the further
// copy was, so that what was expunged here meanwhile is known by then; so not by a member who chose no passphrase for
// that, which the item that asks them to choose tells them beforehand.

// On paper alone: `LeavesLocked`, `OwnerLocked` and `TeamCopyKind` are new words of `kernel/store`; that
// `AwayCredentials` serves for making parts is one of `kernel/credentials`; and what fills `PartLocks` is a new
// foundation, `found/part-locks`. None is on `main` yet. They land before this contract does, and this paragraph goes
// then.

import type { ActiveMember } from "@civicsmith/intake-inbox";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerLocked,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  TeamCopyKind,
} from "@civicsmith/kernel-store";

// ---- binding ----

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables, no id kind
 *  and its dependencies. Every table is exempt from purge. That a copy was put back here, and of which kind, travels in
 *  every copy; the parts put back travel as they stand, sealed, in a complete one; and who opened one, who chose a
 *  passphrase, the locks, the pages made for a copy and who was told that something stayed out never leave. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export declare const SOURCE_PARTS_PACKAGE: PackageDeclaration<CorpusScope>;

/** What this package's rows name, for an export, stated for each table whose rows travel: no history, file or text. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const SOURCE_PARTS_READINGS: OwnerReadings;

/** This package's handle, given by the composition root to `slice/export` and `slice/restore`, and through which owners
 *  are registered. */
export type SourceParts = Branded<object, "SourceParts">;

/** What a passphrase was made into in the member's browser for one copy, as text: the public half of a pair of keys
 *  drawn from the passphrase, the copy and the member's handle. Whoever holds it can lock and not open; and can try
 *  whether a passphrase they guess is the one, as whoever holds the copy can. */
export type PartLock = Branded<string, "PartLock">;

/** The sealing and opening of pages, given at startup by the composition root and done elsewhere, in the runtime's own
 *  cryptography. `lockOf` reads a value from outside as a lock, or answers `null`; `drawn` makes one nobody has the
 *  opener of; `matches` answers the lock that an opener from outside opens, `null` for what is no opener; `seal` seals
 *  a page to a lock, bound to the text given, so that it opens in no other's place; and `open` opens one, answering
 *  `null` where the opener, the text or the page isn't the one. An opener is held for as long as a call takes. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type PartLocks = {
  readonly lockOf: (value: unknown) => PartLock | null;
  readonly drawn: () => Promise<PartLock>;
  readonly matches: (opener: unknown) => Promise<PartLock | null>;
  readonly seal: (lock: PartLock, bound: string, page: Uint8Array) => Promise<Uint8Array>;
  readonly open: (opener: unknown, bound: string, sealed: Uint8Array) => Promise<Uint8Array | null>;
};

/** Answers every member active on the team now, in order of handle. */
export type ActiveMembersReader = () => readonly Actor[];

/** What this package is given at startup: its store handle; its holds on ops, the scheduler and the catalog of what is
 *  put before members, bound with `SOURCE_PARTS_ITEMS`; what makes the credential of a member who is away, by which
 *  each active member, whether or not they chose, is looked for as the parts are made and while passphrases are chosen,
 *  to lock what they may see for them alone or to tell them alone that it isn't locked, and for nothing else; the
 *  readers of active members; the sealing of pages; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type SourcePartsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly away: AwayCredentials;
  readonly activeMember: ActiveMember;
  readonly activeMembers: ActiveMembersReader;
  readonly locks: PartLocks;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A package refused a registration made at startup; the detail names the package and carries its code. */
export type PartsRegistrationRefused = "parts_registration_refused";

/** Takes what this package is given; registers the consumer `source-parts-make`, which makes the parts of each copy
 *  once its instant has come, and makes them anew where something was expunged since, and the producer of
 *  `SOURCE_PARTS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, which then registers each owner (`registerLockedOwner`). A making that is stopped is begun again
 *  from the start, and nothing of the one before is given out. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export declare const startSourceParts: (
  start: SourcePartsStart,
) => Outcome<
  SourceParts,
  PartsRegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** That package is already registered as an owner. */
export type LockedOwnerRegistered = "locked_owner_registered";

/** Takes the handle and what a package offers of its tables that leave locked, and registers it: `intake/inbox`, then
 *  `intake/sources`, then `substrate/people`. What a part holds is put back in that order, so that each finds what it
 *  rests on. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export declare const registerLockedOwner: (
  parts: SourceParts,
  owner: OwnerLocked<CallContext>,
) => Outcome<true, LockedOwnerRegistered>;

/** Takes the handle, and returns the packages registered as owners. `slice/export` begins no complete copy while a
 *  package that declares a table of the class `LeavesLocked` is not among them, since its rows would stay out
 *  unsaid. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const lockedOwners: (parts: SourceParts) => readonly PackageName[];

// ---- choosing a passphrase ----

/** Takes the handle, a copy by its export's id and the instant by which passphrases are chosen, and has the parts of
 *  that copy asked for (rule: the states of a copy's parts). Called by `slice/export` as a complete copy is begun. An
 *  instant that isn't to come is a defect and throws; asked again for the same copy, it changes nothing. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:pg8wrt — Every full export is recorded and every administrator is told
export declare const askForParts: (parts: SourceParts, copy: Id<string>, until: Instant) => void;

/** No complete copy of that id is being taken, or the caller may see nothing of a source; the two answer alike. */
export type CopyNotAsked = "copy_not_asked";
/** The instant by which passphrases are chosen has passed. */
export type ChoosingEnded = "choosing_ended";
/** What was given is no lock (`PartLock`). */
export type PartLockMalformed = "part_lock_malformed";

/** A complete copy whose parts are asked for, as a member is told of it: the copy; until when passphrases are chosen;
 *  and when the caller last chose, `null` where they haven't. Whether anybody else has is told to nobody. */
export type ChoiceAsked = {
  readonly copy: Id<string>;
  readonly until: Instant;
  readonly chosen: Instant | null;
};

/** Takes nothing, and answers each complete copy whose parts are asked for and not made yet, the first asked first;
 *  none to a member who may see nothing of a source, as though none were asked for (rule: who is told what). Admitted
 *  to a member's session. */
export declare const partsAsked: Op<
  Record<never, never>,
  readonly ChoiceAsked[],
  ArgumentsMalformed | NotASession,
  "look"
>;

/** Takes a copy and the lock that the caller's browser made of the passphrase they chose for it, and keeps the lock in
 *  place of any they gave before, answering how it stands. The passphrase itself is never sent, and nobody can say it
 *  again: whoever loses it can never open their part. Admitted to a session of a member who may see something of a
 *  source. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export declare const lockMyPart: Op<
  { readonly copy: string; readonly lock: string },
  ChoiceAsked,
  ArgumentsMalformed | NotASession | CopyNotAsked | ChoosingEnded | PartLockMalformed,
  "authored"
>;

// ---- the parts, as they are carried ----

/** The least length of a part, in bytes: 4 MiB, some thousands of items with their words (rule: how long a part is). */
// canon:m3nb22 — A count is a disclosure
export declare const PART_BYTES: 4_194_304;

/** The parts of a copy as they were made: which making this is, a number that grows with each, and tells nothing by it
 *  (rule: the states of a copy's parts); how many pages every part has (rule: how long a part is); and the locks of the
 *  parts, in the order the parts are numbered in, from 0. */
export type PartsMade = {
  readonly making: number;
  readonly pages: number;
  readonly locks: readonly PartLock[];
};

/** Takes the handle and a copy, and returns its parts as they stand, or `null` while they are not made, or are to be
 *  made anew. `slice/export` completes no complete copy whose parts it didn't take whole of the making that stands. */
export declare const partsMade: (parts: SourceParts, copy: Id<string>) => PartsMade | null;

/** That making of the parts doesn't stand, or has no such part or page. */
export type PartPageUnknown = "part_page_unknown";

/** Takes the handle, a copy, a making, a part and a page of it by their numbers from 0, and returns the page, sealed.
 *  The same page is always the same bytes. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export declare const partPage: (
  parts: SourceParts,
  copy: Id<string>,
  making: number,
  part: number,
  page: number,
) => Outcome<Uint8Array, PartPageUnknown>;

/** Takes the handle and a copy, and lets go of its locks and pages: the copy was completed, was given up, or can be
 *  taken no longer. One already let go changes nothing. */
export declare const endParts: (parts: SourceParts, copy: Id<string>) => void;

// ---- a copy put back ----

/** Takes the handle, a copy put back here, the making of its parts, and one page of them, and keeps the page, sealed;
 *  the same again changes nothing. Called by `slice/restore` for each page of a complete copy, after it checked the
 *  page against the copy's manifest. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export declare const keepPartPage: (
  parts: SourceParts,
  copy: Id<string>,
  made: PartsMade,
  at: { readonly part: number; readonly page: number },
  sealed: Uint8Array,
) => void;

/** Takes the handle, a copy, its kind and when it was taken, and records that it was put back here; its parts are
 *  closed from then on. Called by `slice/restore` as it completes, for either kind, with `reduced` for a copy that says
 *  no kind. A complete copy with a page wanting is a defect and throws; the same again changes nothing. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export declare const copyPutBack: (parts: SourceParts, copy: Id<string>, kind: TeamCopyKind, taken: Instant) => void;

/** How the source part of this team's copies stands: each copy the record has been through, the latest first, its kind,
 *  when it was taken and put back, and when the caller opened their part of it, `null` where they haven't, whether or
 *  not they have one. Whether others have parts still closed, and whether anything stayed out, is told to nobody (rule:
 *  the states of a copy's parts). */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type SourcePartStanding = {
  readonly copies: readonly {
    readonly copy: Id<string>;
    readonly kind: TeamCopyKind;
    readonly taken: Instant;
    readonly putBack: Instant;
    readonly opened: Instant | null;
  }[];
};

/** Takes nothing, and answers how the source part stands. Where it names any copy, the place where a member states who
 *  gave a document, or records a consent, says that earlier withdrawals may be missing and are to be recorded again
 *  first; and that a source from before may not be known by their secret. Admitted to a member's session. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export declare const sourcePartStanding: Op<
  Record<never, never>,
  SourcePartStanding,
  ArgumentsMalformed | NotASession,
  "look"
>;

/** The opener opens no part of that copy that is the caller's: the passphrase isn't the one, they never chose one,
 *  their part of a later copy it came along with isn't open, or no such copy was put back here. All answer alike. */
export type PartNotOpened = "part_not_opened";

/** Takes a copy put back here and the opener that the caller's browser made of their passphrase, and opens the caller's
 *  part: each owner puts back what it holds, each in a transaction of its own, and the part is open once all have. A
 *  part that opens for another member's handle is not the caller's. One that came along with a later copy is opened
 *  once the caller's part of that one was. It answers when it was opened, again where it was open already, and how many
 *  rows no owner here could read (`unread`), as of a release since this one. The opener is used for this call and kept
 *  nowhere. What comes to light against what was recorded here meanwhile is `intake/sources`' to say
 *  (`WITHDRAWAL_ITEMS`). Admitted to a member's own session. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export declare const openMyPart: Op<
  { readonly copy: string; readonly opener: string },
  { readonly copy: Id<string>; readonly opened: Instant; readonly unread: number },
  ArgumentsMalformed | NotASession | PartNotOpened,
  "authored"
>;

// ---- what members are told ----

/** What an item about choosing a passphrase says: that a complete copy was asked for, and until when one is chosen;
 *  that a lost one can't be replaced; and that a file still waiting in the inbox stays behind, and that without a
 *  passphrase a part of an earlier copy that they haven't opened can't be opened in the new one. */
export type ChooseByCode = "choose_passphrase";
/** What an item about what stayed out says: that something the member may see is in nobody's part of a copy. */
export type StayedOutCode = "stayed_out_of_copy";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog, each seen by
 *  the member it is addressed to and by nobody else, an administrator included (rule: who is told what). A To-do for
 *  each copy whose parts are asked for, to each member who may see something of a source and hasn't chosen a passphrase
 *  for it, due when choosing ends: it offers `lockMyPart`, and leaves by itself. And a Noticed item for each copy, to
 *  each member who could see something that is in nobody's part as the parts were made. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:pg8wrt — Every full export is recorded and every administrator is told
export declare const SOURCE_PARTS_ITEMS: readonly [ItemKind<ChooseByCode>, ItemKind<StayedOutCode>];
