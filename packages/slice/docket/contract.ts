// The contract of `slice/docket`: a published case's life afterwards. What others send about it waits in the inbox
// until a member files it; what members file is the team's record, seen by members and never published by itself; and
// what an owner of the case's project signs is placed on its public docket: responses, statements, reactions, what a
// newer edition changed, late disclosures, outcomes, standing given to others, withdrawals, court orders, and the
// deletion for cause of an edition, or of the copy an entry carries. No act here changes a signed edition, and nothing
// on a docket is evidence.
//
// The public docket itself, its entries' form, their stamps and what an order withholds are `slice/publication`'s: this
// package prepares the text an owner signs, hands the signed entry over, and keeps who signed it, which the public
// record never says. Reading a docket without an account, and its feed, are `slice/public-read`'s. A correction is a
// new edition, written and signed as every edition is, and only told of here. A re-evaluation, a plan's checkpoint and
// a litigation hold are made by the packages that keep those, from the feed here.
//
// It lives in the meaning scope. A published case is public, so every member sees what was filed on it, whatever they
// may see of its project; the project is named by its id alone, as the signed case names it. A filing that rests on a
// document the call may not see answers as one that does not exist, and is in no count; one whose document is no longer
// held is seen as that document last was. What only owners are told says so where it is declared.
//
// A case's newest standing edition, here, is its newest, where that is neither withdrawn, deleted nor withheld whole by
// a court order; a case whose newest is one of these has none, and an older one never takes its place.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { ContactFinder, ContactPlace } from "@civicsmith/found-jurisdictions";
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
  CounselMatterReader,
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
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RecordHold, TeamReader } from "@civicsmith/kernel-record";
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
import type { Contents, Survival } from "@civicsmith/slice-content";
import type { CandidateId, Contradictions, ToDisclose } from "@civicsmith/slice-contradiction";
import type { Inquiries, PersonNamed } from "@civicsmith/slice-inquiry";
import type {
  CaseUnknown,
  CourtOrder,
  EditionRef,
  EditionUnknown,
  EntryBody,
  EntryCopy,
  EntryDay,
  EntryFrom,
  EntryRef,
  EntryRefusal,
  FileNotCarried,
  FilePlace,
  KeyNotAccepted,
  Publication,
  SignatureRefused,
  TeamDiffers,
} from "@civicsmith/slice-publication";
import type { TimelineSource } from "@civicsmith/substrate-time";
import {
  askForResponses as askForResponsesImpl,
  beforeDeletion as beforeDeletionImpl,
  citationsMoved as citationsMovedImpl,
  DOCKET_PACKAGE as DOCKET_PACKAGEImpl,
  declineFiling as declineFilingImpl,
  deleteForCause as deleteForCauseImpl,
  docketDoor as docketDoorImpl,
  docketOwes as docketOwesImpl,
  enterCourtOrder as enterCourtOrderImpl,
  expungeFromDocket as expungeFromDocketImpl,
  fileToDocket as fileToDocketImpl,
  filings as filingsImpl,
  markPressure as markPressureImpl,
  openSuggestedResponses as openSuggestedResponsesImpl,
  placeEntry as placeEntryImpl,
  placings as placingsImpl,
  prepareEntry as prepareEntryImpl,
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
  withdrawEditions as withdrawEditionsImpl,
} from "./src/declare.ts";
import { fileFor as fileForImpl } from "./src/entering.ts";
import {
  docketExpungedUnderHold as docketExpungedUnderHoldImpl,
  docketMovedAfter as docketMovedAfterImpl,
  publishedLane as publishedLaneImpl,
  restingReader as restingReaderImpl,
} from "./src/handle.ts";
import { FILING_ID as FILING_IDImpl, PLACING_ID as PLACING_IDImpl } from "./src/ids.ts";
import { DOCKET_ITEMS as DOCKET_ITEMSImpl } from "./src/items.ts";
import {
  DOCKET_PAGE_MAX as DOCKET_PAGE_MAXImpl,
  DOCKET_TEXT_MAX as DOCKET_TEXT_MAXImpl,
  SUBMISSION_BOUNDS as SUBMISSION_BOUNDSImpl,
  SUBMISSION_BYTES_MAX as SUBMISSION_BYTES_MAXImpl,
} from "./src/limits.ts";
import { registerLateDisclosures as registerLateDisclosuresImpl } from "./src/owed.ts";
import { DOCKET_READINGS as DOCKET_READINGSImpl } from "./src/readings.ts";
import { startDocket as startDocketImpl } from "./src/start.ts";

// ---- binding ----

/** What the docket declares to the store and to ops: its name, the meaning scope, its tables, its two id kinds and its
 *  dependencies. Filings, what was done on each, and who signed each public entry are only added to and are exported;
 *  so is that a member was told of a thing. The session that delivered an act travels for administrators only.
 *  Proposals no member has decided on, and a signed entry whose placing is not done, never travel. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_PACKAGEImpl;
/** What the docket's rows name, for an export: documents by their ids, cases and entries by theirs, no file of its own,
 *  and a filing's acts as its history. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_READINGS: OwnerReadings = DOCKET_READINGSImpl;

/** A filing's id kind: prefix `DFIL`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const FILING_ID: IdKind<"DFIL"> = FILING_IDImpl;
/** A filing's id. */
export type FilingId = Id<"DFIL">;
/** The id kind of a placing: prefix `DPLC`, opaque. It is never published. */
// canon:dcw5xt — An id carries no count and is never issued again
export const PLACING_ID: IdKind<"DPLC"> = PLACING_IDImpl;
/** A placing's id: one owner's act of signing an entry or a deletion. */
export type PlacingId = Id<"DPLC">;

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
 *  capture's archive copy, of file safety, through which alone it reads a file, of content, which compares a cited part
 *  with a newer copy, of inquiry, contradiction and the published record; authority's readers; the kinds of lawful
 *  demand; the team's day; the clock; and randomness. Of the record's kernel it has its hold, by which it asks who sees a document,
 *  one since removed too, and the reader of the team recorded, which every entry names; of authority's readers also
 *  whether a project is hidden; and the team's jurisdiction, by which a telephone number or a street address is told in
 *  the words of an entry (`EntryTold`). */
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
  readonly inquiries: Inquiries;
  readonly contradictions: Contradictions;
  readonly publication: Publication;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly counselMatter: CounselMatterReader;
  readonly hidden: HiddenReader;
  readonly record: RecordHold;
  readonly team: TeamReader;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKinds: DemandKindReader;
  readonly today: TodayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the docket is given; binds its two kinds of inbox item; registers its producer of items and its
 *  consumers; provides every op below; and returns the handle, or refuses. Called once by the composition root, at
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
 *  **Consumers.** Each takes a bounded batch a firing, keeps its own position, does its work before it marks it done,
 *  may run twice or be stopped at any instant, and wants no wake with nothing to do.
 *  - `docket-placing` finishes each placing that the call that signed it did not: it carries the file on from where it
 *    stood, places the entry, and then does what follows from it here. It does an act of an owner's already signed, and
 *    never one of its own; it verifies the signature, the key and the ownership again before the entry is placed. What was put or
 *    carried of the file of one that stopped it drops, unless something published has that file.
 *  - `docket-cited` works out, for each document newer than one that a case's newest standing edition cites, whether
 *    each passage quoted from it still stands there, and keeps only that the owners were told (`DOCKET_ITEMS`).
 *  - `docket-late` keeps when each conflict was first heard of, by which `docketOwes` says since when one is owed, and
 *    which published editions and entries, and which documents of the record, still hold what was removed on a ground
 *    other than confidence: a document the record gave up, or a file deleted here (`DOCKET_ITEMS`). What was suggested of a document that
 *    `intake/capture` expunged it expunges here, taken up or not, on the same ground and by the same member; one that a
 *    litigation hold stops it tries again. What a filing states, and why an address was left visible,
 *    stay the members' to expunge (`expungeFromDocket`). */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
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

