// The contract of `dist/installer`: the program a founder opens in a browser to install a release of Civicsmith into
// their team's own Cloudflare account, and later to update or remove it. It is a Worker that Civicsmith deploys. It
// holds the release it installs and nothing of any team's: what a founder chose is in their browser, what was done is
// read from their account, and the permission they granted is in their browser until the work is done.
//
// Here are the program, the addresses its own page asks it at, and what they answer, in codes: the page binds the words.

import type { FileAbsent, FileAltered, MemberName, OpenRelease, ProgramName, ReadFile } from "@civicsmith/dist-bundler";
import type { ProfileId } from "@civicsmith/found-jurisdictions";
import type { Refused, TeamSlug } from "@civicsmith/kernel-grammar";
import type { LocationHint } from "@civicsmith/kernel-store";

// ---- the program ----

/** What the build of the installer fixes: how the release embedded in it is read, and the keys it may be signed by,
 *  which are `RELEASE_KEYS` of `found/signatures` where none are given; the id Cloudflare gave Civicsmith for asking a
 *  person's permission, which is public; and the installer's own address, `https://` and a host. */
// canon:15dxk7 — The installer carries the release embedded in it
export type InstallerBuild = {
  readonly release: ReadFile;
  readonly keys?: readonly string[];
  readonly client: string;
  readonly address: string;
};

/** What the program uses outside itself: the network, the time in milliseconds since 1970, random bytes, and a wait. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type InstallerReach = {
  readonly fetch: (request: Request) => Promise<Response>;
  readonly now: () => number;
  readonly random: (bytes: number) => Uint8Array;
  readonly wait: (ms: number) => Promise<void>;
};

/** Takes what a build fixes and what the program reaches, and returns the program. It answers the pages, their files
 *  and the addresses of `INSTALLER_PATHS`, and nothing else. It writes nothing down and keeps nothing between requests.
 *  No credential is ever in an address, a log or a refusal, and none is in an answer but where `Finished` says so. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
// canon:c08514 — No credential travels in a URL
export declare const installer: (
  build: InstallerBuild,
  reach: InstallerReach,
) => { readonly fetch: (request: Request) => Promise<Response> };

/** How the installer itself is deployed: with nothing bound, no log of requests, and its compatibility date. */
// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export type InstallerConfiguration = {
  readonly bindings: readonly [];
  readonly requestLogs: false;
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};
export declare const installerConfiguration: InstallerConfiguration;

/** The embedded release is not one the installer will install: it does not open, or a file of it is not as it was
 *  signed. The program then serves its pages, which say so, and does nothing else; its build refuses it beforehand. */
// canon:ga2tfk — The installer refuses a release that no key on its list signed
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export type ReleaseRefused = "release_refused";

/** Takes how a release's files are read, the version the installer is built for and the keys, and answers the release
 *  once it is signed, every file of it is as it was signed, and its version is that one. The build of the installer
 *  embeds nothing before this has accepted it. */
// canon:r15hwp — There is one version and one authority for it, for the main program and every fleet member
export declare const releaseToEmbed: (
  read: ReadFile,
  version: string,
  keys?: readonly string[],
) => Promise<
  | { readonly ok: true; readonly value: OpenRelease }
  | Refused<ReleaseRefused, { readonly why: string }>
  | Refused<VersionOther, { readonly holds: string }>
>;

// ---- its addresses ----

/** Where the program answers.
 *
 *  Two are pages: `install`, and `update`, which takes the release an administrator chose as `?version=<version>` and
 *  the copy as `&name=<short name>`. `callback` is where Cloudflare sends the browser back.
 *
 *  The rest take a `POST` of JSON from the installer's own page and answer `Told`. `begin` takes `Begun`, and answers
 *  the address of Cloudflare's page where the permission is asked. `look` takes nothing and answers `Looked`. `check`
 *  takes a `Plan` and answers `Checked`. `carry_on` takes a `Plan`, does the next step and answers `CarriedOn`.
 *  `removal` takes `{ account, name }` and answers `Removal`, having removed nothing; `remove` takes a `RemovalAgreed`
 *  and answers `Removed`. `end` gives the permission back. */
