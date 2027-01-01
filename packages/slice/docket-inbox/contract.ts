// The contract of `slice/docket-inbox`: what waits before anything is filed on a published case. Here people outside
// the team send their responses to a case, and here is kept what the assistant takes to be a response, each until a
// member acts on it. Nothing here is on the docket, public or the team's, and nothing here is
// evidence.
//
// What is sent lies in `intake/inbox`, as items of the two kinds this package owns, and with each item who its
// sender says they are and by what name: this package holds no second copy of either. Why an owner set a claim aside
// is kept here, and so are suggestions. A filing is `slice/docket`'s, beneath this package: each act here that makes
// one has it judged there (`foreseeFiling`) and made there (`fileFor`), in the transaction in which this package keeps
// its own part, and writes nothing of a filing itself. What an owner signs is `slice/docket-signing`'s, of which this
// package knows nothing.
//
// It lives in the meaning scope. What was sent to a docket is seen by every member, in the inbox; a suggestion by
// whoever may see its document, or could as that last was where it is held no longer, and one made in a run over a
// hidden project by who sees that project alone.
//
// Rule: what becomes of what somebody sent. An item's state is `intake/inbox`'s, and what it was filed as is asked of
// `slice/docket` (`filingOfItem`); this package holds neither.
//
// | It stands | By | Who may | Who is told |
// |---|---|---|---|
// | it waits | `sendToDocket` | anyone, within the bounds | its sender, by the receipt; the case's owners, by a To-do (`DOCKET_ITEMS`) |
// | it waits, and its file is a document already | `fileSubmission`, refused or stopped before it had filed | whoever may file it | the same To-do stays; the same call goes on, and brings no second document |
// | found filed already, and recorded with no filing of its own | `fileSubmission`, refused as `filed_already`, of one that claims no standing | whoever may file it | nobody; from somebody else, or as something else, it is still filed from its document (`fileToDocket`) |
// | filed | `fileSubmission` | any member who holds contribute, one that claims standing as a response of the subject's or a holder's; an owner alone, such a one as anything else | nobody here: how it stands from then on is `slice/docket`'s |
// | set aside | `setClaimAside`, for one that claims standing | an owner | nobody |
// | discarded, and returned for some days | `discardItems` and `returnItem` of `intake/inbox`, for one that claims none | as there | nobody |
// | expunged | `expungeItem` of `intake/inbox` | as there | nobody |
//
// Its sender is told of none of these: they look at the docket.
//
// Rule: what a sender takes back. Whoever sent something here has no secret, and nothing here takes it back for them:
// they write to the team in any way, and a member who reads it records it. Until then nothing holds what they sent, so
// it may be listed before anybody reads their message, which they are told before they send (`tell_us_to_take_back`);
// what is listed already stays.
//
// | What was sent | What a member does |
// |---|---|
// | one that claims standing, and waits | files it all the same, so that the docket says that one was withdrawn; then as the next row |
// | one that was filed | says who gave it, and records that they withdrew it as of when they said so (`recordGiver` and `recordWithdrawal` of `intake/sources`). The first is for whoever made its document, and once they have left the team for any member; meanwhile nothing holds it |
// | one that claims none, and waits | files it or discards it: the docket says nothing of it |
//
// From that record on it may not be listed, and the docket says that one was withdrawn (`withdrawnOf`, by the rule of
// `slice/docket`).
//
// Rule: what an AI suggested of a letter's old file. A document that the team sent as a letter stays while its file
// gives way to a copy without a passage (`removePassage` of `intake/withholding`). What an AI wrote of the old file may
// quote the passage: the name, why it suggested it and the summary. So from that moment a suggestion that an AI made
// until then is answered to nobody, set aside or not, and nobody takes it up or sets it aside; whoever may see its
// document can still expunge it by its id. The consumer then removes it, on the ground and in the name of the member of
// the act that this followed, and it goes the way that the passage went: for good, or, while a litigation hold stands,
// into a locked copy. Of one decided on before, those words go, and that it was decided stays, with why a member set it aside. What was suggested since
// stays, as does what a member suggested, and what a filing states.
//
// Rule: whose words an AI's are, and who is told them. What an AI writes of its own rests on all that its run had read by
// then (rule: on what a machine's words rest, of `kernel/work`), so it is told only to a call that may see all of that.
// Who somebody is that the case doesn't name is such a word, and is what is suggested: to any other call one from such a
// person isn't there, in any list, act or refusal. Of one from the subject or a holder, whose name is held to the case or
// to the standing given, such a call is told all but why, a text of nothing standing there as where the AI gave none; and
// `null` for why another member set it aside. A summary that isn't told, or that says nothing, is `null`. What a member
// took as it was suggested, or left as it was, is theirs; what they weren't told isn't. Once something that the run had
// read is expunged, the words of an AI's that are left go the way that it went, for good or into a locked copy, with why
// one was set aside: one that was those words goes whole. What a filing states stays.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the
// item, the document, the suggestion and the filing by their ids; and as facts (`RefusalFact` of `kernel/ops`) which
// field of what was given is wrong (`field`), a text's length and its bound where it is too long (`size`, `bound`),
// and which bound was reached. What a package beneath told of its own refusal is passed on whole.

