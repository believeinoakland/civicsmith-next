// The contract of `slice/case-signing`: the one act that can't be undone. An owner signs the case they prepared, once,
// with their own key in their own session, and the edition is published now, or at a time they set. The whole case is
// checked again right before it becomes public.
//
// What is signed, and every check of it, is `slice/case-preparation`'s; whether a signature stands, and all that is
// public, is `slice/publication`'s. This package joins the two: it says what the key will sign, takes the signatures,
// carries the files, asks last whether a source has withdrawn, publishes, and does what follows. It also keeps three
// things that no reader outside is ever told: who signed, in which session; which question a published finding was
// divided from or beside, until that question is published too; and what of a project's thinking would tell of a source
// its cases withhold.
//
// It lives in a project's scope, so every act and read names the project. Until an edition is public nothing here says
// that there is one to anybody who has not joined its project: a signing, a prepared case and a project answer them as
// ones that do not exist. It keeps no words of a case and no words of a member's, so nothing here can need expunging.

import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  EveryProjectReader,
  NotAnOwner,
  NotASession,
  PositionReader,
} from "@civicsmith/kernel-authority";
import type { AwayCredentials, SigningKey } from "@civicsmith/kernel-credentials";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  FileAbsent,
  HoldInPlace,
  HoldUnknown,
  OwnerReadings,
  PackageDeclaration,
  ProjectScope,
  ProjectScopes,
  Randomness,
} from "@civicsmith/kernel-store";
import type { CaseFault, CaseWant } from "@civicsmith/slice-case-checks";
import type { CaseFormatUnknown, CaseMethodUnknown } from "@civicsmith/slice-case-document";
import type { CaseDraftId, CaseDrafts, DraftAside, DraftPublished, DraftUnknown } from "@civicsmith/slice-case-drafts";
import type { ProjectUnknown } from "@civicsmith/slice-case-evidence";
import type {
  CaseNotReady,
  NotHeld,
  PreparationId,
  PreparationUnknown,
  PreparedByAnother,
  Preparing,
  VoidCause,
} from "@civicsmith/slice-case-preparation";
import type { Inquiries } from "@civicsmith/slice-inquiry";
import type { ProjectStances } from "@civicsmith/slice-project-stances";
import type { Projects } from "@civicsmith/slice-projects";
import type {
  EditionRef,
  FileBeingDestroyed,
  KeyNotAccepted,
  SignatureRefused,
  TeamDiffers,
} from "@civicsmith/slice-public-docket";
import type {
  CaseChecksFailed,
  EditionRefusal,
  EvidenceUnsigned,
  FindingUnsigned,
  Publication,
} from "@civicsmith/slice-publication";

// ---- binding ----

/** What this package declares to the store and to ops: its name, a project's scope, its tables, no id kind and its
 *  dependencies. Who signed what, when, in which session, what came of it, what is held to be linked, and what was
 *  judged of a project's thinking are exported, the session for administrators only. A signature over an edition that
 *  is not public never travels, and is cleared once its signing was stopped or canceled, or its edition is published.
 *  */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export declare const CASE_SIGNING_PACKAGE: PackageDeclaration<ProjectScope>;
/** What the rows of this package name, for an export: no file. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const CASE_SIGNING_READINGS: OwnerReadings;

/** The handle of this package, given by the composition root to the packages that fill its slots. */
export type CaseSigning = Branded<object, "CaseSigning">;

/** Answers the name of the time zone that governs where the team is, a local correction first, or `null` where none is
 *  held. */
export type ZoneReader = () => string | null;

