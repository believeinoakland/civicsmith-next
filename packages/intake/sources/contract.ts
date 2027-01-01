// The contract of `intake/sources`: who a source is, what they consent to and what may be told of them. These are the
// most dangerous facts a team holds. So every op here admits a member's own session alone, but for the one a person
// with no account reaches (`answerAsSource`); no op admits the assistant or the operator's token; of what other
// packages call only `restsOf`, `officeGiven`, `withdrawnOf` and `isShownGenuine`, which tell of no source, do; no read
// tells a detail of a source beside other things, but only by itself, to the members named for it, each time written
// down, unless consent or the public record opens it; and what is refused never says why where that would tell of a
// source. It lives in the corpus, in tables no other package reads.
//
// What a source handed in, that they exist, their pseudonym and their secret are `intake/inbox`'s, beneath this
// package: each is asked there at every use and none is kept here. An answer they gave by their secret waits there, and
// is in their history here once a member has recorded it.

// Rule: a copy put back. What is held of a source leaves the team in a complete copy alone, and there only locked
// (`LeavesLocked` of `kernel/store`), and comes back member by member, as each opens their part
// (`intake/source-parts`). Until then, and always after a reduced copy, none of the sources, entries, consents,
// withdrawals and statements of who gave what that there were is here, and nothing says that there were any.
// `intake/capture`'s arrivals are there, under the names they had. So each that a person gave, a knock pulled from the
// inbox too, reads as `unstated` until a member states who gave it anew (`recordGiver`) or a part that says it is
// opened, whatever its receipt says an office or nobody gave, since that may have been put right. A package that kept there that something was withdrawn may not take `none` or `unstated` as its having ended.
// Paid marks travel in every copy; so does that a document was shown genuine, by what, by whom and when. The words
// that say how leave locked too, in the part of each member who may see the document.
//
// What is put back is seen by nobody who couldn't have seen it where it came from: while that rests on something still
// closed, only by those who recorded it or are named to read it. What was expunged here, or cut back for a paid result,
// stays so, whichever part is opened later (rule "a copy put back" of `intake/inbox`).
//
// What it says against showing a source counts at once. A consent or a public citation counts as far as it did where it
// came from: each part says of each whether it opened its detail when the parts were made, judged on everything held,
// seen by the part's member or not, and with no withdrawal waiting. So what spoke against it counts though it is still
// closed, or stayed out. One that opened nothing then, or that came through a later copy in a part still closed, opens
// nothing until a member records it here anew.

// Rule: a consent in doubt. An opened part can hold a withdrawal nobody here knew of, though a consent was recorded
// here meanwhile. The withdrawal governs by its own day; and each consent it would have ended had it come later,
// whichever day either has, is in doubt against it until a member says which holds (`settleConsent`). What it reaches
// is a consent of its source, as `ConsentEntry` says; and, of another source, each that a name or the pseudonym be
// shown, where the two are the `same` (`Sender` of `intake/inbox`), or the part says that its source gave an arrival
// whose giver was stated here meanwhile, and it is of everything, of a name or of the pseudonym. A withdrawal that
// waited in the part reaches the same, from when it is recorded; until then it holds publication as every waiting one
// does. Whoever sees the consent is asked, whether or not they see the withdrawal, since else nobody might be. How a
// consent stands:
//
// | It stands so | From | Shows its detail | Until |
// |---|---|---|---|
// | it holds | it was given, and no withdrawal at that instant or later | yes | a withdrawal is given at that instant or later: ended; or one comes to light: in doubt |
// | put back | it came with a part | as it did in the team it came from (rule: a copy put back) | as one that holds, by its day |
// | in doubt | a withdrawal that came to light reaches it, and nobody has said which holds | no | a member says that the consent holds: it holds as though given after that withdrawal; or that the withdrawal does: ended |
// | ended | a withdrawal was given at its instant or later, or was said to hold against it | no | never: the source consents anew |
//
// One reached by several withdrawals is in doubt until it was said to hold against each. One recorded once a withdrawal
// has come to light is in no doubt against it. Where two turn out to be the `same` only later, as their secret comes
// again, what the one had withdrawn reaches the other's from the next run of `sources-tell` (`startSources`). Of an arrival whose giver was stated here meanwhile and whom a part says
// to be another source, `withdrawnOf` counts what either withdrew, and `sameGiver` either as its giver, until a member
// states its giver again.

import type {
  ArrivalId,
  CapturePage,
  Capturing,
  DocumentUnknown,
  InformationId,
  NotTheCapturer,
  PaidReader,
  PositionMalformed,
  RegistrationRefused,
  WordsMalformed,
} from "@civicsmith/intake-capture";
import type {
  ActiveMember,
  Audience,
  BoundReached,
  ConsentTo,
  Detail,
  EntryId,
  Inbox,
  InboxId,
  InboxKindTaken,
  ItemStanding,
  ItemUnknown,
  Pseudonym,
  Removed,
  SourceExpunged,
  SourceFeedPosition,
  SourceId,
} from "@civicsmith/intake-inbox";
import type {
  AddressKept,
  AddressNotCut,
  DemandKindUnlisted,
  KnownDemand,
  WithholdingActs,
} from "@civicsmith/intake-withholding";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { CallContext, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { GivenAs, Provenance } from "@civicsmith/kernel-provenance";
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
} from "@civicsmith/kernel-store";
import {
  arrivalsGiven as arrivalsGivenImpl,
  daysGiven as daysGivenImpl,
  withdrawnOf as withdrawnOfImpl,
} from "./src/arrivals.ts";
import {
  addressTold as addressToldImpl,
  attributionOf as attributionOfImpl,
  isSourceUnnamed as isSourceUnnamedImpl,
  mayTellHanded as mayTellHandedImpl,
  officeGiven as officeGivenImpl,
  restsOf as restsOfImpl,
  sameGiver as sameGiverImpl,
  withdrawalsWaiting as withdrawalsWaitingImpl,
} from "./src/attribution.ts";
import {
  answerAsSource as answerAsSourceImpl,
  askConsent as askConsentImpl,
  consents as consentsImpl,
  detailReads as detailReadsImpl,
  expungeDetail as expungeDetailImpl,
  givenBy as givenByImpl,
  giversStated as giversStatedImpl,
  markPaidResult as markPaidResultImpl,
  mayBeShown as mayBeShownImpl,
  paidMarks as paidMarksImpl,
  readConsentEvidence as readConsentEvidenceImpl,
  readDetail as readDetailImpl,
  recordAnswer as recordAnswerImpl,
  recordConsent as recordConsentImpl,
  recordDisclosure as recordDisclosureImpl,
  recordGiver as recordGiverImpl,
  recordShownGenuine as recordShownGenuineImpl,
  recordWithdrawal as recordWithdrawalImpl,
  SOURCES_PACKAGE as SOURCES_PACKAGEImpl,
  sayKnowsSource as sayKnowsSourceImpl,
  settleConsent as settleConsentImpl,
  shownGenuineStated as shownGenuineStatedImpl,
  source as sourceImpl,
  sourcesOf as sourcesOfImpl,
} from "./src/declare.ts";
import { DETAIL_MAX as DETAIL_MAXImpl } from "./src/disclose.ts";
import { isShownGenuine as isShownGenuineImpl } from "./src/genuine.ts";
import { giveOffice as giveOfficeImpl } from "./src/givers.ts";
import { sourcesLocked as sourcesLockedImpl } from "./src/locked.ts";
import { WITHDRAWAL_ITEMS as WITHDRAWAL_ITEMSImpl } from "./src/notices.ts";
import { paidReader as paidReaderImpl, SERVICE_MAX as SERVICE_MAXImpl } from "./src/paid.ts";
import { SOURCES_READINGS as SOURCES_READINGSImpl } from "./src/readings.ts";
import { detailsExpungedUnderHold as detailsExpungedUnderHoldImpl } from "./src/removing.ts";
import { startSources as startSourcesImpl } from "./src/start.ts";
import { attributionsChanged as attributionsChangedImpl } from "./src/telling.ts";
import { sourceReader as sourceReaderImpl } from "./src/view.ts";

// ---- binding ----

/** What this package declares to the store, to ops, to the record and to the scheduler: its name, the corpus, its
 *  tables, no id kind and its dependencies. Every table is exempt from purge. What is held of a source, and the
 *  words that show a document genuine with why a member said so, leave locked (rule: a copy put back), and
 *  `kernel/store` keeps back the mark of what was expunged there. Paid marks travel in every copy, and so do that a
 *  document was shown genuine, by what, by whom and when, what each document was made from and since when each
 *  Civicsmith held the record. What is still to be told, the addresses cut back and the places read to never leave. */
// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const SOURCES_PACKAGE: PackageDeclaration<CorpusScope> = SOURCES_PACKAGEImpl;