/** Which editions of a case an act concerns: one; or every one from the first `through` the newest, stated by its
 *  number, so that nobody acts on an edition they were not shown. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
export type EditionsNamed = number | { readonly through: number };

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
 *  - `covered`: the document is a redacted copy, or a photo that goes as a copy in which areas members marked are
 *    covered (`CopyTold`), and each of these is covered in it;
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
 *    is answered `null`, and restating it so keeps the link;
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

/** What a filing rests on, as an op is given it: a document the record holds; an item someone sent to the docket, with
 *  how the member states and weighs it, which is filed as a document first; or `null`, for an outcome or a disclosure
 *  alone. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export type FilingRests =
  | { readonly document: string }
  | { readonly item: string; readonly stated: AsData<Pick<FileStated, "evidence" | "letter" | "weighing">> }
  | null;

/** The edition does not name whoever is said to be its subject, in the words given, as it is shown now. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NotNamedInCase = "not_named_in_case";
/** The docket has no such grant of standing to someone of that name, or it had ended before the day the response came.
 *  */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export type NoStanding = "no_standing";
/** A response or a statement of the subject's, or of someone with the subject's rights, is listed in public, as a court
 *  order is, and never kept to the record alone. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type MustBeListed = "must_be_listed";
/** A filing of that kind rests on a document, and none is given. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export type DocumentMissing = "document_missing";
/** The filing named in place of which this one stands was not listed as received without its text, or is another's. What
 *  a filing states of this already isn't judged again as it is restated, from the same. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
export type NothingReplaced = "nothing_replaced";
/** The same document is filed on that edition already, as the same kind and from the same, by a filing nobody has taken
 *  back, on the record or in public, a redacted copy having taken its place there or not; the detail names it. One
 *  closed as withdrawn by its sender stands in the way of none, nor does one that waits to be closed so
 *  (`sender_withdrew`) in the way of the same sent again since. */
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
 *  second document. Of a response filed from a document that came in more than once, given by a person each time, through
 *  the inbox or to a member, it is kept which arrival it is, by which its sender's withdrawal is known: the first on the day it came or since that no
 *  other filing on the edition is of, one this member brought before another's. Of two brought in on one day, the one
 *  brought first is thus filed first. An item already filed is answered as it was; one whose filing was taken back is filed again from
 *  its document. What is stated is of the case and the edition the item was sent about. One whose sender claims
 *  standing is filed by any member as a response from the subject or a holder; as anything else by an owner alone, the
 *  reason saying why the claim is not taken. Admitted to any member who holds contribute, whether or not they have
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
  | FiledAlready
  | SubmissionUnknown
  | SubmissionStanding
  | SubmissionOther
  | OwnerDecides,
  "authored"
> = fileToDocketImpl;

/** Takes the handle, the open transaction of a package of the meaning scope, which it joins, the context of a member's
 *  own act, what a filing states and the document it rests on, and files it as `fileToDocket` does, so that a reply or
 *  an outcome is on the docket in the commit that records it. It is for `slice/action` and the package that keeps
 *  plans. */
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
export const fileFor: (
  docket: Docket,
  tx: Transaction,
  ctx: CallContext,
  states: AsData<FilingStated>,
  document: Id<string> | null,
) => Outcome<Filed, NotASession | CapabilityMissing | StatedRefused | FiledAlready> = fileForImpl;

// ---- a filing as members see it ----

/** Why a filing cannot be placed whole as things stand: its document is out of use, as one that waits for its safety
 *  check is; is limited to projects, and so not public whole; is no longer held; came from a person who gave it and
 *  whom nothing allows showing, or nobody has said who gave it, for anything but a response, which its author sent to be shown, or from one whose
 *  withdrawal waits in the inbox, until a member records it, for a response and its receipt too; is a response whose
 *  sender withdrew it, once a member has recorded that (`intake/sources`' `withdrawnOf`), its receipt too, so that an
 *  owner closes it (`declineFiling`), unless the sender agrees anew to be named: asked of the arrival it came by alone,
 *  whoever else sent the same, however else it came, and though its document is gone; names a private person,
 *  or tells of anyone's home what is not to be shown, so that a receipt alone may be placed;
 *  gives its author's own home address, and they are still to be asked (`HomeDetails`); is a document the team adds in
 *  which nobody has looked for a home address or a person's telephone number, or in which one is still to be covered
 *  (`PrintedDetails`); is a document the team adds whose copy, which goes in place of the file a member supplied and of
 *  every photo (`CopyTold`), can't go: it is a photo no member has checked for areas to cover, the copy is still being
 *  made, or none can be made, so that another file of the same is the way on; has no copy in a public archive, or no
 *  summary, for a reaction; has nothing to say where it came from; or states nothing any more, since that was expunged.
 *  A letter or an email has no archive copy, and a response is listed without one. None of it holds back a court
 *  order, whose entry may go without its copy (`OrderAsked`). */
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
 *  the same; declined; or taken back. One whose entry was taken back is on the public docket no more: it may be placed
 *  again, and one the docket owed is owed again. A reason is `null` once it was expunged. */
// canon:cn9keg — The docket has three shelves
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type FilingStands =
  | { readonly is: "to_place" }
  | { readonly is: "record_only" }
  | { readonly is: "placing"; readonly placing: PlacingId }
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
 *  or sweeps brought its document in; or the assistant suggested it. */
// canon:3r4djs — How responses are found and placed after publication
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export type FoundBy = "sent" | "member" | "watch" | "assistant";

/** How a filing stood when it was read, opaque. It changes with every act on the filing and never comes back. */
// canon:343836 — A write over a stale base is never silently applied
export type FilingSeen = Branded<string, "FilingSeen">;

