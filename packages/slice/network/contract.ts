// The contract of `slice/network`: the weekly seal. When a week has ended, what each project's members worked on in it is
// listed, sealed under one digest for the whole team, and that digest is given an independent timestamp; when a project
// publishes a case, the weeks that relate to it are opened. A week's work can be proven this way only from about when it
// was sealed, so a week is sealed whether or not anyone will ever open it.
// The package runs unattended. Nobody is ever shown what is sealed: it answers what was opened, which is public, and,
// to a project's own members, which weeks a case would open.

import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Projector, RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, HeadScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { EditionRef, Publication } from "@civicsmith/slice-publication";

// ---- what network is given ----

/** Answers the id of every project held, hidden and closed ones included, or `null` when they cannot be read. It takes
 *  no caller, since the scheduler asks for a wake without one, and its answer is shown to nobody. Given by the
 *  composition root from the package that keeps the projects, and read at each use. */
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export type ProjectsReader = () => readonly Id<string>[] | null;

/** A trusted timestamp: the authority's name, the instant the token itself states (`null` where that cannot be read),
 *  and the token. */
export type TimestampGiven = { readonly service: string; readonly states: Instant | null; readonly token: Uint8Array };

/** Takes bytes the team itself made and asks an independent authority for a timestamp over their SHA-256 digest, or says
 *  by a code why none was given, and until when not to ask again where it knows. It sends the digest and nothing else,
 *  and paces its own requests. Given by the composition root from the one package that asks outside hosts. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
export type TimestampAsker = (
  made: Uint8Array,
) => Promise<Outcome<TimestampGiven, string, { readonly until?: Instant }>>;

/** What network is given at startup: its own handles; a projector of its own, opened on every scope but the published;
 *  the published record; the reader of the projects; the asker of timestamps; the clock; and the randomness every salt
 *  and every place in a seal is drawn from. */
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type NetworkStart = {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly projector: Projector;
  readonly scheduler: SchedulerHold;
  readonly publication: Publication;
  readonly projects: ProjectsReader;
  readonly timestamp: TimestampAsker;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

// ---- starting ----

/** What network declares to the store, the record and the scheduler: its name, the head scope, its tables, no id kind and
 *  its dependencies. The head, because one digest covers every project's week. What is sealed is exported for
 *  administrators alone: whoever holds it can open every seal, and a team that moves its copy without it could open
 *  none. A purge of a record clears the lines that name it, which then can never be opened; what was opened is public
 *  and no purge clears it. */
// canon:x5344y — Every package declares its scope, and the store hands out handles by scope
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:0c6kn6 — Purge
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
 *    ended while the copy was not running is sealed when it runs again. While the projects cannot be read no week is
 *    sealed, so that none is left out. The week's digest is stored last, and after it nothing is added to that week.
 *  - It asks for each sealed week's timestamp, and asks again at growing intervals, at least once a day, until one is
 *    given. Each week has one timestamp, which states when it was given, so a seal made or timestamped late shows it.
 *  - It opens, for each edition the published record says was published, the weeks that `Opening` says.
 *
 *  It wants the alarm at the end of a week in which anything changed, and at once for an ended week not sealed, a
 *  timestamp due or an edition not yet opened for; otherwise never. No package has to arm it: the scheduler's own firings
 *  and its watchdog ask its wake. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export declare function startNetwork(
  start: NetworkStart,
): Outcome<Network, ConsumerUnregistered, { readonly schedulerCode?: string }>;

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
export declare const SEAL_FORMAT: SealFormat;

/** The places a project's seal has, at the fewest, and the places a week has for projects; doubled until all fit. So a
 *  seal tells how much it holds only where that is more than this. */
// canon:m3nb22 — A count is a disclosure
export declare const SEAL_PLACES: 1024;
export declare const WEEK_PLACES: 256;

/** One line of a project's sealed week: a record that a member's work of that week was on.
 *
 *  **What counts** is any change the change feed tells of, but a flag a cascade raised, that a member made in their own
 *  session by an authored write, to a record kept in the project's own scope, or to a team-wide one that names the
 *  project as its focus when the week is sealed. An assistant's, a scheduled and a mechanical write never count. Nor does
 *  work on a team-wide record that names no project, or whose owner cannot say, so a seal may say less than was done and
 *  never more. A project closed since is sealed like any other.
 *
 *  **What a line says:** `itself` is a record so changed, with the digest of the canonical JSON of its files as the week
 *  was sealed, each as its `path` and `sha256`, in order of path (`null` where the record was deleted by then); `cited`
 *  is a record that one so changed held an edge to by then, not severed, with no digest, so that opening it tells nothing
 *  of the record that cites it. A record has one line of each kind at most, whatever was done to it. No line says who
 *  worked, how often or on which day.
 *
 *  Its salt is 32 random bytes of its own, in lower-case hexadecimal as every digest is. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export type SealedWork = {
  readonly record: Id<string>;
  readonly as: "itself" | "cited";
  readonly sha256: Sha256Hex | null;
  readonly salt: string;
};

/** Where a line stands in a tree of digests: its place, from 0, and the digest beside it at each level, from the line's
 *  own upward.
 *
 *  A digest is the SHA-256 of the UTF-8 of a tag, a newline and a content, the tag keeping one kind from being taken for
 *  another: `civicsmith-seal-work/1` and the canonical JSON of a `SealedWork`; `civicsmith-seal-project/1` and the
 *  canonical JSON of a project's `{ project, root, salt }`; `civicsmith-seal-pair/1` and the left digest followed by the
 *  right. A place's bits, from the lowest, say at each level whether its digest is the left (0) or the right (1). Every
 *  line has a place drawn at random, and every place with none holds random bytes, which cannot be told from a digest.
 *  A project's lines make its tree, and the projects make the week's, in the same way. So a root, a place and the
 *  digests beside one tell nothing of what else is sealed, nor that another project has anything there. */
export type SealPlace = { readonly at: number; readonly beside: readonly Sha256Hex[] };

/** Takes a week and the root of its tree of projects, and returns the text its timestamp is over, as UTF-8: the format,
 *  the week and the root, each followed by a newline. With it and the token anyone can verify the timestamp by ordinary
 *  tools. Pure. */
// canon:wznj1g — Every number recomputes without Civicsmith
export declare function weekStatement(week: SealWeek, root: Sha256Hex): string;

// ---- what is opened ----

/** The most lines one opening holds. A week with more to open for an edition has several openings. */
export declare const OPENING_LINES: 500;

/** A week opened for a published edition: the lines of that project's sealed week whose record the edition's signed text
 *  names, each with its place in the project's tree; the project's place in the week's; the week's root; and the
 *  timestamp, its token in base64. `part` numbers the openings of one edition and week from 1, of `parts`.
 *
 *  **Which weeks:** each one, up to and including the one the edition was published in, that has such a line, once it is
 *  sealed and timestamped. Every edition is opened for by itself, though an earlier one opened the same line. Nobody
 *  chooses: publishing opens them. A line whose record the text names only where a court order then withholds the
 *  naming stays closed, and the edition's own stamps tell of the order. How many lines stay closed is never said.
 *
 *  An opening shows that the list was made by the instant the timestamp states. That the work was done, and in that
 *  week, is the team's word. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:m3dhgw — A notice states its honest limit: a signature proves who said it, not that it is true
export type Opening = EditionRef & {
  readonly format: SealFormat;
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
  readonly timestamp: { readonly service: string; readonly states: Instant | null; readonly token: string };
};

/** A position in the openings, read back only by `openingsAfter`. */
export type OpeningPosition = Branded<string, "OpeningPosition">;

/** An opening as it is published: which edition's, the week, the instant it was opened, and its text, the canonical JSON
 *  of the `Opening`, which never changes. */
export type OpeningMade = EditionRef & { readonly week: SealWeek; readonly at: Instant; readonly text: string };

/** Takes the handle, a position (`null` for the start) and a limit, and returns a page of the openings made after it, in
 *  the order made, with the position to read the next page after, or the one given where nothing follows. It gives at most
 *  the limit, and at most 100; a limit that is not a positive whole number gives none. It takes no caller: an opening is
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

/** Takes the handle, the call's context, a project and the id of every record a case being prepared names, and returns the
 *  weeks sealed so far that publishing it would open, oldest first, so that its signer is told before signing. Work not
 *  sealed yet, the present week's included, opens too once it is, and is not told of here. A project the context does not
 *  see in full gives none, as one with nothing sealed does and as an id that names none. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:yw3b6b — A hidden project answers as an id that names nothing
export declare function weeksToOpen(
  network: Network,
  ctx: CallContext,
  project: Id<string>,
  named: readonly Id<string>[],
): readonly SealWeek[];

// ---- checking an opening ----

/** The text names no format this package reads. */
export type OpeningFormatUnknown = "opening_format_unknown";
/** The text is not an opening; the detail is the path of the first field that is not as `Opening` has it. */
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

/** Takes an opening and returns everything in it that does not agree; none says that every line was in the week's seal and
 *  that the token is over it. It does not judge the authority's own signature on the token, which ordinary tools do over
 *  `weekStatement`, nor whether the edition was published or names the records. Pure, and never throws. */
// canon:wznj1g — Every number recomputes without Civicsmith
export declare function checkOpening(opening: Opening): readonly OpeningFault[];