/** What this package's rows name, for an export, stated for each table whose rows travel: no history, file or text. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SOURCES_READINGS: OwnerReadings = SOURCES_READINGSImpl;

/** Sources' handle, given by the composition root to the packages that depend on sources. */
export type Sources = Branded<object, "Sources">;

/** Answers the local day of an instant where the team is, `YYYY-MM-DD`, by UTC while the team has stated no time
 *  zone. */
export type LocalDayReader = (at: Instant) => string;

/** What sources is given at startup: its store handle; the handle of `intake/inbox`, by which it alone takes and
 *  records a source's answers; its holds on ops, the record, the scheduler and the catalog of what is put before
 *  members, bound with `WITHDRAWAL_ITEMS`; the handles of `kernel/provenance`, `intake/capture` and
 *  `intake/withholding`; the readers of the contribute capability and of active members; whether an active jurisdiction
 *  profile lists a kind of lawful demand; the team's local day of an instant; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type SourcesStart = {
  readonly store: PackageStore;
  readonly inbox: Inbox;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly provenance: Provenance;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly capturing: Capturing;
  readonly withholding: WithholdingActs;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMember;
  readonly demandKnown: KnownDemand;
  readonly localDay: LocalDayReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** Takes what sources is given; binds the kind `answer` of `intake/inbox` (`bindAnswers`), whose items it says are seen
 *  by whoever sees their source and, where one is about an entry, the entry; registers with capture the reader of paid
 *  marks (`paidReader`); registers the consumer `sources-tell` and the producers of `WITHDRAWAL_ITEMS`; provides every
 *  op below; and returns the handle, or refuses, naming the package that refused a registration and carrying its code.
 *  Called once by the composition root, at startup, after `startInbox` of `intake/inbox`.
 *
 *  `sources-tell` follows what changed in the inbox (`itemsChanged` of `intake/inbox`), and has that said by
 *  `attributionsChanged`; puts in doubt what is reached where two turned out to be the `same` (rule: a consent in
 *  doubt); lets go a sender with no secret of whom no item is left, once nothing is held of them here
 *  but, it may be, who says they know them (`releaseSender` of `intake/inbox`); flags what cites a source's documents
 *  for re-evaluation (`SourceRung`); keeps what each document was made from, by which that is known once one between
 *  them is expunged; and, of a document that is gone (`documentsGone` of `intake/withholding`), removes all that was
 *  said to show it genuine. It re-derives what is due from what is held, may run twice or be stopped at any instant,
 *  and does what has waited longest first. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export const startSources: (
  start: SourcesStart,
) => Outcome<
  Sources,
  InboxKindTaken | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSourcesImpl;

/** Takes the handle, and returns what this package offers of its tables that leave locked (rule: a copy put back), for
 *  the composition root to register with `intake/source-parts` after that of `intake/inbox`. A member's part holds of
 *  each source they may see what `source`, `consents`, `giversStated` and `detailReads` would answer them in a session
 *  of their own, with what only readers are told where they are one, their own word on whether they know the source,
 *  and each question put to the source (`askConsent`) about what they see; the words of each statement of what shows a
 *  document genuine that they may see; who gave a document since expunged, not who said so or why; and not that anything
 *  was left out, but, by a mark that names nothing, that a detail not only its readers saw was expunged. It is asked with
 *  the context of a member who is away. What two parts hold of one thing is put back as both say it together, but for
 *  what was expunged or cut back here. A statement of who gave an arrival governs by when it was made, one made here
 *  meanwhile among them; but a knock's sender is its giver for good, whatever was stated here meanwhile. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const sourcesLocked: (sources: Sources) => OwnerGiven<CallContext> = sourcesLockedImpl;

// ---- a source ----

/** The source is not held, or the call may not see it; the two answer alike. A member sees a source while they may see
 *  something it gave, in the inbox or in the record, or are named to read a detail of it, or recorded something of it
 *  themselves. What was limited to projects after it came in is something they may see no longer, unless they see one
 *  of those projects. What is no longer held counts as seen by whoever could see it last. To see a redacted copy, or a
 *  file cut from an archive, is not to see what it came from, nor the source of that. An administrator sees no more
 *  than any member does. To see a source is not to see its history: each entry has a sight of its own
 *  (`SourceEntry`). */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:m3nb22 — A count is a disclosure
export type SourceUnknown = "source_unknown";

/** How far a source is known, from the entries the call sees and as they stand to it: `unknown`; `same_knocker`, a
 *  secret by which they are known again came with more than one item the call may see;
 *  `partly_known`, something about them, or a name that one member alone knows; `known_to_team`, a name the team knows;
 *  `publicly_known`, a name the public knows. A hostile claim raises none, and no rung says that a detail is stored.
 *
 *  Where a member's act makes a source better or less well known, or states that a source of whom something is known
 *  gave a document (`recordGiver`), each finding or fact that cites a document this touches is flagged for
 *  re-evaluation, whoever may see that document, naming the document and never the source. That is judged on every
 *  entry, seen or not. No grade changes by it. */
// canon:k6sc1p — A source's identity is a ladder
// canon:srvcd5 — The three ladders members see, and a closed project's
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export type SourceRung = "unknown" | "same_knocker" | "partly_known" | "known_to_team" | "publicly_known";

/** One entry of a source's history, short of what only its readers are told: when and by whom it was recorded; what
 *  kind of thing was revealed; how, and to whom it is known; whether the detail itself is held, or is known and was not
 *  stored, or was expunged, with that (`expunged`, `null` for none); whether it is confirmed, which a hostile claim
 *  never is, and which an entry confirming one is while the source's consent to that stands; who may read the detail
 *  and its evidence, and whether the caller may; the entry it takes the place of or the claim it confirms, and the
 *  latest that took its place, `null` for none; and the audiences a consent stands for now. That a source is linked
 *  with another is told here; with which is a detail like any other (`readDetail`).
 *
 *  An entry is seen by the member who recorded it, by its readers, and by whoever may see everything the source had
 *  given that its recorder could see then, where they could see any of it: as each thing given is seen now, so that an
 *  entry follows its material when that is limited, shared with more projects or opened to the team afterward. So what was learned from material
 *  limited to projects stays with those who may see that material, though the source knocks again or is named as the
 *  giver of an open document; and what was learned from open material is not hidden by material its recorder never saw.
 *  A mistake is seen by whoever sees the entry it is about. A link is absent for whoever may not see the other source,
 *  whatever else they are.
 *
 *  An entry the call does not see is absent, and nothing here tells of it: what refers to it reads `null`, and the
 *  entry it took the place of stands, to that call, as though nothing had. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export type SourceEntry = {
  readonly entry: EntryId;
  readonly at: Instant;
  readonly by: Actor;
  readonly revealed:
    | { readonly kind: "name" }
    | { readonly kind: "attribute"; readonly attribute: SourceAttribute }
    | { readonly kind: "link" }
    | { readonly kind: "mistaken" };
  readonly how: Revealing["how"];
  readonly knownTo: "member" | Audience;
  readonly detail: "held" | "not_stored" | "expunged" | "none";
  readonly expunged: Removed | null;
  readonly confirmed: boolean;
  readonly readers: readonly Actor[];
  readonly mayRead: boolean;
  readonly supersedes: EntryId | null;
  readonly confirms: EntryId | null;
  readonly supersededBy: EntryId | null;
  readonly consented: readonly Audience[];
};

/** A source, as the call may see it: its id; its pseudonym, `null` where it presented no secret; how far it is known,
 *  and the entries that rests on; the audiences a consent to show the pseudonym stands for; its history, oldest first,
 *  as far as the call sees it; whether a withdrawal of theirs that the call sees waits in the inbox; and whether the
 *  caller has said that they know who the source is (`sayKnowsSource`), `null` where they haven't said. That another
 *  member has said so isn't told: who knows a source is who could be made to name them. */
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
  readonly known: boolean | null;
};

/** Takes a source, and answers it. It tells no detail (`readDetail`). There is no list of the sources a team has: one
 *  is reached from what it gave. Admitted to a member's session. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const source: Op<{ readonly source: string }, Source, ArgumentsMalformed | NotASession | SourceUnknown, "look"> =
  sourceImpl;

/** Takes a source, a position (or `null`) and a limit, and answers what it gave that the call may see, newest first:
 *  the inbox item, the document, or both, and when it came. Where the source has a pseudonym, what this says is that
 *  the same secret was presented, and nothing of who. Admitted to a member's session. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:m38p0q — Show that several knocks came from one person, without saying who
// canon:zs2kg2 — Inbox
export const givenBy: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<{ readonly item: InboxId | null; readonly document: InformationId | null; readonly at: Instant }>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = givenByImpl;

/** Takes the handle, and returns the reader `substrate/people` asks whether a source is held and the call may see it.
 *  It answers false for every class but a member's own session. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const sourceReader: (sources: Sources) => (ctx: CallContext, source: Id<string>) => boolean = sourceReaderImpl;

// ---- who gave a document ----

/** No person gave this arrival to the member, or its source is settled by how it came: it was fetched, in the member's
 *  own browser too, made in person or brought in with another team's case; it is a knock pulled from the inbox, whose
 *  source is its sender for good, which an item of another package's kind (`fileItem` of `intake/inbox`) is not, nor a
 *  knock pulled before the team's copy was put back, until a part that holds it is opened (rule: a copy put back); or
 *  the document was cut from another, whose giver is stated there. */
