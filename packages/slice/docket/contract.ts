// The contract of `slice/docket`: what comes to a team about a case it published. What others send waits in the inbox
// until a member files it; what members file is the team's record, seen by members and never published by itself; and of
// each filing this package keeps who it is from, which document it rests on, how it came, how it stands, and whether it
// may go out in public. No act here changes a signed edition, places anything in public or makes anything evidence.
//
// What an owner signs, a filing's entry among it, and all that the public docket still owes, are
// `slice/docket-signing`'s, which stands above this package and asks it whether a filing or a document may be published
// (`mayPublish`). The public docket itself and what a court order withholds are `slice/publication`'s; reading a docket
// without an account is `slice/public-read`'s; and whose a document was, and whether they withdrew it, are
// `intake/sources`'. A re-evaluation, a plan's checkpoint and a litigation hold are made by the packages that keep
// those, from the feeds here.
//
// It lives in the meaning scope. A published case is public, so every member sees what was filed on it, whatever they
// may see of its project; the project is named by its id alone, as the signed case names it.
//
// Rule: who sees a filing. A filing that rests on a document the call may not see answers as one that does not exist, and
// is in no page, no count and no item. One whose document is no longer held is seen as that document last was. The
// document is the one in force: a redacted copy that took the first one's place, once there is one (`restateFiling`).
// Where that copy was purged, nothing says any more who could see it: the filing is then seen as the first document is,
// and what was said on the copy, all that it states now among it, is told to nobody until a member states it anew
// on another copy.
//
// Rule: how a response came. Of each response is kept the one arrival by which its document came to the team, chosen as
// it is filed and never after: an item's own, for what was sent to the docket; else the only one of its document's
// arrivals that may have reached the team on the day the response came or since and that no other filing of the same
// document on that edition, but one taken back, came by. Where the team made a redacted copy with the same bytes, or cut
// the document from one, as a file of a redacted archive is, what the copy's original came by is none of them
// (`CopyNotFitting`): it is neither counted nor told of. For a file that the original archive held too, it is one of
// them. So it stays once that redacted archive is expunged; but which archive was its original isn't known then: each that
// held the file and that the caller may see counts as it, and the arrivals are never known to be all, so none is taken
// for the only one. Where something the bytes came in was expunged, and it can't be told whether they came by an arrival or
// it is such an original's, it counts as the original's, though nothing says any more that there was a copy.
// When one did isn't always known (`ArrivalShown.reached`): such a one may have on any day up to the one it came into the
// record on, and is never taken for the only one.
// Every arrival counts, one that a member says no person gave too, since who gave one may be stated otherwise later. And
// of a filing it may not be known by which it came: the member couldn't tell; no person can have given it, and there were
// several such; or it is no response and was filed from the record, so that none is kept. It may then have come by any that
// was there as it was filed.
// Where that leaves none, though there be but one arrival, or leaves several, or where there may be others behind those
// the member is told of, it isn't guessed: the filing is refused (`ArrivalUnclear`), and the member says which, or that
// they can't tell. Where they are told of none and there may be some, that is kept as not told, with nothing to ask. An
// arrival that no person can have given, as when the document was fetched, is kept as none once it is the one, whichever
// of several such it was. Whether its sender
// withdrew a response goes by that arrival and no other, by the day the filing says it came: neither another person's
// withdrawal, nor another sending of the same bytes, nor the end of the document changes it. For what came through the
// inbox the instant it came counts; for what a member brought in, a withdrawal of the very day the response came is of
// it, unless it was made before the document was brought in, that day too; of one that a member names though it was brought
// in before that day, every withdrawal since counts. In a team's copy put back it isn't known
// at what instant something came through the inbox, and a withdrawal of the very day the response came, or later, counts.
// Whether they withdrew can't be told while
// nobody has said who gave that arrival (`intake/sources`' `recordGiver`), as is usual of what a member uploads, nor
// where the member couldn't tell which it was. That keeps no response back, since its author sent it to be shown: it is
// said wherever the filing is shown or weighed (`senderUntold`), so that a member can ask. In a team's copy put back that
// is so of every response a person gave: who gave it, and that they withdrew, aren't in the copy, so a withdrawal counts
// again only once a member has recorded both anew. A response declined because its sender withdrew it stays declined.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type {
  Capturing,
  FileStated,
  FilesUnavailable,
  InformationId,
  RestingReader,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { AsData, FileSafety } from "@civicsmith/intake-file-safety";
import type {
  ArrivalBounds,
  ArrivalUnknown,
  BoundReached,
  BoundTold,
  Handed,
  InboxId,
  KnockEmpty,
  KnockTooLarge,
  Removed,
  Sources,
} from "@civicsmith/intake-sources";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotAnOwner,
  NotASession,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, GradeLetter, Id, IdKind, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  CallContext,
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  SessionId,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  DraftMark,
  OpenProposal,
  OpenProposalsAsked,
  ProposalHeld,
  ProposalSetAside,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type { Contents } from "@civicsmith/slice-content";
import type {
  CaseUnknown,
  EditionUnknown,
  EntryBody,
  EntryCapture,
  EntryDay,
  EntryFrom,
  EntryRef,
  OrderRef,
  Publication,
} from "@civicsmith/slice-publication";
import {
  entryMoved as entryMovedImpl,
  grantEnded as grantEndedImpl,
  registerPlacings as registerPlacingsImpl,
} from "./src/acts.ts";
import {
  arrivalsToName as arrivalsToNameImpl,
  askForResponses as askForResponsesImpl,
  DOCKET_PACKAGE as DOCKET_PACKAGEImpl,
  declineFiling as declineFilingImpl,
  docketDoor as docketDoorImpl,
  expungeFromDocket as expungeFromDocketImpl,
  fileToDocket as fileToDocketImpl,
  filings as filingsImpl,
  markPressure as markPressureImpl,
  openSuggestedResponses as openSuggestedResponsesImpl,
  RESPONSE_WORK as RESPONSE_WORKImpl,
  readFiling as readFilingImpl,
  restateFiling as restateFilingImpl,
  sendToDocket as sendToDocketImpl,
  setClaimAside as setClaimAsideImpl,
  setResponseAside as setResponseAsideImpl,
  standingOf as standingOfImpl,
  subjectsOf as subjectsOfImpl,
  suggestResponse as suggestResponseImpl,
  takeBackFiling as takeBackFilingImpl,
  takeUpResponse as takeUpResponseImpl,
} from "./src/declare.ts";
import { fileFor as fileForImpl } from "./src/entering.ts";
import {
  docketExpungedUnderHold as docketExpungedUnderHoldImpl,
  docketMovedAfter as docketMovedAfterImpl,
} from "./src/feeds.ts";
import { FILING_ID as FILING_IDImpl } from "./src/ids.ts";
import { DOCKET_ITEMS as DOCKET_ITEMSImpl } from "./src/items.ts";
import {
  DOCKET_PAGE_MAX as DOCKET_PAGE_MAXImpl,
  DOCKET_TEXT_MAX as DOCKET_TEXT_MAXImpl,
  SUBMISSION_BOUNDS as SUBMISSION_BOUNDSImpl,
  SUBMISSION_BYTES_MAX as SUBMISSION_BYTES_MAXImpl,
} from "./src/limits.ts";
import { mayPublish as mayPublishImpl, weigh as weighImpl } from "./src/publish.ts";
import { DOCKET_READINGS as DOCKET_READINGSImpl, restingReader as restingReaderImpl } from "./src/readings.ts";
import { filingFor as filingForImpl, filingsOwed as filingsOwedImpl } from "./src/shown.ts";
import { startDocket as startDocketImpl } from "./src/start.ts";

// ---- binding ----

/** What the docket declares to the store and to ops: its name, the meaning scope, its tables, its id kind and its
 *  dependencies. Filings, what was done on each, which arrival each came by and which grants of standing ended are only
 *  added to and are exported. The session that delivered an act travels for administrators only. Suggestions no member has
 *  decided on, and that a filing's entry is being placed, never travel. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_PACKAGEImpl;
/** What the docket's rows name, for an export: documents by their ids, cases by theirs, no file of its own, and a filing's
 *  acts as its history. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_READINGS: OwnerReadings = DOCKET_READINGSImpl;

/** A filing's id kind: prefix `DFIL`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const FILING_ID: IdKind<"DFIL"> = FILING_IDImpl;
/** A filing's id. */
export type FilingId = Id<"DFIL">;