/** A filing: its id and kind; what it states, `null` where that was expunged, which `removed` then says; the document
 *  it rests on, `null` for none; the item it was sent as, where its contact is; its capture's grade and archive copy,
 *  which for one captured from a public archive is the copy there, for one with a document; how it was found; who filed it and when; how it stands, and what keeps it from being
 *  placed; whether the docket owes it; its mark of pressure; the case's project, by its id; and how it stood when read.
 *  */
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
  readonly owed: boolean;
  readonly pressure: Pressure | null;
  readonly project: Id<string>;
  readonly seen: FilingSeen;
};

/** No filing has that id, or it rests on a document the call may not see; the two answer alike. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type FilingUnknown = "filing_unknown";

/** Takes a case or `null` for every one, how filings stand or `null`, a position (or `null`) and a limit, and answers
 *  the team's own shelf, newest first. The public shelves are read where anyone reads them (`slice/public-read`).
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
 *  stated before stays in the record. Where a copy takes the document's place, all that is stated from then on, its own
 *  reason and note among it, and why it was changed are told to whoever may see the copy; a reason or a note given
 *  before is told only to a call that may see the document it was given on, or could, where that is no longer held.
 *  Words stated in place of a machine's draft keep its mark, as edited where they differ, unless they bring another
 *  draft's. One whose statement was expunged is stated anew so. The case, the kind, the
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
/** The copy is no redacted copy of the filing's document; or a response, a statement or a reaction would rest on a
 *  redacted copy that the team made, whether from the start or in its document's place, though only who it is from leaves
 *  anything out of it. A statement whose document was fetched signed in, or of which that can't be told, may rest on one
 *  that leaves out only what may be a key to that session: every removal is of the class `security` or `other`
 *  (`intake/capture`'s `RemovalClass`), and the caller may see the document it was made from. */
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
 *  expunged, or, a response, because its sender withdrew it (`sender_withdrew` in its `bars`): the record then keeps that
 *  it came and was withdrawn, the public docket says nothing of it, and what the same person sends again is filed, and
 *  owed, like any other; a court order never. A withdrawal is of what they sent before it: through the docket, by the
 *  instant it came; of what a member brought in, by the day the filing says it came, a withdrawal of that same day
 *  being of it unless it was made before the document was brought in, that day too. An entry already public is not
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
 *  filed by it. One made in a run over a hidden project is seen only by who sees that project. Admitted to the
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
/** Takes a suggestion, how it is taken up, and what the filing states in the member's own statement, and files it as
 *  `fileToDocket` does, found by the assistant. A summary the machine drafted keeps its mark. Rung: reasoned. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3r4djs — How responses are found and placed after publication
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
export const takeUpResponse: Op<
  Acceptance<ResponseSuggestion> & { readonly states: AsData<FilingStated> },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SuggestionUnknown
  | SuggestionOther
  | StatedRefused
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

// ---- what the docket owes ----

/** Something the case would have had to disclose, as the package that knows it gives it: its own key for it, the same
 *  each time; which code of that package's says what it is, with the values its words take; and since when. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type LateDisclosure = {
  readonly key: string;
  readonly code: ForeignCode;
  readonly values: Readonly<Record<string, string | number | boolean | null>>;
  readonly since: Instant;
};
/** Answers, for an owner's call and a case's newest standing edition, what a signing today would have to disclose of it
 *  that it does not, contradictions left out, which the docket asks for itself; or `null` where that cannot be told. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export type LateDisclosures = (ctx: CallContext, edition: EditionRef) => Promise<readonly LateDisclosure[] | null>;
/** A reader of late disclosures is already registered. */
export type LateDisclosuresRegistered = "late_disclosures_registered";
/** Takes the handle and the reader the package that checks a case before it is signed offers
 *  (`slice/case-preparation`), and registers it; there is one. Until it is, `docketOwes` says that these were not
 *  looked for. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const registerLateDisclosures: (
  docket: Docket,
  reader: LateDisclosures,
) => Outcome<true, LateDisclosuresRegistered> = registerLateDisclosuresImpl;

/** One thing the first shelf owes, each until it is done:
 *  - `filing`: a response from the subject or a holder, a statement of theirs, a disclosure a member filed, or an order
 *    addressed to the team, not yet placed, received, declined or taken back; a response its sender withdrew is one
 *    until an owner closes it so, as its `bars` say;
 *  - `new_edition`: a later edition that no entry quotes;
 *  - `contradiction`: a conflict a signing today would have to disclose of a finding of the newest standing edition,
 *    unresolved or held irreconcilable, that neither the edition nor an entry discloses; and how it stands, which the
 *    disclosure says. `candidate` is `null` where the owner may not see its other side, and one entry then answers
 *    every such conflict of that finding. `otherLimited`: the owner sees the other side and not every member may, so
 *    that the entry says that the finding rests on a side in conflict with a record not shown, and nothing of what that
 *    is or whose;
 *  - `late`: what `LateDisclosures` gave, that no entry discloses.
 *
 *  An entry since taken back lists, quotes and discloses nothing: what it answered is owed again.
 *
 *  A withdrawal owes nothing: it is an entry itself. An outcome is never owed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type Owed = { readonly case: Id<"CASE">; readonly since: Instant } & (
  | {
      readonly owes: "filing";
      readonly filing: FilingId;
      readonly kind: FilingKind;
      readonly bars: readonly PlacingBar[];
    }
  | { readonly owes: "new_edition"; readonly newer: number }
  | {
      readonly owes: "contradiction";
      readonly edition: number;
      readonly finding: Id<"INQ">;
      readonly candidate: CandidateId | null;
      readonly standing: ToDisclose["standing"];
      readonly otherLimited: boolean;
    }
  | { readonly owes: "late"; readonly edition: number; readonly late: LateDisclosure }
);
/** Takes a case or `null` for every one, a position (or `null`) and a limit, and answers what the public docket still
 *  owes, for the cases the caller owns the project of and no other, with `untold`: what could not be looked for, never
 *  read as nothing owed. A project that is a counsel matter owes all the same, and its entries wait (`CounselMatter`).
 *  Admitted to a member's session. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export const docketOwes: Op<
  { readonly case: string | null; readonly after: string | null; readonly limit: number },
  DocketPageOf<Owed> & { readonly untold: readonly ("contradictions" | "other_disclosures")[] },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
> = docketOwesImpl;

// ---- an entry prepared ----

/** An entry of the public docket that lists something, as an owner asks for it:
 *  - `filing`: a filing, but a court order's, which an owner enters by `enterCourtOrder`, naming the filing; whole, on the
 *    public shelf its kind goes to: what was said elsewhere by anyone but the subject
 *    or a holder is among the reactions, and all else is what the team stands behind as accurately listed. The owner
 *    chooses whether it is listed; one whose kind is wrong is taken back and filed again as what it is;
 *  - `receipt`: a filing that names a private person, or whose `HomeDetails` are not to be shown, listed as received: its day,
 *    who it is from and why its text is not shown. The owner asks its sender for one without the name, the address or the
 *    number, by their own means;
 *  - `new_edition`: a later edition, quoting its statement of what changed, which is taken from it and never written
 *    here;
 *  - `disclosure`: something the case would have had to disclose, in the owner's words, with their mark where they
 *    began as a machine's draft; the document it rests on, with what it prints of anyone's home (`PrintedDetails`), or
 *    `null`; and what it answers in `docketOwes`, or `null`;
 *  - `standing_granted` and `standing_withdrawn`;
 *  - `take_back`: an earlier entry taken back. What it listed or answered is owed again where the docket owed it. */