export type NotGiven = "not_given";
/** Another member brought this arrival in, and is still on the team. */
export type NotTheBringer = "not_the_bringer";
/** An office is named by the handle of a member: who brought something in never gave it. */
// canon:hpw9ba — The capturing member is never recorded as the source
export type HandedByMember = "handed_by_member";

/** Takes a document, the instant of one arrival of it that was given to the member who brought it in, who gave it, and
 *  why the member says so, and records it: a source already held, since the same person gave both; a source not held
 *  before, unnamed until something is known; an office or a public body, by its name (`isOfficeName` of
 *  `kernel/provenance`), which is no source and has no page here; or that nobody gave it, as when the member took it from
 *  a public counter. Until it is stated here, an arrival reads as the member said when they brought it in
 *  (`StatedGiver.gave` there), where that was an office or nobody. The same bytes may come more than once (`AlreadyHeld`), so each arrival has its own giver, and to state
 *  one's changes nothing of another's. One said to be published at an address as well may have been given by a person
 *  all the same.
 *
 *  What the capture itself states of where it came from never changes. For one arrival a later statement governs, and
 *  none is removed (`giversStated`). No one is ever taken to be the source by default, and never the member who brought
 *  it in. Admitted to a session of the member who brought that arrival in, holding contribute; or, once they have left
 *  the team, of any member who holds it and may see the document. */
// canon:d5fzkw — Source and disclosure
// canon:zaczyy — A source may be named or unnamed; a capture's stated source never changes
// canon:hpw9ba — The capturing member is never recorded as the source
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
// canon:vgf406 — A source's firmer identity reaches the findings on their material as a notice to re-evaluate
export const recordGiver: Op<
  {
    readonly document: string;
    readonly arrived: string;
    readonly giver: { readonly source: string } | { readonly office: string } | "someone_new" | "no_one";
    readonly reason: string;
  },
  { readonly document: InformationId; readonly arrived: Instant; readonly source: SourceId | null },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | ArrivalUnknown
  | NotGiven
  | NotTheBringer
  | HandedByMember
  | SourceUnknown
  | WordsMalformed,
  "authored"
> = recordGiverImpl;

/** What the member who brought an arrival in said of it then: whether an office, a person or nobody gave it, `null` where
 *  they weren't asked; from whom or where it came; who had held it, `null` where
 *  that says the same; and, of a record made or obtained in person, when, with what or where, and their word. Whoever
 *  sees the document reads it. It may name whoever gave it, so nothing of it is told outside. */
// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
export type ArrivalWrote = {
  readonly gave: GivenAs | null;
  readonly from: string | null;
  readonly custody: string | null;
  readonly made: { readonly at: Instant; readonly deviceOrSetting: string; readonly attestation: string } | null;
};
/** Who gave one arrival of a document: the document it is an arrival of, by which `recordGiver` knows it, which is the
 *  archive or the original where the one asked of was made from another; when it arrived; whether the caller brought it
 *  in, any other member's name being no part of the answer; whether a person gave it, an office did, nobody did, or a
 *  member has still to say; the source, `null` where no person gave it or none is stated; the office's name, `null` for
 *  none; and what was written of it, `null` where nothing was, and `not_carried` while it is in a part of a copy put
 *  back that isn't opened. */
// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export type ArrivalGiver = {
  readonly document: InformationId;
  readonly arrived: Instant;
  readonly own: boolean;
  readonly gave: "person" | "office" | "no_one" | "unstated";
  readonly source: SourceId | null;
  readonly office: string | null;
  readonly wrote: ArrivalWrote | "not_carried" | null;
};

/** Takes a document, and answers who gave each arrival of it, the first first. A file cut from an archive, a part of a
 *  page, a redacted copy, and the part kept of a register's file that the record holds, have the arrivals of what they
 *  came from. Where one of these is expunged, only those of its arrivals are known that came through the inbox or whose
 *  giver was stated, and one more, `unstated`, stands for any others there may have been; and what that one was made from
 *  in its turn is followed still, where it was made in this copy and `sources-tell` has run since. `originUnseen` says
 *  that the document came from one the call may not see: then no arrival is answered, which says neither that a person
 *  gave it nor that none did. Admitted to a member's session. */
// canon:d5fzkw — Source and disclosure
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const sourcesOf: Op<
  { readonly document: string },
  { readonly arrivals: readonly ArrivalGiver[]; readonly originUnseen: boolean },
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = sourcesOfImpl;

/** One statement of who gave an arrival of a document (`recordGiver`): which arrival; the source, and the office, `null`
 *  both for no one; and who said so, when, and why. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
export type GiverStated = {
  readonly arrived: Instant;
  readonly source: SourceId | null;
  readonly office: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** Takes a document, a position (or `null`) and a limit, and answers every statement made of who gave it, newest first,
 *  those a later one replaced too. One that names a source the call may not see is absent. Admitted to a member's
 *  session. */
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const giversStated: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<GiverStated>,
  ArgumentsMalformed | NotASession | DocumentUnknown | PositionMalformed,
  "look"
> = giversStatedImpl;

// ---- what stands behind a source and their document ----

/** Takes a source and whether the caller knows who they are, and records the caller's own word on it, answering it. A
 *  published case that withholds the source says which member knows and vouches for them, credited as that member
 *  chooses; one who opened a letter nobody signed says that they don't know. Their latest word governs, and none is
 *  removed. It is asked in no words, so that nothing here says how they know. It is no entry of the source's history and
 *  changes nothing of how far they are known (`SourceRung`): that a member learned a name is recorded by
 *  `recordDisclosure`, and never read as their word for the source. Nobody says it for another. Admitted to a session of
 *  a member who holds contribute and may see the source. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
export const sayKnowsSource: Op<
  { readonly source: string; readonly knows: boolean },
  { readonly source: SourceId; readonly knows: boolean; readonly at: Instant },
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown,
  "authored"
> = sayKnowsSourceImpl;

/** What shows, independently of the source and of the team, that a document is genuine: the office that issued it, a
 *  copy from a public source, or something else; which one, by name or address; and how it shows it. That the document
 *  looks right, or that whoever handed it over says so, shows nothing. Whether what is said is independent no code can
 *  judge. A published case that withholds the document's source states it as it stands here, so it says nothing of who
 *  they are. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export type ShownGenuine = {
  readonly by: "issuer" | "public_copy" | "other";
  readonly who: string;
  readonly how: string;
};

/** What shows a document genuine, as it is kept: as the member stated it; or, in a team's copy put back, by
 *  what kind of thing alone, until a part that holds the words is opened, and after a reduced copy for good (rule: a
 *  copy put back). A case says how a document was shown genuine, so one without its words is stated again by a member
 *  before a case relies on it. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type GenuineKept = ShownGenuine | { readonly by: ShownGenuine["by"]; readonly who: null; readonly how: null };

/** One statement of what shows a document genuine, `null` where nothing does, or no longer: and who said so, when, and
 *  why. The reason stays with the team, and is `null` where the words aren't here (`GenuineKept`). */
export type GenuineStated = {
  readonly shown: GenuineKept | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string | null;
};

/** Takes a document, what shows it genuine, or `null` to say that nothing does, and a reason, and records it, answering
 *  the statement. The latest governs. It is of that document alone: of another copy of the same bytes, of a file cut
 *  from it and of a redacted copy it is said again, by a member who judges that it holds there too. It is recorded
 *  whoever the source is and may be before any case is thought of. Admitted to a session of a member who holds
 *  contribute and may see the document. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const recordShownGenuine: Op<
  { readonly document: string; readonly shown: ShownGenuine | null; readonly reason: string },
  GenuineStated,
  ArgumentsMalformed | NotASession | CapabilityMissing | DocumentUnknown | WordsMalformed,
  "authored"
> = recordShownGenuineImpl;

/** Takes a document, a position (or `null`) and a limit, and answers every statement of what shows it genuine, newest
 *  first, so that the first governs; none where nobody has said. Admitted to a member's session. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const shownGenuineStated: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  CapturePage<GenuineStated>,
  ArgumentsMalformed | NotASession | DocumentUnknown | PositionMalformed,
  "look"
> = shownGenuineStatedImpl;

/** Takes the handle, a call's context and a document, and returns whether something is recorded that shows it genuine,
 *  or refuses one the call may not see. Beside `restsOf` it is all that a grade needs; it gives no member's words, and
 *  so answers a call of any class, the assistant's too. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const isShownGenuine: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<boolean, DocumentUnknown> = isShownGenuineImpl;

// ---- what becomes known of a source ----

/** What an attribute of a source is of. */
export type SourceAttribute = "occupation" | "employer" | "role" | "other";