/** The handle of the docket, given by the composition root to the packages above. */
export type Docket = Branded<object, "Docket">;

/** The kinds of lawful demand the team's active profiles list, as they stand at the moment asked. */
// canon:sqnf2v — No jurisdiction in the product's code
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindReader = () => readonly string[];
/** Answers the local day it is where the team is. */
export type TodayReader = () => EntryDay;

/** What the docket is given at startup: its store handle; its holds on ops, the scheduler, work, bound with
 *  `RESPONSE_WORK`, and items, bound with `DOCKET_ITEMS`; the handles of the inbox, of capture, of fetch, which knows a
 *  capture's archive copy, of file safety, which says whether a document is in use, of content, which knows the copy in
 *  which one travels, and of the published record; of authority's readers, who holds contribute, who owns a project and
 *  whether one is hidden; its hold on the record's kernel, by which it asks who saw a document since removed; the team's
 *  jurisdiction, whose zone says what day an instant was; the kinds of lawful demand; the team's day; the clock; and
 *  randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly sources: Sources;
  readonly capturing: Capturing;
  readonly fetching: Fetching;
  readonly safety: FileSafety;
  readonly contents: Contents;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly record: RecordHold;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the docket is given; binds its two kinds of inbox item; registers its producer of items and its
 *  consumer; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
 *  startup.
 *
 *  **Inbox kinds.** `docket_response` is what someone sends who says they are the subject, or hold the subject's
 *  rights, and `docket_submission` what anyone else sends. Both are seen by every member. A member may discard the
 *  second there (`intake/sources`' `discardItems`), and never the first, since each response of the subject's has to be
 *  listed: it ends by `fileToDocket`, which files it as theirs for any member and as anything else for an owner alone,
 *  or by `setClaimAside`, an owner's act.
 *
 *  **Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op
 *  admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone,
 *  and never an administrator in an owner's place. `docketDoor` and `sendToDocket` admit a caller with no credential,
 *  and nothing else here does.
 *
 *  **Consumer.** `docket-expunged` expunges what was suggested of a document that `intake/capture` expunged, taken up or
 *  not, on the same ground and by the same member; one that a litigation hold stops it tries again. What a filing states
 *  stays the members' to expunge (`expungeFromDocket`). It takes a bounded batch a firing, keeps its own position, does
 *  its work before it marks it done, may run twice or be stopped at any instant, and wants no wake with nothing to do. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startDocket: (
  start: DocketStart,
) => Outcome<
  Docket,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startDocketImpl;

// ---- shared by the ops ----

/** The most items one page of a read holds. A larger limit is read as this one, and one that is no positive whole
 *  number as 1. */
export const DOCKET_PAGE_MAX: 200 = DOCKET_PAGE_MAXImpl;
/** One page of a read: its items, and the position to read the next page after, or `null` at the end. */
export type DocketPageOf<T> = { readonly items: readonly T[]; readonly next: string | null };
/** The position given is not one this read gave. */
export type PositionMalformed = "position_malformed";

/** The bounds of what is written here, in characters: a reason; a summary in the team's words, and what a disclosure,
 *  an outcome or an order says; a name; where a document came from; and a note kept on the record. */
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
export const DOCKET_TEXT_MAX: {
  readonly reason: 2000;
  readonly summary: 600;
  readonly says: 2000;
  readonly name: 200;
  readonly origin: 500;
  readonly note: 2000;
} = DOCKET_TEXT_MAXImpl;
/** A text is blank, longer than its bound, on more than one line where it is a name, or not one that can be kept as it
 *  stands. It is never cut. */
export type TextMalformed = "text_malformed";
/** A day is no calendar day, is later than today where the team is, or is one the entry could not bear: earlier than
 *  the edition was published, for a response to it. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type DayMalformed = "day_malformed";
/** The document is not held, or the call may not see it; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type DocumentUnknown = "document_unknown";

// ---- what somebody outside sends ----

/** Who a sender says they are: the subject the case names; someone the team gave the subject's rights; or anyone else.
 *  It is a claim, and nothing is decided by it but which acts on what they sent are an owner's alone
 *  (`OwnerDecides`). */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
export type SenderClaims = "subject" | "holder" | "other";

/** The bounds on what is sent to dockets, counted apart from knocks and for each of the two kinds apart: 5 from one
 *  sender, to whichever case, and 60 in all to one case, in any 60 minutes. So a flood on one docket closes no other. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const SUBMISSION_BOUNDS: ArrivalBounds = SUBMISSION_BOUNDSImpl;
/** The largest file sent here: 8 MiB. */
export const SUBMISSION_BYTES_MAX: 8_388_608 = SUBMISSION_BYTES_MAXImpl;

/** What a sender is told before they send, each a fact of how a docket works:
 *  - `listed_whole`: a response is public whole, under the name they give, or not on the docket at all; nothing is
 *    listed in confidence, and nobody shortens it;
 *  - `subject_is_listed`: a response from the subject, or from someone given the subject's rights, is listed;
 *  - `team_decides`: any other is listed only if the team chooses;
 *  - `only_you_redact`: only they may leave anything out, and the team may decline what comes with parts blacked out;
 *  - `private_person`: a reply that names a private person is listed as received, with its date, the name they give for
 *    themselves and the reason, and without its text; and may be sent again without the private person's name;
 *  - `home_details`: their own home address in what they send is public with it. One that gives anyone else's home address,
 *    or any person's telephone number, their own too, is listed as received in the same way, and may be sent again without
 *    it;
 *  - `photo_details`: what they send goes as they sent it, so that a photo may tell where and when it was taken, and a
 *    document who wrote it;
 *  - `contact_stays`: how to reach them is seen by members and never published;
 *  - `not_evidence`: a response changes no finding by itself. */
// canon:yz1ber — There are no confidential docket entries
// canon:yq4kcs — Only the submitter redacts its own material
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:3f6drk — A docket entry never makes anything evidence
export type SenderTold =
  | "listed_whole"
  | "subject_is_listed"
  | "team_decides"
  | "only_you_redact"
  | "private_person"
  | "home_details"
  | "photo_details"
  | "contact_stays"
  | "not_evidence";

/** Takes a published case, and answers what someone about to respond needs: its editions, those withdrawn, withheld by
 *  an order or deleted included; who the newest one names, as `subjectsOf` says; what they are told; the largest file;
 *  and the bounds, for one who claims standing and for one who claims none, each with whether it is in effect for them
 *  now. Admitted to a caller with no credential, and to a member's session. It counts as nothing sent. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const docketDoor: Op<
  { readonly case: string },
  {
    readonly editions: readonly number[];
    readonly subjects: readonly string[];
    readonly told: readonly SenderTold[];
    readonly bytesMax: number;
    readonly bounds: { readonly claimed: BoundTold; readonly unclaimed: BoundTold };
  },
  ArgumentsMalformed | CaseUnknown,
  "look"
> = docketDoorImpl;

/** Takes a published case and the edition responded to, who the sender says they are, the name their response is to be
 *  listed under, what they hand over, a file or words, which are kept as a plain text file, and a contact or `null`;
 *  and keeps it in the inbox, answering its receipt. It is material and no act: nothing of it is on the docket, public
 *  or the team's, until a member files it. The name is kept with the item as the sender's own words, and the claim as a
 *  claim. Admitted to a caller with no credential, and to a member's session. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:y34vs4 — Only an authenticated member's act writes record state
export const sendToDocket: Op<
  {
    readonly case: string;
    readonly edition: number;
    readonly as: SenderClaims;
    readonly name: string;
    readonly handed: Handed;
    readonly contact: string | null;
  },
  { readonly receipt: InboxId; readonly received: Instant },
  | ArgumentsMalformed
  | CaseUnknown
  | EditionUnknown
  | TextMalformed
  | KnockEmpty
  | KnockTooLarge
  | WordsMalformed
  | BoundReached
  | FilesUnavailable,
  "authored"
> = sendToDocketImpl;

/** No item of the docket's kinds has that id. */
export type SubmissionUnknown = "submission_unknown";
/** The item was filed, set aside, discarded or expunged already. */
export type SubmissionStanding = "submission_standing";
/** The item claims no standing: any member discards it in the inbox. */
export type NoClaimMade = "no_claim_made";