// canon:3r4djs — How responses are found and placed after publication
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:cn9keg — The docket has three shelves
export type ListingAsked =
  | { readonly place: "filing"; readonly filing: string }
  | { readonly place: "receipt"; readonly filing: string; readonly reason: string }
  | { readonly place: "new_edition"; readonly case: string; readonly newer: number }
  | {
      readonly place: "disclosure";
      readonly case: string;
      readonly edition: number;
      readonly says: string;
      readonly drafted: DraftMark | null;
      readonly document: {
        readonly document: string;
        readonly origin: string | null;
        readonly printed: PrintedDetails | null;
      } | null;
      readonly answers:
        | { readonly finding: string; readonly candidate: string | null }
        | { readonly late: string }
        | null;
    }
  | {
      readonly place: "standing_granted";
      readonly case: string;
      readonly edition: number;
      readonly holder: string;
      readonly reason: string;
    }
  | { readonly place: "standing_withdrawn"; readonly case: string; readonly grant: number; readonly reason: string }
  | { readonly place: "take_back"; readonly case: string; readonly entry: number; readonly reason: string };
/** A withdrawal: the team no longer stands behind the editions named, for the reason published. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:02hqt0 — Withdrawal
export type WithdrawalAsked = {
  readonly place: "withdrawal";
  readonly case: string;
  readonly editions: EditionsNamed;
  readonly reason: string;
};
/** A court order addressed to the team: the editions it concerns; the order as captured, with where it came from; what
 *  it requires, a removal, a redaction, a sealing, a deletion, or the end of an earlier order's hold; what is said of it, which
 *  never repeats what it withholds, with its mark where it began as a machine's draft; and the filing by which a member
 *  brought it, or `null`.
 *
 *  `carries` is the owner's choice whether the order's own copy is public with the entry, whole. Without it the entry
 *  gives the copy's fingerprint, sealed, where it came from and its grade, never that a public archive holds one, and
 *  what is said of the order says why it is not shown: so an order that is itself sealed, limited to projects, not yet through its safety check or too large to go
 *  at once is complied with all the same, and at once. Where it came from is then stated here whenever the captured
 *  address is not for the public. `printed` is what the copy prints of anyone's home: one that is carried goes only as
 *  `none`, `covered` or `left_visible`, and it is `null` for one that isn't. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export type OrderAsked = {
  readonly place: "court_order";
  readonly case: string;
  readonly editions: EditionsNamed;
  readonly document: string;
  readonly origin: string | null;
  readonly carries: boolean;
  readonly printed: PrintedDetails | null;
  readonly order: AsData<CourtOrder>;
  readonly says: string;
  readonly drafted: DraftMark | null;
  readonly filing: string | null;
};

/** What is deleted: one edition of the case, whole or not at all, so that what may stay in public comes back only in a
 *  later edition, each edition by an entry of its own; or the captured copy that an entry of its docket carries, by that
 *  entry's number. An entry itself is never deleted: its text, its number, its place, the stamps it put and the hold of
 *  an order it names all stand, and it says that its copy was deleted and why. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletedWhat = { readonly edition: number } | { readonly copyOf: number };
/** Why. There is no other ground than these two:
 *  - a court order requires that what is named, or something it carries, be deleted: the docket entry that names the
 *    order, of this case or of another whose order reaches it, with `delete` as what it requires. One that only seals,
 *    redacts, or removes from view is no ground. The signed entry names it;
 *  - what is named carries material unlawful to possess: which files, by their digests. Only members are told which;
 *    the signed entry says that there was such material and never what. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export type DeletionGround =
  | { readonly courtOrder: { readonly case: string; readonly entry: number } }
  | { readonly unlawful: readonly [string, ...string[]] };
/** A deletion for cause: what, on what ground, and the reason published, which never repeats what is deleted. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type DeletionAsked = {
  readonly place: "deletion";
  readonly case: string;
  readonly what: DeletedWhat;
  readonly ground: DeletionGround;
  readonly reason: string;
};
/** Whatever an owner signs here. */
export type EntryAsked = ListingAsked | WithdrawalAsked | OrderAsked | DeletionAsked;

/** The case's project is a counsel matter: nothing more of it is listed in public. A withdrawal, a court order, a
 *  deletion and a taking back go on, since each says or shows less, or is required. */
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type CounselMatter = "counsel_matter";
/** The filing cannot be placed whole as things stand; `readFiling` says why. A court order that a member filed never
 *  can, whatever its `bars` say: what it requires is stated as it is entered (`enterCourtOrder`). */
// canon:yz1ber — There are no confidential docket entries
export type FilingBarred = "filing_barred";
/** What the entry rests on, a document of its own, cannot be published whole: it is out of use, limited to projects,
 *  given by a person nothing allows showing, or one in which nobody has looked for a home address or a person's
 *  telephone number, or in which one is still to be covered (`PrintedDetails`), or its copy without hidden details can't
 *  go (`PlacingBar`'s `photo_unchecked`, `copy_being_made` and `copy_impossible`). For a court order it is said only of a copy that is to be carried. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:yz1ber — There are no confidential docket entries
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type DocumentBarred = "document_barred";
/** A receipt is for a filing that names a private person, or whose `HomeDetails` are not to be shown, and this one is said
 *  to do neither. */
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:yq4kcs — Only the submitter redacts its own material
export type ReceiptNotFitting = "receipt_not_fitting";
/** What the entry is to answer is not owed, or no longer. */
export type NothingOwed = "nothing_owed";
/** The entry named as the ground of a deletion is no court order that stands and requires deletion of the edition named
 *  or of something that edition carries, or, for a copy, of the entry whose copy it is or the material that copy is. An
 *  order that only seals, redacts, or removes from view is none; nor is one to delete an earlier edition, for a later one
 *  that only repeats what it said, which is withheld and not deleted. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OrderNotFitting = "order_not_fitting";
/** The entry carries no copy to delete, or a digest given as unlawful is of no file of what is to be deleted. */
export type NothingCarried = "nothing_carried";
/** The entry would be longer than an entry of the docket may be (`slice/publication`'s `DOCKET_ENTRY_MAX`): a new
 *  edition's statement of what changed is too long to quote, or an order names too many parts, which are then divided
 *  between entries. Nothing is ever cut. */
