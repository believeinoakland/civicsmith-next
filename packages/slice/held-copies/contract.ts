// The contract of `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer. Whoever placed the hold
// asks, with a reason; an administrator who isn't the one who asked agrees, with their password, and a day later the one
// who asked can download one locked file. Whoever placed the hold and every administrator are told at each step, and each
// of them, and the one who asked, can stop it. The record keeps who did what and when, and why it was asked.
//
// It judges who may do what, and chooses what goes into the file and what stays out of it. Which holds stand, and who sees
// one, is `slice/litigation-holds`'s; the locked copies are `kernel/store`'s; the form of the file, and the page by which
// a lawyer opens it, `found/lawyer-file`'s. It shows nobody a locked copy, and keeps no word, number, id or digest of one,
// nor logs any: the fingerprint kept of a download is of the sealed file, and tells nothing of what is in it. It lives in
// the meaning scope.

// Rule: who sees a taking. Whoever may see the hold: who asked, when and why, who agreed, each download, and who stopped it.
// So does whoever has a part in it without seeing the hold, an administrator, or a member who placed the hold or asked and
// sees it no more; but to these it says only that it is for a legal dispute, and never which hold that is or what it is
// on. To any other call a taking, and the hold, are as what never was, in every answer and refusal alike. No AI is told of
// one.
//
// | Who | Is told at the asking, the agreement, a stop and each download | Reads it | May stop it |
// |---|---|---|---|
// | whoever placed the hold | yes | yes | yes |
// | every administrator, seeing the hold or not | yes, and a To-do to agree, unless they asked | yes | yes |
// | whoever asked | yes | yes | yes |
// | any other member who may see the hold | no | yes | no |
// | any other member | no | no, nor that there is a hold | no |
//
// None of them is told, by any answer, how much there is, of what, whose or by whom it was removed, or whether anything
// stayed out: every answer is the same where there is nothing at all. Only in the sealed file are any of these told. One
// thing alone can be gathered, and only by who may see the hold: where a part after the first was downloaded, that there is
// more than one part holds. To whoever may not see it, a download doesn't say which part it was.

// Rule: how a taking stands.
//
// | It reads | From | Until |
// |---|---|---|
// | `asked` | `askForLockedCopies` | an administrator agrees; else `over`, 14 days after it |
// | `agreed` | `agreeToLockedCopies` | 24 hours after that, when it is `open` |
// | `open` | by itself | `over`, 7 days later. Meanwhile the one who asked can download the file, each part as often as they want |
// | `suspended` | any of the three above, while who asked is no active member or sees the hold no more, or who agreed is no active administrator | that is so no more; else `over`, when its time above ends, which runs on meanwhile |
// | `stopped` | `stopLockedCopies`, in any of the four above | for good |
// | `over` | the times above; the hold was released; another was asked for of the same hold since; this is a copy put back, and it was agreed to before that | for good |
//
// Nothing goes on while it is `suspended`, but it can be stopped, so that none is open again before whoever is told of it
// could have stopped it. Who sees the hold is asked of whoever asked: one released after they saw it no more reads
// `suspended`, and never goes on.
//
// A hold has one taking at a time. Once it is `suspended`, `stopped` or `over` another can be asked for, which needs both
// acts anew.

// Rule: who may ask. The first of these that there is, each being an active member who can see the hold, and of whom an
// administrator other than themselves is left to agree:
// 1. whoever placed the hold;
// 2. the members who were told of its dispute (`holdDispute` of `slice/litigation-holds`);
// 3. whoever else may see the hold, but not one let in only to look by a published case.

// Rule: what goes in. The locked copies made from the beginning of the day that the hold was placed, in the team's zone,
// to the instant of the agreement, and that are still held, whatever they were of: nothing chooses among them. In a copy
// of the team that was put back since the hold was placed, from then on, as none of those before came along. Of each row
// the first that holds:
//
// | The row | |
// |---|---|
// | it can't be read: no package here declares its table, or that one never leaves and isn't among `HELD_COPIES_READS` | stays out, and the file says that there is such a one |
// | its table leaves only locked, as those on sources do | stays out |
// | the id of a source or of an item of the inbox stands in it, or its removal was of one | stays out |
// | its removal was of a document that a person gave, or that was made from one; or it names one | stays out, with that one's files |
// | else | goes in |
//
// Of a document whose own locked rows don't show that no person gave it, what tells how it came stays out, and the rest
// goes in: the file says of how many documents. What stayed out is counted by things and not by rows, each once, for the
// whole taking. A file that is no longer held is told of as gone, and one too large to go in as such, with its size. No
// call tells any of this; it stands in the entries that are sealed.