export type InstallerPaths = {
  readonly install: "/";
  readonly update: "/update";
  readonly callback: "/callback";
  readonly begin: "/api/begin";
  readonly look: "/api/look";
  readonly check: "/api/check";
  readonly carryOn: "/api/carry-on";
  readonly removal: "/api/removal";
  readonly remove: "/api/remove";
  readonly end: "/api/end";
};
export declare const INSTALLER_PATHS: InstallerPaths;

/** What an address answers: its value, or a refusal. `Stopped` refusals are of the work; the others are of the request. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type Told<T> = { readonly ok: true; readonly value: T } | Refused<RequestCode> | Stopped;

/** The request is not of the form its address takes. */
export type RequestMalformed = "request_malformed";
/** The request did not come from the installer's own page, so nothing was done. */
export type OriginRefused = "origin_refused";
/** No permission is held in this browser, or it has ended: it is asked for again, and the work goes on from there. */
export type PermissionNeeded = "permission_needed";
export type RequestCode = RequestMalformed | OriginRefused | PermissionNeeded | ReleaseRefused;

// ---- the permission ----

/** What the installer asks leave to do in the account, each a permission by Cloudflare's own name for it and why it is
 *  asked, in a code the page has words for. One that is not `required` may be declined on Cloudflare's page, and then
 *  what it is for is named as not done. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export type PermissionAsked = {
  readonly permission: string;
  readonly why: PermissionReason;
  readonly required: boolean;
};
/** `account`: name the accounts and read what one holds. `programs`: put up, bind and remove Workers. `files`: make the
 *  two file stores. `containers`: put up the containers and their images. `gateways`: make the two AI gateways.
 *  `network`: bind a connection to the organization's own network. `logs`: read which logging jobs the account has. */
export type PermissionReason = "account" | "programs" | "files" | "containers" | "gateways" | "network" | "logs";
export declare const PERMISSIONS: readonly PermissionAsked[];

/** What the permission is asked for: an install, an update, or a removal. The founder is never asked for a token or an
 *  account's id: they sign in at Cloudflare and choose there.
 *
 *  **Where it is held.** The permission is one of Cloudflare's own that lasts a short time and is asked for with a proof
 *  only this browser has. It comes to `callback`, and from there is a cookie that no script can read, sent to the
 *  installer alone and gone when the browser is closed; the installer reads it from each request, uses it, and forgets
 *  it. `end`, and the last step, give it back to Cloudflare and take the cookie away. */
// canon:zadfe4 — The installer never asks the founder for a token or an account id
export type Begun = { readonly for: "install" | "update" | "remove" };

// ---- what an account holds ----

/** An account that the person who granted the permission may use. */
export type Account = { readonly id: string; readonly name: string };

/** Something read from a copy, or that it did not tell: it did not answer, or it is of a release that does not say. */
// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
export type Known<T> =
  { readonly known: true; readonly value: T } | { readonly known: false; readonly why: "silent" | "older" };

/** A copy of Civicsmith that an account holds, under its short name: whether it was installed to the end; the release
 *  its programs are of; its address, `null` where it has none; whether it was claimed; which members it has; and whether
 *  it still owes recording the team that makes its record, which an update tells of and never does. */
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
export type Copy = {
  readonly name: string;
  readonly finished: boolean;
  readonly version: Known<string>;
  readonly address: string | null;
  readonly claimed: Known<boolean>;
  readonly members: readonly MemberName[];
  readonly owesTeam: Known<boolean>;
};

/** What the permission shows: the accounts, each with the copies in it; the release this installer holds; and what an
 *  install is offered. Read as it is asked, and kept nowhere. */
// canon:j1cn7z — An account that already holds a Civicsmith is a supported install situation
export type Looked = {
  readonly accounts: readonly { readonly account: Account; readonly copies: readonly Copy[] }[];
  readonly release: string;
  readonly offers: Offers;
};

// ---- what the founder chooses ----

/** A service level. Each is offered with whether this release can be installed at it; one that can't be is shown as not
 *  yet available, and its figures as not yet measured. */