export type EntryTooLong = "entry_too_long";
/** The order's copy is too large to be carried within the call that signs it, and an order waits for nothing: it is
 *  entered without its copy (`OrderAsked`). */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type CopyWouldWait = "copy_would_wait";
/** What is named is deleted already. */
export type AlreadyDeleted = "already_deleted";
/** Another placing on that docket is still carrying its file. A withdrawal, an order and a deletion do not wait for it:
 *  it then stops, to be signed again. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type PlacingGoesOn = "placing_goes_on";

/** Why an entry cannot be prepared: what the owner states, or what stands on the docket. */
export type PrepareRefused =
  | CaseUnknown
  | TeamDiffers
  | EntryRefusal
  | FilingUnknown
  | FilingSettled
  | FilingBarred
  | DocumentUnknown
  | DocumentBarred
  | ReceiptNotFitting
  | NothingOwed
  | CounselMatter
  | OrderNotFitting
  | NothingCarried
  | AlreadyDeleted
  | EntryTooLong
  | CopyWouldWait
  | PlacingGoesOn
  | DayMalformed
  | TextMalformed;

/** What an owner is told of the copy an entry carries. What others sent, the subject's public statement too, goes as the
 *  file stands (for a statement fetched signed in, a redacted copy may be that file: `CopyNotFitting`). Of a document the team adds itself goes what a published case would carry (`slice/content`'s `carry`):
 *  of one a member supplied a copy cleaned of its hidden details, of a photo a copy without the camera's, in which the
 *  areas members marked are covered, and one this copy of Civicsmith fetched as it was captured. The entry says which
 *  (`slice/publication`'s `EntryCopy`), and where that is another file than the original it states the original's
 *  fingerprint sealed. The original stays with the team.
 *  - `signedIn`: it was fetched signed in, or whether it was can't be told, so that it may hold a key to that session;
 *  - `supplied`: someone brought the file and it goes as they brought it, so that it may hold hidden details, such as who
 *    wrote it or where a photo was taken;
 *  - `cleaned`: which copy goes in place of the file, `null` where the file itself does;
 *  - `printed`: what it prints of anyone's home, for a document of the team's own; `null` for a response and a
 *    statement, of which the filing says it (`HomeDetails`). */
// canon:ycvscw — The member who approves publication judges a document that was fetched signed in
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:yq4kcs — Only the submitter redacts its own material
export type CopyTold = {
  readonly signedIn: boolean;
  readonly supplied: boolean;
  readonly cleaned: EntryCopy["as"] | null;
  readonly printed: PrintedDetails | null;
};
/** A stretch of an entry's words that reads as a telephone number or a street address: which of the two, in which of its
 *  texts, `name` being whom it is from, and the words themselves. */
export type ContactTold = {
  readonly is: ContactPlace["is"];
  readonly in: "says" | "reason" | "summary" | "holder" | "name" | "origin";
  readonly words: string;
};
/** Where a document that an order names stands in the published record under another fingerprint than any it names, which
 *  the order as worded doesn't reach: that fingerprint, to be named as a `material`; the editions and the docket entries
 *  that state it, of whatever case; and whether this order can name it, as it can where the order's own case or docket
 *  has it (`here`). What only another case has, an owner of that case enters an order for on its docket. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type OtherForm = {
  readonly material: Sha256Hex;
  readonly here: boolean;
  readonly editions: readonly EditionRef[];
  readonly entries: readonly EntryRef[];
};
/** What an owner is told of an entry before they sign it: the editions it stamps; for an order, every edition of
 *  whatever case it withholds something from, `null` where that could not be worked out; whether it can never be taken
 *  back, as a listing can and a withdrawal, an order, a deletion and standing given cannot; whether it answers a
 *  conflict whose other side not every member may see (`otherLimited`), so that nothing of that side belongs in its
 *  words, which nothing here can judge; and the persons in no public role whom the words the owner wrote may name, with
 *  whether more were possible than were looked for; where its words, but those quoted from an edition, read as a
 *  telephone number or a street address, by `found/jurisdictions`' `contactFinder`, and whether streets could be looked
 *  for: words don't say whose they are, and the owner judges, since an office's may stand and no person's number or home
 *  address may; what is told of the copy it carries, or `null` for none; whether where its document came from, or its
 *  copy in a public archive, as the entry gives them, may show the original (`pointsToOriginal`), though the entry carries
 *  a copy in which something may be left out, a redacted copy too, or is an order that goes without its copy: the owner
 *  may say where it came from in other words, for a filing by `restateFiling`; it is `false` of a reaction, whose entry
 *  links the original always, and where no document is stated; and, for an order, the other fingerprints
 *  under which a document it names stands (`otherForms`): one it names by its `material`, by a file of it or of its
 *  copy, or by the entry that brought it. Where the order ends a hold for some parts, these are the ones that the
 *  earlier order names and that stay withheld. The same bytes held as another document are not looked
 *  for, nor a redacted copy, which is a document of its own. None of it
 *  refuses anything. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export type EntryTold = {
  readonly stamps: readonly EditionRef[];
  readonly reaches: readonly EditionRef[] | null;
  readonly final: boolean;
  readonly otherLimited: boolean;
  readonly persons: readonly PersonNamed[];
  readonly truncated: boolean;
  readonly contacts: { readonly found: readonly ContactTold[]; readonly readsStreets: ContactFinder["readsStreets"] };
  readonly copy: CopyTold | null;
  readonly pointsToOriginal: boolean;
  readonly otherForms: readonly OtherForm[];
};
/** An entry ready to sign: its text, exactly as it would be public; the digest of that; the statement the owner signs
 *  in the docket's namespace with their registered key; and what they are told. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type EntryPrepared = {
  readonly text: string;
  readonly sha256: Sha256Hex;
  readonly statement: string;
  readonly told: EntryTold;
};
/** Takes what an owner asks, and answers the entry as it would be published today, or on the day of the docket's last
 *  entry where that is later, as it can be once the team's zone has changed; or refuses. What brings a document that an
 *  order withholds under any fingerprint is refused as `MaterialUnderOrder`, but for an order that goes without its copy: one it names by its `material`, by a file
 *  of it or of its copy, or by the entry that brought it, on whichever docket, until that hold is ended, and though the
 *  edition that carried it was deleted since. It writes nothing, save that a document whose
 *  fingerprint is to be sealed is given its secret the first time (`slice/content`'s `originalSeal`). The
 *  same asked again on the same day gives the same text while nothing is placed between. Admitted to an owner of the
 *  case's project, in their own session. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export const prepareEntry: Op<
  EntryAsked,
  EntryPrepared,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
> = prepareEntryImpl;

// ---- placing it in public ----

/** What an owner signed: what they asked, the text `prepareEntry` gave for it, and the armored signature over its
 *  statement. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export type Signed<Asked extends EntryAsked> = {
  readonly asked: Asked;
  readonly text: string;
  readonly signature: string;
};
/** The text is not what is prepared for what was asked, on its own day, which is none before the day of the docket's last
 *  entry and none to come: what it rests on has changed, or it was
 *  altered, or another copy of the document it carries would go now than was signed. It is prepared and signed again. */