import type { PartLock } from "@civicsmith/found-part-locks";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ActiveMemberReader, CustodyReader } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  LockedReader,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Actions } from "@civicsmith/slice-action";
import type { LitigationHold, LitigationHolds, LitigationHoldUnknown } from "@civicsmith/slice-litigation-holds";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import {
  agreeToLockedCopies as agreeToLockedCopiesImpl,
  askForLockedCopies as askForLockedCopiesImpl,
  HELD_COPIES_PACKAGE as HELD_COPIES_PACKAGEImpl,
  openTakings as openTakingsImpl,
  stopLockedCopies as stopLockedCopiesImpl,
  TAKING_ID as TAKING_IDImpl,
  takingsOf as takingsOfImpl,
} from "./src/declare.ts";
import { gaveWhole as gaveWholeImpl, lawyersFile as lawyersFileImpl } from "./src/giving.ts";
import { HELD_COPIES_ITEMS as HELD_COPIES_ITEMSImpl } from "./src/items.ts";
import {
  HELD_COPIES_READINGS as HELD_COPIES_READINGSImpl,
  heldCopiesRebuild as heldCopiesRebuildImpl,
} from "./src/readings.ts";
import { HELD_COPIES_READS as HELD_COPIES_READSImpl } from "./src/reads.ts";
import { startHeldCopies as startHeldCopiesImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. What was done and why travels in a team's copy; a lock never does. */
// canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
export const HELD_COPIES_PACKAGE: PackageDeclaration<MeaningScope> = HELD_COPIES_PACKAGEImpl;

/** What its rows name, for an export: no file, text or history. */
export const HELD_COPIES_READINGS: OwnerReadings = HELD_COPIES_READINGSImpl;

/** The id kind of a taking: prefix `LTAKE`, opaque, and a kind of row of the record. */
export const TAKING_ID: IdKind<"LTAKE"> = TAKING_IDImpl;
/** A taking's id. */
export type TakingId = Id<"LTAKE">;

/** The tables that never leave the team and hold people's words or an AI's, and no secret: those the composition root
 *  names, as it names this package the reader of locked copies (`nameLockedReader` of `kernel/store`). None says by
 *  itself who a source is, or how a document came. */
export const HELD_COPIES_READS: readonly { readonly owner: PackageName; readonly table: string }[] =
  HELD_COPIES_READSImpl;

/** This package's handle, held by the composition root. */
export type HeldCopies = Branded<object, "HeldCopies">;

/** The files that locked copies name, captured or imported, by the digest of their bytes. `sizeOf` answers a file's size;
 *  `read` the bytes from an offset on, as many as asked for or, at the file's end, fewer. Each answers `null` for a file
 *  that is not held, and rejects where that can't be told now. One altered in storage is given as it is. */
export type HeldFiles = {
  readonly sizeOf: (digest: Sha256Hex) => Promise<number | null>;
  readonly read: (digest: Sha256Hex, offset: number, length: number) => Promise<Uint8Array | null>;
};

/** What this package is given at startup: its store handle; its holds on ops, the record and the catalog of items, bound
 *  with `HELD_COPIES_ITEMS`; the handles of litigation holds, actions and projects' stances; the reader of locked copies;
 *  whether a person gave a document, as the inbox and sources each answer it (`givenBy` of `OwnerGiven`); the files;
 *  `holdFor`, a hold as a member would see it in a session of their own, or `null`; who administers and who is active; the
 *  zone the team is in, `null` where none is stated, and days are then those of UTC; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type HeldCopiesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly items: ItemHold;
  readonly holds: LitigationHolds;
  readonly actions: Actions;
  readonly stances: ProjectStances;
  readonly copies: LockedReader;
  readonly givers: readonly ((document: Id<string>) => boolean)[];
  readonly files: HeldFiles;
  readonly holdFor: (member: Actor, hold: string) => Promise<LitigationHold | null>;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly zone: () => string | null;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; registers a taking's id with the record and its producers of items; provides every
 *  op below; and returns the handle, or refuses. Called once by the composition root, at startup. */
export const startHeldCopies: (
  start: HeldCopiesStart,
) => Outcome<
  HeldCopies,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startHeldCopiesImpl;

/** Takes the handle, and returns what this package does once a team's copy is put back: it notes when that was, since no
 *  copy of a team carries locked copies (rule: what goes in). */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const heldCopiesRebuild: (held: HeldCopies) => OwnerRebuild = heldCopiesRebuildImpl;

// ---- a taking ----

/** How a taking stands (rule: how a taking stands). */
export type TakingStands = "asked" | "agreed" | "open" | "suspended" | "stopped" | "over";

/** Who did something, and when. */
export type DoneBy = { readonly by: Actor; readonly at: Instant };

/** A download: who was given a part, and when; which part, `null` where the call may not see the hold; and the `fingerprint` of the file that it was, which a member
 *  reads to the lawyer (rule: the file's fingerprint, of `found/lawyer-file`). That is `null` while the download is under
 *  way, and for good where it broke off. Each download has another, of the same part too. */
export type Download = DoneBy & { readonly part: number | null; readonly fingerprint: Sha256Hex | null };

/** A taking as the call may see it: its hold, `null` where the call may not see that; who asked, when and why, the reason
 *  `null` once it was removed; who agreed; how it stands; `until`, when that ends by itself, `null` for one that is
 *  suspended or has ended; each download, in order; who stopped it; and what the caller may do with it now. */
export type Taking = {
  readonly taking: TakingId;
  readonly hold: string | null;
  readonly asked: DoneBy & { readonly reason: string | null };
  readonly agreed: DoneBy | null;
  readonly stands: TakingStands;
  readonly until: Instant | null;
  readonly downloads: readonly Download[];
  readonly stopped: DoneBy | null;
  readonly may: { readonly agree: boolean; readonly stop: boolean; readonly download: boolean };
};

/** The hold was released. What it alone kept locked goes a day after the last hold in the team has ended. */
export type HoldReleased = "hold_released";
/** Somebody else is to ask: whoever placed the hold, or who was told of its dispute (rule: who may ask). */
export type NotYoursToAsk = "not_yours_to_ask";
/** Nobody is left to agree: the caller is the team's only administrator. Another member who can see the hold may ask,
 *  and the caller then agrees. In a team of one nobody takes copies out through Civicsmith; whoever holds the hosting
 *  account can read its storage. */
export type TakesTwo = "takes_two";
/** A taking of this hold is asked for, agreed to or open. */
export type TakingUnderWay = "taking_under_way";
/** The reason is blank, or longer than 500 characters. */
export type TextMalformed = "text_malformed";

/** Takes a hold that the call may see and that stands, and why its locked copies are wanted, in 500 characters at most,
 *  and asks that they be taken out for a lawyer. Every administrator reads the reason, one who may not see the hold too.
 *  The answer is the same whether or not anything is locked. Rung: reasoned. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7vkb7r — Litigation hold
export const askForLockedCopies: Op<
  { readonly hold: string; readonly reason: string },
  { readonly taking: Taking },
  | ArgumentsMalformed
  | NotASession
  | LitigationHoldUnknown
  | HoldReleased
  | NotYoursToAsk
  | TakesTwo
  | TakingUnderWay
  | TextMalformed,
  "authored"
> = askForLockedCopiesImpl;

/** Only an administrator of the team may do this. It is said before anything of what was named. */
export type NotAnAdministrator = "not_an_administrator";
/** There is no such taking that the call may see. */
export type TakingUnknown = "taking_unknown";
/** The taking was stopped, is over, or is suspended (rule: how a taking stands). */
export type TakingOver = "taking_over";
/** The caller asked for it, and two are needed. */
export type YourOwnAsking = "your_own_asking";
/** It was agreed to already. */
export type AlreadyAgreed = "already_agreed";
/** What was given is no lock that `found/part-locks` makes. */
export type PartLockMalformed = "part_lock_malformed";

/** Takes a taking that is asked for and the lock that the administrator's browser made of a passphrase, for the taking's
 *  id and the handle `lawyer` (`lockFrom` of `found/part-locks`), and agrees: what was locked by now is what the file will
 *  have, and it can be downloaded from 24 hours later on. The passphrase is never sent, and the lock doesn't open. Until
 *  the file was downloaded it can be stopped and leaves nothing behind. It asks for the member's password. Rung:
 *  terminal. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const agreeToLockedCopies: Op<
  { readonly taking: string; readonly lock: string },
  { readonly taking: Taking },
  | ArgumentsMalformed
  | NotASession
  | NotAnAdministrator
  | TakingUnknown
  | TakingOver
  | YourOwnAsking
  | AlreadyAgreed
  | PartLockMalformed,
  "authored"
> = agreeToLockedCopiesImpl;

/** The caller sees the taking, and has no part in it. */
export type NotYoursToStop = "not_yours_to_stop";

/** Takes a taking that is asked for, agreed to, open or suspended, and stops it for good: nothing of it can be downloaded
 *  from then on, and a download under way breaks off. What was downloaded before isn't called back. For whoever asked,
 *  whoever placed the hold and every administrator, one who may not see the hold too. One that the hold's release alone
 *  has ended is taken as well, so that nothing hinders a stop. Rung: reversible, since another can be asked for. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const stopLockedCopies: Op<
  { readonly taking: string },
  { readonly taking: Taking },
  ArgumentsMalformed | NotASession | TakingUnknown | NotYoursToStop | TakingOver,
  "authored"
> = stopLockedCopiesImpl;

/** Takes a hold that the call may see, and answers every taking of it, newest first. */
export const takingsOf: Op<
  { readonly hold: string },
  { readonly takings: readonly Taking[] },
  ArgumentsMalformed | NotASession | LitigationHoldUnknown,
  "look"
> = takingsOfImpl;

/** Takes nothing, and answers the takings that are asked for, agreed to, open or suspended and in which the caller has a
 *  part, newest first: for an administrator every one, and for any other member those they asked for or whose hold they
 *  placed. To everybody else it is an empty list. */
export const openTakings: Op<
  Record<never, never>,
  { readonly takings: readonly Taking[] },
  ArgumentsMalformed | NotASession,
  "look"
> = openTakingsImpl;

// ---- the file, for the door that gives it out ----

/** A day, `YYYY-MM-DD`, in the zone told beside it. */
export type HeldDay = string;
/** What a part is, for its first sealed page: the zone its days are in; how many parts the taking has; `making`, which is
 *  one text in all parts that were made of the same copies, in the same order, and another where anything was destroyed,
 *  or told, between two downloads, so that things moved from one part to another; what the dispute is about, `null` where
 *  that was never written down, as for a hold from before it was asked for, or was removed, or whoever asked can't read
 *  it; why the hold was placed, `null` where that was removed or can't be read; the day the hold was placed; the day from
 *  which on copies were taken, which in a copy put back is later; and who asked and who agreed, until when they were
 *  taken. */
export type HeldAbout = {
  readonly zone: string;
  readonly parts: number;
  readonly making: string;
  readonly of: "hold";
  readonly dispute: string | null;
  readonly reason: string | null;
  readonly placed: HeldDay;
  readonly from: HeldDay;
  readonly asked: { readonly by: string; readonly on: HeldDay };
  readonly agreed: { readonly by: string; readonly on: HeldDay };
};
/** One locked copy: the day it was made; the table it was in, as `<owner>/<table>`; the row as it was; and the files
 *  that went with it, each by its digest and a name to save it by. Under the name `files`, with an empty row, stand files
 *  that no row names which goes in, and a file whose row stands in the part before: so each file of a part is named by a
 *  copy of that part. */
export type HeldCopy = {
  readonly is: "copy";
  readonly day: HeldDay;
  readonly table: string;
  readonly row: { readonly [column: string]: string | number | bigint | Uint8Array | null };
  readonly files: readonly { readonly digest: string; readonly name: string }[];
};
/** The bytes of a file that a copy of this part names, once. They aren't held to their digest here: whether a file was
 *  altered in storage is for the lawyer's page to tell, of that file alone. */
export type HeldFileBytes = {
  readonly is: "file";
  readonly digest: string;
  readonly bytes: AsyncIterable<Uint8Array>;
};
/** The last entry: of the files that copies of this part name, those too large to be in any and those in another part; one
 *  named and neither given nor told of is no longer held. And the counts, for the whole taking: `stayedOut`, the things
 *  that stayed out; `giverUnknown`, the documents of which it isn't shown that no person gave them, whose rows are in but
 *  for what tells how they came; `unread`, whether a row stayed out that couldn't be read. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type HeldLeft = {
  readonly is: "left";
  readonly files: readonly (
    | { readonly digest: string; readonly why: "too_large"; readonly size: number }
    | { readonly digest: string; readonly why: "other_part"; readonly part: number }
  )[];
  readonly counts: { readonly stayedOut: number; readonly giverUnknown: number; readonly unread: boolean };
};
export type HeldEntry = HeldCopy | HeldFileBytes | HeldLeft;

/** A part of a file, for the door to seal and give out: the taking and the part, from 1; `download`, by which the door
 *  says that it gave it whole (`gaveWhole`); the lock to seal each page under (`PartLocks.seal` of `found/part-locks`);
 *  what it is; and what it holds, once. What it is and what it holds go into sealed pages alone: the door shows, sends and
 *  logs none of it otherwise, nor the lock. */
export type LawyersPart = {
  readonly taking: TakingId;
  readonly part: number;
  readonly download: string;
  readonly lock: PartLock;
  readonly about: HeldAbout;
  readonly entries: AsyncIterable<HeldEntry>;
};

/** The caller didn't ask for the taking. */
export type NotYoursToDownload = "not_yours_to_download";
/** It isn't agreed to yet, or the 24 hours since aren't over. */
export type TakingNotOpen = "taking_not_open";
/** The file has no such part. */
export type FilePartUnknown = "file_part_unknown";

/** Takes the handle, the call's context, and a taking and the number of a part from outside, and returns that part, or
 *  refuses. Only whoever asked is given it, in their own session, while the taking is `open`; that they were is recorded,
 *  and told, before this returns. A part has up to 200 MB of files and rows, and a file larger than that is in none.
 *
 *  Rejects where a file's size can't be told now, and nothing is recorded then. Reading the entries throws where a file
 *  can't be read; once the taking was stopped or suspended, another asked for since, or the hold released; and where
 *  something that goes in was destroyed since this returned. What was given by then is a file that isn't whole, and a
 *  part asked for anew has nothing of what was destroyed. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const lawyersFile: (
  held: HeldCopies,
  ctx: CallContext,
  asked: { readonly taking: unknown; readonly part: unknown },
) => Promise<
  Outcome<
    LawyersPart,
    ArgumentsMalformed | NotASession | TakingUnknown | NotYoursToDownload | TakingNotOpen | TakingOver | FilePartUnknown
  >
> = lawyersFileImpl;

/** There is no such download. */
export type DownloadUnknown = "download_unknown";
/** A fingerprint is 64 characters, in lower-case hexadecimal. */
export type FingerprintMalformed = "fingerprint_malformed";
/** One is kept of that download already, and stays. */
export type FingerprintKept = "fingerprint_kept";

/** Takes the handle, a download that `lawyersFile` began, and the SHA-256 digest of every byte that `writeLawyersFile` of
 *  `found/lawyer-file` yielded for it; and keeps that as the download's fingerprint, once. Where the taking was stopped, or
 *  another asked for, since the last entry was given, it keeps none and refuses. The door holds the last bytes back until
 *  this has answered, and breaks the file off where it refuses: so nobody has a whole file without a fingerprint, or one
 *  whose end came after a stop. It asks for no member: whoever calls it gave the file out. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const gaveWhole: (
  held: HeldCopies,
  of: { readonly download: string; readonly fingerprint: string },
) => Outcome<true, DownloadUnknown | FingerprintMalformed | FingerprintKept | TakingOver> = gaveWholeImpl;

// ---- what members are told ----

/** What the To-do says: that somebody asks an administrator to agree. The value: `by`, who asks. */
export type CopiesWantedCode = "copies_wanted";
/** What a Status says: that the copies were asked for, agreed to, downloaded, or stopped. The value: `by`, whose act it
 *  was. */
export type CopiesToldCode = "copies_asked" | "copies_agreed" | "copies_downloaded" | "copies_stopped";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A To-do to the administrators, but not to whoever asked, while a taking is `asked`. And a Status for each asking,
 *  agreement, download and stop, to whoever placed the hold, every administrator and whoever asked, the one whose act it
 *  was too, so that an act made in somebody's name is seen by them. Each has the taking as its subject, leads to stopping
 *  it while it can be stopped, and stands under the hold's project only where the reader may see the hold and name the
 *  project: to any other it says only that it is for a legal dispute. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:7vkb7r — Litigation hold
export const HELD_COPIES_ITEMS: readonly [ItemKind<CopiesWantedCode>, ItemKind<CopiesToldCode>] = HELD_COPIES_ITEMSImpl;