/** Why something sent as the subject's, or a holder's, is not filed as a response: it is not from them; it is no
 *  response to the case; or the same was sent and filed before. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type ClaimSetAsideFor = "not_from_them" | "no_response" | "sent_before";
/** Takes an item that claims standing, why it is not a response of theirs, and a reason in the member's words, and
 *  marks it handled without filing it; the words sent stay in the inbox as every handled item's do. Admitted to an
 *  owner of the case's project, since a true response set aside would be one the docket owes and does not show. Rung:
 *  reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const setClaimAside: Op<
  { readonly item: string; readonly because: ClaimSetAsideFor; readonly reason: string },
  { readonly item: InboxId; readonly at: Instant },
  ArgumentsMalformed | NotASession | SubmissionUnknown | NotAnOwner | NoClaimMade | SubmissionStanding | TextMalformed,
  "authored"
> = setClaimAsideImpl;

// ---- filing to the team's record ----

/** What is filed. `response`: something its author sent to the team about the case. `statement`: something the subject,
 *  or a holder of the subject's rights, said in public elsewhere. `reaction`: something anyone else said elsewhere.
 *  `outcome`: what came of the matter. `disclosure`: something the case would have had to disclose when it was signed.
 *  `court_order`: an order addressed to the team about the case. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type FilingKind = "response" | "statement" | "reaction" | "outcome" | "disclosure" | "court_order";

/** Where a member chooses that an outside response goes: on the team's record alone; on the public docket; or on both,
 *  where `note` is what the team's record says of it and the public docket does not. Whatever is chosen, the filing is
 *  the team's record. `null` is no choice to make: a kind that is not an outside response. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:cn9keg — The docket has three shelves
export type FiledWhere =
  { readonly on: "record_only" } | { readonly on: "public" } | { readonly on: "both"; readonly note: string };

/** What a response or a statement tells of where a person lives and how to reach them, by the member's own reading:
 *  - `none`: no home address, and no person's telephone number. An office's or an organization's is none;
 *  - `own_agreed`: the home address of whoever it is from and nothing else of these, and they were told before they sent
 *    it that it is public with it, as `docketDoor` tells, or said since that it may be;
 *  - `own_unasked`: the same, but they were not told. A member asks them, by the team's own means, and restates the filing
 *    with their answer;
 *  - `not_to_show`: anyone else's home address, or any person's telephone number; or their own address, where they were
 *    asked and would not have it public. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type HomeDetails = "none" | "own_agreed" | "own_unasked" | "not_to_show";

/** What a document that the team itself adds to a docket prints of where a person lives and how to reach them, by the
 *  reading of whoever looked in it. An office's or an organization's address and number are none:
 *  - `none`: no home address, and no person's telephone number;
 *  - `covered`: the document is itself a redacted copy, or is a photo that goes as a copy in which areas members marked are
 *    covered (`mayPublish`), and each of these is covered in it. Of a file cut from a redacted archive, which may have stood
 *    unchanged in the original, a member who finds nothing left uncovered in it says `none`;
 *  - `left_visible`: a home address stands in it, which a member leaves there, for the reason given, and no person's
 *    telephone number does;
 *  - `to_cover`: a home address that nobody leaves visible, or a person's telephone number, stands in it. A redacted copy
 *    is to stand in its place (`restateFiling`), or, of a photo, its area is to be marked.
 *
 *  Said of any other document, or of a photo in whose copy nothing is covered, `covered` is read as `to_cover`. Nothing here looks for these: a member does. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type PrintedDetails =
  | { readonly is: "none" }
  | { readonly is: "covered" }
  | { readonly is: "left_visible"; readonly reason: string }
  | { readonly is: "to_cover" };

/** What a member states of an outside response: who it is from; the day it came to the team, or was made public; where
 *  it came from, as the public docket is to say it, or `null` for the address the document was captured at; whether it
 *  contests the edition; whether it names a private person, by the member's own reading; and where it goes. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:3r4djs — How responses are found and placed after publication
type FromOutside<From extends EntryFrom> = {
  readonly from: From;
  readonly received: EntryDay;
  readonly origin: string | null;
  readonly contests: boolean;
  readonly namesPrivatePerson: boolean;
  readonly where: FiledWhere;
};

/** What a filing states, by its kind, beside the case, the edition it concerns and why it is filed:
 *  - a response and a statement say what of anyone's home they tell (`HomeDetails`). Of a reaction no copy is public;
 *  - a response also names the receipted filing it is sent in place of, or `null`. A call that may not see that filing
 *    is answered `null`, and restating it so, as from the same, keeps the link; as from somebody else it has none;
 *  - a reaction may have its summary, in the team's words, or `null` until someone writes one;
 *  - an outcome states what came of the matter, the day, and what is said of it;
 *  - a disclosure states what is to be disclosed;
 *  - either, where it rests on a document, where that came from, as the public docket is to say it, or `null` for the
 *    address it was captured at;
 *  - an order states the day it came and where from;
 *  - an outcome, a disclosure and an order also say what their document prints of anyone's home (`PrintedDetails`), or
 *    `null` where nobody has looked yet, or there is no document.
 *
 *  `drafted` marks words that began as a machine's draft. A reason never has one. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type FilingStated = {
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly reason: string;
} & (
  | ({
      readonly kind: "response";
      readonly inPlaceOf: FilingId | null;
      readonly homeDetails: HomeDetails;
    } & FromOutside<EntryFrom>)
  | ({ readonly kind: "statement"; readonly homeDetails: HomeDetails } & FromOutside<
      Extract<EntryFrom, { who: "subject" | "holder" }>
    >)
  | ({
      readonly kind: "reaction";
      readonly summary: { readonly words: string; readonly drafted: DraftMark | null } | null;
    } & FromOutside<Extract<EntryFrom, { who: "other" }>>)
  | {
      readonly kind: "outcome";
      readonly outcome: Extract<EntryBody, { kind: "outcome" }>["outcome"];
      readonly on: EntryDay;
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly origin: string | null;
      readonly printed: PrintedDetails | null;
    }
  | {
      readonly kind: "disclosure";
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly origin: string | null;
      readonly printed: PrintedDetails | null;
    }
  | {
      readonly kind: "court_order";
      readonly received: EntryDay;
      readonly origin: string | null;
      readonly printed: PrintedDetails | null;
    }
);

/** Which arrival a response came by, as a member names it once they were asked (`ArrivalUnclear`): by the document it is
 *  an arrival of and its instant, both as `arrivalsToName` gave them; or `not_told`, that it is none of those, or that they
 *  can't tell. It may be one that another filing came by, as where one letter is of two people. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type CameNamed = { readonly of: string; readonly at: string } | "not_told";
/** What a filing rests on that the record holds: the document, and for a response which arrival of it this is, `null`
 *  where the member wasn't asked; for any other kind it says nothing. Or `null`, for an outcome or a disclosure alone. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type RestsHeld = { readonly document: string; readonly came: CameNamed | null } | null;
/** What a filing rests on, as an op is given it: what the record holds; or an item someone sent to the docket, with how
 *  the member states and weighs it, which is filed as a document first. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export type FilingRests =
  RestsHeld | { readonly item: string; readonly stated: AsData<Pick<FileStated, "evidence" | "letter" | "weighing">> };

/** The edition does not name whoever is said to be its subject, in the words given. It is refused only where the edition is
 *  shown whole: of one that was deleted, or of which a court order withholds anything, it can't be told whom it named
 *  beyond what is shown, and that it named them is the member's to vouch for, since what the subject sends is theirs
 *  still. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NotNamedInCase = "not_named_in_case";
/** The docket has no such grant of standing to someone of that name, or it had ended before the day the response came. To
 *  whom one was given whose entry a court order withholds can't be told, and that it was to whoever sent this is the
 *  member's to vouch for, since what a holder sent is theirs still. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NoStanding = "no_standing";
/** A response or a statement of the subject's, or of someone with the subject's rights, is listed in public, as a court
 *  order is, and never kept to the record alone. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type MustBeListed = "must_be_listed";
/** A filing of that kind rests on a document, and none is given. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type DocumentMissing = "document_missing";
/** The filing named in place of which this one stands was not listed as received without its text, or is another's. It may
 *  be of another kind, as a statement is that its subject was asked to send again. What a filing states of this already
 *  isn't judged again as it is restated, from the same. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export type NothingReplaced = "nothing_replaced";
/** The same document is filed on that edition already, as the same kind and from the same, by a filing nobody has taken
 *  back, on the record or in public, a redacted copy having taken its place there or not; the detail names it. One
 *  closed as withdrawn by its sender stands in the way of none; nor does one that no longer says who it was from, its
 *  statement being expunged; nor one the call may not see (rule: who sees a filing); nor does one that waits to be
 *  closed so (`sender_withdrew`) in the way of the same sent again: of what came by an arrival that its giver hasn't withdrawn
 *  (rule: how a response came). */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type FiledAlready = "filed_already";