/** The longest detail of a source, in characters. */
export const DETAIL_MAX: 400 = DETAIL_MAXImpl;

/** What was revealed: a name; something about them; that they and another source are one person, which merges nothing;
 *  or that an earlier entry was mistaken. `value` is the detail, or `null` for one the team records as known and does
 *  not store, which no read then answers. */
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
 *  inbox item, `null` for none. The words are never blank and stand by themselves: what they cite may be discarded and
 *  cleared, or expunged, and then reads as gone. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type SourceEvidence = {
  readonly words: string;
  readonly cites: { readonly document: string } | { readonly address: string } | { readonly item: string } | null;
};

/** Where the public can already read a detail: a web address; or a held document that the record itself fetched as the
 *  public can, neither signed in nor given by anyone, so never the source's own material. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type PublicAt = { readonly document: string } | { readonly address: string };

/** What was revealed or how is not as its type says: a link to the source itself; a detail blank or too long; a claimed
 *  day that is no day or is still to come; an entry that is mistaken and names none; a confirmation of what is no
 *  hostile claim, or that is one itself, or that says another kind of thing than the claim, an attribute's kind being
 *  what it is of; or a public citation (`publicAt`) of what is not a name or an attribute known
 *  to the public, is a hostile party's claim or confirms one. */
export type DisclosureMalformed = "disclosure_malformed";
/** The evidence is blank or longer than `intake/capture`'s `WORDS_MAX`; or it, or a public citation, cites what is not
 *  held or the call may not see, or what is no address; or a public citation is of a document the record did not itself
 *  fetch as the public can, or that a person gave as well, or may have. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type EvidenceMissing = "evidence_missing";
/** No member is named to read the detail and its evidence, or one named is not active on the team. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type ReadersMissing = "readers_missing";
/** The source's history holds no such entry that the call may see; or the act needs one that stands, to take its place, to
 *  confirm it or to consent to it, and another that the call may see took its place; or the act is about a detail, and
 *  the entry reveals none that is ever shown, being a link or a mistake; or it is about confirming a hostile claim, and
 *  the entry is none; or it is to be expunged, and nothing of it is left. An entry replaced is still read, and
 *  expunged, by its id. */
export type EntryUnknown = "entry_unknown";
/** A hostile claim is confirmed only while the source's consent to that stands (`ConsentTo` of `intake/inbox`), and
 *  none does. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentMissing = "consent_missing";

/** Takes a source; what was revealed, how, and to whom it is known; where the public can already read it (`publicAt`),
 *  `null` for not stated; its evidence; the members who may read the detail and the evidence, at least one; the entry
 *  it takes the place of, `null` for none; and the hostile claim it confirms, `null` for none; and adds the entry to
 *  the source's history, answering it. No entry is ever changed. Only the entry named is replaced: two names, or two
 *  employers, may stand together.
 *
 *  `publicAt` is not evidence. To give it opens the detail, with the citation, to every member who sees the entry, no
 *  reading being logged, and to the public in a case (`Shown`); the evidence stays with the readers.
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
export const recordDisclosure: Op<
  {
    readonly source: string;
    readonly revealed: Revealed;
    readonly revealing: Revealing;
    readonly knownTo: "member" | Audience;
    readonly publicAt: PublicAt | null;
    readonly evidence: SourceEvidence;
    readonly readers: readonly string[];
    readonly supersedes: string | null;
    readonly confirms: string | null;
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
> = recordDisclosureImpl;

/** The caller is not one of the members named to read the detail. An administrator is told the same. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailWithheld = "detail_withheld";

/** Evidence as one of its readers is told it: the words; and what they cite, `not_seen` where the reader may not see
 *  it, `gone` where it was cleared or expunged. */
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
export type EvidenceRead = {
  readonly words: string;
  readonly cites: SourceEvidence["cites"] | "not_seen" | "gone";
};

/** Takes a source and an entry of its history, and answers what only its readers are told: the detail, `null` where
 *  none is stored; for a link, the other source; the evidence, what it cites reading `not_seen` where the reader may
 *  not see it and `gone` where it is no longer held; and, for a hostile claim, who made it and when; all `null` where
 *  the entry says `held` and a part still closed holds them (rule: a copy put back). The reading is logged in the same
 *  commit, and where it cannot be, nothing is answered. A read, whose record is an observation and no act on the source.
 *  Admitted to a session of an active member named to read it. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:22hhnv — A disclosure says what, how and to whom, with evidence
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const readDetail: Op<
  { readonly source: string; readonly entry: string },
  {
    readonly entry: EntryId;
    readonly value: string | null;
    readonly link: SourceId | null;
    readonly evidence: EvidenceRead | null;
    readonly claim: { readonly by: string; readonly on: string } | null;
  },
  ArgumentsMalformed | NotASession | SourceUnknown | EntryUnknown | DetailWithheld,
  "authored"
> = readDetailImpl;

/** One reading of what only readers are told: of an entry (`readDetail`) or of a consent's evidence
 *  (`readConsentEvidence`), by whom and when. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailRead = {
  readonly of: { readonly entry: EntryId } | { readonly consent: ConsentId };
  readonly by: Actor;
  readonly at: Instant;
};

/** Takes a source, a position (or `null`) and a limit, and answers the readings of its details, newest first: to an
 *  administrator who may see the source, those of every entry they see; to any other member, those of what they may
 *  read themselves. Admitted to a member's session. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export const detailReads: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<DetailRead>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = detailReadsImpl;

// ---- consent ----

/** A question put to a source: its id, which the member gives the source by whatever way they have of reaching them. It
 *  is no credential: it answers nothing without the source's secret. */
export type AskId = Branded<string, "AskId">;

/** The source has no secret by which it could answer, or one whose key isn't held here (`Sender.answers` of
 *  `intake/inbox`); a member records what it says (`recordConsent`). */
export type NoSecret = "no_secret";
/** The entry is a hostile claim, whose detail is never shown as it stands. The source is asked whether it may be
 *  confirmed (`ConsentTo` of `intake/inbox`); it is then confirmed by an entry of its own, and that one's detail is
 *  consented to. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ClaimUnconfirmed = "claim_unconfirmed";

/** Takes a source and what they are asked to consent to, and makes a question the source can answer with their secret.
 *  Civicsmith sends it to no one. Admitted to a session of a member who holds contribute and may see the source. */
// canon:67vap4 — Record how a source's identity became known, and publish it only with consent
// canon:f5684r — A consent covers one entry for one audience
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const askConsent: Op<
  { readonly source: string; readonly to: ConsentTo },
  { readonly ask: AskId; readonly source: SourceId; readonly to: ConsentTo },
  ArgumentsMalformed | NotASession | CapabilityMissing | SourceUnknown | EntryUnknown | NoSecret | ClaimUnconfirmed,
  "authored"
> = askConsentImpl;

/** The answer was not taken. It is the one answer to every failure but a bound reached: a secret nobody presented here,
 *  a consent with no question or with one that is not that source's, arguments that cannot be read. */
// canon:e7sb3z — A source with no account consents by presenting their secret
export type AnswerUnrecognized = "answer_unrecognized";

/** Takes a secret, a question or `null` for everything about the source, and whether they consent or withdraw, and
 *  keeps it in the inbox until a member records it, answering when it came; or refuses. Everything may be withdrawn,
 *  never consented to. A withdrawal by a known secret, with a question not known to be that source's, is taken as one
 *  of everything, as the question may be in a part of a team's copy still closed; one of everything or of the pseudonym
 *  is kept for each sender whose secret it is (`Sender.same`). From that moment a withdrawal holds publication
 *  (`withdrawalsWaiting`). It never says what the question was about, and takes as long whether or not the secret is
 *  known. Admitted to a person with no account, and to no one else.
 *
 *  A consent, and an answer that is not recognized, is counted by `ANSWER_BOUNDS` of `intake/inbox` in the commit that
 *  keeps or refuses it, and refused while a bound is in effect. A withdrawal that is recognized is neither counted nor
 *  ever refused for a bound. It can fill nothing: one that repeats a withdrawal still waiting makes no second item, and
 *  only its time moves on (`SourceAnswer.at` of `intake/inbox`), so that it still ends a consent that came between the
 *  two. */
// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export const answerAsSource: Op<
  { readonly secret: string; readonly ask: string | null; readonly answer: "consent" | "withdraw" },
  { readonly received: Instant },
  AnswerUnrecognized | BoundReached,
  "authored"
> = answerAsSourceImpl;

/** A consent's or a withdrawal's id in a source's history. */
export type ConsentId = Branded<string, "ConsentId">;

/** That a consent is or was in doubt (rule: a consent in doubt): the withdrawal that came to light, the day it was
 *  given, by the team's local day, `YYYY-MM-DD`, and whose it is, which may be another source's, `null` where the call
 *  may not see it; since when; and what a member said, `null` until one has. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type ConsentDoubt = {
  readonly withdrawal: ConsentId;
  readonly given: string;
  readonly source: SourceId | null;
  readonly since: Instant;
  readonly settled: {
    readonly holds: "consent" | "withdrawal";
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string;
  } | null;
};

/** A consent or a withdrawal as the history holds it: its id; which source; to what, or of everything, for everyone;
 *  which; when it was given, for one that came by the source's secret when it arrived, and else as the member who
 *  recorded it states; when it was recorded and by whom; whether it came by their secret; whether the caller may read
 *  its evidence; and each doubt there is or was of it, none for a withdrawal.
 *
 *  A consent covers one thing, and nothing published under it is ever unpublished. It stands from when it was given
 *  until a withdrawal given at the same instant or later, whichever was recorded first: a consent recorded late never
 *  outlives a withdrawal that came after it was given. A withdrawal for an audience ends every consent for it and for
 *  any wider one, and one of everything ends consents to confirm a claim too. One in doubt doesn't stand (rule: a
 *  consent in doubt), and one put back shows no more than it did where it came from (rule: a copy put back). */
// canon:f5684r — A consent covers one entry for one audience
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export type ConsentEntry = {
  readonly consent: ConsentId;
  readonly source: SourceId;
  readonly of: ConsentTo | "everything";
  readonly gives: "consent" | "withdrawal";
  readonly given: Instant;
  readonly recorded: Instant;
  readonly recordedBy: Actor;
  readonly bySecret: boolean;
  readonly mayRead: boolean;
  readonly doubts: readonly ConsentDoubt[];
};

/** Takes a source, a position (or `null`) and a limit, and answers the consents and withdrawals its history holds,
 *  newest recorded first, those no longer standing too. One about an entry the call does not see is absent. Admitted to
 *  a member's session. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:6yvt2d — A source
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const consents: Op<
  { readonly source: string; readonly after: string | null; readonly limit: number },
  CapturePage<ConsentEntry>,
  ArgumentsMalformed | NotASession | SourceUnknown | PositionMalformed,
  "look"
> = consentsImpl;

/** The source's history holds no such consent or withdrawal that the call may see. */
export type ConsentUnknown = "consent_unknown";

/** Takes a source and a consent or withdrawal of theirs, and answers the evidence it rests on, `null` for one that came
 *  by their secret, which is its evidence, for one since expunged, and for one in a part still closed. It is told to
 *  whoever may read the entry it is about; and, for one about the pseudonym or about everything, to whoever recorded
 *  it. The reading is logged as `readDetail`'s is, and where it cannot be, nothing is answered. Admitted to a session
 *  of an active member who may read it. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:f5684r — A consent covers one entry for one audience
export const readConsentEvidence: Op<
  { readonly source: string; readonly consent: string },
  { readonly consent: ConsentId; readonly evidence: EvidenceRead | null },
  ArgumentsMalformed | NotASession | SourceUnknown | ConsentUnknown | DetailWithheld,
  "authored"
> = readConsentEvidenceImpl;

/** When it was given is no instant, or is still to come. */
export type GivenMalformed = "given_malformed";

/** Takes an item that is a source's answer, and a reason, and records it in the source's history as the source's own,
 *  the secret they presented being its evidence. A consent to an entry another has taken the place of is refused, and
 *  may be discarded; a withdrawal never is. Admitted to a session of a member who holds contribute and may see the
 *  item. */
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const recordAnswer: Op<
  { readonly item: string; readonly reason: string },
  ConsentEntry,
  ArgumentsMalformed | NotASession | CapabilityMissing | ItemUnknown | ItemStanding | EntryUnknown | WordsMalformed,
  "authored"
> = recordAnswerImpl;

/** Takes a source, what they consented to, the instant they gave it and the evidence, and records the consent the
 *  source gave a member, by any way but their secret. A member who knows only the day gives its first instant, so that
 *  a withdrawal of the same day is never taken for the earlier. Its evidence is read by `readConsentEvidence`. Whether
 *  it was asked as the case is published is seen to by the package that publishes. Admitted to a session of a member
 *  who holds contribute and may see the source; and, of an entry's detail, only of one named to read it
 *  (`detail_withheld`), since on their word alone it is shown to those who may not. Its other readers are told
 *  (`DetailOpenedCode`). */
