// The contract of `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer. Whoever placed the hold
// asks, with a reason; an administrator who isn't the one who asked agrees, with their password, and a day later the one
// who asked can download one locked file. Whoever placed the hold and every administrator are told at each step, and each
// of them, and the one who asked, can stop it. Where that is nobody but the two, every member is told that a file is made,
// and each can stop one. The record keeps who did what and when, and why it was asked.
//
// A source's own records stay out of that file, and whatever a source's id, an item's of the inbox or a given document's
// stands in (rule: what goes in). Each member who may see something of it is told that a file was made, and can make a
// locked file of their own, of what they may see. A source whom somebody only named in their own words, as in a note, isn't
// found. So what was removed goes in only if whoever removed it answered that it can't tell who a source is. They may have
// been wrong, so that the file may still name one; and no member is told of what stayed out for want of that answer alone.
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
// | any other member who may see the hold | no | yes | no, but for the next rule |
// | any other member | no | no, nor that there is a hold, but for what the next rule and the rule on a member's own file tell them | no, but for the next rule |
//
// None of them is told, by any answer, how much there is, of what, whose or by whom it was removed, or whether anything
// stayed out: every answer is the same where there is nothing at all. Only in the sealed file are any of these told. One
// thing alone can be gathered, and only by who may see the hold: where a part after the first was downloaded, that there is
// more than one part holds. To whoever may not see it, a download doesn't say which part it was.

//
// One thing is told beside: that something stayed out which tells of a source, to each member who may see that, by the rule
// on a member's own file. One who has a part in the taking is told it as any other member is, of what they may see and no more.

// Rule: when every member is told. Two accounts may be one person's. So where, of those who are told of each step, nobody who
// counts is left but who asked and who agreed, every other active member is told that a file for a lawyer is being made,
// from which day to which it can be downloaded, and, if it was, that it was stopped (`copies_for_team`,
// `copies_for_team_stopped`).
//
// Only administrators count, each who is one now and was one 30 days before the asking, without a break since. Whoever
// placed the hold is told of each step and doesn't count by that: an administrator can make a link by which whoever has it
// chooses a new password for any member who doesn't administer, and so can hold that member's account and keep them out.
// Of whom the record doesn't tell it, as in a copy put back without who did what, none is counted.
//
// Every member is told where fewer than two are counted, as one person may be behind both acts, or where nobody is but the
// two whose acts they were.
//
// It is asked from the agreement on, at each look until the 7 days are over, and not at the asking: who agrees isn't known by
// then, nor when the file can be downloaded, and nothing can be for a day after. So whoever joins or is made an administrator
// shortly before the asking, or after it, doesn't keep it from the others; and as the last of those counted goes, every
// member is told from then on, with what is left of the time. Once it is so it stays so for that time, as the 30 days of one
// who is made an administrator again begin anew. A file that reads `over` or `stopped` is told on only where it was so at the
// agreement, a download or the stop. Whoever joined once the time was over isn't told.
//
// It doesn't say who asked or agreed, why, or for which dispute, to one who may see the hold either. But it says that an
// administrator agreed: where one member alone administers, everybody can tell that it was they; and in a team of few, by
// who is left, who asked. Nor does it say that the file was downloaded: how many parts were would tell how much is locked.
// That it is told at all shows one who knows this rule that nobody else of long standing administers the team; whoever
// administers can be read in the members' list. Who has a part reads the steps themselves, and isn't told this beside.
//
// What it doesn't keep from happening: whoever is behind both acts can also deactivate plain members, or keep them out by a
// link for a new password, before the file can be downloaded. Nothing here looks for that.
//
// Each who is told can stop it (`stopToldFile`), by an id that names no taking, and reads nothing more of it by that. One
// member does so once for a hold, counting any stop of theirs of a taking of it, whatever part they had in that: else one
// alone could keep from a lawyer for good what a court asks for. Where it is asked for again they are told again, and that
// they can't stop it a second time; so they can tell that the two are for one dispute, and no more. Their stop is kept
// with their name, and is told as any other: with it to who has a part, and that it was stopped to the other members.
//
// That the hold was released meanwhile, or that one of the two is lacking, isn't told them: until its time is over such a
// file reads as it did, and can be stopped. But once another was asked for of the same hold it reads `over`, as it would in
// a copy put back: so nobody's one stop is spent on the first while the other goes on.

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
// to the instant of the agreement, and that are still held, whatever they were of: nobody chooses among them for it. In a copy
// of the team that was put back since the hold was placed, from then on, as none of those before came along. Of each row
// the first that holds:
//
// | The row | |
// |---|---|
// | it can't be read, as no package here declares its table; or it is never given out, as that one never leaves and isn't among `HELD_COPIES_READS` | stays out, and the file says that there is one or the other |
// | its table leaves only locked, as those on sources do | stays out |
// | the id of a source or of an item of the inbox stands in it, or its removal was of one | stays out |
// | its removal was of a document that a person gave, or that was made from one; or it names one | stays out, with that one's files |
// | whoever removed it didn't answer that it can't tell who a source is: they answered that it may, or that they don't know, or didn't answer, or nobody was asked, as of what is cleared on its day (`told` of `LockedRemoval` in `kernel/store`) | stays out, with its files |
// | it is a place that was flagged in a document to be covered, with the kind of what stands there and why | stays out, whatever was answered, and counts with the document |
// | it names a document whose own copy stays out by the line on what was answered, whenever that was removed; or its removal was of one that came from such a document | stays out, and counts with that one |
// | while there is such a document: it isn't that which was removed but went with it, as a letter that quoted it, and doesn't name that; or an AI wrote it, or it was put together from several documents, and nothing in it shows that it is itself what somebody answered for | stays out, as nothing in it tells all that it was made from |
// | else | goes in |
//
// Of a document that goes in and whose own locked rows don't show that no person gave it, what tells how it came stays out,
// and the rest goes in: the file says of how many documents. What stayed out is counted by things and not by rows, each
// once, for the whole taking; what stayed out by the answer alone by the document that it was of, and else once for all
// that one act removed. It goes one step and no further: what names a document that only came from one held back, or a
// question, a project or an action of which something was, goes in; and so does what quotes one without naming it, where a
// member answered for just that. A file that is no longer held is told of as gone, and one too large to go in as such, with its size. No
// call tells any of this; it stands in the entries that are sealed.