/** What is stated is of another case or edition than the item was sent about. What was sent to the wrong one is sent
 *  again by its sender. */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export type SubmissionOther = "submission_other";
/** The act is an owner's of the case's project alone, and the caller is none: it would file an item whose sender claims
 *  standing as anything but a response from the subject or a holder; or it would end something the docket owes without
 *  its being listed, by restating the filing as what is not owed or by taking it back. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type OwnerDecides = "owner_decides";

/** The response can't be told to have come by one arrival of its document (rule: how a response came): none fits, or
 *  several do, or it isn't known whether the only one does, or there may be others that the caller is not told of. Nothing is filed. The member reads them (`arrivalsToName`), and files
 *  it again with the one it came by, or with `not_told`. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type ArrivalUnclear = "arrival_unclear";
/** One arrival of a document: the document it is an arrival of, which is the page, the archive or the original where the
 *  one asked of was made from another; when it came into the record; when it reached the
 *  team, which for what came through the inbox is earlier, and `null` where this package isn't told it: of what was taken
 *  from the inbox before the team's copy was put back, or of which a member has said that no person gave it; whether it came through the inbox; whether the caller
 *  brought it in; and whether a person gave it, no person did, as when it was fetched, or a member has still to say, as
 *  `intake/sources`' `sourcesOf` tells it. It tells of no source, and gives the arrival no other name. */
export type ArrivalShown = {
  readonly of: InformationId;
  readonly at: Instant;
  readonly reached: Instant | null;
  readonly throughInbox: boolean;
  readonly own: boolean;
  readonly gave: "person" | "no_one" | "unstated";
};
/** Takes a document, and answers the arrivals of it by which a response may have come, the first first, for a member who
 *  is asked which it was. `whole` is false where there may be others, that the caller is not told of. Admitted to a
 *  member's session. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const arrivalsToName: Op<
  { readonly document: string },
  { readonly arrivals: readonly ArrivalShown[]; readonly whole: boolean },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = arrivalsToNameImpl;

/** Why a filing is refused for what it states: its form alone, never whether it is right. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type StatedRefused =
  | CaseUnknown
  | EditionUnknown
  | DocumentUnknown
  | DocumentMissing
  | CopyNotFitting
  | NotNamedInCase
  | NoStanding
  | MustBeListed
  | NothingReplaced
  | DayMalformed
  | TextMalformed;

/** What filing answers: the filing, and how it stands. */
export type Filed = { readonly filing: FilingId; readonly stands: FilingStands };

/** Takes what a filing states and rests on, and files it on the team's record, answering it. It is on the record at
 *  once, seen by every member, and in public only once an owner places it. The member vouches that it is what it says,
 *  and for nothing in it. A document under a safety hold or limited to projects may be filed, and says what it waits
 *  for (`PlacingBar`); the filing is then seen by who may see the document.
 *
 *  An item is first filed as a document, as received, its giver the sender by the name they gave, and then marked as
 *  recorded in the inbox. Where the instance is stopped between these, the same call again goes on, and brings no
 *  second document. An item already filed is answered as it was; one whose filing was taken back is filed again from
 *  its document, and keeps the arrival it came by. What is stated is of the case and the edition the item was sent
 *  about. One whose sender claims standing is filed by any member as a response from the subject or a holder; as anything
 *  else by an owner alone, the reason saying why the claim is not taken. One whose sender claims none, and that is refused
 *  as `FiledAlready`, is marked as recorded too, since its document is made by then and nobody could discard it: stated
 *  otherwise, as from somebody else, it is still filed by this op. Of a response is kept by which arrival it came
 *  (rule: how a response came). Admitted to any member who holds contribute, whether or not they have
 *  joined the case's project. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
// canon:3f6drk — A docket entry never makes anything evidence
export const fileToDocket: Op<
  { readonly states: AsData<FilingStated>; readonly rests: FilingRests },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | StatedRefused
  | ArrivalUnclear
  | ArrivalUnknown
  | FiledAlready
  | SubmissionUnknown
  | SubmissionStanding
  | SubmissionOther
  | OwnerDecides,
  "authored"
> = fileToDocketImpl;

/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of a member's
 *  own act, what a filing states and what it rests on, and files it as `fileToDocket` does, so that a reply or an outcome
 *  is on the docket in the commit that records it, or refuses, and the caller's commit then keeps nothing. Refused as
 *  `ArrivalUnclear`, it is asked again with what the member answers. It answers at once, and what was taken out of a
 *  redacted copy has to be waited for: so a statement on one is refused as `CopyNotFitting` here, and is filed by
 *  `fileToDocket`. It is for `slice/action` and the package that keeps
 *  plans. */
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const fileFor: (
  docket: Docket,
  tx: Transaction,
  ctx: CallContext,
  states: AsData<FilingStated>,
  rests: RestsHeld,
) => Outcome<Filed, NotASession | CapabilityMissing | StatedRefused | ArrivalUnclear | ArrivalUnknown | FiledAlready> =
  fileForImpl;

// ---- a filing as members see it ----