// canon:f5684r — A consent covers one entry for one audience
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
export const recordConsent: Op<
  {
    readonly source: string;
    readonly to: ConsentTo;
    readonly given: string;
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | ClaimUnconfirmed
  | DetailWithheld
  | GivenMalformed
  | EvidenceMissing,
  "authored"
> = recordConsentImpl;

/** Takes a source, what they take back or everything, the instant they did so and the evidence, and records that the
 *  source took their consent back, or gave none. A member who knows only the day gives its last instant, or now where
 *  it is today. It is never refused for want of a consent. Admitted to a session of a member who holds contribute and
 *  may see the source. */
// canon:f5684r — A consent covers one entry for one audience
export const recordWithdrawal: Op<
  {
    readonly source: string;
    readonly of: ConsentEntry["of"];
    readonly given: string;
    readonly evidence: SourceEvidence;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | EntryUnknown
  | GivenMalformed
  | EvidenceMissing,
  "authored"
> = recordWithdrawalImpl;

/** The consent is in no doubt against that withdrawal, or a member has said already which holds. */
export type NotInDoubt = "not_in_doubt";

/** Takes a source, a consent of theirs that is in doubt, the withdrawal it is in doubt against, which of the two holds,
 *  and why, and records that, answering the consent as it then stands (rule: a consent in doubt). It is said once: who
 *  finds that the withdrawal holds after all records one anew, and who finds the opposite a consent. A withdrawal that
 *  `ConsentEntry.doubts` doesn't name is unknown. Admitted to a session of a member who holds contribute and may see
 *  the consent, whether or not they see the withdrawal; but that a consent to show an entry's detail holds is said only
 *  by one named to read it (`detail_withheld`). */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:f5684r — A consent covers one entry for one audience
export const settleConsent: Op<
  {
    readonly source: string;
    readonly consent: string;
    readonly withdrawal: string;
    readonly holds: "consent" | "withdrawal";
    readonly reason: string;
  },
  ConsentEntry,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | SourceUnknown
  | ConsentUnknown
  | NotInDoubt
  | DetailWithheld
  | WordsMalformed,
  "authored"
> = settleConsentImpl;

// ---- what may be shown ----

/** A detail that may be shown to an audience, and why: a consent stands (`ConsentEntry`); or it is public already, with
 *  where. A source's pseudonym is one, by consent alone; a link between two sources is none.
 *
 *  Public already is only what an entry known to the public gives a public citation for (`PublicAt`), while a document
 *  cited so is still held and nobody has given it since, and, of an entry put back, only if it was so where it came
 *  from (rule: a copy put back). A hostile claim never is, wherever it was published, nor an entry that confirms one:
 *  to repeat it would tell that it is true. Nor is a detail of the same kind as any hostile claim ever recorded of the
 *  source, an attribute's kind being what it is of, whoever is said to have revealed it: that takes the source's
 *  consent. An entry whose place another took, one that was mistaken, and one confirming a claim whose consent was
 *  withdrawn are shown to no one, whatever consent was given for them. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:gd690k — A source is held as a dated, attributed history of disclosures
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export type Shown = {
  readonly detail: Detail;
  readonly is: "name" | "pseudonym" | SourceAttribute;
  readonly value: string;
} & ({ readonly basis: "consent" } | { readonly basis: "already_public"; readonly where: PublicAt });

/** Takes a source and an audience, and answers the details that may be shown to it, of the entries the call sees and as
 *  they stand to it. Nothing is said of the rest, not even that there is any. It answers only what consent or the
 *  public record opens, so it is no reading of a withheld detail and is not logged. A detail known and not stored is
 *  never here. Admitted to a member's session. */
// canon:k6sc1p — A source's identity is a ladder
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:97pwfh — The team may record that a detail is known without storing it
export const mayBeShown: Op<
  { readonly source: string; readonly audience: Audience },
  readonly Shown[],
  ArgumentsMalformed | NotASession | SourceUnknown,
  "look"
> = mayBeShownImpl;

/** What a document stands on, for an audience, by all its arrivals:
 *  `no_source`, one of them at least came from no person: the record or the member's own browser fetched it, a member
 *  made it or states that an office or nobody gave it, it came with another team's case, or it is a citation that holds
 *  no bytes. A case cites it by that, and tells nothing of anyone who gave it as well;
 *  `named`, every arrival was given, and at least one of their sources may be named;
 *  `withheld`, every arrival was given and stated, and none of their sources may be named;
 *  `undetermined`, none may be named, and a member has still to say who gave one of them, or what it was made from is
 *  expunged and it can't be told who else gave that: it is to be treated as withheld.
 *
 *  Of two arrivals, whichever came first, with what `Attribution` then says (`timestamps`; `handed.office`):
 *
 *  | | an office | nobody | may be named | withheld | not said |
 *  |---|---|---|---|---|---|
 *  | an office | `no_source`; any; the first | `no_source`; any; the first's | `no_source`; any; it | `no_source`; since it came; it | `no_source`; since it came; it |
 *  | nobody | | `no_source`; any; `null` | `no_source`; any; `null` | `no_source`; since it came; `null` | `no_source`; since it came; `null` |
 *  | may be named | | | `named`; any | `named`; day's end | `named`; day's end |
 *  | withheld | | | | `withheld`; day's end | `undetermined`; day's end |
 *  | not said | | | | | `undetermined`; day's end |
 *
 *  So an office's having given the same bytes withholds a person no less than a fetch of them does. Two documents of one
 *  office are no pair of `sameGiver`: whether they are independent is asked by who issued them.
 *
 *  It is judged on everything held, whatever the call may see, so that what is hidden from a caller is never read as no
 *  source. A file cut from an archive, a redacted copy, and the part kept of a register's file that the record holds,
 *  rest on what they came from. A detail that is public already
 *  counts, here and in `SourceTold`, only where everyone who may see the document may see its entry, so that a case
 *  never tells its other readers what some members alone were told. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export type Rests = "no_source" | "named" | "withheld" | "undetermined";

/** Why a source is not named: nothing lets the team name them, neither their consent nor a public record of it. It is
 *  the one reason, the same whether or not the team knows who they are or was refused, since to say that would tell a
 *  reader that there is a name to be had. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type WithheldReason = "nothing_allows_naming";

/** One source behind a document, for the package that publishes: the source; the receipts of the knocks by which this
 *  document came from them, each as its fingerprint and the day it came in, by UTC, `YYYY-MM-DD`, none for a source who
 *  came another way; what may be shown of them; why their name is withheld, `null` where it is not; and each member
 *  who has said whether they know who the source is, with their latest word (`sayKnowsSource`). Whoever isn't there
 *  hasn't said, and no one is taken to know for having recorded something of the source. Who they are is for that
 *  package to ask them and to credit them by: it is told to no other member, and in a case only as each chooses. One that shows
 *  nothing is "an unnamed source", with a receipt's fingerprint and day, which are kept though the knock's file is
 *  expunged. The time is not given here: it can point to who was at work, or whose network was used. `arrivalsGiven`
 *  gives it to be judged by, and never published. The source has it on their own receipt. Withholding it hides the hour
 *  from a case's readers, and not from whoever has the timestamp service's log, or watched the request, since the
 *  material's own digest was sent there at that hour. */
// canon:bas156 — Published case
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:zqh104 — The timestamp service has seen the fingerprint of a source's material at the hour it came in
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export type SourceTold = {
  readonly source: SourceId;
  readonly receipts: readonly { readonly fingerprint: Sha256Hex; readonly day: string }[];
  readonly shown: readonly Shown[];
  readonly withheld: WithheldReason | null;
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  readonly said: readonly { readonly by: Actor; readonly knows: boolean }[];
};

/** Which of a document's trusted timestamps may be shown to an audience without telling the hour at which someone who
 *  may not be named gave it. `any`: no person gave it, or every one who did may be named. `day_end`: a source of it is
 *  withheld, not yet stated or can't be told, though another may be named, so only the one asked after the day had
 *  ended is shown. Where none such is held, the case says that it has none it can show, and an earlier one is not put
 *  in its place. In both, that an earlier one is held and left out is said only where one is held, since a first
 *  request can fail for good. `since`: it stands on `no_source` and a person gave it as well. Only one that was asked
 *  for an arrival no person gave, or by a member's later act, is shown, and only if asked at that instant or later, the
 *  instant being the first arrival no person gave. Which arrival one was asked for is told by its record and never
 *  judged from its date: a try, however late, of what was owed for a person's arrival is not shown, nor one whose
 *  record does not say. Where none is left, the case says of the document what it says of one that has no timestamp at
 *  all, in the same words, and never that one can't be shown, that an earlier one is held or that one was asked after a
 *  day had ended, since each would tell that somebody gave it. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type TimestampsShown = "any" | "day_end" | { readonly since: Instant };

/** What may be told of who gave a document, for an audience: what it stands on; each source of it, none where it stands
 *  on `no_source`; which of its timestamps may be shown; and what shows it genuine, with the member who said so, `null`
 *  where nobody has said that anything does. The member is told for that package to say to whoever prepares the case,
 *  who judges whether it is independent, as where it is the one who brought the document or knows its source; only
 *  `shown` is for the case. Whether evidence is independent is `sameGiver`'s to say. What a document's own words, its
 *  note or its custody tell of a source, and what else in a case tells the hour, is not judged here.
 *
 *  `called` is the file's name by the arrivals a case tells of: those from no person, else those of a source it names,
 *  else any, and whoever signs then looks at it. Of a document on `no_source` alone it has the address so found too,
 *  whether that was cut back, and whether the document, having none, was cut from an archive that has one. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type Attribution = {
  readonly rests: Rests;
  readonly sources: readonly SourceTold[];
  readonly timestamps: TimestampsShown;
  // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
  readonly genuine: { readonly shown: GenuineKept; readonly by: Actor } | null;
  readonly handed: HandedIn | null;
  readonly called: {
    readonly name: string | null;
    readonly address: string | null;
    readonly addressCut: boolean;
    readonly cutFromServed: boolean;
  };
};

/** The arrival by which a case tells how a document on `no_source` reached the team, where a member brought it in, or the
 *  first from a source it names: when; by whom; the office that gave it, `null` for none; and whether it came inside
 *  another document, such as the archive it was cut from. `null` alone where nobody may be named, and where it came by itself
 *  as well, as a fetch does, or through the inbox from nobody that is said. It is never the arrival of a person who isn't
 *  named, and nothing tells that there was one. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export type HandedIn = {
  readonly at: Instant;
  readonly by: Actor | null;
  readonly office: string | null;
  readonly inside: boolean;
};

/** Takes the handle, the context of a member's session, a document and an audience, and returns what may be told of who
 *  gave it now, or refuses; for every other class of caller the document is unknown. That the bytes came untold as well
 *  (`arrivalsUntold` of `intake/capture`) is no part of it, nor of `restsOf`, since a case would tell of a document its
 *  readers may not see; `withdrawalsWaiting` and `sameGiver` count it. The package that publishes asks it, and
 *  `withdrawalsWaiting`, last, in the turn in which the case becomes public: both answer at once and wait for nothing.
 *  The sources' ids, and why only some timestamps may be shown, are for that package to judge by, and never to be
 *  published or told to its caller. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export const attributionOf: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
) => Outcome<Attribution, DocumentUnknown> = attributionOfImpl;

/** Takes the handle, a call's context, a document and an audience, and returns what the document stands on, or refuses
 *  one the call may not see. It is all that a grade needs, tells of no source, and so answers a call of any class, the
 *  assistant's too. */
// canon:nwmb6j — Off-the-record material's grade reflects an unnamed source and its attestations, and never equals a named source's
export const restsOf: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  audience: Audience,
) => Outcome<Rests, DocumentUnknown> = restsOfImpl;

/** Takes the handle, a context and a document, and returns whether, by the arrivals the call may see alone, a person gave
 *  it whom the team may not name in public: one stated, though another arrival be still to be said; or of whom the
 *  member said alone that a person did. `false` on `no_source`. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export const isSourceUnnamed: (sources: Sources, ctx: CallContext, document: Id<string>) => boolean =
  isSourceUnnamedImpl;

/** Whether a member's words on who handed a document over, and the day beside them, may be told outside the team: not
 *  where somebody who isn't named gave it, or may have, as before a team's copy was put back, unless they name the
 *  office by which a case tells of it. Internal: no sight. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const mayTellHanded: (sources: Sources, document: Id<string>, from: string) => boolean = mayTellHandedImpl;

/** The name of the office by whose arrival a case would tell how a document came (`Attribution.handed`); or `null`, as
 *  where the call may not see the document or what it was made from. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export const officeGiven: (sources: Sources, ctx: CallContext, document: Id<string>) => string | null = officeGivenImpl;

/** The address a case would give a document (`Attribution.called`), for a call of any class; `null` for none, and for
 *  one it may not see. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
export const addressTold: (sources: Sources, ctx: CallContext, document: Id<string>) => string | null = addressToldImpl;

/** Takes the handle, the context of a member's own act, a document, an office and why the member says so, and records
 *  that it gave the one arrival of that very document which they brought in and of which nothing is said yet, as
 *  `recordGiver` does; and nothing where they said as they brought it in that a person gave it, where the words can't be
 *  an office's, or where several such are still unsaid. The caller judges whether they may act. */
// canon:d5fzkw — Source and disclosure
// canon:hpw9ba — The capturing member is never recorded as the source
export const giveOffice: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
  said: { readonly office: string; readonly why: string },
) => void = giveOfficeImpl;