export type EntryDiffers = "entry_differs";

/** Why a signed entry is not placed. */
export type PlaceRefused =
  | PrepareRefused
  | EntryDiffers
  | SignatureRefused
  | KeyNotAccepted
  | TeamDiffers
  | FileNotCarried
  | FilesUnavailable
  | ForeignCode;

/** What placing answers: the placing, the case and the entry's number, and either that it is public, and since when, or
 *  that its captured copy is still being carried and it goes on alone. Until it is public nothing of it is. Only a
 *  listing ever goes on so: a withdrawal, a court order and a deletion are public when they answer (`PlacedAtOnce`). */
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type Placed = { readonly placing: PlacingId; readonly case: Id<"CASE">; readonly entry: number } & (
  | { readonly state: "placed"; readonly at: Instant }
  | { readonly state: "going_on" }
);
/** What an act that never waits answers. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type PlacedAtOnce = Extract<Placed, { readonly state: "placed" }>;

/** Takes a listing an owner signed, and places it on the case's public docket, answering it. The signer is the caller,
 *  and the record keeps both who signed and the session that delivered it; the public docket says only the key. A
 *  filing placed says so. The same signed entry sent again is answered as it stands. Admitted to an owner of the case's
 *  project, in their own session, and to no administrator in their place. Rung: attested; what is public is not unsaid
 *  by taking it back (`effectOutside`). */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const placeEntry: Op<
  Signed<ListingAsked>,
  Placed,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
> = placeEntryImpl;

/** Takes a withdrawal an owner signed, and places it: each edition it names is stamped, stays readable, and is never
 *  stood behind again. An edition published later is not withdrawn by it. What rests on a withdrawn edition is raised
 *  for re-evaluation by whoever holds it, from the published record's moves. As `placeEntry` in all else. Rung:
 *  attested, and never undone. */
// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:47afa3 — A withdrawal is not a correction
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export const withdrawEditions: Op<
  Signed<WithdrawalAsked>,
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
> = withdrawEditionsImpl;

/** Takes a court order's entry an owner signed, and places it: what it names is withheld from readers from that moment,
 *  wherever the published record has it under the fingerprint, the path or the number that a part names, and each edition
 *  reached says which order did it (`EntryTold` says where else a document so named stands); or an earlier order's hold
 *  ends, for the parts it names. The order's own copy is public with it where the owner has it carried. Nothing is
 *  destroyed: where the order requires that, `deleteForCause` follows, naming this entry. As `placeEntry` in all else.
 *  Rung: attested, and never undone but by a later order. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
export const enterCourtOrder: Op<
  Signed<OrderAsked>,
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused,
  "authored"
> = enterCourtOrderImpl;

/** A placing as members see it: the case and entry; what kind of thing was signed; who signed it and when; the session
 *  it was delivered by being the signer's own always; and how it stands: carrying a file; placed; or stopped, with why,
 *  when it is prepared and signed again. For a deletion, `destroyed` is when the last of what it removes was gone from
 *  the team's store, `null` until it is. `drafted` is the mark of what the owner said of a disclosure or an order,
 *  where it began as a machine's draft, and `null` for anything else; a filing keeps its own. `printed` is what the
 *  owner said that the document of their own disclosure or order prints of anyone's home, with why an address was left
 *  visible, `null` to who may not see the document and once it was expunged; it is `null` as a whole for anything else,
 *  and for one that stopped. `filing` is `null` too where the caller may not see it. `unlawful` is, for a
 *  deletion on that ground, the digests of the files given as unlawful, which only members are told; it is `null` for
 *  anything else, and for one that stopped. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type PlacingShown = {
  readonly placing: PlacingId;
  readonly case: Id<"CASE">;
  readonly entry: number;
  readonly place: EntryAsked["place"];
  readonly filing: FilingId | null;
  readonly drafted: DraftMark | null;
  readonly printed:
    | { readonly is: "none" | "covered" }
    | { readonly is: "left_visible"; readonly reason: string | null }
    | null;
  readonly unlawful: readonly Sha256Hex[] | null;
  readonly by: Actor;
  readonly signedAt: Instant;
  readonly stands:
    | { readonly is: "going_on" }
    | { readonly is: "placed"; readonly at: Instant; readonly destroyed: Instant | null }
    | { readonly is: "stopped"; readonly why: PlaceRefused | NotAnOwner; readonly at: Instant };
};
/** Takes a case, a position (or `null`) and a limit, and answers what was signed for its docket and by whom, newest
 *  first. Members alone are told who; a placing whose filing the caller may not see is left out until it is public.
 *  Admitted to a member's session. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xx89t3 — Every authored act is attributed
export const placings: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<PlacingShown>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
> = placingsImpl;

// ---- deleting for cause ----

/** What `beforeDeletion` told, opaque: given back with the deletion, so that nobody deletes what they were not told of.
 *  */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
export type DeletionSeen = Branded<string, "DeletionSeen">;