/** What this package is given at startup: its store handle, which names no project yet; its holds on ops, the scheduler
 *  and items, bound with `CASE_SIGNING_ITEMS`; the handles of the packages it joins; authority's readers; what makes the credential of a member away, used only to go on with what that member signed;
 *  the team's zone; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type CaseSigningStart = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly preparing: Preparing;
  readonly publication: Publication;
  readonly caseDrafts: CaseDrafts;
  readonly projects: Projects;
  readonly stances: ProjectStances;
  readonly inquiries: Inquiries;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly everyProject: EveryProjectReader;
  readonly away: AwayCredentials;
  readonly zone: ZoneReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given; tells `slice/project-stances` how far each project's thinking was opened, and
 *  what of it would tell of a source (`registerOpened`, by `opens` of the case as prepared and by `judgeThinking`);
 *  registers its producer of items and its consumers; provides every op below; and returns the handle, or refuses.
 *  Called once by the composition root, at startup.
 *
 *  **How far a project was opened** is the widest its publishers chose in any edition published: a later edition that
 *  keeps the rest closed takes nothing back from whoever was let in. Something of its thinking tells of a source unless
 *  an owner judged that it doesn't, for every material whose source is withheld by any published edition of the project
 *  or by the case being composed, whose text carries the thinking; what was last judged to tell of one always does. What
 *  the case being composed withholds is given to the reader with each thing asked of it, since that text can't be taken
 *  back.
 *
 *  **Consumers.** Each takes a bounded batch a firing, may be stopped at any instant or run beside another, claims a
 *  signing for a time before it carries it on, and wants no wake with nothing to do. None asks an AI, or anything of
 *  another party's server. A team that signs nothing pays for the reading of these rows alone.
 *  - `case-publishing` takes each edition whose set time has come, the earliest first, never before it, and however
 *    late; and goes on with each signing whose files the call that made it did not all carry. It acts for the member
 *    who signed, only while they may still publish it, and does nothing they did not sign. It runs every check again,
 *    before the first file and at the end. Once an edition is in the published record it does what follows: the
 *    prepared case and its draft are closed, by which its credits are permanent and the outcomes it states wait for no
 *    later edition, and the case file is written. The published record alone says that an
 *    edition is out, so whatever a stop left undone is found there and done. The project's stake is shown in the very
 *    turn that publishes, by the act and the consumer alike (`showStake`); one that can't be read then takes nothing
 *    back, since the signed text states it, and is tried again until it is shown. *Cost:* for each edition, every check
 *    of its case at its time and again at the end, and each of its files read once and written once. What must be tried
 *    again is tried at growing intervals, at most an hour apart: some thirty times at the most, each one run of checks.
 *  - `held-references` reads what was published, and links each published finding to the question it was divided from,
 *    or beside, once that question is a finding of a published edition; one published already by then is linked at
 *    once. The reference held longest goes first. What it holds until then is told to nobody, in no read, count or
 *    item. *Cost:* a read of its own rows and of what was published since it last looked, once for each edition. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:f354y7 — An edition whose publishing time passed while no alarm fired is taken at the next firing, never early
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export declare const startCaseSigning: (
  start: CaseSigningStart,
) => Outcome<
  CaseSigning,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;

/** Which prepared case, in which project, as an op is given it. */
export type PreparationNamed = { readonly project: string; readonly preparation: string };

// ---- before signing ----

/** One request for comment still open on the case: whom the team asked, and when; when the window closes, `null` for
 *  none set; and what a reply received answers, in the words the record has, `null` where none came. It is one line of
 *  fact, and holds nothing back. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export type OpenRequest = {
  readonly asked: string;
  readonly at: Instant;
  readonly closes: Instant | null;
  readonly answered: string | null;
};

/** What the owner's key will sign, exactly, each a text in the namespace `NS_RATIFY` of `found/signatures`: the case
 *  document's; each finding's of its chain, by its key in the document, one carried over from an earlier edition
 *  included; and each document's and observation's, by the fingerprint the text states of it, which is a sealed one
 *  where a copy travels in place of the file. One confirmation signs all of them and nothing else, all by one key. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type Statements = {
  readonly case: string;
  readonly findings: readonly { readonly finding: string; readonly statement: string }[];
  readonly evidence: readonly { readonly material: string; readonly statement: string }[];
};

/** One signing of a prepared case, opaque: given back with the signatures, and good once. So an act sent twice
 *  publishes once, and one that arrives after its signing was canceled brings nothing back. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export type SigningRef = Branded<string, "SigningRef">;

/** No time zone is held for the team, so no local time can be read. */
export type NoZone = "no_zone";