/** What of a filing, or of its document, keeps it from being published whole as things stand:
 *  - `document_not_in_use`: its document is out of use, as one that waits for its safety check is;
 *  - `document_limited`: it is limited to projects, and so not public whole;
 *  - `document_gone`: it is no longer held;
 *  - `source_protected`: for anything but a response, it came from a person who gave it and whom nothing allows showing,
 *    or nobody has said who gave it, or a withdrawal of theirs waits in the inbox until a member records it; for a
 *    response, which its author sent to be shown, only such a withdrawal does, by whoever gave the arrival it came by
 *    (rule: how a response came). So does what can't be asked of these;
 *  - `sender_withdrew`: it is a response whose sender withdrew it, once a member has recorded that, unless they agree anew
 *    to be named (rule: how a response came). An owner closes it (`declineFiling`);
 *  - `names_private_person`, `tells_home_details`: it names a private person, or tells of anyone's home what is not to be
 *    shown (`HomeDetails`), so that a receipt alone may be placed;
 *  - `sender_not_asked`: it gives its author's own home address, and they are still to be asked;
 *  - `home_not_looked_for`, `home_to_cover`: it is a document the team adds in which nobody has looked for a home address
 *    or a person's telephone number, or in which one is still to be covered (`PrintedDetails`);
 *  - `photo_unchecked`, `copy_being_made`, `copy_impossible`: it is a document the team adds, and the copy that goes in
 *    place of a file a member supplied and of every photo can't go: it is a photo no member has checked for areas to
 *    cover, the copy is still being made, or none can be made, so that another file of the same is the way on;
 *  - `archive_copy_missing`, `summary_missing`: it is a reaction with no copy in a public archive, or with no summary;
 *  - `origin_missing`: it has nothing to say where it came from;
 *  - `expunged`: it states nothing any more.
 *
 *  Of a filing whose statement the call isn't told (rule: who sees a filing), what bars it for what it states isn't told
 *  either: `document_gone` holds it, a receipt too.
 *
 *  A receipt is held back by `document_limited`, `document_gone`, `source_protected`, `sender_withdrew` and `expunged`
 *  alone. A letter or an email has no archive copy, and a response is listed without one. That a court order names the
 *  document, or that it was deleted as unlawful to hold, is not among these: an owner is told as they prepare its entry
 *  (`NotPublished`). None of it holds back a court order, whose entry may go without its copy. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type PlacingBar =
  | "document_not_in_use"
  | "document_limited"
  | "document_gone"
  | "source_protected"
  | "sender_withdrew"
  | "names_private_person"
  | "tells_home_details"
  | "sender_not_asked"
  | "home_not_looked_for"
  | "home_to_cover"
  | "photo_unchecked"
  | "copy_being_made"
  | "copy_impossible"
  | "archive_copy_missing"
  | "summary_missing"
  | "origin_missing"
  | "expunged";

/** Why an owner declined to list a filing: it came with parts taken out, which the team may decline from anyone; its
 *  sender withdrew it, which ends the duty to list it, for a response from anyone whose withdrawal a member recorded; the
 *  case would not have had to disclose it, for a disclosure a member filed; what it stated was expunged, so that
 *  nothing is left to list, whoever it was from; or, for a reaction, an outcome or a response from anyone without
 *  standing, the team does not list it. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type DeclinedFor = "redacted" | "withdrawn" | "nothing_to_disclose" | "expunged" | "not_listed";

/** How a filing stands: for an owner to place; kept to the record by a member's choice; being placed; placed, by its
 *  newest entry's number, and the entry that took that back since, or `null`; listed as received without its text, with
 *  the same; declined; or taken back. A placing's id is `slice/docket-signing`'s. One whose entry was taken back is on the public docket no more: it may be placed
 *  again, and one the docket owed is owed again. A reason is `null` once it was expunged, or where the call isn't told it
 *  (rule: who sees a filing). */
// canon:cn9keg — The docket has three shelves
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingStands =
  | { readonly is: "to_place" }
  | { readonly is: "record_only" }
  | { readonly is: "placing"; readonly placing: Id<"DPLC"> }
  | { readonly is: "placed"; readonly entry: number; readonly takenBackBy: number | null }
  | { readonly is: "received"; readonly entry: number; readonly takenBackBy: number | null }
  | {
      readonly is: "declined";
      readonly because: DeclinedFor;
      readonly reason: string | null;
      readonly by: Actor;
      readonly at: Instant;
    }
  | { readonly is: "taken_back"; readonly reason: string | null; readonly by: Actor; readonly at: Instant };

/** The kinds of pressure a filing may be marked as: a legal threat, retaliation, an attempt to discredit, or another.
 *  */
// canon:3r4djs — How responses are found and placed after publication
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export type PressureKind = "legal" | "retaliation" | "discrediting" | "other";
/** That a member marked a filing as pressure: of what kind, with what note, `null` once that was expunged or where the
 *  call isn't told it (`restateFiling`), who and when. */
// canon:2ch1t7 — Pressure is evidence
export type Pressure = {
  readonly kind: PressureKind;
  readonly note: string | null;
  readonly by: Actor;
  readonly at: Instant;
};

/** How a filing came to the team's notice: someone sent it to the docket; a member found it; something the team watches
 *  or sweeps brought its document in, or what that was made from; or the assistant suggested it. */
// canon:3r4djs — How responses are found and placed after publication
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type FoundBy = "sent" | "member" | "watch" | "assistant";

/** How a filing stood when it was read, opaque. It changes with every act on the filing and never comes back. */
// canon:343836 — A write over a stale base is never silently applied
export type FilingSeen = Branded<string, "FilingSeen">;

/** A filing: its id and kind; what it states, `null` where that was expunged, which `removed` then says, or where the call
 *  isn't told it, `removed` being `null` (rule: who sees a filing); the document
 *  it rests on, `null` for none; the item it was sent as, where its contact is; its capture's grade and archive copy,
 *  which for one captured from a public archive is the copy there, for one with a document; how it was found; who filed it
 *  and when; how it stands, and what keeps it from being placed; whether, for a response, it can't be told whether its
 *  sender withdrew it (rule: how a response came), and `false` for anything else; whether the docket owes it; its mark of
 *  pressure; the case's project, by its id; and how it stood when read. A filing it stands in place of that the call may
 *  not see is `null`. */
// canon:cn9keg — The docket has three shelves
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type FilingShown = {
  readonly filing: FilingId;
  readonly kind: FilingKind;
  readonly states: AsData<FilingStated> | null;
  readonly removed: AsData<Removed> | null;
  readonly document: InformationId | null;
  readonly item: InboxId | null;
  readonly grade: GradeLetter | null;
  readonly archived: string | null;
  readonly found: FoundBy;
  readonly by: Actor;
  readonly at: Instant;
  readonly stands: FilingStands;
  readonly bars: readonly PlacingBar[];
  readonly senderUntold: boolean;
  readonly owed: boolean;
  readonly pressure: Pressure | null;
  readonly project: Id<string>;
  readonly seen: FilingSeen;
};

/** No filing has that id, or it rests on a document the call may not see; the two answer alike (rule: who sees a
 *  filing). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type FilingUnknown = "filing_unknown";

/** Takes a case or `null` for every one, how filings stand or `null`, a position (or `null`) and a limit, and answers
 *  the team's own shelf, newest first (rule: who sees a filing). The public shelves are read where anyone reads them (`slice/public-read`).
 *  Admitted to a member's session and to the assistant. */
// canon:cn9keg — The docket has three shelves
export const filings: Op<
  {
    readonly case: string | null;
    readonly stands: FilingStands["is"] | null;
    readonly after: string | null;
    readonly limit: number;
  },
  DocketPageOf<FilingShown>,
  ArgumentsMalformed | CaseUnknown | PositionMalformed,
  "look"
> = filingsImpl;

/** One act on a filing: what, by whom, when, and why, where the act takes a reason, `null` once that was expunged or
 *  where the call isn't told it (`restateFiling`). No entry of the public docket says who: that is told
 *  here, to whoever may read the filing. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingAct = {
  readonly did:
    | "filed"
    | "restated"
    | "marked_pressure"
    | "unmarked_pressure"
    | "declined"
    | "taken_back"
    | "placed"
    | "received"
    | "expunged";
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
};
/** Takes a filing, and answers it with everything done on it, oldest first. Admitted to a member's session and to the
 *  assistant. */
export const readFiling: Op<
  { readonly filing: string },
  FilingShown & { readonly history: readonly FilingAct[] },
  ArgumentsMalformed | FilingUnknown,
  "look"
> = readFilingImpl;

// ---- acts on a filing ----

/** The filing changed since the caller read it. Nothing is written: they read it again. */
// canon:343836 — A write over a stale base is never silently applied
export type FilingMoved = "filing_moved";
/** The filing is placed, being placed, received, declined or taken back, and the act is for one that is not; what was
 *  placed is taken back in public, by a later entry, and is then settled no longer. Or it is to be placed or declined,
 *  and a member kept it to the record: whoever would have it in public, an owner too, first restates it so, with why
 *  (`restateFiling`). */
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingSettled = "filing_settled";