/** What an owner is told before a deletion:
 *  - `order`: for one a court ordered, what the entry named says of the order and what it requires; `null` on the other
 *    ground;
 *  - `whole`: the edition that goes, all of it, even where one document in it is the cause; and what a later edition
 *    could restore: `materials`, by their digests, those that neither the order requires deleted nor the owner gives as
 *    unlawful; and `findings`, where `touched` marks one that rests on what may not come back, or whose own words the
 *    order requires deleted, so that it returns only changed. Both are empty where the order requires the whole edition
 *    deleted: what may be published again is then for the owner to read in the order. It is `null` for a copy;
 *  - `goes`: how many files the team's copy would no longer hold;
 *  - `stays`: each file that stays in public, once, and where: one of what is deleted that another published edition or
 *    docket entry of the team's carries too, which is still served there and is destroyed only once the last of them is
 *    deleted, each by its own project's owner; and every other copy that is published of a document which holds a file
 *    marked `cause` or which that file was made from, as of a photo marked anew. `cause` marks each such other copy, and
 *    a file given as unlawful, or that the order requires deleted by itself: their owners are then told;
 *  - `held`: the documents the caller may see that hold in the team's record a file so marked, or that its published
 *    copy was made from, which an expunging of its own removes (`intake/capture`), and never this. That there may be
 *    others is told to everyone alike, since whoever may act on one is told by an item (`DOCKET_ITEMS`);
 *  - `underHold`: whether a litigation hold stands, `null` where that could not be told. Neither ground waits for one,
 *    and the act records it (`docketExpungedUnderHold`);
 *  - `quotedIn`: the later editions and the docket entries of the case that say again what the edition said, its title,
 *    its findings or its statement of what changed, and that stay readable on the ground of unlawful material. Both are
 *    empty for a copy, and where an order withholds those words too;
 *  - `elsewhere`, always `true`: what was published may have been copied, brought in by other teams, or referred to in
 *    other publications and filings, and none of that is reached;
 *  - `host`, always `true`: the hosting provider may be able, for a time, to restore what was deleted. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type DeletionTold = {
  readonly order: { readonly requires: AsData<CourtOrder>; readonly says: string } | null;
  readonly whole: {
    readonly edition: number;
    readonly materials: readonly Sha256Hex[];
    readonly findings: readonly { readonly inquiry: Id<"INQ">; readonly touched: boolean }[];
  } | null;
  readonly goes: number;
  readonly stays: readonly {
    readonly file: Sha256Hex;
    readonly at: readonly AsData<FilePlace>[];
    readonly cause: boolean;
  }[];
  readonly held: readonly InformationId[];
  readonly underHold: boolean | null;
  readonly quotedIn: { readonly editions: readonly number[]; readonly entries: readonly number[] };
  readonly elsewhere: true;
  readonly host: true;
  readonly seen: DeletionSeen;
};
/** Takes a deletion as it would be asked, and answers what the owner is told before they act, writing nothing. Admitted
 *  to an owner of the case's project, in their own session. */
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const beforeDeletion: Op<
  DeletionAsked,
  DeletionTold,
  ArgumentsMalformed | NotASession | NotAnOwner | PrepareRefused,
  "look"
> = beforeDeletionImpl;
/** What `beforeDeletion` told has changed since. It is read again. */
export type DeletionMoved = "deletion_moved";
/** Takes a deletion an owner signed and what they were told, and deletes: from the commit of its entry nobody is shown
 *  what it names, and its files are then destroyed, again until they are gone. The number, the fingerprint and the
 *  stamps stay, with one that says it was deleted and why; an entry whose copy goes stays whole but for that copy. A
 *  later edition may be published without the material, and say why. Whoever may act on what else still holds the
 *  material is told (`DOCKET_ITEMS`). What rests on a deleted edition keeps naming it, and is raised for re-evaluation
 *  as on a withdrawal, by whoever holds it. As `placeEntry` in all else. Rung: irreversible. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:17htym — Publication is one-way
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:18rb1g — The marker that says a piece of work is complete is written last
export const deleteForCause: Op<
  Signed<DeletionAsked> & { readonly seen: string },
  PlacedAtOnce,
  ArgumentsMalformed | NotASession | NotAnOwner | PlaceRefused | DeletionMoved,
  "authored"
> = deleteForCauseImpl;

// ---- when a cited document changes ----

/** Why a passage a case quotes can't be compared with newer copies: the history of its document's address can't be read;
 *  the document is not held, or not one the owner may see; it is out of use now; or the record has not the words. */
// canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
export type CitedUntold = "history_unread" | "not_held" | "not_in_use" | "words_not_kept";
/** A passage a case quotes that a newer copy of its document no longer holds, holds changed, or cannot be told to hold:
 *  the edition; the document cited and the newer one, `null` where which newer copies there are can't be told; the
 *  words as the case quotes them; and how they stand there, worked out afresh. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:vvqztt — Whether a cited passage survives into a newer capture is computed, never stored
export type CitationMoved = {
  readonly edition: number;
  readonly document: Id<string>;
  readonly newer: InformationId | null;
  readonly quoted: string;
  readonly survives: Survival | { readonly grade: "undetermined"; readonly why: CitedUntold };
};
/** Takes a case, a position (or `null`) and a limit, and answers the passages its newest standing edition quotes that
 *  changed since or can't be told of, for an owner of the case's project alone: whoever else asks is refused alike whether or not any did.
 *  A newer document the owner may not see is left out, and `of` always says so. `untold` names, on every page alike and
 *  each with why, the documents that edition cites of which a passage can't be compared and no newer copy is listed,
 *  never read as nothing moved. The edition is neither marked nor altered by it. Admitted to their session. */
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:17htym — Publication is one-way
// canon:kjh8hf — A newer version in a project the caller cannot see is not in the history that caller reads
// canon:8ghvb1 — Undetermined is a first-class answer
export const citationsMoved: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<CitationMoved> & {
    readonly untold: readonly { readonly document: Id<string>; readonly why: CitedUntold }[];
    readonly of: "copies_you_may_see";
  },
  ArgumentsMalformed | NotASession | CaseUnknown | NotAnOwner | PositionMalformed,
  "look"
> = citationsMovedImpl;

// ---- what members are told ----

/** What an item about something sent to a docket says: that a response waits that says it is the subject's or a
 *  holder's; or that another's does. */