// Rule: a member's own file. With each download of a taking, before its first byte, every member active then is asked of,
// as if in a session of theirs: whether they may see something of what stayed out of the file because it tells of a source.
// Each who may, and wasn't told with an earlier one, is told that a file was made and that they can hand it to the lawyer
// themselves, and for which hold only where they may see that. Nobody is told twice, and nothing is looked at between two
// downloads. Whoever may see nothing of it is told nothing, and no answer, item, refusal or record tells anybody else
// that they weren't, that somebody was, or that anything of a source was there. That a member was told, and what they did,
// is kept for them alone, in a table that leaves the team in no copy.
//
// | It reads | From | Until |
// |---|---|---|
// | `offered` | the download of the taking with which they were told | the member makes one; else `over`, once the taking isn't `open` any more |
// | `waiting` | `makeMyLawyersFile`, with their password | 24 hours after that, when it is `ready` |
// | `ready` | by itself | `over`, 7 days later. Meanwhile they can download it |
// | `suspended` | any of the three above, for a member who may see the hold, while the taking lacks who asked for it or who agreed to it, as its own rule has it | that is so no more; else `over`, as the time runs on |
// | `over` | the times above; the taking was stopped; its hold was released; a copy was put back; or the member can't see the hold, and no active member can any more | for good, but for the last |
//
// Of each step the member is told, as one may have been made in their name, and they can stop it (`stopMyLawyersFile`):
// then it is `offered` again while the taking is `open`. Whoever placed the hold and the administrators aren't told of it,
// as that would tell them who may see a source; but whoever stops the taking ends each such file with it. Once one was
// made, it isn't ended by the taking's own time, nor by another asking.
//
// What goes into it, of the locked copies of the taking's stretch of time, as it is when it is downloaded:
//
// | The row was of | It goes in for | But for |
// |---|---|---|
// | a document that a person gave, or that was made from one: the document with its file, its text and how it arrived | who could see the document last, and sees by a statement or an item that is kept who gave it or what it was made from | an arrival whose receipt is of a project that they don't see |
// | what a stranger or the giver wrote with a document, and what shows it genuine | who could see the document last, and what it was made from | the same |
// | a detail of a source, or the evidence of a consent | the members named to read it | of its evidence, what it cites that they may not see |
// | an item of the inbox and what its sender gave, with the file | who sees the item | the next row |
// | a discarded knock that was cleared, or that a member removed, while the hold stood, with its file | every member who was one just before it went, as each could see it | one that went earlier on the day the hold was placed, which stayed under another hold |
// | the link from a source to a person | the members named to read it | |
// | anything else | nobody | |
//
// Nothing that went is anybody's who wasn't an active member just before it did: who joined later, or had left and came back
// only since; nor theirs of whom the record doesn't tell. They could not see it as it went. They aren't told for its sake, and
// no answer, item or count shows them that there was such a thing.
//
// A row in which the id of a source, an item or a document stands that the member may not see is in no file of theirs, and
// where what went no longer shows who could see it, it is nobody's. Neither the file nor an answer says that there was such
// a one, nor how much: its last entry has no counts.
//
// Every member may so know that there is a legal dispute, for which a file was made, and nothing confidential of it. To one
// who can't see the hold nothing here tells which dispute it is or what it is about; who placed the hold, when or why; who
// asked for the file, why, and who agreed; how much is locked; or that anything stayed out which they may not see:
//
// | They read | Who may see the hold | Who can't |
// |---|---|---|
// | the item, and the file as it stands | which hold, and under its project | that it is for a legal dispute |
// | `suspended` | while one of the two is lacking | never, as it would tell who the two were once somebody leaves: their file goes on, and a release of which any active member can tell ends it |
// | what the dispute is about, in the file | where they may read it | `null` |
// | the day a discarded knock went | yes | `null`, and such copies come last: that a copy was made tells that the hold stood then |
//
// What can't be kept from them: whoever remembers when a thing of theirs to see went can tell that a hold stood then, as
// there is a copy of it; and where one member alone administers, everybody knows who agreed. One who administers reads of the
// taking itself what its first rule gives them.
//
// What a member may see, of a source or of the hold, is asked anew each time. By a download of the taking it is settled who
// is told; by each download of their own file, what is in that. One who was told and sees it no more keeps what they were
// told, with the same acts and the same answers, and their file has what they see by then, which may be nothing. One who
// comes to see more, as by joining a project, has that in their file, of what went while they were a member, and if they
// weren't told yet they are with the next download of the taking. Where it changes while their file is given, or whether
// they may see the hold, that breaks off.
//
// No column names who brought a thing in, and none holds a secret or its digest.