/** Takes the handle and documents, and returns each two of them behind which stands one source, or two that a standing
 *  entry says are one person or who presented the same secret (`Sender.same`), so that neither is independent evidence
 *  beside the other. Behind a document stands, beside the giver stated, one that an opened part of a team's copy says
 *  gave it (rule: a consent in doubt), and whoever gave its bytes untold (`arrivalsUntold` of `intake/capture`). A
 *  document that stands on `no_source` is in no pair. Internal: it applies no sight, and says nothing of who. */
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
// canon:54kb1a — A claim that two sources are one person does not merge them
export const sameGiver: (
  sources: Sources,
  documents: readonly Id<string>[],
) => readonly (readonly [Id<string>, Id<string>])[] = sameGiverImpl;

/** Takes the handle and documents, and returns those behind which a source stands whose withdrawal waits in the inbox.
 *  While any does, a case that shows anything of the source is not published, a scheduled one included. A document that
 *  stands on an arrival no person gave names no source, and is not held; but a source whom a member stated when the
 *  withdrawal came, or since, stands behind it until the withdrawal is recorded, whatever is stated of its giver
 *  meanwhile. Whoever gave its bytes untold (`arrivalsUntold` of `intake/capture`), as in a limited archive, stands
 *  behind it too, and one that came so frees none. Of one sending, as a response to a case, `withdrawnOf` is asked.
 *  Internal: it applies no sight, so that a withdrawal holds a publisher who may not see it. Its caller tells only that
 *  one waits. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export const withdrawalsWaiting: (sources: Sources, documents: readonly Id<string>[]) => readonly Id<string>[] =
  withdrawalsWaitingImpl;

/** One arrival in which a person gave a document, or may have: its name, the one name it has however it is asked for;
 *  the document it is an arrival of, which is the page, the archive or the original where the one asked of was made
 *  from another; when it came into the record, no two arrivals of one document at the same instant; when it reached the
 *  team, which for what came through the inbox is when the item came, `null` where that isn't known, as of what was
 *  pulled before the team's copy was put back, until a part that holds its item is opened (rule: a copy put back), and
 *  else the same instant; whether it came through the inbox; whether the caller brought it in; whether it leads to the
 *  document asked of only as what the team's redacted copy was made from; and whether a source is stated for it, or a
 *  member has still to say.
 *
 *  `fromCopy` is `true` where the document is itself a redacted copy of what came by this arrival, and no file is known
 *  to have been cut from that: its bytes were sent by nobody then, and this arrival is never taken for how they were.
 *  An archive that was not opened is not told here from what holds no file. It is `false` where the document's bytes
 *  are known to have come by it, as for a file that stood in an archive that was sent, whatever copies hold it too; and
 *  for an arrival of the copy itself, which somebody sent. So it is asked of this arrival, where capture's field of
 *  that name (`Arrived.fromCopy`) is of the cutting.
 *
 *  It is `null` where neither can be told, though `whole` be true and what this is an arrival of be held. So it is
 *  where a redacted copy lies between and files were cut on the way: a file of the team's copy of an archive may have
 *  stood unchanged in the archive that was sent, or been covered, and the copy of a file may have been sent beside it.
 *  And so it is where a document in which the bytes came untold (`arrivalsUntold` of `intake/capture`) is expunged, be
 *  it the one this is an arrival of or one between: it may have held them, or been the original of a redacted copy. */
// canon:d5fzkw — Source and disclosure
// canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
export type ArrivalGiven = {
  readonly arrival: ArrivalId;
  readonly of: InformationId;
  readonly at: Instant;
  readonly reached: Instant | null;
  readonly throughInbox: boolean;
  readonly own: boolean;
  readonly fromCopy: boolean | null;
  readonly gave: "person" | "unstated";
};

/** Takes the handle, the context of a member's session and a document, and returns each arrival in which a person gave it,
 *  or may have, the first first and each once, through the inbox too; or refuses. For every other class of caller the
 *  document is unknown. One made from another has the arrivals of what it was made from, as `sourcesOf` says, beside
 *  any of its own; being cut from an archive, or made as a redacted copy, is itself no arrival here. The same bytes may
 *  also have come in a limited document though no arrival of this one says so (`arrivalsUntold` of `intake/capture`): the
 *  arrivals of that document are among these as though this one had been made from it, which `sourcesOf` doesn't tell. One
 *  that no person gave, or that a member states no one gave, is absent.
 *
 *  `whole` is false where the document was made from one the call may not see, whose arrivals are left out, or from one
 *  since expunged, of which only those are known that came through the inbox or whose giver was stated, and those of what
 *  it was made from in its turn (`sourcesOf`); and where one in which its bytes came untold is either: there may then be
 *  others, and the caller takes none for the only one. That a document lies behind that is told to nobody who may not
 *  see it.
 *
 *  It is for the package that keeps by which arrival something came. It tells of no source. The names and the instants
 *  are for that package to judge by: it publishes none of them, and shows a member no name (`ArrivalId`), but the
 *  document and the instant, by which `sourcesOf` and `recordGiver` know the same arrival. */
// canon:d5fzkw — Source and disclosure
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const arrivalsGiven: (
  sources: Sources,
  ctx: CallContext,
  document: Id<string>,
) => Outcome<{ readonly arrivals: readonly ArrivalGiven[]; readonly whole: boolean }, DocumentUnknown> =
  arrivalsGivenImpl;

/** Takes the handle and a document, and returns the days, by UTC, `YYYY-MM-DD`, each once and in order, of each arrival in
 *  which a person gave it, or may have, as `arrivalsGiven` counts them: when it came into the record, and, of one that came
 *  through the inbox, when it reached the team, the day of the knock. `whole` is false where something it was made from,
 *  or in which its bytes came untold, was expunged, or where the item of one isn't kept (`reached` is `null`), so that
 *  there may be others. None for a document not held, or that no person gave.
 *
 *  It applies no sight, since a case states an instant of such a day by the day alone whatever its preparer may see. It is
 *  for the package that states a case's instants, to judge by: it tells the days to nobody, nor that there are any. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:m3nb22 — A count is a disclosure
export const daysGiven: (
  sources: Sources,
  document: Id<string>,
) => { readonly days: readonly string[]; readonly whole: boolean } = daysGivenImpl;

/** Whether whoever gave one arrival has taken it back: `stands`, a withdrawal that a member recorded does; `waits`, none
 *  recorded stands, and one of theirs waits in the inbox; `ended`, each recorded one has ended; `none`, none is held here
 *  that counts, or no person gave it; `unstated`, nobody has said who gave it, or its document is expunged and nothing is
 *  kept of who did, so that whether they withdrew can't be told. Neither of the last two says that none was made before
 *  the team's copy was put back (rule: a copy put back). */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export type Withdrawn = "stands" | "waits" | "ended" | "none" | "unstated";