export type SubmissionWaitsCode = "claimed_response_waits" | "submission_waits";
/** What an item about the public docket says is to be done: list a response, a statement, a newer edition or a
 *  disclosure the docket owes; close a response that its sender withdrew, whoever it is from; enter a court order; disclose a contradiction or something else found since; or decide
 *  on an outcome, or on something a member chose for the public docket. The last says that not all could be looked for,
 *  so that more may have to be disclosed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export type DocketOwesCode =
  | "response_owed"
  | "response_withdrawn"
  | "statement_owed"
  | "edition_owed"
  | "disclosure_owed"
  | "order_to_enter"
  | "contradiction_found"
  | "late_disclosure"
  | "listing_chosen"
  | "not_looked_for";
/** What an item about a placing that stopped says: that the entry is to be prepared and signed again. */
export type PlacingStoppedCode = "sign_again";
/** What an item about a published case's cited passage says. The first three say how it stands in the newer copy: there
 *  but changed; not there; or that it cannot be told. The others go with one of them and are never said alone: that
 *  what brought it about is a newer copy of the document cited, or that it can't be told which newer copies there are;
 *  and that it was worked out by comparing the two texts.
 *  A copy that leaves the passage unaffected raises nothing. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
export type PublishedCitationCode =
  "changed" | "not_found" | "undetermined" | "newer_copy" | "newer_copies_unknown" | "by_comparison";
/** What an item about published material says: that it was removed from the team's record, or deleted from another
 *  edition or entry, as unlawful to hold, by a court's order, or on a lawful demand, and that a published edition or
 *  entry carries it still. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillPublishedCode = "unlawful_still_published" | "ordered_still_published" | "demanded_still_published";
/** What an item about a document of the record says: that a file it holds was deleted from what the team has published,
 *  as unlawful to hold or by a court's order. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export type StillHeldCode = "unlawful_still_held" | "ordered_still_held";

/** The kinds of item the docket puts before members, for the composition root to bind to the catalog. Each addressed to
 *  owners goes to the owners of the case's project as they stand when it is read, and is seen by them alone.
 *
 *  A To-do for each thing sent that waits, to the owners; any member who holds contribute may file it all the same. It
 *  leaves by `fileToDocket`, `setClaimAside` or the inbox's `discardItems`.
 *
 *  A To-do for each thing `docketOwes` answers, and for each filing a member chose to have in public that is not owed,
 *  to the owners. It leaves by `placeEntry`, `enterCourtOrder` or `declineFiling`, as fits, and by itself once it is no
 *  longer owed. For a response that its sender withdrew it says so, and offers `declineFiling` alone.
 *
 *  Of the same kind, one To-do for each case, to the owners, while something could not be looked for that its newest
 *  standing edition may have to disclose: which, as `docketOwes` names it in `untold`; raised as of when that edition
 *  was published. While no reader of late disclosures is registered, which no owner can mend, `docketOwes` alone says
 *  that they were not looked for. It leads to `placeEntry`, for a disclosure an owner knows of all the same, and leaves
 *  by itself alone, once all is looked for.
 *
 *  A To-do for each placing that stopped, to who signed it and the owners; it leaves by an act that places the same, or
 *  by the general "resolve". Of a response that its sender withdrew there is none, since it is to be closed.
 *
 *  A Noticed item for each passage and newer copy that `citationsMoved` answers, to the owners, once: worked out again
 *  or not, the same pair never raises a second. It asks for nothing: a member may start the next edition. It leaves
 *  when one is published. A project may set it aside.
 *
 *  A To-do for each published edition or docket entry that still carries what was removed as unlawful to hold, by a
 *  court's order or on a lawful demand, whether the record gave it up or `deleteForCause` deleted it elsewhere, to the
 *  owners of that case's project, naming the ground and the day and nothing else of what was removed: not the document,
 *  the other case, or who acted. It offers `beforeDeletion`, but for a lawful demand, which is no ground to delete what
 *  is published; it leaves by `deleteForCause` or by the general "resolve", since the edition may rightly stay. Each
 *  removal raises its own, one of the same ground too and though an earlier one was resolved. On the confidential ground
 *  nothing is said: what was published is public. Where what the record gave up is published only as another document of
 *  the same bytes, which the record still holds, none is raised until that one is given up too; whoever may act on it is
 *  told by `intake/capture` (`CAPTURE_ITEMS`).
 *
 *  A To-do for each document of the record that still holds a file marked `cause` in `DeletionTold`, or that its
 *  published copy was made from, for each deletion of one here, to whoever `intake/capture`'s `holdersOf` says is told, and
 *  seen only by who may see the document. Where those are projects' owners it names to each caller only the projects they
 *  see, and isn't shown to one who sees none of them. It names the ground and the day, and offers `intake/capture`'s
 *  `expungeDocument`; it leaves by the general "resolve", and by itself once the document is gone. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:ngdkqw — What has already crossed stays crossed
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DOCKET_ITEMS: readonly [
  ItemKind<SubmissionWaitsCode>,
  ItemKind<DocketOwesCode>,
  ItemKind<PlacingStoppedCode>,
  ItemKind<PublishedCitationCode>,
  ItemKind<StillPublishedCode>,
  ItemKind<StillHeldCode>,
] = DOCKET_ITEMSImpl;

// ---- removing what may not be held ----

/** Something held here that may be expunged: all that a filing states and stated, every reason given on it, and the
 *  suggestion it was taken up from; the note of a mark of pressure; a suggestion; why a claim was set aside
 *  (`setClaimAside`), by its inbox item; or why a home address was left visible in the document of an owner's own
 *  disclosure or order (`PlacingShown`'s `printed`), by its placing. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type ExpungedPlace =
  | { readonly at: "filing"; readonly filing: string }
  | { readonly at: "pressure"; readonly filing: string }
  | { readonly at: "suggestion"; readonly suggestion: string }
  | { readonly at: "claim"; readonly item: string }
  | { readonly at: "address_left_visible"; readonly placing: string };
/** Nothing is held at a place named, or the call may not see it. */
export type NothingThere = "nothing_there";
/** No active profile lists a lawful demand of the kind named. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DemandKindUnlisted = "demand_kind_unlisted";
/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, by whom
 *  and when. Of a filing it takes every word, those the caller isn't told too. A filing keeps its id, its case, its
 *  edition, its kind and how it stood; and of what it stated only whether it was from the subject, a holder or another,
 *  never the name, the day it came, by which a withdrawal of its sender's is still known, where it was to go, and whether
 *  it contested the edition. One not yet settled can then only be stated anew, taken back or, where it was not
 *  kept to the record alone, declined as `expunged`, and one the docket owes is owed until then, so that no response of
 *  the subject's ends without an owner's act. One being placed stops (`FilingBarred`), and so does
 *  an entry of an owner's own whose reason goes before it is public (`DocumentBarred`). It reaches the team's
 *  record alone, never the public docket, and not the document, which `intake/capture` expunges: where one is
 *  removed there that a public entry still carries, the owners are told (`DOCKET_ITEMS`). It answers the inbox items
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

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here,
 *  and what was deleted from the published record, while a litigation hold covered it or could not be asked, in order,
 *  for the package that keeps the holds. A placing is named for a deletion it placed, and for why an address was left
 *  visible. Internal: it applies no sight. */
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
      | { readonly placing: PlacingId }
      | { readonly claim: InboxId };
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DocketPosition | null;
} = docketExpungedUnderHoldImpl;

/** Takes the handle, and returns the reader the composition root gives capture (`registerRestingReader`) of what rests here
 *  on documents about to be limited to some projects: each filing on one that no member has taken back, since limiting
 *  its document would take it out of the sight of everybody else, the subject's own response among them. What the
 *  published record carries is `slice/publication`'s to say. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader: (docket: Docket) => RestingReader = restingReaderImpl;

/** Takes the handle, and returns the published lane of the timeline (`registerTimelineSource`, under the name
 *  `published`), in "what we did": each edition published of a case with a finding whose question, which the call may
 *  see, is about something asked for; and each entry on such a case's public docket, on its day and, for one that lists
 *  a response, on the day that came. An entry an order withholds is its number and day alone, and a deleted edition its
 *  number and the days it was published and deleted. It gives nothing of the team's own shelf, and no item is evidence.
 *  An edition or an entry has no id of its own, so an item's `id` is none that anything else answers to: it is the case's
 *  with the number after it (`CASE-…#edition-2`, `CASE-…#entry-4`). What has two days is two items of the same `id`. Their
 *  kinds are `edition_published`, `edition_deleted`, `entry_` with the entry's kind, `entry_withheld` and
 *  `response_received`. */
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:3f6drk — A docket entry never makes anything evidence
export const publishedLane: (docket: Docket) => TimelineSource = publishedLaneImpl;
