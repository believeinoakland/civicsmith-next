// The contract of `intake/source-parts`: the source part of a team's copy. It has what is held of sources locked, the
// words that may name whoever gave the team something, and which cover name is whose, each member's part under a
// passphrase of their own, for a complete copy; and in a Civicsmith where a copy was put back it keeps each part
// closed until its member opens it, then or later. It knows no source: what a member may see of one, and what becomes
// of it when it is put back, is asked of the packages that hold it (`OwnerLocked` of `kernel/store`). How a copy is
// asked for, signed and carried is `slice/export`'s, and how it is put back `slice/restore`'s. It lives in the corpus.
//
// It does no cryptography itself. A passphrase never reaches the program: the member's browser makes of it a lock,
// which opens nothing, and later the opener of that lock (`PartLocks`). Neither a passphrase nor an opener is ever in a
// log, an error, an item, a table or an answer.

// Rule: a member's part. It holds what that member could see, as the parts were made, of all that leaves locked, as
// each owner answers it for them: what is held of any source; the words that may name whoever gave the team something,
// which everybody who sees their document reads; and, an administrator's alone, which cover name is whose. It says
// nothing of what it leaves out. It holds one thing besides: the keys by which the secrets of the sources in it are
// known, so that they can answer where the copy is put back. All parts of a copy are made together, in one turn, of
// what was held at one instant: one for each member active then who had chosen a passphrase, and for each of the
// others one that is filled with chance and locked by a lock nobody has the opener of. They stand in an order drawn by
// chance. So neither who made the copy, nor who signed it, nor who holds or opens it can tell whose a part is, how
// much it holds, how many members chose, or that anything stayed out. Sealed beside its rows is the member it is for,
// and nothing of the others.

// Rule: how long a part is. All parts of a copy are of one length, which goes by none of them: it is `PART_BYTES`, or
// the first fourfold of it, again and again, that would hold all that leaves locked, everything once, whoever may see
// it and whoever chose. So it is the same whoever chooses, and tells at most that more than `PART_BYTES`, or a
// fourfold of it, is held.

// Rule: who is told what. Each member who may see something that leaves locked is told in their own session that a
// complete copy was asked for and by when to choose; and, once the parts are made, whether something they may see is
// in nobody's part, so that it stayed out, and never what. That is nearly every member, since whoever sees a document
// with such words is one: so that somebody is asked for a passphrase says nothing of whether they know a source. The
// administrators, whoever makes the copy and whoever reads it are told in every complete copy alike, by
// `slice/export`, that something may have stayed out, and nothing here tells them more: no answer to them says who
// chose, how many did, or that anything did stay out. Every other member is told nothing of a copy here. While the
// parts of a complete copy put back are kept here, a member who hasn't opened one of them whole counts as one who may
// see something, since nobody can say that they have none. A row that holds nothing beside its own key, as the mark
// that something was expunged, which every part has, makes nobody one who may see something, and is told to nobody as
// left out.

// Rule: the states of a copy's parts.
//
// | State | From | Then |
// |---|---|---|
// | asked for | `askForParts`, once `slice/export` was asked for a complete copy | a member chooses, and may choose again, their last choice counting; at the instant given nobody chooses any more, and the parts are made |
// | made | the run after that instant | the pages are taken, in any order and again (`partPage`). Whether they stand is settled once for each making: the first time that `partsMade` is asked after every page of it was given out. They are then made anew, and what was taken of the earlier ones is taken again, where something that leaves locked was expunged, or a purge of one bundle may have cleared some, since they were read; and by chance too, one time in two, so that a new making tells nobody that something was expunged. Until then nothing here says that it was; and once they stand, what is expunged later changes nothing here, as after the copy was completed |
// | done with | `endParts`: the copy was completed, or given up, or its time ended; or a purge of the whole store after the parts were asked for, from its moment on and without a call | nobody chooses or is told anything of it any more, but, where `endParts` let go of it before any such purge, that something of theirs stayed out (`SOURCE_PARTS_ITEMS`), which no purge ends; and nothing is made or given out; the locks and the pages are gone with `endParts`; what a copy holds is out of reach |
//
// And of one part in a Civicsmith where the copy was put back:
//
// | State | From | Then |
// |---|---|---|
// | closed | `copyPutBack` | its member opens it (`openMyPart`), however late |
// | being opened | an owner has put back what it holds, and not every one | it counts as closed and keeps its pages, and is opened again from the start, which comes to the same |
// | closed, with rows unread | every owner has put back what it can read, and a row is left that none here can, as of a release since this one | the same: it counts as closed, keeps its pages and its lock, and is opened again with the same passphrase, once this Civicsmith was updated. Its member alone is told how many rows are unread (`SourcePartStanding`) |
// | open | every owner has, and nothing is left unread | its pages are let go, and as many filled with chance stand in their place |
//
// Nobody can say which parts are closed for good, being filled with chance, or that something stayed out of all of
// them. So once any copy was put back, whatever was opened since, members are told that something may be missing
// (`SourcePartStanding`). All parts of a copy put back stay behind in every further copy, of either kind. So whoever
// hasn't opened theirs whole opens it here before this Civicsmith is left, and after a further copy is put back members are
// told that something may be missing, as after every copy.