import type { Capturing, InformationId, WordsMalformed } from "@civicsmith/intake-capture";
import type { FilesUnavailable } from "@civicsmith/intake-captured-files";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { FileNotWaiting, FileStated } from "@civicsmith/intake-gathering";
import type {
  ArrivalBounds,
  BoundReached,
  BoundTold,
  FileItemCode,
  Handed,
  Inbox,
  InboxId,
  ItemStanding,
  ItemUnknown,
  KnockEmpty,
  KnockTooLarge,
} from "@civicsmith/intake-inbox";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  HiddenReader,
  NotAnOwner,
  NotASession,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  ForeignCode,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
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
} from "@civicsmith/kernel-store";
import type {
  Acceptance,
  FreeWords,
  OpenProposal,
  ProposalHeld,
  ProposalSetAside,
  ProposalsAsked,
  Proposed,
  SettingAside,
  WorkHold,
  WorkKind,
  WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  CameNamed,
  CopyNotFitting,
  DemandKindReader,
  DemandKindUnlisted,
  Docket,
  DocketPageOf,
  DocumentUnknown,
  Filed,
  FiledAlready,
  FilingStated,
  NoStanding,
  NotFiled,
  NothingThere,
  NotNamedInCase,
  OwnerDecides,
  PositionMalformed,
  SubmissionOther,
  TextMalformed,
} from "@civicsmith/slice-docket";
import type { CaseUnknown, EditionUnknown, EntryDay, EntryFrom, PublicDocket } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import {
  askForResponses as askForResponsesImpl,
  claimsSetAside as claimsSetAsideImpl,
  DOCKET_INBOX_PACKAGE as DOCKET_INBOX_PACKAGEImpl,
  docketDoor as docketDoorImpl,
  expungeFromDocketInbox as expungeFromDocketInboxImpl,
  fileSubmission as fileSubmissionImpl,
  openSuggestedResponses as openSuggestedResponsesImpl,
  RESPONSE_WORK as RESPONSE_WORKImpl,
  SUBMISSION_BOUNDS as SUBMISSION_BOUNDSImpl,
  SUBMISSION_BYTES_MAX as SUBMISSION_BYTES_MAXImpl,
  sendToDocket as sendToDocketImpl,
  sentToCase as sentToCaseImpl,
  setClaimAside as setClaimAsideImpl,
  setResponseAside as setResponseAsideImpl,
  standingOf as standingOfImpl,
  subjectsOf as subjectsOfImpl,
  suggestResponse as suggestResponseImpl,
  takeUpResponse as takeUpResponseImpl,
} from "./src/declare.ts";
import { docketInboxExpungedUnderHold as docketInboxExpungedUnderHoldImpl } from "./src/expunging.ts";
import { RESPONSE_FREE_WORDS as RESPONSE_FREE_WORDSImpl } from "./src/free-words.ts";
import { DOCKET_ITEMS as DOCKET_ITEMSImpl } from "./src/items.ts";
import { DOCKET_INBOX_READINGS as DOCKET_INBOX_READINGSImpl } from "./src/readings.ts";
import { startDocketInbox as startDocketInboxImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. It
 *  has no id kind of its own. Claims set aside are only added to and are exported, in a team's copy of either kind; the
 *  session that delivered an act travels for administrators only; suggestions no member has decided on never travel.
 *  None of its tables is a source's: what a sender gave lies in `intake/inbox`, whose tables leave as it says. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope> = DOCKET_INBOX_PACKAGEImpl;

/** What the package's rows name, for an export: documents, cases and inbox items by their ids, and no file of its own.
 *  */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const DOCKET_INBOX_READINGS: OwnerReadings = DOCKET_INBOX_READINGSImpl;

/** The handle of this package, given by the composition root to the packages above. */
export type DocketInbox = Branded<object, "DocketInbox">;

/** What the package is given at startup: its store handle; its holds on ops, the scheduler, work, bound with
 *  `RESPONSE_WORK`, and items, bound with `DOCKET_ITEMS`; the handles of the inbox, of capture and withholding, by
 *  which it knows a document held and one expunged, of the published editions, of the public docket, for the standing
 *  given on it, and of the docket; the record's hold, by which it asks who saw a document since removed, and whether and when a
 *  letter's file gave way; authority's
 *  readers of who holds contribute, who owns a project and whether one is hidden; the kinds of lawful demand; the
 *  clock; and randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type DocketInboxStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly items: ItemHold;
  readonly inbox: Inbox;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly publication: Publication;
  readonly publicDocket: PublicDocket;
  readonly docket: Docket;
  readonly record: RecordHold;
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the package is given; binds its two kinds of inbox item; registers its producer of items, its consumer and
 *  what removes an AI's words (`WordsForgetter` of `kernel/work`), and with the docket what is called as a filing is expunged (`registerFilingExpunged`), which gives up the
 *  suggestion that filing was taken up from; provides every op below; and returns the handle, or refuses. Called once
 *  by the composition root, at startup, after `slice/docket` has started.
 *
 *  **Inbox kinds.** `docket_response` is what someone sends who says they are the subject, or hold the subject's
 *  rights, and `docket_submission` what anyone else sends. Both are seen by every member, and the `seen` of each says
 *  so of a member who is away too, whose part of a team's copy is made, as in a session of theirs. A member may
 *  discard the second there (`discardItems` of `intake/inbox`), and never the first, since each response of the
 *  subject's has to be listed: it ends by `fileSubmission`, which files it as theirs for any member and as anything
 *  else for an owner alone, or by `setClaimAside`, an owner's act.
 *
 *  **Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op
 *  admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone,
 *  and never an administrator in an owner's place. `docketDoor` and `sendToDocket` admit a caller with no credential,
 *  and nothing else here does.
 *
 *  **Consumer.** `docket-expunged` expunges what was suggested of a document that `intake/withholding` expunged, taken
 *  up or not, on the same ground and by the same member, and what an AI suggested of a letter's file that gave way
 *  (rule: what an AI suggested of a letter's old file), each going the way that the document went; one that can't be told
 *  how it is to go it tries again. What a filing
 *  states stays the members' to expunge (`expungeFromDocket` of `slice/docket`). It also ends what
 *  `expungeFromDocketInbox` began and was stopped in. It takes a bounded batch a firing,
 *  but reads the record's cascades to their end, by which it knows of such a file, keeps its own positions, does its work before it marks it done, may run twice or be stopped at any instant, and wants
 *  no wake with nothing to do. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startDocketInbox: (
  start: DocketInboxStart,
) => Outcome<
  DocketInbox,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startDocketInboxImpl;

// ---- who has standing, and what they are told ----

/** What whoever gives a response to a published case is told before they give it, each a fact of how a docket works:
 *  - `subject_is_listed`: a response from the subject, or from someone given the subject's rights, is listed;
 *  - `withdrawal_is_told`: if whoever sent such a response takes it back before it is listed, the docket still says
 *    that a response came and was withdrawn, and on which day, without their name or anything of its text; but where
 *    the case names one subject and nobody was granted standing, whoever reads that can tell whose it was;
 *  - `stays_listed`: whatever is listed stays, though its sender takes it back;
 *  - `tell_us_to_take_back`: how they take it back, and that it can still be listed before a member has read that. */
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:f5684r — A consent covers one entry for one audience
export type ResponseTold = "subject_is_listed" | "withdrawal_is_told" | "stays_listed" | "tell_us_to_take_back";

/** Takes a published case and an edition, and answers whom it names that a response can be from as its subject
 *  (`subjectsNamed` of `slice/docket`), as a help to who files. With it comes what whoever gives a response is told
 *  before they give it: `docketDoor` tells a sender so, and a member who files a response for somebody learns it here,
 *  so as to tell them. Admitted to a member's session and to the assistant. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
export const subjectsOf: Op<
  { readonly case: string; readonly edition: number },
  { readonly subjects: readonly string[]; readonly told: readonly ResponseTold[] },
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

/** Takes a case, a position (or `null`) and a limit, and answers the standing given on its docket, oldest first
 *  (`endOfGrant` of `slice/public-docket`). */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const standingOf: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<StandingGiven>,
  ArgumentsMalformed | CaseUnknown | PositionMalformed,
  "look"
> = standingOfImpl;

// ---- what somebody outside sends ----

/** Who a sender says they are: the subject the case names; someone the team gave the subject's rights; or anyone else.
 *  It is a claim, and nothing is decided by it but which acts on what they sent are an owner's alone (`OwnerDecides` of
 *  `slice/docket`). */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
export type SenderClaims = "subject" | "holder" | "other";

/** The bounds on what is sent to dockets, counted apart from knocks and for each of the two kinds apart: 5 from one
 *  sender, to whichever case, and 60 in all to one case, in any 60 minutes. So a flood on one docket closes no other.
 *  */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const SUBMISSION_BOUNDS: ArrivalBounds = SUBMISSION_BOUNDSImpl;

/** The largest file sent here: 8 MiB. */
export const SUBMISSION_BYTES_MAX: 8_388_608 = SUBMISSION_BYTES_MAXImpl;

/** What a sender is told before they send, each a fact of how a docket works. The first of them, `ResponseTold`,
 *  members are told too: that a response of the subject's is listed; that, taken back before then, it is still said to
 *  have been withdrawn, and when; that, once listed, it stays; and `tell_us_to_take_back`, that they take it back by
 *  writing to the team in any way, saying which response and case they mean, for which the receipt serves, and that
 *  until a member has recorded it the response can still be listed. The others:
 *  - `listed_whole`: a response is public whole, under the name they give, or not on the docket at all; nothing is
 *    listed in confidence, and nobody shortens it;
 *  - `team_decides`: any other is listed only if the team chooses;
 *  - `only_you_redact`: only they may leave anything out, and the team may decline what comes with parts blacked out;
 *  - `private_person`: a reply that names a private person is listed as received, with its date, the name they give for
 *    themselves and the reason, and without its text; and may be sent again without the private person's name;
 *  - `home_details`: one that gives any person's home address or telephone number, their own too, is listed as received
 *    in the same way, and may be sent again without it. An office's is no person's;
 *  - `sold_standard`: one with a whole copy of a standard that is sold in it, or attached, or that a member finds to make
 *    one up with what they have listed there already, is listed as received in the same way, and may be sent again
 *    without it. Quoting from one is fine;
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
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export type SenderTold =
  | ResponseTold
  | "listed_whole"
  | "team_decides"
  | "only_you_redact"
  | "private_person"
  | "home_details"
  | "sold_standard"
  | "photo_details"
  | "contact_stays"
  | "not_evidence";

/** Takes a published case, and answers what someone about to respond needs: its editions, those withdrawn included; who
 *  the newest one names, by `subjectsNamed` of `slice/docket`; what they are told; the largest file; and the bounds,
 *  for one who claims standing and for one who claims none, each with whether it is in effect for them now. Admitted to
 *  a caller with no credential, and to a member's session. It counts as nothing sent. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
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
 *  claim in what the item is about: neither is record state. Admitted to a caller with no credential, and to a member's
 *  session. */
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

/** Something sent to a case's docket that waits: its inbox item; the edition it was sent about; who its sender says they
 *  are and the name they gave themselves, which are their own words and no more, whomever they name, and `null` where
 *  those are gone; when it came; the document its file is already, where an act was refused or stopped before it had
 *  filed it, `null` for none, since one that has a document can be discarded by nobody; whether its file stayed
 *  behind when the team's copy was put back, so that it can't be filed; and `messages`, the items sent by people with no
 *  account that give the number its sender was given for it, as far as the call may see them (`messagesNaming` of
 *  `intake/inbox`): any of them may take it back, so whoever files it reads them first. Nothing is held back by one. How to reach the sender, and the file, are told
 *  by the item itself (`inboxItem` of `intake/inbox`). */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type SentWaiting = {
  readonly item: InboxId;
  readonly edition: number;
  readonly as: SenderClaims;
  readonly name: string | null;
  readonly received: Instant;
  readonly document: InformationId | null;
  readonly fileStayed: boolean;
  readonly messages: readonly InboxId[];
};

/** Takes a published case, a position (or `null`) and a limit, and answers what was sent to its docket, about any of its
 *  editions, and waits (rule: what becomes of what somebody sent): first what says it is the subject's, then what says
 *  it is a holder's, then the rest, of each what has waited longest first. Each is there for whoever sees its item in
 *  the inbox: one whose file is a document that the call may not see is absent, and nothing says so, as there. Of all
 *  else a page leaves nothing out: it holds fewer than the limit only where `next` is `null`, and an empty first page
 *  says that nothing waits that the call may see. Admitted to a member's session. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:m3nb22 — A count is a disclosure
export const sentToCase: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<SentWaiting>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
> = sentToCaseImpl;

/** No item of the docket's kinds has that id. */
export type SubmissionUnknown = "submission_unknown";

/** The item was filed, found to be filed already, set aside, discarded or expunged, or is filed on a document
 *  the caller may not see, or its file stayed behind when the team's copy was put back (one that claims standing is
 *  then set aside as `file_stayed`). */
export type SubmissionStanding = "submission_standing";

/** Takes an item somebody sent to the docket, how the member states and weighs its file, and what the filing states;
 *  and files it, answering the filing. All that the member states is judged first, while it has no document
 *  (`judgeOutline` of `slice/docket`), since once it has one nobody can discard it. Then the item's file becomes a
 *  document, as received, from an unnamed sender known by the item, the name they gave kept as their own words; then it
 *  is judged whole (`foreseeFiling`), and filed (`fileFor`), by the arrival by which it came, about which nothing is
 *  asked; and last the item is marked as recorded in the inbox. Where that was stopped between any two, the same call
 *  again goes on. The commit that files it looks again whether it was set aside or filed meanwhile: of two members who
 *  file one item at once, however each states it, one files it and the other is answered that filing. An item already
 *  filed is answered as it was; one whose filing was taken back is filed again from its document (`fileToDocket` of
 *  `slice/docket`).
 *
 *  What is stated is of the case and the edition the item was sent about. One whose sender claims standing is filed by
 *  any member as a response from the subject or a holder; as anything else by an owner alone, the reason saying why the
 *  claim is not taken. One whose sender claims none, and that is refused as `filed_already`, is marked as recorded too,
 *  since its document is made by then and nobody could discard it: stated otherwise, as from somebody else, it is still
 *  filed, by `fileToDocket`. Who gave it is the member's to say, as of any upload (`recordGiver` of `intake/sources`);
 *  until they do, the filing says that a withdrawal couldn't be seen (`senderUntold`). Admitted to any member who holds
 *  contribute, whether or not they have joined the case's project. Rung: reasoned. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
// canon:rmtktn — The consequences of a change are written before the record of the change
export const fileSubmission: Op<
  {
    readonly item: string;
    readonly stated: AsData<Pick<FileStated, "evidence" | "letter" | "weighing">>;
    readonly states: AsData<FilingStated>;
  },
  Filed,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SubmissionUnknown
  | SubmissionStanding
  | SubmissionOther
  | OwnerDecides
  | NotFiled
  | Exclude<FileItemCode, ItemUnknown | ItemStanding | FileNotWaiting>,
  "authored"
> = fileSubmissionImpl;

/** The item claims no standing: any member discards it in the inbox. */
export type NoClaimMade = "no_claim_made";

/** Why something sent as the subject's, or a holder's, is not filed as a response: it is not from them; it is no
 *  response to the case; its file stayed behind when the team's copy was put back, so that it can be neither read nor
 *  filed, which is taken of such an item alone (`FileThere`), its sender being asked to send it again by the team's own
 *  means; or the same person sent the same before, and that is filed and not withdrawn by them. The
 *  same from somebody else, or sent again after a withdrawal, is a response of its own. That its sender took it back is
 *  no such reason (rule: what a sender takes back). */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type ClaimSetAsideFor = "not_from_them" | "no_response" | "file_stayed" | "sent_before";

/** The item's file didn't stay behind: it is read, and filed or set aside for what it is. */
export type FileThere = "file_there";

/** Takes an item that claims standing, why it is not a response of theirs, and a reason in the member's words, and
 *  marks it handled without filing it, unless it was filed meanwhile; the words sent stay in the inbox as every handled
 *  item's do. Admitted to an owner of the case's project, since a true response set aside would be one the docket owes
 *  and does not show. Rung: reasoned. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const setClaimAside: Op<
  { readonly item: string; readonly because: ClaimSetAsideFor; readonly reason: string },
  { readonly item: InboxId; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | SubmissionUnknown
  | NotAnOwner
  | NoClaimMade
  | SubmissionStanding
  | FileThere
  | TextMalformed,
  "authored"
> = setClaimAsideImpl;

/** Takes a case, a position (or `null`) and a limit, and answers the claims on it that owners set aside, newest first:
 *  the item, for what, why, `null` once that was expunged, by whom and when. It answers them in a team's copy put back
 *  too, where the item is locked or isn't held. Admitted to a member's session. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:xx89t3 — Every authored act is attributed
export const claimsSetAside: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<{
    readonly item: InboxId;
    readonly because: ClaimSetAsideFor;
    readonly reason: string | null;
    readonly by: Actor;
    readonly at: Instant;
  }>,
  ArgumentsMalformed | NotASession | CaseUnknown | PositionMalformed,
  "look"
> = claimsSetAsideImpl;

// ---- what the assistant may suggest ----

/** A document the assistant takes to be a response, a statement or a reaction to an edition: which, from whom, why it
 *  thinks so, for which it may give a text of nothing, and, for a reaction, a summary it drafted, or `null`. Whether it contests the case, whether it names a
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
/** Where a machine's own words stand in what it suggests (`FreeWords` of `kernel/work`): the name is what is suggested, and
 *  why, and a summary, stand beside it. Here the name counts so only of somebody that the case doesn't name (rule: whose
 *  words an AI's are). */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const RESPONSE_FREE_WORDS: FreeWords = RESPONSE_FREE_WORDSImpl;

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
 *  filed by it. It is judged as far as it can be before a member states anything (`judgeOutline` of `slice/docket`); by
 *  which arrival a response came is asked as a member takes it up, so one whose sender withdrew stands in the way of no
 *  suggestion. One made in a run over a hidden project is seen only by who sees that project. Admitted to the assistant
 *  and to a member's session. */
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
  | CopyNotFitting
  | TextMalformed,
  "propose"
> = suggestResponseImpl;

/** Takes what `kernel/work` asks of such a read, and answers the suggestions no member has decided on, or with `aside`
 *  those set aside, oldest first. By `about`, it answers those alone of a case of a project that is named and that the
 *  caller sees, or made in a run over such a hidden project. One whose document the caller may not see is left out, and
 *  so is one whose words were expunged, and one made of a letter's file that gave way since (rule: what an AI suggested
 *  of a letter's old file), and one that the caller isn't told of (rule: whose words an AI's are). A position that names
 *  such a one is refused as one never given. That one made in a run over a hidden project was set aside is told in that project alone,
 *  once it is taken up too. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export const openSuggestedResponses: Op<
  ProposalsAsked,
  readonly OpenProposal<ResponseSuggestion>[],
  ArgumentsMalformed,
  "look"
> = openSuggestedResponsesImpl;

/** No suggestion of that id waits to be taken up, or, for the act that sets one aside, is open; the caller may not see
 *  it, or isn't told of it (rule: whose words an AI's are); or an AI made it of a letter's file that gave way since
 *  (rule: what an AI suggested of a letter's old file). */
export type SuggestionUnknown = "suggestion_unknown";

/** What the member states is not of the document, the case or the edition suggested. */
export type SuggestionOther = "suggestion_other";

/** Takes a suggestion, set aside or not, how it is taken up, what the filing states in the member's own statement, and
 *  which arrival a response came by, `null` where the member wasn't asked, and files it, found by the assistant, in the
 *  commit in which the suggestion is taken up. It is judged by `foreseeFiling` of `slice/docket` before, and made by
 *  its `fileFor`. A member who takes up a response for somebody is told what its sender should have been told, by
 *  `subjectsOf`. A summary the machine drafted keeps its mark. Rung: reasoned. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3r4djs — How responses are found and placed after publication
// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
export const takeUpResponse: Op<
  Acceptance<ResponseSuggestion> & { readonly states: AsData<FilingStated>; readonly came: CameNamed | null },
  Filed,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | SuggestionOther | NotFiled,
  "authored"
> = takeUpResponseImpl;

/** Takes a suggestion and why, or `null`, and sets it aside: it is no longer open, and it is kept apart with who set it
 *  aside, when and why, until a member takes it up. Rung: reversible, by `takeUpResponse`. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setResponseAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | TextMalformed,
  "authored"
> = setResponseAsideImpl;

// ---- what members are told ----

/** What an item about something sent to a docket says: that a response waits that says it is the subject's or a
 *  holder's; or that another's does. */
export type SubmissionWaitsCode = "claimed_response_waits" | "submission_waits";

/** The kind of item this package puts before members, for the composition root to bind to the catalog: a To-do for each
 *  thing sent that waits, to the owners of the case's project as they stand when it is read, and seen by them alone;
 *  any member who holds contribute may file it all the same. It leaves by `fileSubmission`, `setClaimAside` or the
 *  inbox's `discardItems`. What the public docket owes, a filing that waits
 *  for an owner among it, `slice/docket-signing` raises. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const DOCKET_ITEMS: readonly [ItemKind<SubmissionWaitsCode>] = DOCKET_ITEMSImpl;

// ---- removing what may not be held ----

/** Something held here that may be expunged: a suggestion, with the summary the assistant drafted and why it was set
 *  aside; or why a claim was set aside (`setClaimAside`), by its inbox item. What was sent is `intake/inbox`'s to
 *  expunge, and what a filing states `slice/docket`'s. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DocketInboxPlace =
  { readonly at: "suggestion"; readonly suggestion: string } | { readonly at: "claim"; readonly item: string };

/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, why, by
 *  whom and when; the reason stays, so it repeats nothing of what goes, and one that begins with a web address is
 *  refused (`TextMalformed`). A claim stays set aside, and a suggestion as it
 *  stood. A suggestion that was taken up goes with the words of its filing (`expungeFromDocket` of `slice/docket`), and
 *  by itself here. Why a claim was set aside goes though its item is locked, expunged or not held here
 *  (`claimsSetAside`), and `nothing_there` is said of one only where no such reason is held. On the confidential
 *  ground it is refused where a litigation hold covers what is named and everybody who sees that may see what the hold is
 *  on, or where the holds can't be read. Anything else goes out of sight at once, and while any hold stands in the team a
 *  locked copy stays: of what an AI wrote and no member made theirs too, and of why that was set aside. On the other
 *  three grounds all of it goes for good. Where the caller isn't told all that an AI wrote, what they are told goes, and
 *  the suggestion is there for nobody any more; the rest goes by the answer for the whole team, and that it does is told
 *  to nobody who isn't told the words. So does what of a suggestion doesn't go with the words of its filing. All that is named is judged before anything goes. What is
 *  of several documents, or a claim beside a suggestion, then goes one after another, since a hold is asked of each
 *  alone: once the first is gone the act stands, and what a stop, or a hold placed since, left of it goes later, on
 *  the same ground and in the same name, by the consumer. Admitted to a session of a member who holds contribute and
 *  may see what is named, and is told of it. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const expungeFromDocketInbox: Op<
  {
    readonly places: readonly DocketInboxPlace[];
    readonly ground: AsData<ExpungeGround>;
    readonly reason: string;
  },
  { readonly at: Instant },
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
> = expungeFromDocketInboxImpl;

// ---- for the packages above ----

/** A position in the feed of what was expunged here under a litigation hold. Positions only increase. */
export type DocketInboxPosition = Branded<number, "DocketInboxPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: the
 *  suggestion, or the item whose claim was set aside; the case's project; what the hold was asked of (`over`), by which
 *  its placers are found, `null` for the whole store; the ground, by whom and when. A suggestion that went with its
 *  filing is told by `docketExpungedUnderHold` of `slice/docket` alone. One is told of again each time that more of its
 *  words went, as where first what an AI had written of a letter's old file did, and later why a member had set it aside.
 *  Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const docketInboxExpungedUnderHold: (
  docketInbox: DocketInbox,
  after: DocketInboxPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: DocketInboxPosition;
    readonly what: { readonly suggestion: WorkProposalId } | { readonly claim: InboxId };
    readonly project: Id<string>;
    readonly over: Id<string> | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: DocketInboxPosition | null;
} = docketInboxExpungedUnderHoldImpl;