/** What an owner is told before they sign:
 *  - `as`: the edition this creates;
 *  - `keys`: those of their keys under which a signature would be accepted now. Empty says that they can't sign yet: a
 *    key is registered first, and an administrator approves it. One opened by a passphrase is the ordinary way: none is
 *    refused or delayed for want of a device, and what a passphrase risks was said where the key was registered;
 *  - `setTime`: the zone a set time is read in, or why none can be set now. Publishing at once stays open;
 *  - `hourToldUntil`: the end, by UTC, of the day on which an unnamed source's material last came in, `null` for none
 *    or one that has passed. Published before it, at once or at a set time, the case shows by its own publishing time
 *    that the material was in by then. Where the team is, that can be well into the next day. It refuses nothing;
 *  - `requests`: the requests for comment still open, `null` where they can't be read, which holds nothing back;
 *  - and either that the case stands, with what the key signs, or what fails and is wanted, and then nothing to sign. A
 *    contribution whose member has not answered for this edition is wanted only where no level is kept for it from the
 *    last edition published (`CreditShown` of `slice/case-evidence`): one that is kept is signed as it stands, once
 *    its member has been asked again (`credit_asked`). */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:cg6zej — Publication ceremony
export type ToSign = {
  readonly as: EditionRef;
  readonly keys: readonly SigningKey[];
  readonly setTime: { readonly zone: string } | { readonly not: NoZone | HoldInPlace | HoldUnknown };
  readonly hourToldUntil: Instant | null;
  readonly requests: readonly OpenRequest[] | null;
} & (
  | { readonly ready: true; readonly signing: SigningRef; readonly statements: Statements }
  | { readonly ready: false; readonly faults: readonly CaseFault[]; readonly wants: readonly CaseWant[] }
);

/** The prepared case is signed already, and waits for its time or is being published (`signings`). */
export type AlreadySigned = "already_signed";

/** Takes a prepared case, runs every check a publication makes over it as the record stands now, and answers what its
 *  owner's key would sign, or what stands in the way, writing nothing. The text itself, and all its owner should know
 *  of it, are read beside it (`readPrepared`), since a signature is over that text. Admitted to a session of the owner
 *  who prepared it: another prepares it again. */
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export declare const whatToSign: Op<
  PreparationNamed,
  ToSign,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld | AlreadySigned,
  "look"
>;

// ---- signing, and publishing ----

/** What an owner signed: each statement of `Statements`, with its own signature in the statement's place, armored, by a
 *  key of either kind. A personal key signs each by itself. Where a device asks its owner at every signature, it signs
 *  once what `stateTogether` of `found/signatures` makes of them all, and each one's signature is that one followed by
 *  its text of `after`; so one confirmation is enough for either kind, and each stays checkable by itself. */
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export type Signatures = {
  readonly case: string;
  readonly findings: readonly { readonly finding: string; readonly signature: string }[];
  readonly evidence: readonly { readonly material: string; readonly signature: string }[];
};

/** A day, `YYYY-MM-DD`, and a time on a 24-hour clock, `HH:MM`, where the team is. */
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
export type LocalTime = { readonly date: string; readonly time: string };
/** It is no day, or no time, of the calendar and the clock. */
export type TimeMalformed = "time_malformed";
/** The clocks change over that minute, so that it never comes, or comes twice. Another is chosen. */
export type TimeNotOne = "time_not_one";
/** The time has come already: the case is published at once, or at a later one. */
export type TimePassed = "time_passed";
/** Why a time can't be set. A litigation hold on the case, its project or anything the case carries stops what is
 *  published by schedule, and so does one nobody could be asked about. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export type TimeRefused = TimeMalformed | TimeNotOne | TimePassed | NoZone | HoldInPlace | HoldUnknown;

/** What was given is out of date. Of a `SigningRef`: another signing has been made since, or that one was made with
 *  other signatures or for another time, and `whatToSign` is read again. Of a `SigningStamp`: the case was signed again
 *  or its time moved since, and `signings` is. */
// canon:343836 — A write over a stale base is never silently applied
export type SigningMoved = "signing_moved";

/** Why a signed case is not published. */
export type PublishRefused =
  | NotHeld
  | CaseNotReady
  | CaseFormatUnknown
  | CaseMethodUnknown
  | CaseChecksFailed
  | FindingUnsigned
  | EvidenceUnsigned
  | SignatureRefused
  | KeyNotAccepted
  | TeamDiffers
  | EditionRefusal;