import type { PartLock } from "@civicsmith/found-part-locks";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  ActiveMemberReader,
  ActiveMembersReader,
  AdministratorSinceReader,
  CustodyReader,
  DemandKindUnlisted,
  MemberSinceReader,
  MemberThenReader,
} from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  LockedReader,
  MeaningScope,
  OwnerGiven,
  OwnerLocked,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { Actions } from "@civicsmith/slice-action";
import type { LitigationHold, LitigationHolds, LitigationHoldUnknown } from "@civicsmith/slice-litigation-holds";
import type { DemandKindReader, ProjectStances } from "@civicsmith/slice-project-stances";
import {
  agreeToLockedCopies as agreeToLockedCopiesImpl,
  askForLockedCopies as askForLockedCopiesImpl,
  expungeFromTaking as expungeFromTakingImpl,
  HELD_COPIES_PACKAGE as HELD_COPIES_PACKAGEImpl,
  makeMyLawyersFile as makeMyLawyersFileImpl,
  myLawyersFiles as myLawyersFilesImpl,
  openTakings as openTakingsImpl,
  stopLockedCopies as stopLockedCopiesImpl,
  stopMyLawyersFile as stopMyLawyersFileImpl,
  stopToldFile as stopToldFileImpl,
  TAKING_ID as TAKING_IDImpl,
  takingsOf as takingsOfImpl,
  toldFiles as toldFilesImpl,
} from "./src/declare.ts";
import {
  gaveWhole as gaveWholeImpl,
  lawyersFile as lawyersFileImpl,
  myLawyersFile as myLawyersFileImpl,
} from "./src/giving.ts";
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

