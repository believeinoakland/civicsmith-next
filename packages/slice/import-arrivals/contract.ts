// The contract of `slice/import-arrivals`: how another team's case reaches this team, and what reaches it after. A
// member has a case brought in from its publisher's own page, or from files they hold; the publisher's docket is
// watched where a member asks, and each entry read there is kept and judged; and here is every item by which members
// are told of an imported case.
//
// It asks the publisher, takes files and says how far each has come. It decides nothing of an edition: where one goes,
// whether it is kept, what its check came to and how a key stands are `slice/import-keeping`'s, by whose handles it
// writes; accepting, flags and the history are `slice/import`'s. It keeps no copy of any of these, but reads them each
// time it tells of them.
//
// A case is brought in for the whole team, so no bringing in, file or watch belongs to a project or names one, and
// every member may see each. What a publisher says is told as that team's word, never as evidence. A docket that could
// not be read is never told as one where nothing changed. Nothing is ever sent to the team that published. It lives in
// the meaning scope.
//
// A refusal that names something with no id tells it as a fact (`RefusalFact`), and passes on what `intake/fetch` told
// with its own, as what is wrong with the browser, and from when the same may be asked again.

import type { SshPublicKey } from "@civicsmith/found-signatures";
import type { AddressCode, Fetching, FetchRefusal } from "@civicsmith/intake-fetch";
import type { FileSafety } from "@civicsmith/intake-file-safety";
import type { Reviewing } from "@civicsmith/intake-review";
import type { DemandKindUnlisted, KnownDemand } from "@civicsmith/intake-withholding";
import type {
  ActiveMemberReader,
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
  PauseReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, IdKind, Instant, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  FilesUnavailable,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { ImportHold, NothingThere, TextMalformed } from "@civicsmith/slice-import";
import type {
  BringInto,
  EditionRefused,
  EditionUnplaced,
  EntryKey,
  FileOverLimit,
  ImportedAsked,
  ImportedRef,
  ImportId,
  ImportPage,
  ImportsHeld,
  ImportsHeldWriter,
  ImportUnknown,
  NotYetChecked,
  PositionMalformed,
  RegistrationRefused,
  WordsExpunged,
} from "@civicsmith/slice-import-keeping";
import type { DocketEntry, EntryBody, EntryDay } from "@civicsmith/slice-public-docket";
import type {
  PublicFormatUnknown,
  PublicPageMalformed,
  PublicPageOther,
  PublicPageTooLarge,
} from "@civicsmith/slice-public-read";
import type { Behind, PauseNow, StandingActs } from "@civicsmith/slice-standing-acts";
import type { OpenRefused } from "@civicsmith/tool-case-checker";

import {
  addFile as addFileImpl,
  bringings as bringingsImpl,
  checkAgain as checkAgainImpl,
  completeWith as completeWithImpl,
  docketSeen as docketSeenImpl,
  docketWatch as docketWatchImpl,
  expungeDocketEntry as expungeDocketEntryImpl,
  finishFiles as finishFilesImpl,
  IMPORT_ARRIVALS_PACKAGE as IMPORT_ARRIVALS_PACKAGEImpl,
  importFromAddress as importFromAddressImpl,
  openBringing as openBringingImpl,
  putPiece as putPieceImpl,
  readDocketNow as readDocketNowImpl,
  stopBringing as stopBringingImpl,
  stopWatching as stopWatchingImpl,
  takeUpBringing as takeUpBringingImpl,
  watchDocket as watchDocketImpl,
} from "./src/declare.ts";
import { entriesExpungedUnderHold as entriesExpungedUnderHoldImpl } from "./src/expunge.ts";
import { armImports as armImportsImpl, importsStandingBehind as importsStandingBehindImpl } from "./src/handle.ts";
import { BRINGING_ID as BRINGING_IDImpl, DOCKET_WATCH_ID as DOCKET_WATCH_IDImpl } from "./src/ids.ts";
import {
  ACCEPTANCE_RAISED as ACCEPTANCE_RAISEDImpl,
  BRINGING_ENDED as BRINGING_ENDEDImpl,
  BRINGING_PAUSED as BRINGING_PAUSEDImpl,
  DOCKET_ENTRY as DOCKET_ENTRYImpl,
  DOCKET_UNREAD as DOCKET_UNREADImpl,
  DOCKET_WATCH_PAUSED as DOCKET_WATCH_PAUSEDImpl,
  IMPORT_ITEMS as IMPORT_ITEMSImpl,
} from "./src/items.ts";
import { IMPORT_ARRIVALS_READINGS as IMPORT_ARRIVALS_READINGSImpl } from "./src/readings.ts";
import { startImportArrivals as startImportArrivalsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope, its tables, its id kinds and its
 *  dependencies. Its tables hold what is being brought in, who watches which docket, and each entry read of one. The
 *  watches and the entries are exported; what is being brought in, when a docket is next read, claims and the secret
 *  that positions are sealed under never are, so that a copy put back begins no bringing in anew and reads each watched
 *  docket from its start. None tells who gave this team anything, so none is a source's; and none is made from
 *  others. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_ARRIVALS_PACKAGE: PackageDeclaration<MeaningScope> = IMPORT_ARRIVALS_PACKAGEImpl;
/** What these rows name, for an export: nothing, since what is being brought in never leaves. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const IMPORT_ARRIVALS_READINGS: OwnerReadings = IMPORT_ARRIVALS_READINGSImpl;

/** The id kind of one bringing in: prefix `BRING`, opaque. It is the act that directs the fetches made for it. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const BRINGING_ID: IdKind<"BRING"> = BRINGING_IDImpl;
/** A bringing in's id. */
export type BringingId = Id<"BRING">;
/** The id kind of the watch of a publisher's docket: prefix `DWATCH`, opaque. It is the act that directs its reads. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export const DOCKET_WATCH_ID: IdKind<"DWATCH"> = DOCKET_WATCH_IDImpl;
/** A docket watch's id. */
export type DocketWatchId = Id<"DWATCH">;

/** This package's handle, given by the composition root to the packages that depend on it. */
export type ImportArrivals = Branded<object, "ImportArrivals">;

/** What it is given at startup: its store handle; its holds on ops, the scheduler and the catalog of items, bound with
 *  `IMPORT_ITEMS`; the handles of fetch, review (a document the team holds), file safety, provenance and standing acts
 *  (how the pause of unattended fetching stands); both handles of `slice/import-keeping`, and the hold of
 *  `slice/import`; the readers of the contribute capability, of active members and of the lawful demands this team's
 *  jurisdiction profiles list; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ImportArrivalsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly fetching: Fetching;
  readonly reviewing: Reviewing;
  readonly safety: FileSafety;
  readonly provenance: Provenance;
  readonly acts: StandingActs;
  readonly held: ImportsHeld;
  readonly writing: ImportsHeldWriter;
  readonly within: ImportHold;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package registers with the scheduler. Each takes a claim, which expires by itself, before it creates
 *  anything; writes what completes a piece of work last; and leaves nothing that a second run would double. Where more
 *  is due than a batch, what has waited longer than one whole cadence of its own goes first, then what has waited
 *  longest. One with nothing to do wants no wake.
 *
 *  **What each costs a team.** `import-bring`: the requests one case takes, once: its page, the team's page, and its
 *  archives, each in as many requests as it is broken off, or its files one by one where an archive can't be had. What
 *  follows of a case kept, its check and the filing of its documents, makes no request (`slice/import-keeping`).
 *  `import-dockets`: for each watched case one request a day, one more for each further hundred entries, and one more
 *  where a new edition or an unknown key is to be verified. None asks an AI. A team that imports nothing pays
 *  nothing. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:aqe6nw — What a consumer costs a team
export type ImportConsumer =
  /** Fetches what a member asked to be brought in. It finishes what they asked for in their own session, so a pause of
   *  unattended fetching does not stop it. */
  | "import-bring"
  /** Reads the dockets that are watched. It wants no wake while unattended fetching is paused. */
  // canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
  | "import-dockets";

/** Takes what it is given; registers with fetch, and with provenance, as acts of the kind `import`, what a bringing in
 *  and a docket watch cover, and that every member may see each; with `slice/import` what that asks of this package
 *  (`ArrivalsAbove`); registers its consumers and its producer of items; provides every op below; and returns the
 *  handle, or refuses. Called once by the composition root, at startup.
 *
 *  Every op that looks admits a member's session and the assistant; every authored op, a session of a member who holds
 *  contribute, but for `stopWatching`, by which any member ends what is done in their own name; and no machine. No
 *  other class of caller is admitted to any. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// canon:97q32s — A member authors every transition that binds
export const startImportArrivals: (
  start: ImportArrivalsStart,
) => Outcome<
  ImportArrivals,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startImportArrivalsImpl;

// ---- bringing a case in ----

export type { BringInto } from "@civicsmith/slice-import-keeping";

/** What a bringing in is for: an edition of a case, `again` where the member knows that it was expunged here and brings
 *  it in all the same; or files of one already held, archives and documents alike, that did not come or came altered,
 *  a sound copy taking the altered one's place, so that what did not wholly recreate may. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export type BringingFor =
  | { readonly for: "edition"; readonly into: BringInto; readonly again: boolean }
  | { readonly for: "missing"; readonly at: ImportedAsked };

/** The address named no page that a team's Civicsmith serves. */
export type NotAPublicPage = "not_a_public_page";
/** The publisher's copy has no such case, or no such edition. */
export type NotPublishedThere = "not_published_there";
/** A member's files are more than one bringing in takes (`IMPORT_LIMITS.files` of `slice/import-keeping`). It never
 *  ends one from an address. As a refusal it tells the `bound` as a fact. */
export type FilesOverLimit = "files_over_limit";

/** Why a bringing in ended with no edition kept. Everything it had brought is dropped. None but `edition_differs`,
 *  `case_disagrees`, `document_altered` and the checker's own says anything of the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type BringingFailure =
  /** What was given can't be opened as a case file, for the checker's reason; `opening` is its whole answer. */
  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  | OpenRefused["code"]
  /** The signed text given is not the one the manifest lists. The copy is damaged or was changed: no edition is kept of
   *  it, so that a sound copy finds its place free. */
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  | "document_altered"
  | NotAPublicPage
  | PublicFormatUnknown
  | PublicPageTooLarge
  | PublicPageMalformed
  | PublicPageOther
  | NotPublishedThere
  | EditionUnplaced
  | FileOverLimit
  | FilesOverLimit
  /** Nothing given is anything the edition lacks or holds altered. */
  | "nothing_missing"
  /** The files waited for did not come in `IMPORT_LIMITS.waitDays` of `slice/import-keeping`. */
  | "files_never_came"
  /** The host could not be had, for the reason fetch gives, and trying again brought nothing. */
  | FetchRefusal["code"];

/** What a bringing in waits for: a host's own pace, or a source that gave no answer, to be tried again; the platform,
 *  which had no more requests or files to give just now; or a member, since the one it is done for has left the team or
 *  their browser was never read. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type BringingWaits = {
  readonly why: "host_pace" | "source_failed" | "requests_spent" | FilesUnavailable | "member_gone" | "browser_unread";
  readonly until: Instant | null;
};

/** One file sent, or being sent: its place among them, its stated name, size, and how many pieces have come. */
export type FileGiven = {
  readonly file: number;
  readonly name: string | null;
  readonly bytes: number;
  readonly piecesHeld: number;
};

/** A bringing in as it stands: its id; whose act it is and when; what for; the address it was asked from, `null` where
 *  only files were given; what it comes to be, once that is read, by the other team's slug, the case and the edition,
 *  with how much of its archives has come; the files being sent, none once it has ended, their names being kept no
 *  longer; and where it stands: waiting for its files; coming; being checked; done, with the edition, and whether that
 *  was new, held already, or had files added; stopped by a member; or ended with nothing, with why, what the checker
 *  answered where it could not open what was given, the digests of the signed text held and of the one given where
 *  those differ, or of the manifests where only those do, and the projects it fits where one is to be named.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `importFromAddress` | coming; or done at once, where all of the edition is held |
 *  | none | `openBringing` | taking files |
 *  | none | `completeWith` | being checked |
 *  | taking files | `finishFiles` | coming |
 *  | taking files | seven days with nothing new | failed, `files_never_came` |
 *  | coming | its files have come, or never will | being checked: the edition is kept, or one held is added to |
 *  | coming | the edition is held, and lacks none of them | done |
 *  | coming | a failure (`BringingFailure`) | failed; all it had brought is let go |
 *  | taking files, coming | `stopBringing` | stopped, likewise |
 *  | coming, and waiting | `takeUpBringing` | coming, done for that member |
 *  | failed, from an address | `takeUpBringing` | coming, from its beginning |
 *  | being checked | the check it asked for ends (`CheckOutcome` of `slice/import-keeping`) | done |
 *  | being checked, done | the edition is expunged | failed, `edition_expunged` |
 *
 *  One being checked is done in the commit in which that check ends, and keeps when it did, whatever later check there
 *  is. How the findings came out is read of the edition each time, so nothing is said to have recreated that was not
 *  checked. */
export type Bringing = {
  readonly bringing: BringingId;
  readonly by: Actor;
  readonly at: Instant;
  readonly what: BringingFor["for"];
  readonly from: string | null;
  readonly case: { readonly team: TeamSlug; readonly case: Id<"CASE">; readonly edition: number } | null;
  readonly files: readonly FileGiven[];
  readonly come: { readonly bytes: number; readonly of: number | null };
} & (
  | { readonly state: "taking_files"; readonly until: Instant }
  | { readonly state: "coming"; readonly waits: BringingWaits | null }
  | { readonly state: "checking"; readonly edition: ImportedRef }
  | { readonly state: "done"; readonly edition: ImportedRef; readonly held: "new" | "already" | "added" }
  | { readonly state: "stopped" }
  | {
      readonly state: "failed";
      readonly why: BringingFailure;
      readonly opening: OpenRefused | null;
      readonly held: Sha256Hex | null;
      readonly given: Sha256Hex | null;
      readonly fits: readonly ImportId[];
    }
);

/** No bringing in has the id. */
export type BringingUnknown = "bringing_unknown";
/** The bringing in is not where the act fits: it has ended, or takes no files. A fact tells its `state`, as `Bringing`
 *  has it. */
export type BringingStanding = "bringing_standing";
/** The address is one that a team's public pages never have, or it names no case. */
export type NoCaseThere = "no_case_there";

/** Takes the address of a case on its publisher's public pages, as a member copied it: the case's page, one edition's,
 *  its complete edition or its docket; which edition, or `null` for the one the address names, else the newest; where
 *  it goes; and whether it is brought in though it was expunged here; and begins to bring the case in, answering the
 *  bringing in, or the edition at once where all of it is held. One act does it: the rest follows with nobody waiting.
 *
 *  Everything is asked of that address's own host and of no other, a redirect off it being refused with where it led,
 *  as the act of this member, at the pace any host is given. The case's page says which archives there are; they are
 *  fetched, and where one is still being written, or can't be had, its files are, one by one, however many the manifest
 *  lists. A file that does not come stops nothing: the edition lacks it, and why is said (`NotCome` of
 *  `slice/import-keeping`). The team's own page is read after the edition was published, for its keys. What the
 *  publisher's page says of itself, its name, its domain and its stake, is kept as that team's word, with when it was
 *  read.
 *
 *  A case file kept anywhere else is downloaded by the member and given as files. Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:z07vta — The member finds the case and imports it into its own read-only project
// canon:nzqapm — Import, recreation and acceptance
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const importFromAddress: Op<
  {
    readonly address: string;
    readonly edition: number | null;
    readonly into: BringInto;
    readonly again: boolean;
  },
  Bringing,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | AddressCode
  | NoCaseThere
  | ImportUnknown
  | FetchRefusal["code"],
  "authored"
> = importFromAddressImpl;

/** Takes what files are to be given for, and the address of the publisher's public page or `null`, and opens a bringing
 *  in that takes them. With no address, the one the signed case gives as its point of contact is asked for the team's
 *  keys and for what the team says of itself. Whoever made the file wrote that address, so keys found there do not show
 *  whose the case is, and the check says so (`PublisherShown` of `slice/import-keeping`). Rung: reversible. */
// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const openBringing: Op<
  { readonly what: BringingFor; readonly publisher: string | null },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | AddressCode | EditionRefused,
  "authored"
> = openBringingImpl;

/** Takes a bringing in of the caller's own, a file's name and its size, and gives the file its place. A file is an
 *  archive of the case, or any one document of it, known by its bytes whatever it is called. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const addFile: Op<
  { readonly bringing: string; readonly name: string | null; readonly bytes: number },
  FileGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | BringingUnknown
  | BringingStanding
  | FileOverLimit
  | FilesOverLimit
  | FilesUnavailable,
  "authored"
> = addFileImpl;
/** The piece is not the next one, or not of its size. Facts tell the place (`index`) and the `size` of the one that is
 *  next. */
export type PieceMalformed = "piece_malformed";
/** Takes a bringing in of the caller's own, a file's place, a piece's place from 0 and its bytes, and keeps the piece.
 *  The piece last kept may be given again, and changes nothing. */
export const putPiece: Op<
  { readonly bringing: string; readonly file: number; readonly index: number; readonly bytes: Uint8Array },
  FileGiven,
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | BringingUnknown
  | BringingStanding
  | PieceMalformed
  | FilesUnavailable,
  "authored"
> = putPieceImpl;
/** A file is not whole, or none was given. Facts name each such `file` by its place. */
export type FilesIncomplete = "files_incomplete";
/** Takes a bringing in of the caller's own whose files have all come, and goes on with it, answering it. An archive
 *  that is missing does not stop it: the edition is held with what came, and says what it lacks. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export const finishFiles: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding | FilesIncomplete,
  "authored"
> = finishFilesImpl;

/** No released document of that id is held that the whole team may see, or its bytes are none the edition lacks or
 *  holds altered. The cases answer alike, so that nothing is told of a document limited to a project. */
// canon:wtjztg — The evidence stays shared, with named exceptions
export type DocumentNotWanted = "document_not_wanted";
/** Takes an edition and a document the team holds, and adds that document's bytes to the edition where they are what it
 *  lacks, by their fingerprint: the original of something it names and does not carry, or a file that did not come or
 *  came altered. So a document the case tells where to find is captured by a member as any other is, and then completes
 *  the finding. The edition is checked again. Rung: reversible. */
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
export const completeWith: Op<
  { readonly at: ImportedAsked; readonly document: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | DocumentNotWanted | FilesUnavailable,
  "authored"
> = completeWithImpl;

/** Takes a position (or `null`) and a limit, and answers the bringings in, newest first, everybody's. Those done,
 *  stopped or failed are left out once thirty days have passed. */
export const bringings: Op<
  { readonly after: string | null; readonly limit: number },
  ImportPage<Bringing>,
  ArgumentsMalformed | PositionMalformed,
  "look"
> = bringingsImpl;
/** Takes a bringing in from an address that failed or waits, and tries it again now as this member's own act: whoever
 *  takes it up is from then on the member it is done for. What had come is kept while it waits. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const takeUpBringing: Op<
  { readonly bringing: string },
  Bringing,
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
> = takeUpBringingImpl;
/** Takes a bringing in under way and stops it, dropping what it had brought. An edition held already stays. */
export const stopBringing: Op<
  { readonly bringing: string },
  { readonly stopped: true },
  ArgumentsMalformed | NotASession | CapabilityMissing | BringingUnknown | BringingStanding,
  "authored"
> = stopBringingImpl;

/** Takes an edition, and the address of the publisher's public page or `null` for the one asked before, and has it
 *  checked again from what is held: with the publisher's keys as that page lists them now, and by the checker this copy
 *  now runs. By it a member who knows the publisher's address shows whose the case is. What stands is shown until the
 *  new check ends. */
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const checkAgain: Op<
  { readonly at: ImportedAsked; readonly publisher: string | null },
  { readonly at: ImportedRef },
  ArgumentsMalformed | NotASession | CapabilityMissing | EditionRefused | NotYetChecked | AddressCode,
  "authored"
> = checkAgainImpl;

// ---- watching the publisher's docket ----

/** Why an entry of a docket is not taken for the publisher's, or has no effect. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type EntryFault =
  /** The text is not an entry of a format read here. */
  | "entry_malformed"
  /** The text is not the one its listed fingerprint is of, or is another case's or another number's. */
  | "entry_other"
  /** The signature does not hold over it. */
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  | "signature_fails"
  /** It does not name the entry before it as that is listed, so one was left out or altered. */
  | "chain_breaks"
  /** An entry of that number was read before with another text, which stands. */
  | "entry_replaced"
  /** It takes back an entry that is not there, or one that is never taken back: a withdrawal above all. What it names
   *  stands as it was. */
  // canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
  | "takes_back_nothing";

/** One entry of a watched docket as it was read: its number, day and kind as listed; when it was first read here; the
 *  key it says it is signed by, and that key's standing; and whether it is verified, with what it says; refused, with
 *  why; or expunged here. One refused is judged again at each reading, and how its key stands is worked out as it
 *  is told (`EntryKey`). `takenBack` is a later entry that took it back, and is never set on one that can't be. What it
 *  says is that team's statement, never evidence.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | a reading of the docket | verified or refused, as it is judged |
 *  | none | a reading, its listed reason expunged before | expunged, where it is verified |
 *  | refused | a later reading | either, judged again |
 *  | verified | a later reading | verified, with the text first read; another text of its number is refused |
 *  | verified | a later entry that takes it back | the same, `takenBack` |
 *  | verified | `expungeDocketEntry` | expunged; what the publisher did by it stands |
 *
 *  What a verified entry did to editions is recorded once, in the commit that keeps it (`recordMove` of
 *  `slice/import-keeping`). */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:3f6drk — A docket entry never makes anything evidence
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export type EntrySeen = {
  readonly entry: number;
  readonly date: EntryDay;
  readonly kind: EntryBody["kind"];
  readonly sha256: Sha256Hex;
  readonly seenAt: Instant;
  readonly takenBack: number | null;
  readonly signedBy: SshPublicKey;
  readonly key: EntryKey;
} & (
  | { readonly is: "verified"; readonly says: DocketEntry }
  | { readonly is: "refused"; readonly why: EntryFault }
  | ({ readonly is: "expunged" } & WordsExpunged)
);

/** Why a docket could not be read: the host could not be had, for the reason fetch gives; or what it answered is not
 *  that docket. None is ever answered as nothing having changed. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketUnread =
  | FetchRefusal["code"]
  | NotAPublicPage
  | PublicFormatUnknown
  | PublicPageTooLarge
  | PublicPageMalformed
  | PublicPageOther
  | NotPublishedThere
  /** It lacks an entry that was read here before: an old copy, or one that something was taken out of. What was read
   *  stays, what is new in it is kept, and the reading is not whole. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  | "entries_gone";

/** One reading of a docket: when, and whether it was read to its end, with how many entries were new, and the number of
 *  an edition it lists, newer than any held or announced, whose own page could not be had or does not show it, or
 *  `null`; or not, with why, the entries before that being kept, and when it is tried next, `null` where nothing tries
 *  it again by itself. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export type DocketRead = { readonly at: Instant } & (
  | { readonly outcome: "read"; readonly newEntries: number; readonly unverified: number | null }
  | { readonly outcome: "unread"; readonly why: DocketUnread; readonly next: Instant | null }
);

/** The watch of an imported case's docket: its id; the address of the publisher's copy it asks, and whether a member
 *  gave it or the case itself; the members who set it,
 *  each with when; the one it presents as, who is the first of them still on the team; whether it runs, or why not; its
 *  last reading and the last that was whole, `null` where there was none; and how the pause of unattended fetching
 *  stands. There is one for a case, however many set it, so the publisher is asked once. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type DocketWatch = {
  readonly watch: DocketWatchId;
  readonly imported: ImportId;
  readonly publisher: string;
  readonly givenBy: "member" | "case";
  readonly setBy: readonly { readonly member: Actor; readonly at: Instant }[];
  readonly behind: Behind;
  readonly runs: boolean;
  readonly why: "fetching_paused" | "pause_unread" | "member_gone" | "browser_unread" | null;
  readonly last: DocketRead | null;
  readonly lastWhole: Instant | null;
  readonly paused: PauseNow;
};

/** The case gives no address of its publisher's that can be asked, and none was given. */
export type PublisherUnknown = "publisher_unknown";
/** Takes an imported case and the address of its publisher's public page, or `null` for the one it came from, else the
 *  one its signed text gives, and sets a watch for this member, answering it. The docket is then read once a day, with
 *  no member there, as the act of a member who set it. An address differing from the watch's takes its place, for
 *  everyone: a team's copy may have moved. No case is watched unless a member asks. A watch whose members have all left
 *  is taken over by this act. Rung: reversible. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:sar4ax — The member watches the publisher's docket; a new edition or a withdrawal reaches everything that relies on it
// canon:7wqekr — Watch the publisher's docket for new editions and corrections
export const watchDocket: Op<
  { readonly imported: string; readonly publisher: string | null },
  DocketWatch,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | AddressCode | PublisherUnknown,
  "authored"
> = watchDocketImpl;
/** The caller set no watch of the case, and it is watched by others or by nobody. */
export type NotWatching = "not_watching";
/** Takes an imported case and ends the caller's own watch of it, whatever they may do otherwise; the docket is read no
 *  longer once nobody watches. What was read stays. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export const stopWatching: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | NotASession | ImportUnknown | NotWatching,
  "authored"
> = stopWatchingImpl;
/** Takes an imported case, watched or not, and reads its publisher's docket now, as this member's own act, answering
 *  what came of it. A docket never watched is asked at the address the case came from, or its signed text gives. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export const readDocketNow: Op<
  { readonly imported: string },
  DocketRead,
  ArgumentsMalformed | NotASession | CapabilityMissing | ImportUnknown | PublisherUnknown,
  "authored"
> = readDocketNowImpl;
/** Takes an imported case and answers its watch, or `null` where nobody watches it. */
export const docketWatch: Op<
  { readonly imported: string },
  { readonly watch: DocketWatch | null },
  ArgumentsMalformed | ImportUnknown,
  "look"
> = docketWatchImpl;
/** Takes an imported case, a position (or `null`) and a limit, and answers every entry of its publisher's docket read
 *  here, oldest first, with the last reading, so that none listed is never read as none there. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
export const docketSeen: Op<
  { readonly imported: string; readonly after: string | null; readonly limit: number },
  ImportPage<EntrySeen> & { readonly last: DocketRead | null },
  ArgumentsMalformed | ImportUnknown | PositionMalformed,
  "look"
> = docketSeenImpl;

// ---- removing what may not be held ----

/** Takes an imported case, one entry of its publisher's docket by its number, the ground and a reason, and removes what
 *  that entry says for good, what every move drawn from it says (`PublisherMove` of `slice/import`), and the reason the
 *  publisher's pages list for it, though the entry itself was never read, leaving that it was done, by whom, when and
 *  on what ground. That the entry came, where it did, its number, day, kind, fingerprint and key stay, and so does what
 *  the publisher did by it: an acceptance it raised stays raised, and an edition it withdrew stays withdrawn. The words
 *  are not kept again when the docket or a page is next read, and an entry first read after this is kept as expunged.
 *  Where neither what it says nor a reason listed for it is held, there is nothing to remove. No hold is asked of a
 *  project, since an imported case belongs to none, but any in the team. What it does to the confidential ground
 *  `slice/litigation-holds` says ("what is covered, and what is locked"); the other three go on. Any member who holds
 *  contribute may. Rung: terminal; it can never be undone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeDocketEntry: Op<
  { readonly imported: string; readonly entry: number; readonly ground: ExpungeGround; readonly reason: string },
  { readonly expunged: true },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | ImportUnknown
  | NothingThere
  | GroundIncomplete
  | DemandKindUnlisted
  | HoldInPlace
  | HoldUnknown
  | TextMalformed,
  "authored"
> = expungeDocketEntryImpl;
/** A position in the feed below. Positions only increase, and are no count. */
export type EntryPosition = Branded<number, "EntryPosition">;
/** Takes the handle, a position to read after (`null` for the start) and a limit, and returns the entries expunged so
 *  while a litigation hold stood, or could not be asked, in order, for the package that keeps the holds. `over` is what
 *  the hold was asked of, by which its placers are found: `null`, any hold in the team. Internal: it applies no
 *  sight. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const entriesExpungedUnderHold: (
  arrivals: ImportArrivals,
  after: EntryPosition | null,
  limit: number,
) => {
  readonly expunged: readonly {
    readonly position: EntryPosition;
    readonly imported: ImportId;
    readonly entry: number;
    readonly over: null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: EntryPosition | null;
} = entriesExpungedUnderHoldImpl;

// ---- for the packages below and above ----

/** Takes the handle, and returns the reader `kernel/authority` asks what would pause if a member left: the watches that
 *  nobody else set, and what they are bringing in. The root joins it with those of the other packages. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const importsStandingBehind: (arrivals: ImportArrivals) => PauseReader = importsStandingBehindImpl;

/** Takes the handle, and wakes the alarm for what is due here and for what `slice/import-keeping` owes
 *  (`armImportsHeld`), answering when. The edge calls it after an act that began or went on with a bringing in, so that
 *  it starts at once. */
export const armImports: (arrivals: ImportArrivals) => Promise<Instant | null> = armImportsImpl;

// ---- what members are told ----

/** What an item about a bringing in says. */
export type BringingEndedCode =
  /** The case is in, and every finding recreated. */
  | "all_recreated"
  /** It is in, and some findings recreated only in part. */
  | "some_in_part"
  /** It is in, and some findings did not recreate. */
  | "some_did_not"
  /** What the edition lacked was added, and it was checked again. */
  | "files_added"
  /** It waits for this member: their browser was never read. */
  | "waits_for_member"
  /** It ended with nothing kept. */
  | "nothing_brought"
  /** It was in this team's name, and this team published no such case. */
  | "in_our_name";
/** What an item about a bringing in whose member left says: that it waits for another to take it up. */
export type BringingPausedCode = "bringing_paused";
/** What an item about a docket's entries says: the kind of a new entry (`entry_` and the kind), or: */
export type DocketEntryCode =
  | `entry_${EntryBody["kind"]}`
  /** the entry was refused; */
  | "entry_refused"
  /** these were there when the watch was first read, told together. */
  | "entries_there_already";
/** What an item about an acceptance says. */
export type AcceptanceRaisedCode =
  /** Its publisher has a newer edition. */
  | "newer_edition"
  /** Its publisher withdrew it. */
  | "withdrawn_by_publisher"
  /** Either of these, by a key the publisher's page does not list. */
  | "key_not_listed"
  /** A later check says a finding accepted did not recreate. */
  | "no_longer_recreates"
  /** A later check found a gap nobody has stated. */
  | "gap_not_stated";
/** What an item about a watch whose members have all left says: that it waits for another to take it over. */
export type WatchPausedCode = "watch_paused";
/** What an item about a docket that isn't read says. */
export type DocketUnreadCode =
  /** The host did not answer, or not in time. */
  | "docket_unread"
  /** The host answers and has no such case there, or the address is gone. */
  | "address_gone"
  /** What it answered is not that docket, or not one this copy reads. */
  | "page_not_read"
  /** The docket lacks entries that were read before. */
  | "docket_shorter"
  /** The browser of the member it presents as was never read. */
  | "browser_unread";

/** A case a member asked for is in and checked, or could not be brought in: a Noticed item told to that member alone.
 *  It offers `importedEdition` of `slice/import`, or `takeUpBringing`. */
export const BRINGING_ENDED: ItemKind<BringingEndedCode> = BRINGING_ENDEDImpl;
/** The member a bringing in is done for has left: a To-do for nobody yet. It leaves by `takeUpBringing` or
 *  `stopBringing`, or by itself once they are back or it has ended. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const BRINGING_PAUSED: ItemKind<BringingPausedCode> = BRINGING_PAUSEDImpl;
/** An entry came on a watched docket: a Noticed item told to the members who set the watch, and to nobody else, once
 *  for each entry of whatever kind that came since it was set. Those its first reading found there are told in one item
 *  together, whatever their number. It says what the publisher states, as theirs. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:3f6drk — A docket entry never makes anything evidence
export const DOCKET_ENTRY: ItemKind<DocketEntryCode> = DOCKET_ENTRYImpl;
/** What was accepted moved: a To-do for each edition with an acceptance standing on which something is raised,
 *  addressed to the members who accepted, and to nobody yet once they have left. It says how many of the team's
 *  questions that the reader may see rest on it. That
 *  its publisher deleted a document from it raises nothing: who opens the edition reads it (`TakenFromEdition` of
 *  `slice/import-keeping`). It leaves by
 *  `keepAcceptance` or `withdrawAcceptance` of `slice/import`; by itself once nothing is raised any longer, the
 *  publisher having taken it back or a later check having closed the gap; one that a later check suspended, by the
 *  second act alone or once its finding recreates again. It offers `importFromAddress` for the newer edition. The
 *  members whose own work rests on it are told by `slice/reevaluation`. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const ACCEPTANCE_RAISED: ItemKind<AcceptanceRaisedCode> = ACCEPTANCE_RAISEDImpl;
/** Every member who set a watch has left: a To-do for nobody yet. It leaves by `watchDocket`, or by itself once one of
 *  them is back. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const DOCKET_WATCH_PAUSED: ItemKind<WatchPausedCode> = DOCKET_WATCH_PAUSEDImpl;
/** A watched docket could not be read for more than two days together: a Status item told to the members who set the
 *  watch. It offers `readDocketNow` and `watchDocket`, by which the address is changed. None is raised while fetching
 *  is paused. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const DOCKET_UNREAD: ItemKind<DocketUnreadCode> = DOCKET_UNREADImpl;

/** The kinds of item import puts before members, for the composition root to bind to the catalog. */
export const IMPORT_ITEMS: readonly [
  typeof BRINGING_ENDED,
  typeof BRINGING_PAUSED,
  typeof DOCKET_ENTRY,
  typeof ACCEPTANCE_RAISED,
  typeof DOCKET_WATCH_PAUSED,
  typeof DOCKET_UNREAD,
] = IMPORT_ITEMSImpl;