/** Takes a filing, how it stood when read, what it is now to state, why it is changed, and a redacted copy of its
 *  document that is to stand in that one's place from now on, or `null` to leave the document; and states it so. What it
 *  stated before stays in the record, and so does the arrival a response came by. Where a copy takes the document's place, all that is stated from then on, its own
 *  reason and note among it, and why it was changed are told to whoever may see the copy; a reason or a note given
 *  before is told only to a call that may see the document it was given on, or could, where that is no longer held.
 *  Words stated in place of a machine's draft keep its mark, as edited where they differ, unless they bring another
 *  draft's. Whom it is from already is not judged again for being named in that edition, which an order may withhold by
 *  now. One whose statement was expunged is stated anew so. The case, the kind, the
 *  document but for such a copy and, for one that was sent, the edition cannot change: one filed wrongly is taken back and filed again.
 *  What the docket owes is restated as what it does not by an owner of the case's project alone. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:343836 — A write over a stale base is never silently applied
export const restateFiling: Op<
  {
    readonly filing: string;
    readonly seen: string;
    readonly states: AsData<FilingStated>;
    readonly why: string;
    readonly copy: string | null;
  },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FilingUnknown
  | FilingMoved
  | FilingSettled
  | KindFixed
  | SubmissionOther
  | OwnerDecides
  | StatedRefused
  | FiledAlready,
  "authored"
> = restateFilingImpl;
/** What is stated is of another case or another kind than the filing. */
export type KindFixed = "kind_fixed";
/** The copy is no redacted copy of the filing's document, whatever else has the same copy; or not all who may see that
 *  document may see the copy, so that the filing would go out of the others' sight; or a response, a statement or a
 *  reaction would rest on a redacted copy that the team made, or on a file cut from one, whether from the start or in its
 *  document's place, though only who it is from leaves anything out of it. What somebody sent is what they sent, though the
 *  team made a copy with the same bytes: as it is filed it goes by the arrival it came by (rule: how a response came), an
 *  item's among them; one of which none is kept, or can't be told, is refused. A file cut from a redacted archive is
 *  what was sent where the original archive held the same file, or where that same document came whole in another way too,
 *  itself or from another archive, a limited one only for a caller who may see it: it is then refused only for a response
 *  said to have come by the arrival of an original that isn't known to have held it. The same bytes in a limited document
 *  of their own are filed from that one. All this holds once the redacted archive is expunged too, by what the caller may
 *  still be told; which archive was its original isn't known then, and any that held the file may be. An arrival of which
 *  it can't be told whether the bytes came by it is refused as an original's (rule: how a response came). But a
 *  copy that is to stand in a document's place leaves something out of that one, however else the same bytes came. A statement whose document was fetched signed in, or of which that can't be told, may rest on one
 *  that leaves out only what may be a key to that session: every removal is of the class `security` or `other`
 *  (`intake/capture`'s `RemovalClass`), and the caller may see the document it was made from; of a copy since expunged that
 *  can't be told, and it is refused. The same copy may have been
 *  made from several documents: put in a filing's document's place, it goes by what was taken out of that one, and filed
 *  on from the start, by any of them. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:yz1ber — There are no confidential docket entries
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type CopyNotFitting = "copy_not_fitting";

/** The caller neither filed it nor owns the case's project. */
export type NotTheFiler = "not_the_filer";
/** Takes a filing and a reason, and takes it back: it stays on the record, marked, and is no longer owed or to be
 *  placed. Admitted to who filed it and to an owner of the case's project; for what the docket owes, to an owner alone,
 *  and only as filed wrongly, the reason saying how. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takeBackFiling: Op<
  { readonly filing: string; readonly seen: string; readonly reason: string },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | FilingUnknown
  | NotTheFiler
  | OwnerDecides
  | FilingMoved
  | FilingSettled
  | TextMalformed,
  "authored"
> = takeBackFilingImpl;

/** Takes a filing, why it is declined and a reason, and declines to list it; it stays on the record. A response or a
 *  statement the docket owes is declined only because parts of it were taken out, or because what the filing stated was
 *  expunged, or, a response, because its sender withdrew it (`sender_withdrew` in its `bars`; rule: how a response came): the record
 *  then keeps that it came and was withdrawn, the public docket says nothing of it, and what the same person sends again is
 *  filed, and owed, like any other; a court order never. An entry already public is not
 *  touched by a withdrawal. Admitted to an owner of the case's project. Rung: reasoned. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const declineFiling: Op<
  { readonly filing: string; readonly seen: string; readonly because: DeclinedFor; readonly reason: string },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | FilingUnknown
  | NotAnOwner
  | FilingMoved
  | FilingSettled
  | MustBeListed
  | TextMalformed,
  "authored"
> = declineFilingImpl;

/** Takes a filing and the pressure it is, with a note, or `null` to take the mark off with why; and marks it, whatever
 *  became of it since. The mark is the team's own and never published. A later mark stands in place of an earlier one,
 *  which stays in the record. Rung: reasoned. */
// canon:3r4djs — How responses are found and placed after publication
// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const markPressure: Op<
  { readonly filing: string; readonly pressure: PressureKind | null; readonly note: string },
  { readonly filing: FilingId; readonly pressure: Pressure | null },
  ArgumentsMalformed | NotASession | CapabilityMissing | FilingUnknown | TextMalformed,
  "authored"
> = markPressureImpl;

// ---- what the assistant may suggest ----

/** A document the assistant takes to be a response, a statement or a reaction to an edition: which, from whom, why it
 *  thinks so, and, for a reaction, a summary it drafted, or `null`. Whether it contests the case, whether it names a
 *  private person or tells of anyone's home, where it goes and why are the member's to say. */
// canon:3r4djs — How responses are found and placed after publication
// canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
export type ResponseSuggestion = {
  readonly case: string;
  readonly edition: number;
  readonly document: string;
  readonly kind: "response" | "statement" | "reaction";
  readonly from: AsData<EntryFrom>;
  readonly why: string;
  readonly summary: string | null;
};
/** The kind of work by which a member has responses to a case looked for among what the record holds. */
// canon:3r4djs — How responses are found and placed after publication
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const RESPONSE_WORK: WorkKind<{ readonly case: string }, ResponseSuggestion> = RESPONSE_WORKImpl;
/** Takes a case, and asks for responses to it to be looked for: the request goes to the member, who may do it or hand
 *  it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForResponses: Op<
  { readonly case: string },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | CaseUnknown | ForeignCode,
  "authored"
> = askForResponsesImpl;
/** Takes a suggestion and holds it, labeled the machine's where the assistant sent it, until a member acts. Nothing is
 *  filed by it. By which arrival a response came is asked as a member takes it up, so one whose sender withdrew stands in
 *  the way of no suggestion (`FiledAlready`). One made in a run over a hidden project is seen only by who sees that project. Admitted to the
 *  assistant and to a member's session. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:3r4djs — How responses are found and placed after publication
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export const suggestResponse: Op<
  Proposed<ResponseSuggestion>,
  ProposalHeld,
  | ArgumentsMalformed
  | CaseUnknown
  | EditionUnknown
  | DocumentUnknown
  | NotNamedInCase
  | NoStanding
  | FiledAlready
  | TextMalformed,
  "propose"
> = suggestResponseImpl;
/** Takes what `kernel/work` asks of such a read, and answers the suggestions no member has decided on, oldest first.
 *  One whose document the caller may not see is left out. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openSuggestedResponses: Op<
  OpenProposalsAsked,
  readonly OpenProposal<ResponseSuggestion>[],
  ArgumentsMalformed,
  "look"
> = openSuggestedResponsesImpl;
/** No open suggestion has that id, or the caller may not see it. */
export type SuggestionUnknown = "suggestion_unknown";
/** What the member states is not of the document, the case or the edition suggested. */
export type SuggestionOther = "suggestion_other";
/** Takes a suggestion, how it is taken up, what the filing states in the member's own statement, and which arrival a
 *  response came by, `null` where the member wasn't asked, and files it as `fileToDocket` does, found by the assistant. A
 *  summary the machine drafted keeps its mark. Rung: reasoned. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3r4djs — How responses are found and placed after publication
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
export const takeUpResponse: Op<
  Acceptance<ResponseSuggestion> & { readonly states: AsData<FilingStated>; readonly came: CameNamed | null },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SuggestionUnknown
  | SuggestionOther
  | StatedRefused
  | ArrivalUnclear
  | ArrivalUnknown
  | FiledAlready,
  "authored"
> = takeUpResponseImpl;
/** Takes a suggestion and why, or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setResponseAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | TextMalformed,
  "authored"
> = setResponseAsideImpl;

// ---- who has standing ----

/** Takes a published case and an edition, and answers whom it names that a response can be from as its subject: each
 *  office a finding is against, and each person it names, in its own words, once each. It is a help to who files, and
 *  no list of parties: `NotNamedInCase` goes by the whole text. A name a court order withholds is not here. Admitted to
 *  a member's session and to the assistant. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const subjectsOf: Op<
  { readonly case: string; readonly edition: number },
  { readonly subjects: readonly string[] },
  ArgumentsMalformed | CaseUnknown | EditionUnknown,
  "look"
> = subjectsOfImpl;

/** Standing the team gave someone: the entry that gave it, by number; to whom, and why; the day; and the entry that
 *  ended it and its day, or `null`. A response that came before it ended, that day included, keeps the rights it gave,
 *  whenever it is filed or listed. */