/** Where a signing stands:
 *  - `publishing`: its files are being carried, and nothing of it is public. It goes on alone. What voids the prepared
 *    case stops it, so an owner who would stop it ends the hold (`endHold`);
 *  - `waiting`: for the time set, as it was set and as the instant that is, with who set it last and when; and whether
 *    it falls before `ToSign.hourToldUntil`, so that a later one is wanted, `null` to whoever may not read all of the
 *    case;
 *  - `published`: since when;
 *  - `stopped`: it was not published, and won't be: publishing it takes a new signing. With why; what had changed,
 *    where the check no longer held; and, for an owner alone, which checks failed or what was wanted, `null` to anyone
 *    else;
 *  - `canceled`: by an owner, who and when. The prepared case is held as before, and may be signed again. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export type SigningStands =
  | { readonly is: "publishing" }
  | {
      readonly is: "waiting";
      readonly at: Instant;
      readonly local: LocalTime;
      readonly zone: string;
      readonly setBy: Actor;
      readonly setAt: Instant;
      readonly tellsHour: boolean | null;
    }
  | { readonly is: "published"; readonly at: Instant }
  | {
      readonly is: "stopped";
      readonly at: Instant;
      readonly why: StoppedBy;
      readonly changed: readonly VoidCause[];
      readonly failed: readonly (CaseFault["check"] | CaseWant["want"])[] | null;
    }
  | { readonly is: "canceled"; readonly by: Actor; readonly at: Instant };

/** One signing as it stands now, opaque: another at each change, and of each signing of a case. It is given back to
 *  move or cancel exactly what was shown, so neither a late request nor another owner's act is ever overridden unseen.
 *  */
// canon:343836 — A write over a stale base is never silently applied
export type SigningStamp = Branded<string, "SigningStamp">;

/** One signing: the prepared case and the edition it is; who signed it, and whose session delivered it, two facts
 *  though one member today; the key; when; where it stands; and its stamp. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xx89t3 — Every authored act is attributed
export type SigningShown = {
  readonly preparation: PreparationId;
  readonly as: EditionRef;
  readonly by: Actor;
  readonly deliveredBy: Actor;
  readonly key: SigningKey;
  readonly signedAt: Instant;
  readonly stands: SigningStands;
  readonly stamp: SigningStamp;
};

/** Takes a prepared case, the signing `whatToSign` gave, its signatures, and the time to publish at, or `null` for
 *  now; and publishes the case, answering where it stands. The owner confirms the signing by the
 *  device that holds their key, by a security key, or by the passphrase of a key their browser holds. The
 *  door asks the member's password at every call (`kernel/ops`' `asksPassword`), and none of it comes here. Every signature is verified, and every check of the case made
 *  again, before anything is recorded or carried: a call refused has published nothing and left nothing. One stopped
 *  after that is answered as `stopped`.
 *
 *  **Now:** the files are carried, as many as the call can, and the rest after it. Then, in one turn, whether a source
 *  withdrew is asked last and the edition is published whole, or not at all. From then it is public for good: a
 *  correction is a new edition. What the publisher chose of the project's thinking opens with it.
 *
 *  **At a time:** the signatures are held, nothing of the case is public, and no file is carried, until that time. Then
 *  every check is made again, and the edition is published only if the case's check is still held and nothing refuses
 *  it; otherwise it is stopped, once, and its owners are told. What voids the check, and which changes since undone it
 *  can see, is as `HeldState` of `slice/case-preparation` says. A litigation hold that stands then stops it. A case
 *  with many files appears some minutes after the time.
 *
 *  The time it was signed is public with the edition, and is told by its day alone, by UTC (`dayOf` of
 *  `slice/case-facts`), where the hour would show that an unnamed source's material was in by then. The same call
 *  sent again is answered as the signing stands. Admitted to a session of the owner who prepared the case, and to no
 *  administrator in their place. Rung: irreversible; it can never be undone, and its effect is outside the team. */
// canon:17htym — Publication is one-way
// canon:ybm701 — The publisher is the owner whose signature commits the case
// canon:ben2x2 — A case is committed only under an owner's signature
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:syxd9g — A case is delivered only by a joined participant, or by the founder
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
// canon:5fms5n — Choose when it becomes public, enter your password again, and sign
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:36t8tj — The checks before signing
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:f5684r — A consent covers one entry for one audience
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:f354y7 — An edition whose publishing time passed while no alarm fired is taken at the next firing, never early
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
export declare const signCase: Op<
  PreparationNamed & {
    readonly signing: string;
    readonly signatures: Signatures;
    readonly at: LocalTime | null;
  },
  SigningShown,
  | ArgumentsMalformed
  | NotASession
  | PreparationUnknown
  | NotAnOwner
  | PreparedByAnother
  | SigningMoved
  | TimeRefused
  | PublishRefused
  | ForeignCode,
  "authored"