// canon:ttm7rx — Service levels are defined by what a copy can do, each naming its design stage and hosting plan, and are called Team, Institution and Enterprise
export type Level = "team" | "institution" | "enterprise";

/** Where a record is placed: `near`, a hint for speed that promises nothing of where data is kept; or `kept_in`, one of
 *  the hosting provider's jurisdictions, which promises where the record and the team's files are stored and the record
 *  runs, and not from where they are read. Never both, and never changed afterwards. */
// canon:0gq1va — The region picker offers two honestly worded choices: near me, and keep my data in this region
export type Place = { readonly near: LocationHint } | { readonly kept_in: "eu" | "us" };

/** What an install offers, none of it chosen beforehand.
 *
 *  `levels`, each with whether it can be installed. `near` is the hint for where the founder's request came from, `null`
 *  where that can't be read, and then none is guessed; `keptIn` is empty while the release's main program can place no
 *  record in a jurisdiction. `profiles` are the jurisdiction profiles held, by name and coverage. `aiPrograms` are the AI
 *  providers' own programs whose image can be made in the account, by the release's names for them; what each needs of
 *  the account's room for images is not known before it is made. */
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:aw62az — A team chooses its level when it installs, and a copy can start at Institution, or at Enterprise once it is built, from day one
// canon:atr5ve — A team's record is placed near the team, chosen at install from the founder's location, and a team with a legal requirement can pick a region
// canon:c9jebq — Where the founder's location cannot be read, no region is guessed
export type Offers = {
  readonly levels: readonly { readonly level: Level; readonly available: boolean }[];
  readonly near: LocationHint | null;
  readonly keptIn: readonly ("eu" | "us")[];
  readonly profiles: readonly { readonly id: ProfileId; readonly name: string; readonly coverage: string }[];
  readonly aiPrograms: readonly string[];
};

/** What is to be done, whole, as the page sends it with every request: the browser keeps it, and the installer never.
 *
 *  An install names the account, the short name, which is the copy's for good, the level, the place, and the profiles,
 *  where none is a choice too. `forCopy` says that a team's copy is to be put back into it, so that nothing that a
 *  record begins with is written there: no profile is then given, whatever was chosen. An update names the version
 *  chosen in the copy's own settings. Either may name AI providers' programs to add; one the copy has already stays. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
export type Plan = { readonly account: string; readonly name: TeamSlug; readonly aiPrograms: readonly string[] } & (
  | {
      readonly do: "install";
      readonly level: Level;
      readonly place: Place | null;
      readonly profiles: readonly ProfileId[];
      readonly forCopy: boolean;
    }
  | { readonly do: "update"; readonly version: string }
);

// ---- check my account ----

/** A thing the account needs, as `check` reports it. `sign_in`: the permission covers what is needed. `plan`: Workers
 *  Paid. `payment`: a payment method, which the file stores need. `containers`: containers can be used. `room`: what the
 *  copy adds fits the account's limits, `what` naming the limit in the way. `name`: the short name is free for an
 *  install, or is a copy's for an update. `address`: the account has a name of its own for Workers' addresses, or can be
 *  given one. `parts`: every file of the release that this work needs can be had, and its images. `held`: the settings
 *  of a copy to be updated can be read, its place above all. `alone`: nobody else installs in this account now. */
// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
export type CheckName =
  "sign_in" | "plan" | "payment" | "containers" | "room" | "name" | "address" | "parts" | "held" | "alone";

/** One line: ready or not, or that it could not be told, which is not ready. `what` is a limit's name or a part's, where
 *  the line is about one; `at` is the exact page of Cloudflare's where it is put right, `null` where nothing there
 *  does. */
// canon:r67dz0 — The installer handles every unready condition in its own interface
// canon:tm90ze — Where a read-back cannot tell, the answer is "undetermined", never a match
export type CheckLine = {
  readonly check: CheckName;
  readonly is: "ready" | "not_ready" | "undetermined";
  readonly what: string | null;
  readonly at: string | null;
};

