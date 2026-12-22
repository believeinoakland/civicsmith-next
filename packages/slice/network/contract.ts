// The contract of `slice/network`: the weekly seal. When a week has ended, what each project's members worked on in it is
// listed, sealed under one digest for the whole team, and that digest is given an independent timestamp; when a project
// publishes a case, the weeks that relate to it are opened. A week's work can be proven this way only from about when it
// was sealed, so a week is sealed whether or not anyone will ever open it.
// The package runs unattended. No line of a seal, no salt and no root is ever answered before it is opened: it answers
// what was opened, which is public; to a member of a project, which of its weeks a case would open; and, for operating
// the copy, whether a week waits.

import type { Branded, Id, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Projector, RecordHold, TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, HeadScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { EditionRef, Publication } from "@civicsmith/slice-publication";

// ---- what network is given ----

/** Answers the id of every project held, hidden and closed ones included, or `null` when they cannot be read. It takes
 *  no caller, since the scheduler asks for a wake without one, and its answer is shown to nobody. Given by the
 *  composition root from the package that keeps the projects, and read at each use. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export type ProjectsReader = () => readonly Id<string>[] | null;

/** A timestamp as the asker brings it: the authority's name, and the token. The instant is read from the token itself,
 *  never taken from the asker. */
export type TimestampGiven = { readonly service: string; readonly token: Uint8Array };

/** Takes bytes the team itself made and asks an independent authority for a timestamp over their SHA-256 digest, or says
 *  by its owner's code why none was given, and until when not to ask again where it knows. It sends the digest and
 *  nothing else, and paces its own requests. Given by the composition root from the one package that asks outside hosts. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
export type TimestampAsker = (
  made: Uint8Array,
) => Promise<Outcome<TimestampGiven, ForeignCode, { readonly until?: Instant }>>;

/** What network is given at startup: its own handles; a projector of its own, opened on every scope but the published;
 *  the published record; the reader of the projects; the reader of the producing team recorded, the one `kernel/record`
 *  is given; the asker of timestamps; the clock; and the randomness every salt, every place and every empty branch of a
 *  seal is drawn from. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type NetworkStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly projector: Projector;
  readonly scheduler: SchedulerHold;
  readonly publication: Publication;
  readonly projects: ProjectsReader;
  readonly team: TeamReader;
  readonly timestamp: TimestampAsker;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

// ---- starting ----

/** What network declares to the store, the record and the scheduler: its name, the head scope, its tables, no id kind and
 *  its dependencies. The head, because one digest covers every project's week. What is sealed is exported for
 *  administrators alone: whoever holds it can open every seal, and a team that moves its copy without it could open
 *  none. What was opened is exported, each opening under its edition, week and part, so that a copy made from an export
 *  opens nothing a second time. A purge of a record clears the lines that name it, which then can never be opened; what
 *  was opened is public and no purge clears it. An expunging of what a record holds reaches nothing here, since a line
 *  holds no content and no digest of any. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:0c6kn6 — Purge
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const NETWORK_PACKAGE: PackageDeclaration<HeadScope>;

/** Network's handle. */
export type Network = Branded<object, "Network">;

/** The consumer could not be registered; the detail carries the scheduler's code. */
export type ConsumerUnregistered = "consumer_unregistered";

/** Takes what network is given, registers the consumer `weekly-seal`, and returns the handle, or refuses. Called once, at
 *  startup.
 *
 *  The consumer does three things, the oldest week first, each a step that a stopped or a second run takes up from what
 *  is stored:
 *
 *  - It seals every week that has ended in which a member worked on any project, once, as `SealedWork` says. A week
 *    ended while the copy was not running is sealed when it runs again, with no line it could not have had then. While
 *    the projects or the team's slug cannot be read no week is sealed, so that none is left out. A record whose owner
 *    cannot say its focus is asked for again for three days from the first asking, and the week waits; what the others answered
 *    is kept meanwhile. After three days the week is sealed without that record, and `sealHealth` says so. The week's
 *    digest is stored last, and after it nothing is added to that week.
 *  - It asks for each sealed week's timestamp until one is given. What it is brought counts as one only if the token,
 *    of 64 KiB at most, can be read, is over the week's statement and states an instant; anything else is as if none
 *    was given. Each week has one timestamp, so a seal made or timestamped late shows it.
 *  - It opens, for each edition the published record says was published, the weeks that `Opening` says.
 *
 *  **When it wants the alarm.** At the end of a week in which anything changed; and at once for work that can be done
 *  now: an ended week with nothing in its way, or an edition with a timestamped week not yet opened for it. Work that a
 *  run found in the way of something waits for an instant it keeps, later at each failure and at most a day off, so its
 *  wake is never left in the past: the projects, the slug or a focus not read, and a timestamp not given. Only a
 *  timestamp is put off longer, where the asker says until when not to ask, which always holds. An edition that waits
 *  for its week to end, to be sealed or to be timestamped wants nothing of its own: the run that ends the wait opens
 *  for it. A run that stops with work left reports that it ended rows. Otherwise it wants none. The first change of a
 *  week moves the alarm only through `armWeeklySeal`.
 *
 *  **What it costs a team.** Asked for its wake, it reads its own rows and, until it finds one change since the last week
 *  it sealed, one row of the feed of each project and team-wide scope. Once a week it reads the week's changes, the
 *  versions members wrote in it, and the focus of each team-wide record they changed. Each edition published asks the
 *  published record once for each record its project's seals name. One timestamp is asked for in a week with work. A copy
 *  in which nothing changes pays for the reads of the wake alone, and is never woken. */
// canon:aqe6nw — What a consumer costs a team
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export declare function startNetwork(
  start: NetworkStart,
): Outcome<Network, ConsumerUnregistered, { readonly schedulerCode?: string }>;

/** Takes the handle and arms the alarm at the wake `weekly-seal` wants, returning the instant it is set for, or `null`.
 *  The composition root calls it after every call that committed a change of the record or published an edition, so no
 *  package that writes has to know of the seal. One never armed is still found at a start, at the next firing, and, once
 *  its wake has come, at a request; the week is then sealed late. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
// canon:8v5qqb — The watchdog, and healing the alarm on a request
export declare function armWeeklySeal(network: Network): Promise<Instant | null>;

// ---- operating the copy ----

/** The projects could not be read. */
export type ProjectsUnread = "projects_unread";
/** The instance has no producing team recorded, so no seal can name one. */
export type TeamUnrecorded = "team_unrecorded";
/** A team-wide record's owner has not said what project it names as its focus. */
export type FocusUnsaid = "focus_unsaid";
/** What the asker brought is not a token, is over other bytes, states no instant that can be read, or is too large. */
export type TimestampUnusable = "timestamp_unusable";

/** Whether the seals keep up: the oldest ended week not sealed and what is in its way, or `null` where a run has not
 *  tried it yet; the oldest week sealed and not timestamped, with the asker's last code or `timestamp_unusable`; and the
 *  newest week sealed without a record whose focus was never said; each `null` where there is none. It tells of no
 *  project and no record. A signal for operating the copy, logged and never shown to anyone, since a week missed cannot
 *  be proved afterwards. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export type SealHealth = {
  readonly unsealed: {
    readonly week: SealWeek;
    readonly why: ProjectsUnread | TeamUnrecorded | FocusUnsaid | null;
  } | null;
  readonly untimestamped: { readonly week: SealWeek; readonly why: ForeignCode | TimestampUnusable | null } | null;
  readonly leftOut: SealWeek | null;
};

/** Takes the handle and returns whether the seals keep up. The composition root logs it when the watchdog runs. */
export declare function sealHealth(network: Network): SealHealth;

// ---- a week ----

/** A week, from Monday 00:00 to the next in UTC, by its ISO 8601 name, such as `2026-W52`. It is kept in UTC, not the
 *  team's zone, so that anyone can place it and a change of zone never makes two weeks overlap. Made only by `weekOf` and
 *  `readOpening`. */
export type SealWeek = Branded<string, "SealWeek">;

/** Takes an instant and returns the week it falls in. Pure. */
export declare function weekOf(at: Instant): SealWeek;

/** Takes a week and returns the instant it begins and the instant the next one does. Pure. */
export declare function weekSpan(week: SealWeek): { readonly from: Instant; readonly until: Instant };

// ---- what is sealed ----

/** The one format of a seal and of its opening, which names how every digest below is made and never changes for a week
 *  sealed under it. */
export type SealFormat = "civicsmith-weekly-seal/1";
/** The format a week is sealed in now. */
export declare const SEAL_FORMAT: SealFormat;

/** The levels of every tree of digests, a project's and a week's alike, so each has 16,777,216 places. It is the same
 *  however much is sealed, so that no opening tells how much there is. */
// canon:m3nb22 — A count is a disclosure
export declare const SEAL_DEPTH: 24;

/** One line of a project's sealed week: a record that a member worked on, or that such a record cited.
 *
 *  **What counts** is any change the change feed tells of, but a flag a cascade raised, that a member made in their own
 *  session by an authored write, to a record kept in the project's own scope, or to a team-wide one that names the
 *  project as its focus. An assistant's, a scheduled and a mechanical write never count, nor does work on the project's
 *  own record, such as a new name or member; no line names the project. A project closed since is sealed like any other.
 *
 *  **What a line says:** `itself` is a record so changed. `cited` is a record that one so changed cited: a version that
 *  a member's write of that week made live, by creating, revising or adding to the record, held an edge to it, not
 *  severed. It says that something the project worked on cites it, whoever first made the edge and however long ago, and
 *  never that a member worked on it. A comment, a change of state alone and a write kept as a branch give no `cited`
 *  line. A record has one line of each kind at most, whatever was done to it. No line says who worked, how often or on
 *  which day, nor anything of what a record holds.
 *
 *  **As of when.** Every line is taken from the changes of that week and the versions they wrote, never from the record as
 *  it stands, so a week sealed late has no line of a later one. A focus can only be asked as it is now: a team-wide
 *  record changed since the week ended, before its focus was first asked, is left out, with the lines of what it cited.
 *  So is work on a team-wide record that names no project. A seal may say less than was done and never more.
 *
 *  Its salt is 32 random bytes, drawn afresh for each line, in lower-case hexadecimal as every digest is. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export type SealedWork = { readonly record: Id<string>; readonly as: "itself" | "cited"; readonly salt: string };

/** Where a line stands in a tree of digests: its place, from 0 and below two to the power `SEAL_DEPTH`, and the digest
 *  beside it at each level, from the line's own upward, always `SEAL_DEPTH` of them.
 *
 *  A digest is the SHA-256 of the UTF-8 of a tag, a newline and a content, the tag keeping one kind from being taken for
 *  another: `civicsmith-seal-work/1` and the canonical JSON of a `SealedWork`; `civicsmith-seal-project/1` and the
 *  canonical JSON of a project's `{ project, root, salt }`; `civicsmith-seal-pair/1` and the left digest followed by the
 *  right. A place's bits, from the lowest, say at each level whether its digest is the left (0) or the right (1). Every
 *  line has a place of its own drawn at random, and a branch with no line under it is 32 random bytes in place of a
 *  digest, which cannot be told from one. A project's lines make its tree, and the projects with work make the week's, in
 *  the same way. So a root, a place and the digests beside one tell nothing of what else is sealed, how much, or
 *  whether another project has anything there. */
// canon:m3nb22 — A count is a disclosure
export type SealPlace = { readonly at: number; readonly beside: readonly Sha256Hex[] };

/** Takes a team's slug, a week and the root of its tree of projects, and returns the text its timestamp is over, as
 *  UTF-8: the format, the slug, the week and the root, each followed by a newline. With it and the token anyone can verify
 *  the timestamp by ordinary tools. Pure. */
// canon:wznj1g — Every number recomputes without Civicsmith
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export declare function weekStatement(team: TeamSlug, week: SealWeek, root: Sha256Hex): string;

// ---- what is opened ----

/** The most lines one opening holds. A week with more to open for an edition has several openings. */
export declare const OPENING_LINES: 100;

/** The most bytes of UTF-8 an opening's text holds, 512 KiB, which `OPENING_LINES` and the longest token stay within. */
export declare const OPENING_BYTES: 524288;

/** A week opened for a published edition: the team's slug; the lines of that project's sealed week whose record the
 *  edition's signed text names, each with its place in the project's tree; the project's root and place in the week's tree, with its salt, 32
 *  random bytes drawn afresh for each project and week, in lower-case hexadecimal; the week's root; and the timestamp, the
 *  instant its token states and the token in base64. `part` numbers the openings of one edition and week from 1, of
 *  `parts`.
 *
 *  **Which weeks:** each one, up to and including the one the edition was published in, that has such a line, once it is
 *  sealed and timestamped. Every edition is opened for by itself, though an earlier one opened the same line. Nobody
 *  chooses: publishing opens them. A line whose record the text names only where a court order then withholds the
 *  naming stays closed, and the edition's own stamps tell of the order. How many lines stay closed is never said.
 *
 *  **What it proves.** That a list naming this team, this week and these lines was made by the instant the timestamp
 *  states. That the work was done, and in that week, is the team's word. So is that the list is the only one: a team that
 *  altered its copy, or ran several, could have had several lists timestamped for one week and open the one that suits,
 *  and nothing public would show it. Nobody signs a seal, so it names a team and does not prove who made it. The case and
 *  the edition are in no digest: they are true only as the team's own published record gives them, and an opening copied
 *  beside another case proves nothing of that case. Whoever shows an opening to a reader says so. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:m3dhgw — A notice states its honest limit: a signature proves who said it, not that it is true
export type Opening = EditionRef & {
  readonly format: SealFormat;
  readonly team: TeamSlug;
  readonly week: SealWeek;
  readonly part: number;
  readonly parts: number;
  readonly work: readonly [
    SealedWork & { readonly place: SealPlace },
    ...(SealedWork & { readonly place: SealPlace })[],
  ];
  readonly project: {
    readonly project: Id<string>;
    readonly root: Sha256Hex;
    readonly salt: string;
    readonly place: SealPlace;
  };
  readonly root: Sha256Hex;
  readonly timestamp: { readonly service: string; readonly states: Instant; readonly token: string };
};

/** A position in the openings, read back only by `openingsAfter`. */
export type OpeningPosition = Branded<string, "OpeningPosition">;

/** An opening as it is published: which edition's, the week, the instant it was opened, and its text, the canonical JSON
 *  of the `Opening`, which never changes. */
export type OpeningMade = EditionRef & { readonly week: SealWeek; readonly at: Instant; readonly text: string };

/** The most bytes of text a page of openings holds, 1 MiB. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export declare const OPENINGS_PAGE_BYTES: 1048576;

/** Takes the handle, a position (`null` for the start) and a limit, and returns a page of the openings made after it, in
 *  the order made, with the position to read the next page after, or the one given where nothing follows. It gives at most
 *  the limit, at most 100, and no more than `OPENINGS_PAGE_BYTES` of text together, so only a page of none says that
 *  nothing follows; a limit that is not a positive whole number gives none. It takes no caller: an opening is
 *  public from when it is made, whatever becomes of the edition. The public door does not read this scope, so whoever
 *  serves an opening to the public keeps its own copy, and withholds one that names what a court order has withheld
 *  since. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export declare function openingsAfter(
  network: Network,
  after: OpeningPosition | null,
  limit: number,
): { readonly items: readonly OpeningMade[]; readonly next: OpeningPosition | null };

/** What a case would open: the weeks sealed so far, oldest first, and the last ended week the answer is whole for, or
 *  `null` for none. Every week after that one, up to and including the one the case is published in, may open as well and
 *  is not told of: it has not ended, or waits to be sealed. */
export type WeeksToOpen = { readonly weeks: readonly SealWeek[]; readonly through: SealWeek | null };

/** Takes the handle, the call's context, a project and the id of every record a case being prepared names, and returns
 *  the weeks publishing it would open, so that its signer is told before signing. A member asks it in their own session. A
 *  record the context does not see counts as an id that names nothing. A week that waits only for a record the context
 *  does not see is not said to wait. A project the context does not see in full answers no week and `null`, as an id that
 *  names nothing does, and so does any call but a member's own. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:m3nb22 — A count is a disclosure
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export declare function weeksToOpen(
  network: Network,
  ctx: CallContext,
  project: Id<string>,
  named: readonly Id<string>[],
): WeeksToOpen;

// ---- checking an opening ----

/** Takes a format and returns its open specification: a document in plain English and Markdown that states every field,
 *  every digest and the timestamped text, and each step by which anyone checks an opening with ordinary tools or a
 *  program of their own, and what an opening does not prove. It is published wherever openings are. Pure. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:wznj1g — Every number recomputes without Civicsmith
export declare function openingSpecification(format: SealFormat): string;

/** The text names no format this package reads. */
export type OpeningFormatUnknown = "opening_format_unknown";
/** The text is not an opening; the detail is the path of the first field that is not as `Opening` has it, or absent where
 *  the text as a whole is not: longer than `OPENING_BYTES`, or not canonical JSON. A field is not as `Opening` has it
 *  also where `work` holds more than `OPENING_LINES`, two lines name one record in the same way or stand at one place, a
 *  place is not one the tree has, `beside` does not hold `SEAL_DEPTH` digests, or `part` is not from 1 to `parts`. */
export type OpeningMalformed = "opening_malformed";

/** Takes a text from outside, another team's included, and returns the opening it is, or refuses it. It judges the form
 *  alone. Pure, and never throws. */
export declare function readOpening(
  text: string,
): Outcome<Opening, OpeningFormatUnknown | OpeningMalformed, { readonly at?: string }>;

/** A line is not in the project's tree at its place; the detail numbers it from 0. */
export type WorkNotInSeal = "work_not_in_seal";
/** The project's root is not in the week's tree at its place. */
export type ProjectNotInWeek = "project_not_in_week";
/** The token is not over the week's statement, or states another instant than the opening gives. */
export type TimestampDiffers = "timestamp_differs";
/** The token cannot be read, so nothing is said of when the week was sealed. */
export type TimestampUnreadable = "timestamp_unreadable";

/** One thing that does not agree in an opening. */
export type OpeningFault =
  | { readonly fault: WorkNotInSeal; readonly line: number }
  | { readonly fault: ProjectNotInWeek | TimestampDiffers | TimestampUnreadable };

/** Takes an opening `readOpening` returned and returns everything in it that does not agree; none says that every line was
 *  in the week's seal and that the token is over it. It does not judge the authority's own signature on the token, which
 *  ordinary tools do over `weekStatement`; nor the case and the edition, which no digest binds, so an opening with others
 *  put in their place has no fault; nor whether that edition was published or names the records; nor one part of a week
 *  against another. Pure, and never throws. */
// canon:wznj1g — Every number recomputes without Civicsmith
export declare function checkOpening(opening: Opening): readonly OpeningFault[];