>;

/** How long an edition is tried for, from when its publishing began, while something it needs can't be asked or read: a
 *  file store, whether a hold stands, a part of the record; or while a file it carries is being destroyed with an
 *  edition deleted, or was destroyed after it was carried, which is then carried anew. What is found to have changed
 *  stops it at once. */
// canon:8ghvb1 — Undetermined is a first-class answer
export declare const PUBLISHING_TRIED_HOURS: 24;
/** Something needed could not be asked or read for as long as `PUBLISHING_TRIED_HOURS`. */
export type GaveUp = "gave_up";
/** Why an edition already signed was not published: what would have refused its signing, but for a file being
 *  destroyed, which it waits for; its signer is no owner any more, or no active member; a litigation hold stood at its
 *  set time; a file it carries is gone from the team's store; or it was given up. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export type StoppedBy = Exclude<PublishRefused, FileBeingDestroyed> | NotAnOwner | HoldInPlace | FileAbsent | GaveUp;

/** The prepared case waits for no time: it is not signed, or is stopped, canceled or published, or its time has come.
 *  */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
export type NotWaiting = "not_waiting";

/** Takes a signed case that waits, its stamp and another time, and has it publish then, under the same signatures: no
 *  signature says when. Every earlier time is kept, with who set it. Admitted to a session of any owner of the project.
 *  Rung: reversible, until the time comes. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:343836 — A write over a stale base is never silently applied
export declare const movePublishing: Op<
  PreparationNamed & { readonly stamp: string; readonly at: LocalTime },
  SigningShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | NotWaiting | SigningMoved | TimeRefused,
  "authored"
>;
/** Takes a signed case that waits and its stamp, and has it not publish: its signatures are cleared, and publishing it
 *  takes a new signing. Admitted to a session of any owner of the project. Rung: reversible. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:343836 — A write over a stale base is never silently applied
export declare const cancelPublishing: Op<
  PreparationNamed & { readonly stamp: string },
  SigningShown,
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | NotWaiting | SigningMoved,
  "authored"
>;

/** The most items one page holds. A larger limit is read as this one, and one that is no positive whole number as 1. */
export declare const CASE_SIGNING_PAGE_MAX: 200;
/** The position given is not one the read gave. */
export type PositionMalformed = "position_malformed";
/** Takes a project, a position (or `null`) and a limit, and answers its signings, newest first, those stopped and
 *  canceled included, with the position to read on after, `null` at the end. Admitted to a session of a member who has
 *  joined it; the public record gives the key and never the member. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:yw3b6b — A hidden project answers as an id that names nothing
export declare const signings: Op<
  { readonly project: string; readonly after: string | null; readonly limit: number },
  { readonly items: readonly SigningShown[]; readonly next: string | null },
  ArgumentsMalformed | NotASession | ProjectUnknown | PositionMalformed,
  "look"
>;

// ---- asking an owner ----

/** Takes a draft and whether to ask, and asks the project's owners to prepare its case and sign it, or takes the asking
 *  back, answering whether it now stands and who asked first. It changes nothing of the draft, and one asked for
 *  already is not asked again; any member who may ask may take it back. Admitted to a session of a member who has
 *  joined the project and holds contribute. Rung: reversible. */
// canon:cg6zej — Publication ceremony
// canon:ben2x2 — A case is committed only under an owner's signature
export declare const askToSign: Op<
  { readonly project: string; readonly draft: string; readonly ask: boolean },
  { readonly draft: CaseDraftId; readonly asked: { readonly by: Actor; readonly at: Instant } | null },
  ArgumentsMalformed | NotASession | DraftUnknown | CapabilityMissing | DraftPublished | DraftAside,
  "authored"
>;

// ---- what of a project's thinking would tell of a source ----

/** The case rests on something this owner may not see (`unseen` of `PreparedShown`), so they can't judge what would
 *  tell of its sources. */
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export type CaseUnseen = "case_unseen";