// canon:t3mrhk — Standing
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type StandingGiven = {
  readonly grant: number;
  readonly holder: string;
  readonly reason: string;
  readonly from: EntryDay;
  readonly ended: { readonly by: number; readonly day: EntryDay } | null;
};
/** Takes a case, a position (or `null`) and a limit, and answers the standing given on its docket, oldest first, save
 *  what an entry that a court order withholds gave; what one it withholds ended is ended. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const standingOf: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<StandingGiven>,
  ArgumentsMalformed | CaseUnknown | PositionMalformed,
  "look"
> = standingOfImpl;

// ---- whether it may be published, for the package that places entries ----

/** What is to be published: a filing, whole or as a receipt, which shows nothing of its document; or a document that an
 *  owner brings of their own, for a disclosure or as the carried copy of a court order, with where it came from, `null` for
 *  the address it was captured at, and what it prints of anyone's home; an origin that is no text that can be kept is
 *  none, and an address left visible for such a reason is one to cover. An order's entry that goes without its copy
 *  publishes nothing of a document, so nothing is asked of it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type ToPublish =
  | { readonly filing: string; readonly as: "whole" | "receipt" }
  | { readonly document: string; readonly origin: string | null; readonly printed: PrintedDetails | null };
/** What was weighed: what is to be published, as it stood then, and which copy of its document would go. It is held for
 *  the turns of one call and kept nowhere: a later call weighs anew. Made only by `weigh`. */
export type Weighed = Branded<object, "Weighed">;
/** Takes the handle, a call's context and what is to be published, and works out which copy of its document would go now
 *  and whether that can be made, which may wait; or refuses what the call may not see, in the way it answers one that is
 *  not held (rule: who sees a filing). It judges nothing of whether it may be published: `mayPublish` does, of what this
 *  answers. The scheduler's own call, by which a placing already signed goes on, may weigh every filing. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export const weigh: (
  docket: Docket,
  ctx: CallContext,
  what: ToPublish,
) => Promise<Outcome<Weighed, FilingUnknown | DocumentUnknown>> = weighImpl;

/** One thing that keeps something from being published now:
 *  - `bar`: what of the filing or of its document does. Of a document an owner brings of their own, the bars that are
 *    about a document the team adds;
 *  - `order`: a court order that stands names the document, by whichever part and in whichever form
 *    (`slice/publication`'s `orderOver`);
 *  - `unlawful`: an edition or a copy was deleted for the document as unlawful to hold, and no owner has let it in again
 *    (`slice/publication`'s `unlawfulOver`): the entry that deleted it, and the file given as the cause, which only
 *    members are told;
 *  - `weighAgain`: another copy of the document would go now than was weighed, or the filing states or rests on something
 *    else since. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type NotPublished =
  | { readonly bar: PlacingBar }
  | { readonly order: OrderRef }
  | { readonly unlawful: { readonly by: EntryRef; readonly cause: Sha256Hex } }
  | { readonly weighAgain: true };
/** Whether something may be published now. Where it may:
 *  - `brings`: the document whose captured copy the entry states, carried or not, as `slice/publication`'s `EntryFacts` is
 *    given it; `null` for a receipt, and where there is no document;
 *  - `captured`: that copy exactly as the entry states it, its fingerprint sealed where another file goes in its place;
 *    `null` where `brings` is;
 *  - `file`: the file the entry carries, by its digest and size; whether it was fetched signed in, or that can't be told,
 *    so that it may hold a key to that session; and whether someone supplied it, or that can't be told, as where what it
 *    was made from is no longer held. `null` where none is carried, as for a
 *    reaction. The file is of `brings` and of no other;
 *  - `senderUntold`: that it is a response, or its receipt, of which it can't be told whether its sender withdrew it
 *    (rule: how a response came).
 *
 *  Where it may not, everything that stands in the way, never only the first. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
export type MayPublish =
  | {
      readonly may: true;
      readonly brings: InformationId | null;
      readonly captured: EntryCapture | null;
      readonly file: {
        readonly sha256: Sha256Hex;
        readonly bytes: number;
        readonly signedIn: boolean;
        readonly supplied: boolean;
      } | null;
      readonly senderUntold: boolean;
    }
  | { readonly may: false; readonly why: readonly [NotPublished, ...NotPublished[]] };
/** Takes the handle, a call's context and what was weighed, and answers whether it may be published at this instant. It
 *  waits for nothing, so it is asked again in the turn that places the entry, and before each part of a file is put in
 *  public. Every other judgment here of what may be published, a filing's `bars` among them, is this one's.
 *
 *  It never says that something may where any question under it could not be answered, but for what `senderUntold` says. A
 *  response whose own arrival was withdrawn may not, nor its receipt, whatever else has the same bytes and though its
 *  document is gone; and none is held back for a withdrawal of anybody else's. A document that a standing order names may
 *  not, though the edition that carried it was deleted since; a receipt, which states none, is not held back by that. The
 *  same bytes held as another document it doesn't tell of: `slice/publication`'s `clearEntry` judges the order again, and
 *  that as well. How the filing stands it doesn't judge (`filingFor`, `entryMoved`), nor whose act the placing is, nor
 *  whether the project is a counsel matter. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export const mayPublish: (docket: Docket, ctx: CallContext, weighed: Weighed) => MayPublish = mayPublishImpl;

/** A filing as it stands now, for the package that writes its entry: what it states, `null` where that was expunged or the
 *  call isn't told it (rule: who sees a filing), the
 *  id of a filing it stands in place of that the call may not see being `null`; the document in force; how it stands, and
 *  how it stood when read; whether the docket owes it; and when it was last placed, received, declined or taken back,
 *  `null` for never, whatever became of that since. */
export type FilingNow = {
  readonly filing: FilingId;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly kind: FilingKind;
  readonly states: FilingStated | null;
  readonly document: InformationId | null;
  readonly stands: FilingStands;
  readonly seen: FilingSeen;
  readonly owed: boolean;
  readonly endedAt: Instant | null;
};
/** Takes the handle, a call's context and a filing, and returns it as it stands now, or refuses one the call may not see
 *  (rule: who sees a filing). It gives words to no call that may not see the document they are said on. It waits for
 *  nothing. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const filingFor: (docket: Docket, ctx: CallContext, filing: string) => Outcome<FilingNow, FilingUnknown> =
  filingForImpl;

/** A filing that waits for an owner: its place in the order they were filed, which is shown to nobody; the filing, its kind
 *  and the edition; who it is from, by name, `null` where that was expunged or isn't told, and for a kind that has none; since when;
 *  whether the docket owes it, or a member only chose to have it in public; and what keeps it from being placed. */
