// The contract of `slice/network`: the weekly seal. When a week has ended, what each project's members worked on in it is
// listed, sealed under one digest for the whole team, and that digest is given an independent timestamp; when a project
// publishes a case, the weeks that relate to it are opened. A week's work can be proven this way only from about when it
// was sealed, so a week is sealed whether or not anyone will ever open it. The form of a seal and of an opening is
// `slice/seal-format`'s, which a stranger's checker reads too.
// The package runs unattended. No line of a seal, no salt and no root is ever answered before it is opened: it answers
// what was opened, which is public; to a member of a project, which of its weeks a case would open; to administrators,
// that a week has long gone without its proof; and, for operating the copy, whether a week waits.

import type { AttestFailure, Attesting } from "@civicsmith/intake-attestations";
import type { HostHeld } from "@civicsmith/intake-fetch";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, Op, PackageOps } from "@civicsmith/kernel-ops";
import type { Projector, RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  HeadScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type { Publication } from "@civicsmith/slice-publication";
import type { SealedWork, SealWeek } from "@civicsmith/slice-seal-format";
import { armWeeklySeal as armWeeklySealImpl } from "./src/consumer.ts";
import { gatherWorked as gatherWorkedImpl } from "./src/gather.ts";
import {
  SEAL_LATE_DAYS as SEAL_LATE_DAYSImpl,
  sealHealth as sealHealthImpl,
  sealsBehind as sealsBehindImpl,
} from "./src/health.ts";
import { NETWORK_READINGS as NETWORK_READINGSImpl } from "./src/readings.ts";
import {
  OPENINGS_PAGE_BYTES as OPENINGS_PAGE_BYTESImpl,
  openingsAfter as openingsAfterImpl,
  weeksToOpen as weeksToOpenImpl,
} from "./src/reads.ts";
import { NETWORK_REBUILD as NETWORK_REBUILDImpl } from "./src/rebuild.ts";
import { startNetwork as startNetworkImpl } from "./src/start.ts";
import { NETWORK_PACKAGE as NETWORK_PACKAGEImpl } from "./src/tables.ts";

// ---- what network is given ----

/** Answers the id of every project held, hidden and closed ones included, or `null` when they cannot be read. It takes
 *  no caller, since the scheduler asks for a wake without one, and its answer is shown to nobody. Given by the
 *  composition root from the package that keeps the projects, and read at each use. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export type ProjectsReader = () => readonly Id<string>[] | null;

/** Something done on what its package keeps as a row and not as a record of the change feed, such as a step, a draft or
 *  a hypothesis: its place in that package's feed; the row, by its id, or, for what has none of its own, as a decision
 *  on something noticed, by a name that nothing else of the feed has; the project it was done in, or `null`; when; and
 *  whether a member did it by their own act. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export type RowWorked = {
  readonly position: number;
  readonly row: string;
  readonly project: Id<string> | null;
  readonly at: Instant;
  readonly byMember: boolean;
};

/** Answers what was done after a position (`null` for the start), at most the limit, in the order it was done, by
 *  positions and instants that only increase. It applies no sight, and what it answers is shown to nobody. */
export type RowsWorked = (after: number | null, limit: number) => readonly RowWorked[];

/** The readers of what members did to prepare a project's cases for publishing, one for each package that keeps some of
 *  it, since each counts its positions by itself: on the evidence of a draft's case (`evidenceMovedAfter` of
 *  `slice/case-evidence`), acknowledging what stands against one (`acknowledgedAfter` of `slice/case-checks`), and on a
 *  prepared case (`preparationsWorkedAfter` of `slice/case-preparation`). */
export type PreparationsWorked = {
  readonly evidence: RowsWorked;
  readonly checks: RowsWorked;
  readonly prepared: RowsWorked;
};

/** What network is given at startup: its own handles, that on ops among them; a projector of its own, opened on every
 *  scope but the published; the readers of what was done on steps (`stepsChangedAfter` of `slice/steps`), on the
 *  drafts of a project's cases (`draftsWorkedAfter` of `slice/case-drafts`), on preparing them
 *  (`PreparationsWorked`), on hypotheses and what the system noticed
 *  (`understandingChangedAfter` of `slice/understanding`), on aspirations and goals (`aspirationsChangedAfter` of
 *  `slice/aspirations`), on the cures of a breach, linked or ended (`determinationsChangedAfter` of
 *  `slice/determinations`), on actions, their letters among it (`actionsChangedAfter` of `slice/action`), and on the
 *  dates of actions (`datesChangedAfter` of `slice/action-dates`); the published record; the reader of the
 *  projects; the reader of the producing team recorded, the one `kernel/record` is given; the handle of
 *  `intake/attestations`, by which it calls `timestampMade` and nothing else; the clock; and the randomness every salt, every place and every empty branch of a seal is drawn from. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type NetworkStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly projector: Projector;
  readonly worked: {
    readonly steps: RowsWorked;
    readonly drafts: (project: Id<string>) => RowsWorked;
    readonly preparations: (project: Id<string>) => PreparationsWorked;
    readonly understanding: RowsWorked;
    readonly aspirations: RowsWorked;
    readonly cures: RowsWorked;
    readonly actions: RowsWorked;
    readonly dates: RowsWorked;
  };
  readonly scheduler: SchedulerHold;
  readonly publication: Publication;
  readonly projects: ProjectsReader;
  readonly team: TeamReader;
  readonly attesting: Attesting;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

// ---- starting ----

/** What network declares to the store, the record, ops and the scheduler: its name, the head scope, its tables, no id
 *  kind and its dependencies. The head, because one digest covers every project's week. What is sealed is exported
 *  for administrators alone: whoever holds it can open every seal, and a team that moves its copy without it could
 *  open none. What was opened is exported, each opening under its edition, week and part, so that a copy made from an
 *  export opens nothing a second time. A purge of a record clears the lines that name it, which then can never be
 *  opened; what was opened is public and no purge clears it. An expunging of what a record holds reaches nothing
 *  here, since a line holds no content and no digest of any. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:0c6kn6 — Purge
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const NETWORK_PACKAGE: PackageDeclaration<HeadScope> = NETWORK_PACKAGEImpl;

/** What network's rows name, for an export: no file, text or history, in any table whose rows travel. The composition
 *  root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NETWORK_READINGS: OwnerReadings = NETWORK_READINGSImpl;

/** What network does over its own tables once a team's copy is put back: nothing by itself. Where it stands in each feed,
 *  what it gathered of the record's changes in a week not yet sealed and which editions a week may still be opened for
 *  come back empty, and its consumer reads the feeds again from their start; a week sealed or opened before is neither
 *  sealed nor opened again. What was gathered of the work on such rows (`NetworkStart.worked`) travels, for
 *  administrators alone, since their packages' feeds do not: a copy seals it with its week. Work on them after
 *  `gatherWorked` was last called for the export is not in the copy, and is in no seal of the copy's.
 *  Which records were purged before is not told by a copy, so a record purged in the week the copy was taken may still
 *  have a line in that week where a version written in it cites the record. The composition root registers it with the package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NETWORK_REBUILD: OwnerRebuild = NETWORK_REBUILDImpl;

/** Network's handle. */
export type Network = Branded<object, "Network">;

/** The consumer or the op could not be registered; the detail names the package that refused (`kernel`) and its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what network is given, registers the consumer `weekly-seal`, provides the op `sealsBehind`, and returns the
 *  handle, or refuses. Called once, at startup.
 *
 *  The consumer does three things, the oldest week first, each a step that a stopped or a second run takes up from what
 *  is stored:
 *
 *  - It seals every week that has ended in which a member worked on any project, once, as `WorkCounted` says. A week
 *    ended while the copy was not running is sealed when it runs again, with no line it could not have had then.
 *    While the projects or the team's slug cannot be read no week is sealed, so that none is left out. A record whose
 *    owner cannot say its focus is asked for again for three days from the first asking, and the week waits; what the
 *    others answered is kept meanwhile. After three days the week is sealed without that record, and `sealHealth`
 *    says so; at once, where the owner registered no reader, since none will answer. The week's digest is stored last,
 *    and after it nothing is added to that week.
 *  - It asks for each sealed week's timestamp, by `timestampMade`, until one is given. What it is brought counts as
 *    one only if the token, of `SEAL_TOKEN_BYTES` at most, can be read, is over the week's statement and states an
 *    instant not before the week ended; anything else is as if none was given. Each week has one timestamp, so a seal
 *    made or timestamped late shows it.
 *  - It opens, for each edition the published record says was published, the weeks that `OpeningMade` says.
 *
 *  **When it wants the alarm.** At the end of a week in which anything changed; and at once for work that can be done
 *  now: an ended week with nothing in its way, or an edition with a timestamped week not yet opened for it. Work that a
 *  run found in the way of something waits for an instant it keeps, later at each failure and at most a day off, so its
 *  wake is never left in the past: the projects, the slug or a focus not read, and a timestamp not given. Only a
 *  timestamp is put off longer, where `host_held` says until when not to ask, which always holds. An edition that waits
 *  for its week to end, to be sealed or to be timestamped wants nothing of its own: the run that ends the wait opens
 *  for it. A run that stops with work left reports that it ended rows; one that throws, since one of the three failed,
 *  cannot, so what the others left waits for an instant too. Otherwise it wants none. The first change of a week moves
 *  the alarm only through `armWeeklySeal`.
 *
 *  **What it costs a team.** Asked for its wake, it reads its own rows, what was published since it last looked and, until
 *  it finds one change since the last week it closed, one row of the feed of each project and team-wide scope; of all
 *  of them where a later week has ended since, in which a change may stand elsewhere. Once a week it reads the week's
 *  changes, the versions members wrote in it, and the focus of each team-wide record they changed; and, where one was,
 *  what its scope's feed tells since, once a run. Each edition published asks the published record once for each record
 *  its project's seals name. One timestamp is asked for in a week with work. A copy in which nothing changes pays for the reads of the wake alone, and is never woken. */
// canon:aqe6nw — What a consumer costs a team
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export const startNetwork: (
  start: NetworkStart,
) => Outcome<Network, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  startNetworkImpl;

/** Takes the handle and arms the alarm at the wake `weekly-seal` wants, returning the instant it is set for, or `null`.
 *  The composition root calls it after every call that committed a change of the record or published an edition, so no
 *  package that writes has to know of the seal. One never armed is still found at a start, at the next firing, and, once
 *  its wake has come, at a request; the week is then sealed late. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export const armWeeklySeal: (network: Network) => Promise<Instant | null> = armWeeklySealImpl;

/** Takes the handle and gathers what members did on steps and drafts up to now, in the weeks not sealed yet, so that an
 *  export carries it: the project and the row for each week, as a sealed week does, and nothing else. It seals nothing.
 *  The composition root has it called as each export begins (`registerBeforeExport` of `slice/export`). */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const gatherWorked: (network: Network) => void = gatherWorkedImpl;

// ---- operating the copy ----

/** The projects could not be read. */
export type ProjectsUnread = "projects_unread";
/** The instance has no producing team recorded, so no seal can name one. */
export type TeamUnrecorded = "team_unrecorded";
/** A team-wide record's owner has not said which projects it belongs to. */
export type FocusUnsaid = "focus_unsaid";
/** What was brought as a timestamp is not a token, is over other bytes, states no instant that can be read or one before
 *  the week ended, or is over `SEAL_TOKEN_BYTES`. */
export type TimestampUnusable = "timestamp_unusable";

/** Why an ended week is not sealed. */
export type Unsealed = ProjectsUnread | TeamUnrecorded | FocusUnsaid;
/** Why a sealed week has no timestamp. */
export type Untimestamped = AttestFailure | HostHeld | TimestampUnusable;

/** Whether the seals keep up: the oldest ended week not sealed and what is in its way, or `null` where a run has not
 *  tried it yet; the oldest week sealed and not timestamped, with the last code `timestampMade` refused by or
 *  `timestamp_unusable`; and the newest week sealed, or left with nothing to seal, without a record whose focus was
 *  never said; each `null` where there is none. While the projects cannot be read, an ended week counts as not sealed
 *  though it may prove to hold no work. It tells of no project and no record. A signal for operating the copy, which
 *  is logged; of it a member is told only what `sealsBehind` answers. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export type SealHealth = {
  readonly unsealed: {
    readonly week: SealWeek;
    readonly why: Unsealed | null;
  } | null;
  readonly untimestamped: {
    readonly week: SealWeek;
    readonly why: Untimestamped | null;
  } | null;
  readonly leftOut: SealWeek | null;
};

/** Takes the handle and returns whether the seals keep up. The composition root logs it when the watchdog runs. */
export const sealHealth: (network: Network) => SealHealth = sealHealthImpl;

/** The days an ended week may go without its timestamp before it counts as late. Administrators are told from the first
 *  of the month after, in UTC. */
export const SEAL_LATE_DAYS: 14 = SEAL_LATE_DAYSImpl;

/** That a week has had no timestamp for more than `SEAL_LATE_DAYS` since it ended, told from the first day of the next
 *  month: whether the oldest such week still lacks
 *  its seal or only the timestamp; and what was last in its way, or `null` where nothing was met yet. Nothing proves
 *  that week yet, and what comes later proves only the later date. It names no project and no record, and not the
 *  week either: a week is sealed only where members worked in it, and of a hidden project an administrator sees no
 *  more than that it exists, its name and its owners. It is told only as a month begins, so that whoever asks daily
 *  can tell no more than that the week was one of about a month's. It says nothing of the scheduler. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
export type SealLate =
  | { readonly lacks: "seal"; readonly why: Unsealed | null }
  | { readonly lacks: "timestamp"; readonly why: Untimestamped | null };

/** The caller does not administer: the call's sight says so. Answered alike whether or not a week is late. */
export type NotAnAdministrator = "not_an_administrator";

/** Takes nothing and answers that a week is late, or `null` where none is, derived from what is stored now. It is
 *  shown where the team's Civicsmith is, and is no item of the queue, since no act of a member's would bring the
 *  timestamp: the consumer asks again by itself. Admitted to an administrator's session alone. */
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const sealsBehind: Op<
  Record<never, never>,
  { readonly late: SealLate | null },
  NotAnAdministrator,
  "look"
> = sealsBehindImpl;

// ---- what is sealed ----

/** What a project's sealed week lists, as `SealedWork` lines: the marks a line may bear.
 *
 *  **What counts** is any change the change feed tells of, but a flag a cascade raised or a document's sharing with
 *  more projects, that a member made in their
 *  own session by an authored write, to a record kept in the project's own scope, or to a team-wide one that
 *  belongs to the project, as `kernel/record`'s `focusOf` answers: one that belongs to several counts for each. So does
 *  what a member did by their own act on a step taken in the project, one deleted since included, on a draft of one
 *  of its cases, on preparing one for publishing, on a hypothesis held in it, on something noticed, on an aspiration or
 *  a goal in it, on a cure of a breach determined in it, or on an action taken in it, its letters and dates included,
 *  which are no records of the feed (`NetworkStart.worked`).
 *  Work on a shared question counts through the project's own records of it. An assistant's, a scheduled and a
 *  mechanical write never count, nor does reading or searching, nor work on the
 *  project's own record, such as a new name or member; no line names the project. A project closed since is sealed
 *  like any other.
 *
 *  **What a line says:** `itself` is a record so changed, or what is no record: no published case names one of these, so
 *  such a line is never opened or told of, and a purge of its project clears it. `cited` is a record that one so changed cited: a version
 *  that a member's write of that week made live, by creating, revising or adding to the record, held an edge to it,
 *  not severed. A comment, a change of state alone and a write kept as a branch give no `cited` line.
 *
 *  **As of when.** Every line is taken from the changes of that week and the versions they wrote, never from the record as
 *  it stands, so a week sealed late has no line of a later one. A focus can only be asked as it is now: a team-wide
 *  record of which a version was made live since the week ended, or that was limited to projects, shared with more
 *  or deleted since, before its focus was said, is left out, with the lines of what it cited. So is work on a team-wide record that
 *  belongs to no project. A seal may say less than was done and never more. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export type WorkCounted = SealedWork["as"];

// ---- what is opened ----

/** A position in the openings, read back only by `openingsAfter`. */
export type OpeningPosition = Branded<string, "OpeningPosition">;

/** A week opened for a published edition: which edition's, the week, the instant it was opened, and the opening's
 *  text (`writeOpening`), which never changes.
 *
 *  **Which weeks:** each one, up to and including the one the edition was published in, that has a line whose record
 *  the edition's signed text names, once it is sealed and timestamped. Every edition is opened for by itself, though
 *  an earlier one opened the same line. Nobody chooses: publishing opens them, and `weeksToOpen` tells the signer
 *  before. How many lines stay closed is never said. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
export type OpeningMade = EditionRef & { readonly week: SealWeek; readonly at: Instant; readonly text: string };

/** The most bytes of text a page of openings holds, 1 MiB. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const OPENINGS_PAGE_BYTES: 1048576 = OPENINGS_PAGE_BYTESImpl;

/** Takes the handle, a position (`null` for the start) and a limit, and returns a page of the openings made after it,
 *  in the order made, with the position to read the next page after, or the one given where nothing follows. It gives
 *  at most the limit, at most 100, and no more than `OPENINGS_PAGE_BYTES` of text together, so only a page of none
 *  says that nothing follows; a limit that is not a positive whole number gives none. It takes no caller: an opening
 *  is public from when it is made, whatever becomes of the edition. The public door does not read this scope, so
 *  `slice/public-read` keeps its own copy. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const openingsAfter: (
  network: Network,
  after: OpeningPosition | null,
  limit: number,
) => { readonly items: readonly OpeningMade[]; readonly next: OpeningPosition | null } = openingsAfterImpl;

/** What a case would open: the weeks sealed so far, oldest first, and the last ended week the answer is whole for, or
 *  `null` for none. Every week after that one, up to and including the one the case is published in, may open as well and
 *  is not told of: it has not ended, or waits to be sealed. */
export type WeeksToOpen = { readonly weeks: readonly SealWeek[]; readonly through: SealWeek | null };

/** Takes the handle, the call's context, a project and the id of every record a case being prepared names, and returns
 *  the weeks publishing it would open, so that its signer is told before signing. A member asks it in their own session. A
 *  record the context does not see counts as an id that names nothing. A week that waits only for a record the context
 *  does not see is not said to wait. A project the context does not see in full answers no week and `null`, as an id that
 *  names nothing does, and so does any call but a member's own. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const weeksToOpen: (
  network: Network,
  ctx: CallContext,
  project: Id<string>,
  named: readonly Id<string>[],
) => WeeksToOpen = weeksToOpenImpl;