/** Every line, whether all are ready, and what the copy will be without, each named with the part. Nothing is made that
 *  stays: where only a trial tells, what was tried is taken away again, and named in `left` where it could not be. */
// canon:z726fp — "Install now" is offered only when every line is ready; the install's own stops are the second line of defense
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export type Checked = {
  readonly lines: readonly CheckLine[];
  readonly ready: boolean;
  readonly without: readonly Without[];
  readonly left: readonly string[];
};

/** A member the copy is without, and why: this release's main program does not call it yet; the founder declined what it
 *  needs; its files could not be had or were not as signed; its image could not be made or pulled; or the account
 *  refused it. What the team can't do then is the page's to say, by the member. */
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
export type Without = {
  readonly member: MemberName;
  readonly why: "not_called_yet" | "declined" | "files" | "image" | "refused";
};

// ---- the work ----

/** The steps, in order. A step that has nothing to do is passed over and said to be done already.
 *
 *  1. `check`: every check again, and the lock taken, so that one install runs at a time in an account.
 *  2. `file_stores`: the two file stores, at the place chosen.
 *  3. `gateways`: the two AI gateways.
 *  4. `main_first`: the main program, bound to the members the copy already has; for a new copy, its secrets drawn as it
 *     is put up, each for its one binding. Its bytes are read back.
 *  5. `image`: one image made in the account, or found to be there; once for each.
 *  6. `member`: one member fetched, held to the release, put up with its containers and read back; once for each. The
 *     keyholder is before the members that are bound to it.
 *  7. `main_bound`: the main program again, bound to every member now there.
 *  8. `address`: the copy's address and the keyholder's, and what each program is told of them.
 *  9. `serving`: every part asked, through the copy itself, which release it serves, until each says this one.
 *  10. `logging`: whether a logging job of the account's records who opens which file.
 *  11. `hand_over`: the mark that the work was finished, the lock given up, and for a new copy the one-time password. */
// canon:s3kdm8 — Each install step is named and reported as it happens
// canon:j89ef9 — The main program is bound to its members in three acts, in a forced order
// canon:vxg0er — An update first binds the main program to all the members the copy already has
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
export type StepName =
  | "check"
  | "file_stores"
  | "gateways"
  | "main_first"
  | "image"
  | "member"
  | "main_bound"
  | "address"
  | "serving"
  | "logging"
  | "hand_over";

/** How a step stands: `done` now; `already`, since all that the release says of it was found in place, its bytes,
 *  bindings, secrets' names, containers and schedule; `without`, a member left out, the work going on; or `working`, a
 *  step that takes longer than one request, with how far it is. `of` is the image or program it is about. */
// canon:ttc9ca — A step is "already done" only when the whole deployed state matches the release
export type StepTold = { readonly step: StepName; readonly of: string | null } & (
  | { readonly is: "done" | "already" }
  | { readonly is: "without"; readonly why: Without["why"] }
  | { readonly is: "working"; readonly progress: Working }
);

/** What a step waits for, and for how long it has, in seconds, of how long it will. */
export type Working = {
  readonly waits_for: "cloudflare" | "image" | "answer" | "other_install";
  readonly seconds: number;
  readonly most: number;
};

/** What `carry_on` answers: the step it did, whether it took up work that was broken off, and what comes next; or, after
 *  the last, that all of it is done. The page asks again until then.
 *
 *  Nothing says how far the work was but the account itself, read anew each time. So a browser that was closed, or a
 *  permission that ended, loses nothing: the same plan sent again goes on from what is there. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export type CarriedOn =
  { readonly told: StepTold; readonly resumed: boolean; readonly next: StepName } | { readonly finished: Finished };

/** A part of the copy, and the release it serves. */
export type PartServing = { readonly part: ProgramName | "store" | "interface"; readonly version: string };