/** Whether whoever gave one arrival has taken it back; and, where a recorded withdrawal of it stands, the day they did,
 *  by the team's local day, `YYYY-MM-DD`, `null` for every other answer. It is the first day of those withdrawals that
 *  stand; and of one that was sent again while it waited, the first day it was sent on, unless the arrival was given
 *  after that, and then the last. The hour is no part of it, nor how the withdrawal came. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type WithdrawnTold = { readonly withdrawn: Withdrawn; readonly day: string | null };

/** Takes the handle, a call's context, a document, the name of the arrival it is asked of, the instant from which that
 *  was given, and an audience, and returns whether whoever gave that arrival has withdrawn it, as its giver is stated
 *  now, and for one that stands the day (`WithdrawnTold`); or refuses a document the call may not see, nor could as it
 *  last was, and a name that is no arrival the document stands on, those among them that `arrivalsGiven` gives of a
 *  document in which its bytes came untold. Where the document, or one of those it stands on, is expunged, that a name
 *  of another document was one it stood on is taken from the caller.
 *
 *  It goes by that arrival and no other: neither who else gave the same bytes, nor how they came besides, nor what the
 *  same source gave before or since changes it, nor whether the call may see what the document was made from; and it is
 *  answered still once the document, or what it was made from, is expunged. A source that an entry says is the same
 *  person as another is not taken for them; but one that an opened part of a team's copy says gave it counts beside the
 *  one stated (rule: a consent in doubt), and so does one who presented the same secret (`Sender.same`).
 *
 *  `given` counts only for what a member brought in: the first instant at which it may have reached them, `null` for
 *  the arrival's own; one later than the arrival is taken as the arrival's. What came through the inbox was given when
 *  the item came; where that isn't known (`ArrivalGiven.reached`), `given` counts for it as well, and with `null` every
 *  withdrawal of the source counts, whenever it was made. A recorded withdrawal counts where it is of everything, of a
 *  name or of the pseudonym, for that audience or a narrower one, and was made at that instant or later. One of any
 *  other detail, or of the consent to confirm a claim, says nothing of what they gave. It has ended once the source
 *  consents, later than they withdrew, that a name be shown to that audience, or, where it was of the pseudonym, that
 *  this be, and while that consent stands (`ConsentEntry`); one that a member said holds against a withdrawal counts as
 *  later than it (`settleConsent`). One that waits counts whatever it is of and whenever it came, until it is recorded;
 *  and a source who was stated as the giver when it came, or since, counts for it too, whatever is stated meanwhile.
 *
 *  Whether a giver may be named is `attributionOf`'s and `restsOf`'s to say. It tells of no source, and so answers a
 *  call of any class, the scheduler's too. It answers at once, to be asked again in the turn that publishes:
 *  `attributionsChanged` doesn't promise to tell when the answer changes. */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:54kb1a — A claim that two sources are one person does not merge them
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const withdrawnOf: (
  sources: Sources,
  ctx: CallContext,
  of: { readonly document: Id<string>; readonly arrival: Id<string>; readonly given: Instant | null },
  audience: Audience,
) => Outcome<WithdrawnTold, DocumentUnknown | ArrivalUnknown> = withdrawnOfImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the documents for which
 *  what `attributionOf` answers may have changed, each time it may have, in order, with the position to read on from,
 *  for the packages that keep a case still to be published. It says neither what changed nor which source. What follows
 *  from an item pulled, a source's answer that came or what became of one, that two presented the same secret, what a part of a team's copy brought, from
 *  another arrival of bytes held already, from limiting, sharing or opening a document that a detail was learned from, and what
 *  a change of one, or its expunging, makes of the documents made from it, is said at the consumer's next run
 *  (`sources-tell`), so `attributionOf` is asked again before a case is signed or published. Internal: it applies no
 *  sight. */
// canon:f5684r — A consent covers one entry for one audience
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const attributionsChanged: (
  sources: Sources,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly changed: readonly { readonly position: SourceFeedPosition; readonly document: InformationId }[];
  readonly next: SourceFeedPosition | null;
} = attributionsChangedImpl;

// ---- a result from a paid service ----

/** The longest name of a service, in characters; a longer or a blank one is refused as words are. */
export const SERVICE_MAX: 200 = SERVICE_MAXImpl;
/** The document has no arrival at that instant, or of that name, that the call may see. */
export type ArrivalUnknown = "arrival_unknown";
/** A mark that one arrival of a document is a result of a paid or account-gated service: when it arrived; who captured
 *  it, whose mark it is; the service; and when it was marked. The address kept of it is the document's (`HeldDocument`
 *  of `intake/review`). */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type PaidMark = {
  readonly arrived: Instant;
  readonly by: Actor;
  readonly service: string;
  readonly at: Instant;
};

/** Takes a document, the instant of the caller's own arrival of it, the service it is a result of, or `null` for none,
 *  which takes back a mark made in error, and, where the captured address' path itself tells what was searched for, the
 *  shorter address the member cuts it back to (`null` where the path tells nothing, and with no service); and marks
 *  that one arrival, answering the address kept of it and whether the longer one still stands whole (`AddressKept` of
 *  `intake/withholding`). The latest mark governs, and none is removed.
 *
 *  In the same commit the address is cut back to where its path ends, or to the one given, in every place that kept it
 *  for them or for whoever was signed in, with what was observed of those fetches (`cutPaidAddress` of
 *  `intake/withholding`), and where a member gave it here or in the inbox (`cutInReasons` of `intake/inbox`) as
 *  evidence, a citation, a reason or what shows a document genuine, and wrote nothing more (`attributionsChanged` names
 *  the documents this changes the attribution of). It stays whole only where another captured it as a public page. The
 *  screen shows the member the path that stays, before and after, and says that the rest is destroyed. A mark made
 *  again may cut it further; one taken back brings nothing back, nor does a part of a team's copy opened later (rule: a
 *  copy put back). What was searched for is not asked, and is not to be written: so no reason is taken but the service.
 *
 *  While any litigation hold stands in the team, or none can be asked about, no service can be named, since that
 *  destroys what a hold keeps, and the arrival, where it was signed in, stays lowered as it is; a mark can be taken
 *  back. Its rung is terminal, and what it destroys can never be brought back. Admitted to a session of the member who
 *  captured it, holding contribute. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:waqscn — A paid people-search database is used only by a member's own act, on their own account or the team's, under the vendor's terms
export const markPaidResult: Op<
  {
    readonly document: string;
    readonly arrived: Instant;
    readonly service: string | null;
    readonly keep: string | null;
  },
  { readonly document: InformationId; readonly mark: PaidMark | null } & AddressKept,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | DocumentUnknown
  | ArrivalUnknown
  | NotTheCapturer
  | AddressNotCut
  | HoldInPlace
  | HoldUnknown
  | WordsMalformed,
  "authored"
> = markPaidResultImpl;

/** Takes a document, and answers the marks standing on it. Admitted to a member's session. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const paidMarks: Op<
  { readonly document: string },
  readonly PaidMark[],
  ArgumentsMalformed | NotASession | DocumentUnknown,
  "look"
> = paidMarksImpl;

/** Takes the handle, and returns the reader capture asks whether an arrival is a paid result: true where a mark stands
 *  on it; `null`, which keeps it lowered, where none does and it came signed in, by a fetch or in the member's browser,
 *  or whether it did cannot be told; and false for every other. A mark put back with the team's copy counts as any. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
export const paidReader: (sources: Sources) => PaidReader = paidReaderImpl;

// ---- expunging ----

/** Takes a source, an entry, a ground and a reason, and removes the entry's detail and its evidence, and that of every
 *  consent to it, for every reader, under the same rules as `expungeItem` of `intake/inbox`. That something of its kind
 *  became known stays, with who recorded it, the readings of it and the expunging (`SourceEntry.expunged`), and it
 *  counts on the ladder as before; its public citation goes too. Admitted to a session of a member who holds contribute
 *  and may see the source, a reader of the detail or not. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:97pwfh — The team may record that a detail is known without storing it
export const expungeDetail: Op<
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
  | DemandKindUnlisted
  | WordsMalformed
  | HoldInPlace
  | HoldUnknown,
  "authored"
> = expungeDetailImpl;

/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the expungings of a
 *  detail made while a litigation hold stood, or could not be asked, for the package that keeps the holds, as
 *  `expungedUnderHold` of `intake/inbox` returns those of an item: that one was made, on what ground, by whom and when,
 *  and never of which source. Internal: it applies no sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:xvmk0h — A source's records are exempt from purge and never leak
export const detailsExpungedUnderHold: (
  sources: Sources,
  after: SourceFeedPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: SourceFeedPosition;
    readonly was: "detail";
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: SourceFeedPosition | null;
} = detailsExpungedUnderHoldImpl;

// ---- what members are told ----

/** What an item about a consent in doubt says: that a withdrawal from before the team's copy was put back came to
 *  light. */
export type WithdrawalFoundCode = "earlier_withdrawal_found";

/** What an item about a stored detail that was opened says, with `by`, who recorded the consent: whom it may be told to
 *  now. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
export type DetailOpenedCode = "team_may_be_told" | "public_may_be_told";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. The first, a To-do
 *  for each consent in doubt (rule: a consent in doubt), whoever may see the consent and holds contribute being free to
 *  take it, and seen by nobody else. It names the source by their id and says nothing else of them. It offers
 *  `settleConsent`, and leaves by itself once that was said against each withdrawal. The second, a Status item, tells each
 *  member named to read a stored detail that another recorded a consent here which shows it, a source's own answer too.
 *  It names the source by their id, offers `recordWithdrawal`, and leaves by itself once the consent shows nothing. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const WITHDRAWAL_ITEMS: readonly [ItemKind<WithdrawalFoundCode>, ItemKind<DetailOpenedCode>] =
  WITHDRAWAL_ITEMSImpl;