/** The id kind of a taking, and of a member's own file beside one, which has an id of its own that names no taking: prefix
 *  `LTAKE`, opaque, and a kind of row of the record. */
export const TAKING_ID: IdKind<"LTAKE"> = TAKING_IDImpl;
/** A taking's id, or that of a member's own file. */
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
 *  `givers`, what the inbox and sources each offer of their locked tables, by which it is told whether a person gave a
 *  document and what a member may see of a source; `linked`, what people offers so, by which it is told who reads a link;
 *  the files; `holdFor`, a hold as a member would see it in a session of their own, or `null`; `asMember`, the context of
 *  a member who is away, by which it is asked what they may see and nothing else, `null` for one who isn't admitted; who
 *  administers and who is active, since when each member is one and administers, and who was one just before something
 *  went; the kinds of lawful demand that the team's jurisdiction lists; the zone the team is in, `null` where none is
 *  stated, and days are then those of UTC; the clock and the randomness. */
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
  readonly givers: readonly OwnerGiven<CallContext>[];
  readonly linked: readonly OwnerLocked<CallContext>[];
  readonly files: HeldFiles;
  readonly holdFor: (member: Actor, hold: string) => Promise<LitigationHold | null>;
  readonly asMember: (member: Actor) => Promise<CallContext | null>;
  readonly custody: CustodyReader;
  readonly activeMember: ActiveMemberReader;
  readonly activeMembers: ActiveMembersReader;
  readonly memberSince: MemberSinceReader;
  readonly memberThen: MemberThenReader;
  readonly administratorSince: AdministratorSinceReader;
  readonly demandKinds: DemandKindReader;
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

/** The caller sees the taking, and neither has a part in it nor may act on what its hold is on. */
export type NotYoursToRemove = "not_yours_to_remove";

/** Takes a taking and a ground, and removes for good why it was asked for, wherever that shows, leaving a tombstone. That
 *  it was asked for, by whom and when, stays, and the taking goes on. For whoever may stop it, and for a member who may
 *  act on what the hold is on. While the hold stands, the confidential ground waits, and the other three go on. What is
 *  gone already is passed over. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeFromTaking: Op<
  { readonly taking: string; readonly ground: ExpungeGround },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | TakingUnknown
  | NotYoursToRemove
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeFromTakingImpl;

// ---- a file that every member is told of ----

/** A file for a lawyer as every member is told of it (rule: when every member is told): its id, which names no taking; from
 *  when to when it can be downloaded at the most; how it stands by its time, its stops and whether another was asked for
 *  since, never `asked` or `suspended`; and whether the caller may stop it: not, while it is `agreed` or `open`, where
 *  they stopped one for the same hold before. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type ToldFile = {
  readonly file: string;
  readonly from: Instant;
  readonly until: Instant;
  readonly stands: TakingStands;
  readonly may: { readonly stop: boolean };
};

/** The caller is told of no such file: nor are they where there is one of which not every member is told, or in which they
 *  have a part. */
export type ToldFileUnknown = "told_file_unknown";
/** The caller stopped one for the same hold before, and each member can once. */
export type StoppedOnce = "stopped_once";

/** Takes nothing, and answers the files that the caller is told of as every member is, the newest first. Who has a part in
 *  the taking reads that instead (`openTakings`), and not this. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const toldFiles: Op<
  Record<never, never>,
  { readonly files: readonly ToldFile[] },
  ArgumentsMalformed | NotASession,
  "look"
> = toldFilesImpl;

/** Takes the id of a file that the caller is told of as every member is, and stops it for good, as `stopLockedCopies`
 *  does. Each member does this once for a hold. Rung: reversible, since another can be asked for. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const stopToldFile: Op<
  { readonly file: string },
  { readonly file: ToldFile },
  ArgumentsMalformed | NotASession | ToldFileUnknown | TakingOver | StoppedOnce,
  "authored"
> = stopToldFileImpl;

// ---- a member's own file ----

/** How a member's own file stands (rule: a member's own file). */
export type OwnFileStands = "offered" | "waiting" | "ready" | "suspended" | "over";