export type FilingDue = {
  readonly position: DocketPosition;
  readonly filing: FilingId;
  readonly kind: FilingKind;
  readonly edition: number;
  readonly from: string | null;
  readonly since: Instant;
  readonly owed: boolean;
  readonly bars: readonly PlacingBar[];
};
/** Takes the handle, a call's context, a case, a position to read after (`null` for the start) and a limit, and answers the
 *  filings on it that wait for an owner, in the order they were filed: each the docket owes, one that is being placed too,
 *  and each other that is to be placed. A response from the subject or a holder, a statement of theirs, a disclosure a
 *  member filed and an order addressed to the team are owed until an owner has ended them: one that is barred, or whose
 *  sender withdrew it, is among these all the same, its `bars` saying so, and one whose entry was taken back is again. One
 *  the call may not see is left out (rule: who sees a filing). Whether the caller owns the project is the caller's
 *  package's to judge. A case not published has none. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const filingsOwed: (
  docket: Docket,
  ctx: CallContext,
  of: Id<"CASE">,
  after: DocketPosition | null,
  limit: number,
) => Promise<{ readonly items: readonly FilingDue[]; readonly next: DocketPosition | null }> = filingsOwedImpl;

/** What became of a filing's entry, by the placing's id: an owner signed it, over the filing as `seen` says it stood, and
 *  it goes on; it stopped, so that the filing stands as it did before; or the public docket took it, whole or as a
 *  receipt, under a number, by the owner who signed it, with the session that delivered it, `null` where it was finished
 *  without them. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type EntryDid = { readonly placing: Id<"DPLC"> } & (
  | { readonly did: "going_on"; readonly seen: FilingSeen }
  | { readonly did: "stopped" }
  | {
      readonly did: "placed" | "received";
      readonly entry: number;
      readonly by: Actor;
      readonly session: SessionId | null;
    }
);
/** Takes the handle, the open transaction of the package that places entries, which it joins, a filing and what became
 *  of its entry, and keeps it, so that the filing says it in the commit in which that happened; or refuses, and the
 *  caller's commit then keeps nothing. Going on is refused for a filing that changed since `seen`, or that is settled
 *  or kept to the record; until it stops or is placed, no member restates the filing, takes it back or declines it.
 *  That an entry stopped which isn't the one going on changes nothing, nor does the same said twice. Placed or received
 *  is said once the public docket has the entry: said before, it is a defect and throws. It is the only way a filing
 *  comes to stand so. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:343836 — A write over a stale base is never silently applied
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const entryMoved: (
  docket: Docket,
  tx: Transaction,
  filing: FilingId,
  did: EntryDid,
) => Outcome<true, FilingUnknown | FilingMoved | FilingSettled> = entryMovedImpl;

/** Takes the handle, the open transaction of the package that places entries, which it joins, a case, a grant of standing
 *  and the entry that ended it, both by number, and keeps that it did, so that the grant is ended still once a court order
 *  withholds that entry (`standingOf`). Said before the public docket has the entry it is a defect and throws; the same
 *  said twice changes nothing. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const grantEnded: (
  docket: Docket,
  tx: Transaction,
  of: Id<"CASE">,
  ended: { readonly grant: number; readonly by: number },
) => void = grantEndedImpl;

/** Stops the entry being placed of a filing whose words are expunged, in the open transaction of that expunging, which
 *  it joins: it takes every word of the filing from what it holds, and says by `entryMoved` that the entry stopped. One
 *  that the public docket has already is not stopped. It is called for every filing whose words are expunged, also one of
 *  which no entry is being placed, so that what is still held of any that stopped goes as well, though another was placed
 *  since. */
export type StopsPlacing = (tx: Transaction, filing: FilingId) => void;
/** What stops placings is already registered. */
export type PlacingsRegistered = "placings_registered";
/** Takes the handle and what stops a filing's entry, and registers it; there is one. It is for `slice/docket-signing`, so
 *  that no word of an expunged filing is left in an entry under way. Until it is registered no filing is being placed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const registerPlacings: (docket: Docket, stop: StopsPlacing) => Outcome<true, PlacingsRegistered> =
  registerPlacingsImpl;

// ---- what members are told ----

/** What an item about something sent to a docket says: that a response waits that says it is the subject's or a
 *  holder's; or that another's does. */
export type SubmissionWaitsCode = "claimed_response_waits" | "submission_waits";
/** The kind of item the docket puts before members, for the composition root to bind to the catalog: a To-do for each
 *  thing sent that waits, to the owners of the case's project as they stand when it is read, and seen by them alone; any
 *  member who holds contribute may file it all the same. It leaves by `fileToDocket`, `setClaimAside` or the inbox's
 *  `discardItems`. What the public docket owes, a filing that waits for an owner among it, `slice/docket-signing`
 *  raises. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DOCKET_ITEMS: readonly [ItemKind<SubmissionWaitsCode>] = DOCKET_ITEMSImpl;

// ---- removing what may not be held ----

/** Something held here that may be expunged: all that a filing states and stated, every reason given on it but why
 *  something of it was expunged, and the suggestion it was taken up from; the note of a mark of pressure; a suggestion; or why a claim was set aside
 *  (`setClaimAside`), by its inbox item. Why a home address was left visible in the document of an owner's own disclosure
 *  or order is `slice/docket-signing`'s to expunge. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "filing"; readonly filing: string }
  | { readonly at: "pressure"; readonly filing: string }
  | { readonly at: "suggestion"; readonly suggestion: string }
  | { readonly at: "claim"; readonly item: string };
/** Nothing is held at a place named, or the call may not see it. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, by whom
 *  and when, and of a filing why, which stays and is told to whoever may read the filing: so the reason repeats nothing
 *  of what goes. Of a filing it takes every other word, those the caller isn't told too. A filing keeps its id, its case, its
 *  edition, its kind and how it stood; and of what it stated only whether it was from the subject, a holder or another,
 *  never the name, the day it came and the arrival it came by, by which a withdrawal of its sender's is still known, where
 *  it was to go, and whether it contested the edition. One not yet settled can then only be stated anew, taken back or, where it was not
 *  kept to the record alone, declined as `expunged`, and one the docket owes is owed until then, so that no response of
 *  the subject's ends without an owner's act. One being placed stops in the same commit, unless the public
 *  docket has its entry already, and its words are taken from what was to be placed (`registerPlacings`). It reaches the team's
 *  record alone, never the public docket, and not the document, which `intake/capture` expunges: where one is
 *  removed there that a public entry still carries, the owners are told by `slice/docket-signing`. It answers the inbox items
 *  that still hold the same words, which `intake/sources` expunges. Under a litigation hold the confidential ground
 *  waits, and the other three go on. Rung: irreversible. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const expungeFromDocket: Op<
  {
    readonly places: readonly ExpungedPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly stillInInbox: readonly InboxId[] },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeFromDocketImpl;

// ---- for the packages above ----

/** A position in a feed of the docket's. Positions only increase. */
export type DocketPosition = Branded<number, "DocketPosition">;

/** Something done here that others act on: a filing contests an edition, or no longer does, having been restated or
 *  taken back; or a filing is marked as pressure, or no longer is. With the case, its project, the edition and the
 *  filing. It names no member. */
// canon:3r4djs — How responses are found and placed after publication
// canon:2ch1t7 — Pressure is evidence
export type DocketMoved = {
  readonly position: DocketPosition;
  readonly at: Instant;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly project: Id<string>;
  readonly filing: FilingId;
} & (
  | { readonly happened: "contests"; readonly stands: boolean }
  | { readonly happened: "pressure"; readonly kind: PressureKind | null }
);
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was done since, in
 *  order: by it `slice/understanding` raises the edition's findings for re-evaluation, and the package that keeps
 *  litigation holds offers one. What an entry does in public, a withdrawal above all, is in the published record's own
 *  feed. Internal: it applies no sight. */
// canon:3r4djs — How responses are found and placed after publication
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const docketMovedAfter: (
  docket: Docket,
  after: DocketPosition | null,
  limit: number,
) => { readonly moved: readonly DocketMoved[]; readonly next: DocketPosition | null } = docketMovedAfterImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds. What was
 *  deleted from the published record is told by `slice/docket-signing`. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const docketExpungedUnderHold: (
  docket: Docket,
  after: DocketPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DocketPosition;
    readonly what:
      | { readonly filing: FilingId }
      | { readonly suggestion: WorkProposalId }
      | { readonly claim: InboxId };
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DocketPosition | null;
} = docketExpungedUnderHoldImpl;

/** Takes the handle, and returns the reader the composition root gives capture (`registerRestingReader`) of what rests here
 *  on documents about to be limited to some projects: each filing on one, or that was on one before a redacted copy took its place, that no member has taken back, since limiting
 *  its document would take it out of the sight of everybody else, the subject's own response among them. What the
 *  published record carries is `slice/publication`'s to say. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (docket: Docket) => RestingReader = restingReaderImpl;