/** The most things one act judges, or one read answers for. */
export declare const THINKING_AT_ONCE: 200;
/** Whether something of a project's thinking may be shown where that is opened: an owner judged that it tells of no
 *  source withheld; that it does tell; or it is `not_judged`, for want of a judgment or because this case or a
 *  published edition withholds another source, and is kept back as one that tells. With who judged it last and when. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export type ThinkingJudged = {
  readonly thing: string;
  readonly stands: "tells_of_none" | "tells" | "not_judged";
  readonly last: { readonly by: Actor; readonly at: Instant } | null;
};
/** Takes a prepared case, held or published, and things of its project's thinking, each an act or a record by its id,
 *  with whether it would tell a reader of a source that this case withholds; and records it, all or none, answering
 *  how each stands. Only a reader can judge it, so nothing is suggested, and what nobody judged stays back. It bears
 *  on what `slice/project-stances` lets be shown of a project opened, and on what a case opened to the public carries,
 *  which is prepared after. It takes nothing out of an edition published. A later judgment takes the place of an
 *  earlier one. An id that names nothing the project has is taken like any other, so an answer never says what is
 *  there. Admitted to a session of an owner who may read all of the case. Rung: reversible. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export declare const judgeThinking: Op<
  PreparationNamed & { readonly things: readonly { readonly thing: string; readonly tells: boolean }[] },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld,
  "authored"
>;
/** Takes a prepared case, held or published, and things of its project's thinking, and answers how each stands. That a
 *  thing tells of a source is itself such a detail, so it is admitted as `judgeThinking` is. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
export declare const thinkingJudged: Op<
  PreparationNamed & { readonly things: readonly string[] },
  readonly ThinkingJudged[],
  ArgumentsMalformed | NotASession | PreparationUnknown | NotAnOwner | CaseUnseen | NotHeld,
  "look"
>;

// ---- the slots higher packages fill ----

/** A reader is already registered in that slot. */
export type SlotFilled = "slot_filled";

/** Answers at once, waiting for nothing, whether a litigation hold covers any of what it is given, and never which:
 *  a project; a case of it; and what that case carries, each document and observation it publishes and each action it
 *  states, by its id. It answers `null` where that can't be told of one of them and no other is held. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export type HoldsReader = (of: {
  readonly project: Id<string>;
  readonly case: Id<"CASE">;
  readonly carries: readonly Id<string>[];
}) => boolean | null;
/** Takes the handle and the reader of the package that keeps litigation holds, and registers it; there is one. Until it
 *  is, no time can be set, since nobody can say that no hold stands. Publishing at once asks for none. */
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export declare const registerHolds: (signing: CaseSigning, reader: HoldsReader) => Outcome<true, SlotFilled>;

/** Answers the requests for comment still open on a case being signed, that the call may see, oldest first, or `null`
 *  where they can't be read. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export type OpenRequestsReader = (
  ctx: CallContext,
  project: Id<string>,
  of: { readonly draft: CaseDraftId; readonly case: Id<"CASE"> },
) => readonly OpenRequest[] | null;
/** Takes the handle and the reader `slice/action` offers, and registers it; there is one. Until it is, `ToSign` says
 *  that they can't be read. */
// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export declare const registerOpenRequests: (
  signing: CaseSigning,
  reader: OpenRequestsReader,
) => Outcome<true, SlotFilled>;

// ---- what members are told ----

/** What an item about a signed case that was not published says: that its set time came, or that it was being
 *  published; and why. */
export type NotPublishedCode = "set_time_stopped" | "publishing_stopped" | StoppedBy;
/** What an item says to a project's owners of a draft somebody asked them to sign. */
export type AskedToSignCode = "asked_to_sign";

/** The kinds of item this package puts before members, for the composition root to bind to the catalog. Each goes to
 *  the project's owners, is seen by who has joined it, and leaves by the general "resolve", since an owner may decide
 *  to do nothing more.
 *
 *  A To-do for each signing that was stopped, once: the case is to be prepared or signed again. It says why by the code
 *  alone, never which source, person or check. It offers `prepareCase`, and `signCase` while the check is held, and
 *  leaves by itself once the case is signed again or the edition is published.
 *
 *  A To-do for a draft an owner was asked to sign (`askToSign`), saying who asked. It offers `prepareCase`, and
 *  leaves by itself once the case is signed, the asking is taken back, or the draft is published or set aside. */
// canon:e4yyk8 — The ceremony's last step offers publishing now or at a set local date and time
// canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
// canon:cg6zej — Publication ceremony
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
// canon:z23afj — An item's door belongs to its producer
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export declare const CASE_SIGNING_ITEMS: readonly [ItemKind<NotPublishedCode>, ItemKind<AskedToSignCode>];
