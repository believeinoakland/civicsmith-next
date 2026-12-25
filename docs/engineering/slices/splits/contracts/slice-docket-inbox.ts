// The contract of `slice/docket-inbox`: what waits before anything is filed on a published case. Here people outside
// the team send their responses to a case, and take them back, and here is kept what the assistant takes to be a
// response, each until a member acts on it. Nothing here is on the docket, public or the team's, and nothing here is
// evidence.
//
// What is sent lies in `intake/inbox`, as items of the three kinds this package owns, and with each item who its
// sender says they are and by what name: this package holds no second copy of either. Why an owner set a claim aside
// is kept here, and so are suggestions. A filing is `slice/docket`'s, beneath this package: each act here that makes
// one has it judged there (`foreseeFiling`) and made there (`fileFor`), in the transaction in which this package keeps
// its own part, and writes nothing of a filing itself. What an owner signs is `slice/docket-signing`'s, of which this
// package knows nothing.
//
// It lives in the meaning scope. What was sent to a docket is seen by every member, in the inbox; a suggestion by
// whoever may see its document, and one made in a run over a hidden project by who sees that project alone.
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
// Rule: what a sender takes back. Whoever sent something here takes it back by its receipt, and a member says it for
// one who told the team in any other way (`takeBackSubmission`). That waits as an item of its own. From its commit
// until a member settles it, nothing filed of what was sent may be listed, nor as a receipt (`registerTakingsBack` of
// `slice/docket`); what is listed already stays.
//
// | What was sent | What a member does |
// |---|---|
// | one that claims standing, and waits | files it all the same, so that the docket says that one was withdrawn; then as the next row |
// | one that was filed | says who gave it, and records that they withdrew it as of when they said so (`recordGiver` and `recordWithdrawal` of `intake/sources`). The first is for whoever made its document, and once they have left the team for any member; meanwhile it is held |
// | one that claims none, and waits | files it or discards it: the docket says nothing of it |
//
// Then `settleTakingBack` ends it. A taking back that came as a knock is known to nothing here until a member says it
// so.
//
// Rule: what a refusal tells. Beyond its code each says what it concerns, and nothing that the caller may not see: the
// item, the document, the suggestion and the filing by their ids; and as facts (`RefusalFact` of `kernel/ops`) which
// field of what was given is wrong (`field`), a text's length and its bound where it is too long (`size`, `bound`),
// and which bound was reached. What a package beneath told of its own refusal is passed on whole.