/** The work done: said only once every part that was installed has answered, through the copy, that it serves this
 *  release. `without` names each member that was not, and `logging` what a logging job in the account would record,
 *  `undetermined` where the permission to look was declined.
 *
 *  `once` is of a new copy alone, and in this answer alone: the one-time password its founder claims it with, drawn in
 *  this step and never before, so that a connection lost earlier loses none; and the credential that may ask the copy
 *  which releases its parts serve, and nothing else. A connection lost here leaves a copy nobody can claim: the same
 *  plan sent again draws another password, until the copy is claimed. No other secret of the copy's is ever shown. */
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
// canon:memrfj — The installer checks that no logging job in the account records who opens which file
export type Finished = {
  readonly name: string;
  readonly address: string;
  readonly release: string;
  readonly before: Known<string> | null;
  readonly parts: readonly PartServing[];
  readonly without: readonly Without[];
  readonly logging: "none" | "records_readers" | "undetermined";
  readonly owesTeam: Known<boolean>;
  readonly once: { readonly password: string; readonly probe: string } | null;
};

// ---- stops ----

/** The work stopped. `step` is where; `made` says whether anything was made or changed in the account by this work, and
 *  a stop before `file_stores` has made nothing; `detail` is what Cloudflare said, with nothing secret in it, `null`
 *  where it said nothing. A copy being updated goes on running as it was wherever the step is before `main_first` has
 *  ended, and afterward runs the new release with what is bound so far. */
// canon:fk45kv — The installer refuses to half-install: what is missing is found before anything is created
export type Stopped = Refused<
  StopCode,
  { readonly step: StepName | null; readonly made: boolean; readonly detail: string | null }
>;

/** `check` has a line that is not ready, and nothing was begun. */
export type AccountUnready = "account_unready";
/** The version asked for is not the one this installer holds. Nothing was changed, and the copy runs as before. */
// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
export type VersionOther = "version_other";
/** The short name is a copy's already, or for an update no copy's. */
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
// canon:hcz2z9 — No install overwrites another instance's fleet
export type NameTaken = "name_taken";
export type NoSuchCopy = "no_such_copy";
/** Another install or update runs in this account now. */
export type OtherInstallRuns = "other_install_runs";
/** What the copy's main program holds can't be read, where its record is placed among it, so it is not replaced. */
// canon:dcadhk — Every later upload of the main program restates the store's place and generation the held program carries, and never invents one
export type HeldUnreadable = "held_unreadable";
/** Cloudflare did not answer, or refused as too many were asked, for as long as the installer waits. */
export type CloudflareAway = "cloudflare_away";
/** Cloudflare refused what was asked. */
export type CloudflareRefused = "cloudflare_refused";
/** What was read back from the account is not what the release has. */
// canon:zpfv0m — A deploy verified is not a build serving: each step is read back, not believed
export type ReadBackDiffers = "read_back_differs";
/** A part did not say within the time given that it serves this release: `detail` names each. */
export type PartsLag = "parts_lag";

export type StopCode =
  | ReleaseRefused
  | FileAbsent
  | FileAltered
  | AccountUnready
  | VersionOther
  | NameTaken
  | NoSuchCopy
  | OtherInstallRuns
  | HeldUnreadable
  | CloudflareAway
  | CloudflareRefused
  | ReadBackDiffers
  | PartsLag
  | NameNotTyped
  | StillThere;

// ---- removing a copy ----

/** What removing a copy deletes for good: every program, container and file store of its, with how many files each store
 *  holds, and nothing of any other copy's. Asked again as it is done, since it may have changed. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export type Removal = {
  readonly copy: Copy;
  readonly programs: readonly string[];
  readonly containers: readonly string[];
  readonly fileStores: readonly { readonly name: string; readonly files: Known<number> }[];
};
/** Leave to remove it: the short name as the founder typed it. */
export type RemovalAgreed = { readonly account: string; readonly name: string; readonly typed: string };
/** What was removed by this request, and what is still there: a large file store takes several, and the page asks again
 *  until nothing is left. */
export type Removed = { readonly gone: readonly string[]; readonly left: readonly string[] };
/** What was typed is not the copy's short name. Nothing was removed. */
export type NameNotTyped = "name_not_typed";
/** Cloudflare would not remove something: `detail` names it. What was removed before it is gone. */
export type StillThere = "still_there";