/** A member's own file, as they alone read it: its id, which is no taking's; the hold, `null` where they may not see that;
 *  since when they were told that they can make one; when they made it, `null` where they haven't, or stopped it since; how
 *  it stands, and until when by itself, `null` for one that is suspended or over; each download of theirs; and what they
 *  may do with it now. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type OwnFile = {
  readonly file: TakingId;
  readonly hold: string | null;
  readonly told: Instant;
  readonly made: Instant | null;
  readonly stands: OwnFileStands;
  readonly until: Instant | null;
  readonly downloads: readonly Download[];
  readonly may: { readonly make: boolean; readonly stop: boolean; readonly download: boolean };
};

/** The caller has no such file: nor do they where another member has. */
export type OwnFileUnknown = "own_file_unknown";
/** It can't go on: its time ran out, or the team's file was stopped, or lacks somebody it needs. */
export type OwnFileOver = "own_file_over";
/** They made it already. */
export type OwnFileMade = "own_file_made";
/** It isn't made yet, or the 24 hours since aren't over. */
export type OwnFileNotReady = "own_file_not_ready";

/** Takes nothing, and answers the caller's own files, the one they were told of last first; to whoever was told of none, an
 *  empty list, which says nothing of whether anything stayed out of a file. */
export const myLawyersFiles: Op<
  Record<never, never>,
  { readonly files: readonly OwnFile[] },
  ArgumentsMalformed | NotASession,
  "look"
> = myLawyersFilesImpl;

/** Takes the id of a file that the caller was offered, and the lock that their browser made of a passphrase, for that id
 *  and the handle `lawyer`, as of a taking (`agreeToLockedCopies`); and has it made: they can download it from 24 hours
 *  later on. It asks for their password. Rung: terminal. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const makeMyLawyersFile: Op<
  { readonly file: string; readonly lock: string },
  { readonly file: OwnFile },
  ArgumentsMalformed | NotASession | OwnFileUnknown | OwnFileOver | OwnFileMade | PartLockMalformed,
  "authored"
> = makeMyLawyersFileImpl;

/** Takes the id of a file that the caller made, and stops it: nothing of it can be downloaded from then on, and a download
 *  under way breaks off. What was downloaded before isn't called back. Rung: reversible, since another can be made while
 *  the taking is `open`. */
export const stopMyLawyersFile: Op<
  { readonly file: string },
  { readonly file: OwnFile },
  ArgumentsMalformed | NotASession | OwnFileUnknown | OwnFileOver,
  "authored"
> = stopMyLawyersFileImpl;

// ---- the files, for the door that gives them out ----

/** A day, `YYYY-MM-DD`, in the zone told beside it. */
export type HeldDay = string;
/** What a part is, for its first sealed page: the zone its days are in; how many parts the file has; `making`, which is
 *  one text in all parts that were made of the same copies, in the same order, and another where anything was destroyed,
 *  or told, between two downloads, so that things moved from one part to another; and what the dispute is about, `null`
 *  where that was never written down, as for a hold from before it was asked for, or was removed, or whoever downloads
 *  can't read it.
 *
 *  Of the file that two members make: why the hold was placed, `null` where that was removed or can't be read; the day the
 *  hold was placed; the day from which on copies were taken, which in a copy put back is later; and who asked and who
 *  agreed, until when they were taken. Of a member's own: who made it, and when. */
export type HeldAbout = {
  readonly zone: string;
  readonly parts: number;
  readonly making: string;
  readonly dispute: string | null;
} & (
  | {
      readonly of: "hold";
      readonly reason: string | null;
      readonly placed: HeldDay;
      readonly from: HeldDay;
      readonly asked: { readonly by: string; readonly on: HeldDay };
      readonly agreed: { readonly by: string; readonly on: HeldDay };
    }
  | { readonly of: "member"; readonly made: { readonly by: string; readonly on: HeldDay } }
);
/** One locked copy: the day it was made, `null` in the file of a member who isn't to know it (rule: a member's own file); the table it was in, as `<owner>/<table>`; the row as it was; and the files
 *  that went with it, each by its digest and a name to save it by. Under the name `files`, with an empty row, stand files
 *  that no row names which goes in, and a file whose row stands in the part before: so each file of a part is named by a
 *  copy of that part. */