import type { PartLock, PartLocks } from "@civicsmith/found-part-locks";
import type { ActiveMember } from "@civicsmith/intake-inbox";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ActiveMembersReader } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  OwnerLocked,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import { armParts as armPartsImpl, askForParts as askForPartsImpl } from "./src/choosing.ts";
import {
  lockMyPart as lockMyPartImpl,
  openMyPart as openMyPartImpl,
  partsAsked as partsAskedImpl,
  SOURCE_PARTS_PACKAGE as SOURCE_PARTS_PACKAGEImpl,
  sourcePartStanding as sourcePartStandingImpl,
} from "./src/declare.ts";
import { PART_BYTES as PART_BYTESImpl } from "./src/form.ts";
import { endParts as endPartsImpl, partPage as partPageImpl, partsMade as partsMadeImpl } from "./src/giving.ts";
import { SOURCE_PARTS_ITEMS as SOURCE_PARTS_ITEMSImpl } from "./src/items.ts";
import { lockedOwners as lockedOwnersImpl, registerLockedOwner as registerLockedOwnerImpl } from "./src/owners.ts";
import { copyPutBack as copyPutBackImpl, keepPartPage as keepPartPageImpl } from "./src/put-back.ts";
import { SOURCE_PARTS_READINGS as SOURCE_PARTS_READINGSImpl } from "./src/readings.ts";
import { startSourceParts as startSourcePartsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables, no id kind
 *  and its dependencies. Every table is exempt from purge but one, which marks the copies being taken and holds nothing
 *  else, so that a purge of the whole store ends them. That a copy was put back here, and of which kind, travels in
 *  every copy; and the parts put back, sealed as they are, who opened one, who chose a passphrase, the locks, the pages
 *  made for a copy and who was told that something stayed out never leave. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const SOURCE_PARTS_PACKAGE: PackageDeclaration<CorpusScope> = SOURCE_PARTS_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table whose rows travel: no history, file or text. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SOURCE_PARTS_READINGS: OwnerReadings = SOURCE_PARTS_READINGSImpl;

/** The two kinds of copy of a team's record: `complete`, which an administrator signs for; and `reduced`. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type TeamCopyKind = "complete" | "reduced";

/** This package's handle, given by the composition root to `slice/export` and `slice/restore`, and through which owners
 *  are registered. */
export type SourceParts = Branded<object, "SourceParts">;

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
 *  once its instant has come, makes them anew where they are to be, and puts chance in the place of a part that was
 *  opened; and the producer of `SOURCE_PARTS_ITEMS`; provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, which then registers each owner (`registerLockedOwner`). A making that is stopped is begun again
 *  from the start, and nothing of the one before is given out. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const startSourceParts: (
  start: SourcePartsStart,
) => Outcome<
  SourceParts,
  PartsRegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSourcePartsImpl;

/** That package is already registered as an owner. */
export type LockedOwnerRegistered = "locked_owner_registered";

/** Takes the handle and what a package offers of its tables that leave locked, and registers it: `intake/inbox`, then
 *  `intake/sources`, then `substrate/people`, whose rows are put back in that order, so that each finds what it rests
 *  on; then `intake/capture`, `intake/review` and `kernel/provenance`, whose words rest on nothing that is locked. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const registerLockedOwner: (
  parts: SourceParts,
  owner: OwnerLocked<CallContext>,
) => Outcome<true, LockedOwnerRegistered> = registerLockedOwnerImpl;

/** Takes the handle, and returns the packages registered as owners. `slice/export` begins no complete copy while a
 *  package that declares a table of the class `LeavesLocked` is not among them, since its rows would stay out
 *  unsaid. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const lockedOwners: (parts: SourceParts) => readonly PackageName[] = lockedOwnersImpl;

// ---- choosing a passphrase ----

/** Takes the handle, a copy by its export's id and the instant by which passphrases are chosen, and has the parts of
 *  that copy asked for (rule: the states of a copy's parts). Called by `slice/export` as a complete copy is begun. An
 *  instant that isn't to come is a defect and throws; asked again for the same copy, it changes nothing. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const askForParts: (parts: SourceParts, copy: Id<string>, until: Instant) => void = askForPartsImpl;

/** Takes the handle, and sets the alarm for whatever of the parts of any copy is to be made. `slice/export` awaits it
 *  after it asked for a copy's parts, and after `partsMade` answered `null` as a copy was to be completed. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armParts: (parts: SourceParts) => Promise<void> = armPartsImpl;

/** No complete copy of that id is being taken, or the caller may see nothing that leaves locked; the two answer
 *  alike. */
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
 *  none to a member who may see nothing that leaves locked, as though none were asked for (rule: who is told what).
 *  Admitted to a member's session. */
export const partsAsked: Op<
  Record<never, never>,
  readonly ChoiceAsked[],
  ArgumentsMalformed | NotASession,
  "look"
> = partsAskedImpl;

/** Takes a copy and the lock that the caller's browser made of the passphrase they chose for it, and keeps the lock in
 *  place of any they gave before, answering how it stands. The passphrase itself is never sent, and nobody can say it
 *  again: whoever loses it can never open their part. Admitted to a session of a member who may see something that
 *  leaves locked. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const lockMyPart: Op<
  { readonly copy: string; readonly lock: string },
  ChoiceAsked,
  ArgumentsMalformed | NotASession | CopyNotAsked | ChoosingEnded | PartLockMalformed,
  "authored"
> = lockMyPartImpl;

// ---- the parts, as they are carried ----

/** The least length of a part, in bytes: 4 MiB, some thousands of items with their words (rule: how long a part is). */
// canon:m3nb22 — A count is a disclosure
export const PART_BYTES: 4_194_304 = PART_BYTESImpl;

/** The parts of a copy as they were made: which making this is, a number that grows with each, and tells nothing by it
 *  (rule: the states of a copy's parts); how many pages every part has (rule: how long a part is); and the locks of the
 *  parts, in the order the parts are numbered in, from 0. */
export type PartsMade = {
  readonly making: number;
  readonly pages: number;
  readonly locks: readonly PartLock[];
};

/** Takes the handle and a copy, and returns its parts as they stand, or `null` while they are not made, or are to be
 *  made anew. Asked for the first time after every page of a making was given out, it settles whether that making stands
 *  (rule: the states of a copy's parts). So `slice/export` asks it then in the call that completes the copy and no
 *  sooner, and completes it only where the making whose pages it took is answered: a copy completed so holds nothing
 *  that had been expunged, or cleared by a purge, by then. */
export const partsMade: (parts: SourceParts, copy: Id<string>) => PartsMade | null = partsMadeImpl;

/** That making of the parts doesn't stand, or has no such part or page. */
export type PartPageUnknown = "part_page_unknown";

/** Takes the handle, a copy, a making, a part and a page of it by their numbers from 0, and returns the page, sealed.
 *  The same page is always the same bytes. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export const partPage: (
  parts: SourceParts,
  copy: Id<string>,
  making: number,
  part: number,
  page: number,
) => Outcome<Uint8Array, PartPageUnknown> = partPageImpl;

/** Takes the handle and a copy, and lets go of its locks and pages: the copy was completed, was given up, or can be
 *  taken no longer. One already let go changes nothing. */
export const endParts: (parts: SourceParts, copy: Id<string>) => void = endPartsImpl;

// ---- a copy put back ----

/** Takes the handle, a copy put back here, the making of its parts, and one page of them, and keeps the page, sealed;
 *  the same again changes nothing. Called by `slice/restore` for each page of a complete copy, after it checked the
 *  page against the copy's manifest. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const keepPartPage: (
  parts: SourceParts,
  copy: Id<string>,
  made: PartsMade,
  at: { readonly part: number; readonly page: number },
  sealed: Uint8Array,
) => void = keepPartPageImpl;

/** Takes the handle, a copy, its kind and when it was taken, and records that it was put back here; its parts are
 *  closed from then on. Called by `slice/restore` as it completes, for either kind, with `reduced` for a copy that says
 *  no kind. A complete copy with a page wanting is a defect and throws; the same again changes nothing. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const copyPutBack: (parts: SourceParts, copy: Id<string>, kind: TeamCopyKind, taken: Instant) => void =
  copyPutBackImpl;

/** How the source part of this team's copies stands: each copy the record has been through, the latest first, its kind,
 *  when it was taken and put back; whether its parts are kept here (`kept`), as those of a complete copy put back here
 *  are, whoever opened theirs, and not those of a reduced one, nor of one from before a further copy, which stayed
 *  behind; and when the caller opened their part of it here whole, `null` where they haven't, whether or not they have
 *  one. `unread` is there only while the caller's own part stays closed because rows of it can't be read here, and says
 *  how many couldn't as they last opened it; the rest came back. Who opened a part elsewhere is not known here. Whether
 *  others have parts still closed, and whether anything stayed out, is told to nobody (rule: the states of a copy's parts). */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type SourcePartStanding = {
  readonly copies: readonly {
    readonly copy: Id<string>;
    readonly kind: TeamCopyKind;
    readonly taken: Instant;
    readonly putBack: Instant;
    readonly kept: boolean;
    readonly opened: Instant | null;
    readonly unread?: number;
  }[];
};

/** Takes nothing, and answers how the source part stands. Where it names any copy, the place where a member states who
 *  gave a document, or records a consent, says that earlier withdrawals may be missing and are to be recorded again
 *  first; and that a source from before is known by their secret only once a member who may see them has opened their
 *  part, and after a reduced copy not at all. Admitted to a member's session. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const sourcePartStanding: Op<
  Record<never, never>,
  SourcePartStanding,
  ArgumentsMalformed | NotASession,
  "look"
> = sourcePartStandingImpl;

/** The opener opens no part of that copy that is the caller's: the passphrase isn't the one, they never chose one,
 *  no such copy was put back here, or its parts aren't kept here (`SourcePartStanding`). All answer alike. */
export type PartNotOpened = "part_not_opened";

/** Takes a copy put back here and the opener that the caller's browser made of their passphrase, and opens the caller's
 *  part: each owner puts back what it holds, each in a transaction of its own, and the part is open once all have and
 *  nothing is left unread. A part that opens for another member's handle is not the caller's. It answers when it was
 *  opened, again where it was open already; and how many rows no owner here could read (`unread`), as of a release
 *  since this one. With any unread, the others are back and `opened` is `null`: the part stays closed with all it holds,
 *  and is opened again after this Civicsmith was updated; until then `SourcePartStanding` says so too. The opener is
 *  used for this call and kept nowhere. What comes to light against what was recorded here meanwhile is
 *  `intake/sources`' to say (`WITHDRAWAL_ITEMS`). Admitted to a member's own session. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const openMyPart: Op<
  { readonly copy: string; readonly opener: string },
  { readonly copy: Id<string>; readonly opened: Instant | null; readonly unread: number },
  ArgumentsMalformed | NotASession | PartNotOpened,
  "authored"
> = openMyPartImpl;

// ---- what members are told ----

/** What an item about choosing a passphrase says: that a complete copy was asked for, and until when one is chosen;
 *  that a lost one can't be replaced; and that a file still waiting in the inbox stays behind, and so does their part
 *  of an earlier copy where they haven't opened it whole here. */
export type ChooseByCode = "choose_passphrase";
/** What an item about what stayed out says: that something the member may see is in nobody's part of a copy. */
export type StayedOutCode = "stayed_out_of_copy";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog, each seen by
 *  the member it is addressed to and by nobody else, an administrator included (rule: who is told what). A To-do for
 *  each copy whose parts are asked for, to each member who may see something that leaves locked and hasn't chosen a
 *  passphrase for it, due when choosing ends: it offers `lockMyPart`, and leaves by itself. And a Noticed item for
 *  each copy, to each member who could see something that is in nobody's part as the parts were made. Where a purge of
 *  the whole store ends a copy being taken, both end (rule: the states of a copy's parts). */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const SOURCE_PARTS_ITEMS: readonly [ItemKind<ChooseByCode>, ItemKind<StayedOutCode>] = SOURCE_PARTS_ITEMSImpl;