import type { Capturing, WordsMalformed } from "@civicsmith/intake-capture";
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
import type {
  CameNamed,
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

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables and its dependencies. It
 *  has no id kind of its own. Claims set aside are only added to and are exported, in a team's copy of either kind; the
 *  session that delivered an act travels for administrators only; suggestions no member has decided on never travel.
 *  None of its tables is a source's: what a sender gave lies in `intake/inbox`, whose tables leave as it says. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope>;

/** What the package's rows name, for an export: documents, cases and inbox items by their ids, and no file of its own.
 *  */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const DOCKET_INBOX_READINGS: OwnerReadings;

/** The handle of this package, given by the composition root to the packages above. */
export type DocketInbox = Branded<object, "DocketInbox">;

/** What the package is given at startup: its store handle; its holds on ops, the scheduler, work, bound with
 *  `RESPONSE_WORK`, and items, bound with `DOCKET_ITEMS`; the handles of the inbox, of capture and withholding, by
 *  which it knows a document held and one expunged, of the published editions, of the public docket, for the standing
 *  given on it, and of the docket; authority's readers of who holds contribute, who owns a project and whether one is
 *  hidden; the kinds of lawful demand; the clock; and randomness. */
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
  readonly contribute: ContributeReader;
  readonly owners: ProjectReader;
  readonly hidden: HiddenReader;
  readonly demandKinds: DemandKindReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what the package is given; binds its three kinds of inbox item; registers its producer of items and its
 *  consumer, and with the docket what is called as a filing is expunged (`registerFilingExpunged`), which gives up the
 *  suggestion that filing was taken up from, and what tells that a sender takes back what they sent
 *  (`registerTakingsBack`); provides every op below; and returns the handle, or refuses. Called once by the composition
 *  root, at startup, after `slice/docket` has started.
 *
 *  **Inbox kinds.** `docket_response` is what someone sends who says they are the subject, or hold the subject's
 *  rights, `docket_submission` what anyone else sends, and `docket_taking_back` that a sender takes one of these back.
 *  All are seen by every member, and the `seen` of each says so of a member who is away too, whose part of a team's
 *  copy is made, as in a session of theirs. A member may discard the second there (`discardItems` of `intake/inbox`),
 *  and never the first, since each response of the subject's has to be listed: it ends by `fileSubmission`, which files
 *  it as theirs for any member and as anything else for an owner alone, or by `setClaimAside`, an owner's act. Nor the
 *  third, which ends by `settleTakingBack`.
 *
 *  **Who may call.** Every look admits a member's session, and those that say so the assistant; every authored op
 *  admits a session of a member who holds contribute, or, where it says so, of an owner of the case's project alone,
 *  and never an administrator in an owner's place. `docketDoor`, `sendToDocket` and `takeBackSubmission` admit a caller
 *  with no credential, and nothing else here does.
 *
 *  **Consumer.** `docket-expunged` expunges what was suggested of a document that `intake/withholding` expunged, taken
 *  up or not, on the same ground and by the same member; one that a litigation hold stops it tries again. What a filing
 *  states stays the members' to expunge (`expungeFromDocket` of `slice/docket`). It takes a bounded batch a firing,
 *  keeps its own position, does its work before it marks it done, may run twice or be stopped at any instant, and wants
 *  no wake with nothing to do. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export declare const startDocketInbox: (
  start: DocketInboxStart,
) => Outcome<
  DocketInbox,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

// ---- who has standing, and what they are told ----

/** What whoever gives a response to a published case is told before they give it, each a fact of how a docket works:
 *  - `subject_is_listed`: a response from the subject, or from someone given the subject's rights, is listed;
 *  - `withdrawal_is_told`: if whoever sent such a response takes it back before it is listed, the docket still says
 *    that a response came and was withdrawn, and on which day, without their name or anything of its text; but where
 *    the case names one subject and nobody was granted standing, whoever reads that can tell whose it was;
 *  - `stays_listed`: whatever is listed stays, though its sender takes it back. */
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:f5684r — A consent covers one entry for one audience
export type ResponseTold = "subject_is_listed" | "withdrawal_is_told" | "stays_listed";

/** Takes a published case and an edition, and answers whom it names that a response can be from as its subject
 *  (`subjectsNamed` of `slice/docket`), as a help to who files. With it comes what whoever gives a response is told
 *  before they give it: `docketDoor` tells a sender so, and a member who files a response for somebody learns it here,
 *  so as to tell them. Admitted to a member's session and to the assistant. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
export declare const subjectsOf: Op<
  { readonly case: string; readonly edition: number },
  { readonly subjects: readonly string[]; readonly told: readonly ResponseTold[] },
  ArgumentsMalformed | CaseUnknown | EditionUnknown,
  "look"
>;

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
 *  what an entry that a court order withholds gave; what one it withholds ended is ended (`endOfGrant` of
 *  `slice/public-docket`). */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export declare const standingOf: Op<
  { readonly case: string; readonly after: string | null; readonly limit: number },
  DocketPageOf<StandingGiven>,
  ArgumentsMalformed | CaseUnknown | PositionMalformed,
  "look"
>;

// ---- what somebody outside sends ----

/** Who a sender says they are: the subject the case names; someone the team gave the subject's rights; or anyone else.
 *  It is a claim, and nothing is decided by it but which acts on what they sent are an owner's alone (`OwnerDecides` of
 *  `slice/docket`). */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
export type SenderClaims = "subject" | "holder" | "other";

/** The bounds on what is sent to dockets, counted apart from knocks and for each of the three kinds apart: 5 from one
 *  sender, to whichever case, and 60 in all to one case, in any 60 minutes. So a flood on one docket closes no other.
 *  */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export declare const SUBMISSION_BOUNDS: ArrivalBounds;

/** The largest file sent here: 8 MiB. */
export declare const SUBMISSION_BYTES_MAX: 8_388_608;

/** What a sender is told before they send, each a fact of how a docket works. The first of them, `ResponseTold`,
 *  members are told too: that a response of the subject's is listed; that, taken back before then, it is still said to
 *  have been withdrawn, and when; and that, once listed, it stays. The others:
 *  - `receipt_takes_back`: they take it back by the receipt they are given, so they keep it;
 *  - `listed_whole`: a response is public whole, under the name they give, or not on the docket at all; nothing is
 *    listed in confidence, and nobody shortens it;
 *  - `team_decides`: any other is listed only if the team chooses;
 *  - `only_you_redact`: only they may leave anything out, and the team may decline what comes with parts blacked out;
 *  - `private_person`: a reply that names a private person is listed as received, with its date, the name they give for
 *    themselves and the reason, and without its text; and may be sent again without the private person's name;
 *  - `home_details`: their own home address in what they send is public with it. One that gives anyone else's home
 *    address, or any person's telephone number, their own too, is listed as received in the same way, and may be sent
 *    again without it;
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
export type SenderTold =
  | ResponseTold
  | "receipt_takes_back"
  | "listed_whole"
  | "team_decides"
  | "only_you_redact"
  | "private_person"
  | "home_details"
  | "photo_details"
  | "contact_stays"
  | "not_evidence";

/** Takes a published case, and answers what someone about to respond needs: its editions, those withdrawn, withheld by
 *  an order or deleted included; who the newest one names, by `subjectsNamed` of `slice/docket`; what they are told;
 *  the largest file; and the bounds, for one who claims standing and for one who claims none, each with whether it is
 *  in effect for them now. Admitted to a caller with no credential, and to a member's session. It counts as nothing
 *  sent. */
// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
// canon:qvby4n — Whoever sends a response is told first that it will be listed, and that taking it back is told of too
export declare const docketDoor: Op<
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
>;

/** Takes a published case and the edition responded to, who the sender says they are, the name their response is to be
 *  listed under, what they hand over, a file or words, which are kept as a plain text file, and a contact or `null`;
 *  and keeps it in the inbox, answering its receipt. It is material and no act: nothing of it is on the docket, public
 *  or the team's, until a member files it. The name is kept with the item as the sender's own words, and the claim as a
 *  claim in what the item is about: neither is record state. Admitted to a caller with no credential, and to a member's
 *  session. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:y34vs4 — Only an authenticated member's act writes record state
export declare const sendToDocket: Op<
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
>;

/** No item of the docket's kinds has that id. */
export type SubmissionUnknown = "submission_unknown";

/** Takes the receipt of something sent to a docket, what its sender says of taking it back, and a contact or `null`;
 *  and keeps in the inbox that they take it back, answering when. From that commit nothing filed of it is listed until
 *  a member settles it (rule: what a sender takes back), so it is held to no more than the receipt, an id that only its
 *  sender and the members were ever given. It is material and no act: the withdrawal is a member's to record. It is
 *  taken whatever became of what was sent, and tells nothing of that. Said again while the first waits, it answers the
 *  first. Admitted to a caller with no credential, and to a session of a member who holds contribute, for a sender who
 *  told the team otherwise: their words then say how. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:y34vs4 — Only an authenticated member's act writes record state
export declare const takeBackSubmission: Op<
  { readonly receipt: string; readonly words: string; readonly contact: string | null },
  { readonly item: InboxId; readonly received: Instant },
  | ArgumentsMalformed
  | CapabilityMissing
  | SubmissionUnknown
  | KnockEmpty
  | KnockTooLarge
  | WordsMalformed
  | BoundReached
  | FilesUnavailable,
  "authored"
>;

/** What is taken back claims standing and still waits, or was filed as a response and no withdrawal of it is recorded.
 *  One set aside, discarded or expunged is neither. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export type StillToRecord = "still_to_record";

/** Takes an item by which a sender takes something back, and a reason, and marks it handled, once what it asks is done;
 *  of what no longer waits and was not filed as a response, that it is done is the member's word. From then on whether
 *  the response was withdrawn goes by what is recorded alone. Admitted to a session of a member who holds contribute.
 *  Rung: reasoned. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export declare const settleTakingBack: Op<
  { readonly item: string; readonly reason: string },
  { readonly item: InboxId; readonly at: Instant },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SubmissionUnknown
  | SubmissionStanding
  | StillToRecord
  | TextMalformed,
  "authored"
>;

/** The item was filed, found to be filed already, set aside, settled, discarded or expunged, or is filed on a document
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
export declare const fileSubmission: Op<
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
>;

/** The item claims no standing: any member discards it in the inbox. */
export type NoClaimMade = "no_claim_made";

/** Why something sent as the subject's, or a holder's, is not filed as a response: it is not from them; it is no
 *  response to the case; its file stayed behind when the team's copy was put back, so that it can be neither read nor
 *  filed, which is taken of such an item alone (`FileThere`), its sender being asked to send it again by the team's own
 *  means; or the same person sent the same before, and that is filed, neither taken back nor withdrawn by them. The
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
export declare const setClaimAside: Op<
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
>;

/** Takes a case, a position (or `null`) and a limit, and answers the claims on it that owners set aside, newest first:
 *  the item, for what, why, `null` once that was expunged, by whom and when. It answers them in a team's copy put back
 *  too, where the item is locked or isn't held. Admitted to a member's session. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:xx89t3 — Every authored act is attributed
export declare const claimsSetAside: Op<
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
>;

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
export declare const RESPONSE_WORK: WorkKind<{ readonly case: string }, ResponseSuggestion>;

/** Takes a case, and asks for responses to it to be looked for: the request goes to the member, who may do it or hand
 *  it to the assistant by starting a run. Rung: reversible. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export declare const askForResponses: Op<
  { readonly case: string },
  { readonly request: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | CaseUnknown | ForeignCode,
  "authored"
>;

/** Takes a suggestion and holds it, labeled the machine's where the assistant sent it, until a member acts. Nothing is
 *  filed by it. It is judged as far as it can be before a member states anything (`judgeOutline` of `slice/docket`); by
 *  which arrival a response came is asked as a member takes it up, so one whose sender withdrew stands in the way of no
 *  suggestion. One made in a run over a hidden project is seen only by who sees that project. Admitted to the assistant
 *  and to a member's session. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:3r4djs — How responses are found and placed after publication
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export declare const suggestResponse: Op<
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
>;

/** Takes what `kernel/work` asks of such a read, and answers the suggestions no member has decided on, oldest first.
 *  One whose document the caller may not see is left out. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
export declare const openSuggestedResponses: Op<
  OpenProposalsAsked,
  readonly OpenProposal<ResponseSuggestion>[],
  ArgumentsMalformed,
  "look"
>;

/** No open suggestion has that id, or the caller may not see it. */
export type SuggestionUnknown = "suggestion_unknown";

/** What the member states is not of the document, the case or the edition suggested. */
export type SuggestionOther = "suggestion_other";

/** Takes a suggestion, how it is taken up, what the filing states in the member's own statement, and which arrival a
 *  response came by, `null` where the member wasn't asked, and files it, found by the assistant, in the commit in which
 *  the suggestion is taken up. It is judged by `foreseeFiling` of `slice/docket` before, and made by its `fileFor`. A
 *  member who takes up a response for somebody is told what its sender should have been told, by `subjectsOf`. A
 *  summary the machine drafted keeps its mark. Rung: reasoned. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3r4djs — How responses are found and placed after publication
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
export declare const takeUpResponse: Op<
  Acceptance<ResponseSuggestion> & { readonly states: AsData<FilingStated>; readonly came: CameNamed | null },
  Filed,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | SuggestionOther | NotFiled,
  "authored"
>;

/** Takes a suggestion and why, or `null`, and sets it aside for good. Rung: terminal. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export declare const setResponseAside: Op<
  SettingAside,
  ProposalSetAside,
  ArgumentsMalformed | NotASession | CapabilityMissing | SuggestionUnknown | TextMalformed,
  "authored"
>;

// ---- what members are told ----

/** What an item about something sent to a docket says: that a response waits that says it is the subject's or a
 *  holder's; that another's does; or that a sender takes one back. */
export type SubmissionWaitsCode = "claimed_response_waits" | "submission_waits" | "taking_back_waits";

/** The kind of item this package puts before members, for the composition root to bind to the catalog: a To-do for each
 *  thing sent that waits, to the owners of the case's project as they stand when it is read, and seen by them alone;
 *  any member who holds contribute may file it all the same. One of a taking back goes also to the member who made the
 *  document of what was sent, who alone can say who gave it while they are on the team. It leaves by `fileSubmission`,
 *  `setClaimAside`, `settleTakingBack` or the inbox's `discardItems`. What the public docket owes, a filing that waits
 *  for an owner among it, `slice/docket-signing` raises. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const DOCKET_ITEMS: readonly [ItemKind<SubmissionWaitsCode>];

// ---- removing what may not be held ----

/** Something held here that may be expunged: a suggestion, with the summary the assistant drafted and why it was set
 *  aside; or why a claim was set aside (`setClaimAside`), by its inbox item. What was sent is `intake/inbox`'s to
 *  expunge, and what a filing states `slice/docket`'s. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export type DocketInboxPlace =
  { readonly at: "suggestion"; readonly suggestion: string } | { readonly at: "claim"; readonly item: string };

/** Takes what is to go, the ground and why, and removes it for good, leaving that it was done, on what ground, why, by
 *  whom and when; the reason stays, so it repeats nothing of what goes. A claim stays set aside, and a suggestion as it
 *  stood. A suggestion that was taken up goes with the words of its filing (`expungeFromDocket` of `slice/docket`), and
 *  by itself here. Why a claim was set aside goes though its item is locked, expunged or not held here
 *  (`claimsSetAside`), and `nothing_there` is said of one only where no such reason is held. Under a litigation hold
 *  the confidential ground waits, and the other three go on. Admitted to a session of a member who holds contribute and
 *  may see what is named. It asks for the member's password. Rung: terminal, and never undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export declare const expungeFromDocketInbox: Op<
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
>;

// ---- for the packages above ----

/** A position in the feed of what was expunged here under a litigation hold. Positions only increase. */
export type DocketInboxPosition = Branded<number, "DocketInboxPosition">;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns what was expunged here
 *  while a litigation hold covered it or could not be asked, in order, for the package that keeps the holds: the
 *  suggestion, or the item whose claim was set aside; the case's project; what the hold was asked of (`over`), by which
 *  its placers are found, `null` for the whole store; the ground, by whom and when. A suggestion that went with its
 *  filing is told by `docketExpungedUnderHold` of `slice/docket` alone. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export declare const docketInboxExpungedUnderHold: (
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
};