export type HeldCopy = {
  readonly is: "copy";
  readonly day: HeldDay | null;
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
 *  for what tells how they came; `unread`, whether a row stayed out that can't be read or that is never given out (rule:
 *  what goes in, its first line). A member's own file has `null` in their place. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type HeldLeft = {
  readonly is: "left";
  readonly files: readonly (
    | { readonly digest: string; readonly why: "too_large"; readonly size: number }
    | { readonly digest: string; readonly why: "other_part"; readonly part: number }
  )[];
  readonly counts: { readonly stayedOut: number; readonly giverUnknown: number; readonly unread: boolean } | null;
};
export type HeldEntry = HeldCopy | HeldFileBytes | HeldLeft;

/** A part of a file, for the door to seal and give out: the taking, or a member's own file, and the part, from 1; `download`, by which the door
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
 *  With each, the members who may see something of a source that stays out, and weren't told yet, are told (rule: a
 *  member's own file); the answer is the same whether or not there is one.
 *
 *  Rejects where a file's size, or what the members may see, can't be told now, and nothing is recorded then. Reading the entries throws where a file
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

/** Takes the handle, the call's context, and a member's own file and the number of a part from outside, and returns that
 *  part, or refuses. Only the member whose it is is given it, in their own session, while it is `ready`; that they were is
 *  recorded, and told to them alone, before this returns. What goes in is asked as it is then, and again before the last
 *  entry: reading the entries throws as those of `lawyersFile` do, and where the member stopped it or may see something
 *  less or more by then. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const myLawyersFile: (
  held: HeldCopies,
  ctx: CallContext,
  asked: { readonly file: unknown; readonly part: unknown },
) => Promise<
  Outcome<
    LawyersPart,
    ArgumentsMalformed | NotASession | OwnFileUnknown | OwnFileNotReady | OwnFileOver | FilePartUnknown
  >
> = myLawyersFileImpl;

/** There is no such download. */
export type DownloadUnknown = "download_unknown";
/** A fingerprint is 64 characters, in lower-case hexadecimal. */
export type FingerprintMalformed = "fingerprint_malformed";
/** One is kept of that download already, and stays. */
export type FingerprintKept = "fingerprint_kept";

/** Takes the handle, a download that `lawyersFile` or `myLawyersFile` began, and the SHA-256 digest of every byte that `writeLawyersFile` of
 *  `found/lawyer-file` yielded for it; and keeps that as the download's fingerprint, once. Where it was stopped, or
 *  another asked for of the same hold, since the last entry was given, it keeps none and refuses. The door holds the last bytes back until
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
/** What a Status says: that the copies were asked for, agreed to, downloaded, or stopped, with the value `by`, whose act it
 *  was. And to every other member, where the rule on that has it: that a file is being made, and that it was stopped, with
 *  the values `from` and `until`, the days from which and to which it can be downloaded. */
export type CopiesToldCode =
  | "copies_asked"
  | "copies_agreed"
  | "copies_downloaded"
  | "copies_stopped"
  | "copies_for_team"
  | "copies_for_team_stopped";

/** What a Status says to one member alone of a file of their own: that a file was made for a lawyer from which something
 *  that they may see stayed out, so that they can hand it over themselves; that they made one, downloaded it, or stopped
 *  it. */
export type OwnFileToldCode = "own_file_offered" | "own_file_made" | "own_file_downloaded" | "own_file_stopped";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog.
 *
 *  A To-do to the administrators, but not to whoever asked, while a taking is `asked`. And a Status for each asking,
 *  agreement, download and stop, to whoever placed the hold, every administrator and whoever asked, the one whose act it
 *  was too, so that an act made in somebody's name is seen by them. Each has the taking as its subject, leads to stopping
 *  it while it can be stopped, and stands under the hold's project only where the reader may see the hold and name the
 *  project: to any other it says only that it is for a legal dispute.
 *
 *  A Status of the same kind to every other member (rule: when every member is told), which names neither the taking nor
 *  the hold, stands under no project, and leads to stopping it for whoever may.
 *
 *  And a Status to a member of their own file, and of each step of it, for nobody else (rule: a member's own file). */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:7vkb7r — Litigation hold
export const HELD_COPIES_ITEMS: readonly [
  ItemKind<CopiesWantedCode>,
  ItemKind<CopiesToldCode>,
  ItemKind<OwnFileToldCode>,
] = HELD_COPIES_ITEMSImpl;
