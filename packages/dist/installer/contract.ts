// The contract of `dist/installer`: the program a founder opens in a browser to install a release of Civicsmith into
// their team's own Cloudflare account, and later to update or remove it. It is a Worker that Civicsmith deploys. It
// holds the release it installs and nothing of any team's: what a founder chose is in their browser, what was done is
// read from their account, and the permission they granted is in their browser until the work is done.
//
// Here are the program, the addresses its own page asks it at, and what they answer, in codes: the page binds the words.
//
// Rule: what it makes for itself. Two Workers of the installer's own stand in the account while it works, neither with
// an address or a secret. One is of a fixed name, the same for every copy, which no short name can be: the lock
// (`LOCK_SECONDS`). The other is named by the copy, `<short name>-installing`: it holds the plan the work was begun
// with, and by Cloudflare's own ids the version of each program that was read back, so that a later request compares ids
// and not bytes. It is made before anything of the copy's, and taken away when the work is whole. Neither counts as
// something made of the copy's. While an image is made there is a third, `civicsmith-image-maker`, the same for every copy
// too, which has an address and a secret of its own and answers only the work that put it up. It goes as the image ends;
// where the work stopped before that, with the next work or removal in the account; and where Cloudflare refuses to
// remove it, it is named (`Finished.left`, `still_there`).
//
// Rule: what is a copy's. Every Worker that the installer puts up carries marks beside its program, which the account
// shows: the copy it is of, which part of it, and the release. A Worker is a copy's by these marks together with its
// name, and never by its name alone. What can carry no mark is a copy's by its exact name, and only while a Worker so
// marked is bound to it or runs it, or the copy's work, not finished yet, wrote the name down before it made the thing: a
// file store, a gateway, containers, an image in the account's registry. An install begins only where each of those names
// is free (`name` of `CheckName`), and a name is written down only once nothing has it, whatever leave was declined
// before. So neither another copy's thing nor another program of the team's own is ever taken for this copy's, written
// over or removed.

import type { FileAbsent, FileAltered, MemberName, OpenRelease, ProgramName, ReadFile } from "@civicsmith/dist-bundler";
import type { ProfileId } from "@civicsmith/found-jurisdictions";
import type { Refused, TeamSlug } from "@civicsmith/kernel-grammar";
import type { LocationHint } from "@civicsmith/kernel-store";
import {
  LOCK_SECONDS as LOCK_SECONDSImpl,
  SHORT_NAME_MOST as SHORT_NAME_MOSTImpl,
  shortNameFault as shortNameFaultImpl,
} from "./src/cloudflare/names.ts";
import { configuration as configurationImpl } from "./src/configuration.ts";
import { releaseToEmbed as releaseToEmbedImpl } from "./src/embed.ts";
import { installer as installerImpl } from "./src/installer.ts";
import { INSTALLER_PATHS as INSTALLER_PATHSImpl } from "./src/paths.ts";
import { PERMISSIONS as PERMISSIONSImpl } from "./src/permission.ts";

// ---- the program ----

/** What the build of the installer fixes: how the release embedded in it is read, and the keys it may be signed by,
 *  which are `RELEASE_KEYS` of `found/signatures` where none are given; how its own page is read, which is `index.html`,
 *  and beside it each file that the page asks for, by its address without the first slash; how the two programs are read
 *  by which images are made in an account, `worker.js`, put up there while one is made, and `container.js`, which its
 *  container runs; the id Cloudflare gave Civicsmith for asking a
 *  person's permission, which is public; and the installer's own address, `https://` and a host. */
// canon:15dxk7 — The installer carries the release embedded in it
export type InstallerBuild = {
  readonly release: ReadFile;
  readonly keys?: readonly string[];
  readonly page: ReadFile;
  readonly maker: ReadFile;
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
export const installer: (
  build: InstallerBuild,
  reach: InstallerReach,
) => { readonly fetch: (request: Request) => Promise<Response> } = installerImpl;

/** How the installer itself is deployed: with nothing bound, no log of requests, and its compatibility date. */
// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export type InstallerConfiguration = {
  readonly bindings: readonly [];
  readonly requestLogs: false;
  readonly compatibilityDate: string;
  readonly compatibilityFlags: readonly string[];
};
export const installerConfiguration: InstallerConfiguration = configurationImpl;

/** The embedded release is not one the installer will install: it does not open, a file of it is not as it was signed, or
 *  its main program names no credential by which a copy is asked what it runs, or none by which it is claimed. The program then serves its pages, which say so, and does nothing else; its build refuses it beforehand. */
// canon:ga2tfk — The installer refuses a release that no key on its list signed
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export type ReleaseRefused = "release_refused";

/** Takes how a release's files are read, the version the installer is built for and the keys, and answers the release
 *  once it is signed, every file of it is as it was signed, and its version is that one. The build of the installer
 *  embeds nothing before this has accepted it, and then only what this read. `why` is the code by which it was refused,
 *  with the file or the signature that it is about, or `credentials_unnamed`. */
// canon:r15hwp — There is one version and one authority for it, for the main program and every fleet member
export const releaseToEmbed: (
  read: ReadFile,
  version: string,
  keys?: readonly string[],
) => Promise<
  | { readonly ok: true; readonly value: OpenRelease }
  | Refused<ReleaseRefused, { readonly why: string }>
  | Refused<VersionOther, { readonly holds: string }>
> = releaseToEmbedImpl;

// ---- its addresses ----

/** Where the program answers.
 *
 *  Two are pages: `install`, and `update`, which takes the release an administrator chose as `?version=<version>` and
 *  the copy as `&name=<short name>`. `callback` is where Cloudflare sends the browser back. It sends it on, to `update`
 *  where the permission was asked for an update and else to `install`, with nothing where the permission was given, and
 *  with `?permission=` and a `PermissionMissed` where it was not.
 *
 *  The rest take a `POST` of JSON from the installer's own page and answer `Told`. `offers` takes nothing, needs no
 *  permission and answers `Offered`. `begin` takes `Begun`, and answers
 *  the address of Cloudflare's page where the permission is asked. `look` takes nothing and answers `Looked`. `check`
 *  takes a `Plan` and answers `Checked`. `name-address` takes an `AddressName` and answers `AddressNamed`. `carry-on`
 *  takes a `Plan`, does the next step and answers `CarriedOn`.
 *  `removal` takes `{ account, name }` and answers `Removal`, having removed nothing; `remove` takes a `RemovalAgreed`
 *  and answers `Removed`. `end` takes nothing, gives the permission back and answers `Ended`. */
export type InstallerPaths = {
  readonly install: "/";
  readonly update: "/update";
  readonly callback: "/callback";
  readonly offers: "/api/offers";
  readonly begin: "/api/begin";
  readonly look: "/api/look";
  readonly check: "/api/check";
  readonly nameAddress: "/api/name-address";
  readonly carryOn: "/api/carry-on";
  readonly removal: "/api/removal";
  readonly remove: "/api/remove";
  readonly end: "/api/end";
};
export const INSTALLER_PATHS: InstallerPaths = INSTALLER_PATHSImpl;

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
 *  two file stores. `containers`: put up the containers and their images. `gateways`: make the two AI gateways,
 *  and tell the account's gateway of the listed AI providers it doesn't know by itself. `logs`: read which logging jobs
 *  the account has. The last two may be declined, and no other. Nothing is asked that no step here uses: not leave to
 *  bind a connection to the organization's own network, nor to make a lasting key (`Unbound`). */
export type PermissionReason = "account" | "programs" | "files" | "containers" | "gateways" | "logs";
export const PERMISSIONS: readonly PermissionAsked[] = PERMISSIONSImpl;

/** What the permission is asked for: an install, an update, or a removal. The founder is never asked for a token or an
 *  account's id: they sign in at Cloudflare and choose there.
 *
 *  **Where it is held.** The permission is one of Cloudflare's own that lasts a short time and is asked for with a
 *  proof only this browser has. It comes to `callback`, and from there is a cookie that no script can read, sent to the
 *  installer alone and gone when the browser is closed; the installer reads it from each request, uses it, and forgets
 *  it. `end`, and the last step, give it back to Cloudflare and take the cookie away; `begin` gives back one that is
 *  still held, since another takes its place. */
// canon:zadfe4 — The installer never asks the founder for a token or an account id
export type Begun = { readonly for: "install" | "update" | "remove" };

/** Why Cloudflare sent the browser back with no permission: whoever signed in there did not allow it (`declined`); or it
 *  could not be had (`failed`), as where too long had passed, it was asked from another browser, or Cloudflare did not
 *  answer. Nothing was created either way. */
export type PermissionMissed = "declined" | "failed";

/** The permission is no longer in this browser. `givenBack` is whether Cloudflare said that it took it back; where it
 *  did not, the permission ends by itself, when its short time is over. */
// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export type Ended = { readonly givenBack: boolean };

// ---- what an account holds ----

/** An account that the person who granted the permission may use. */
export type Account = { readonly id: string; readonly name: string };

/** Something read of a copy, or why it is not known: the copy, or the account for what is read there, did not answer
 *  (`silent`); what is there does not say it in a form that this installer reads, as in another release or in work
 *  broken off (`older`); or the copy tells that to nobody without a credential, and none is presented to it
 *  (`untold`). */
// canon:5xt21x — The installer presents no credential to a copy it did not make, and draws what that copy will not tell it as not known
export type Known<T> =
  { readonly known: true; readonly value: T } | { readonly known: false; readonly why: "silent" | "older" | "untold" };

/** A copy of Civicsmith that an account holds, under its short name: its team's name, as the copy shows it to anybody,
 *  `null` where the team gave none; whether its last work was finished with nothing missing (`Finished.whole`); the
 *  release its programs are of; the plan that work was begun with, where it was not finished, and `null` where it was;
 *  its address, `null` where it has none or the account did not tell it; whether it was claimed; which members it has;
 *  and whether it still owes recording the team that makes its record, which an update tells of and never does.
 *
 *  `finished`, `version` and `begun` are read from the account and not from the copy, so one that does not answer still
 *  has them. The plan stands in the Worker that is there while the work goes on (rule: what it makes for itself). The
 *  release is written beside the main program each time it is put up, since the program itself is bound to no version
 *  of its own. None of them is a secret. So whoever comes back in another browser is offered to go on as it was begun.
 *  A copy whose plan can't be read can be removed, and nothing else.
 *
 *  `claimed` is told by no copy to a stranger: it is known only while the work's own credential is in the copy
 *  (`serving` of `StepName`), and is `untold` in every other answer. A copy records its team as it is claimed. So one
 *  that shows a team recorded owes nothing, and one that shows none owes it only where it is known to be claimed:
 *  `owesTeam` is `untold` where that isn't.
 *
 *  A copy whose removal was broken off is a copy still, of which some parts are gone. */
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
// canon:462r48 — Where an older copy still owes recording which team produces its record, an update says so and never performs the act
export type Copy = {
  readonly name: string;
  readonly team: Known<string | null>;
  readonly finished: boolean;
  readonly version: Known<string>;
  readonly begun: Known<Plan> | null;
  readonly address: string | null;
  readonly claimed: Known<boolean>;
  readonly members: readonly MemberName[];
  readonly owesTeam: Known<boolean>;
};

/** What the permission shows: the accounts, each with the copies in it, `null` where Cloudflare would not show this
 *  permission what that account holds, which then can't be chosen; the release this installer holds; and what an install
 *  is offered, its AI providers' programs at an update too. Read as it is asked, and kept nowhere. */
// canon:j1cn7z — An account that already holds a Civicsmith is a supported install situation
export type Looked = {
  readonly accounts: readonly { readonly account: Account; readonly copies: readonly Copy[] | null }[];
  readonly release: string;
  readonly offers: Offers;
};

// ---- what the founder chooses ----

/** Why a short name can't be a new copy's: it is not lower-case words of letters and digits joined by hyphens
 *  (`malformed`); it is over `SHORT_NAME_MOST` characters (`over`); or its ending is one that the installer gives to
 *  something it makes for a copy, as in `harbor-agent`, which would be the assistant's worker of `harbor`, or in
 *  `harbor-installing` (`ending`). */
export type ShortNameFault = "malformed" | "over" | "ending";
/** The most characters of a short name: a name in an address has at most 63, and the longest ending is 15. */
export const SHORT_NAME_MOST: 48 = SHORT_NAME_MOSTImpl;
/** Takes what a founder typed, and answers why it can't be a new copy's short name, or `null` where it can. Whether it
 *  is taken in the account is not asked here. The page asks this as it is typed; a plan to install under a name that
 *  has a fault is refused as `request_malformed`. */
// canon:hcz2z9 — No install overwrites another instance's fleet
export const shortNameFault: (typed: string) => ShortNameFault | null = shortNameFaultImpl;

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
 *  `levels`, each with whether it can be installed. `near` is the hint for where the founder's request came from,
 *  `null` where that can't be read, and then none is guessed; `keptIn` is empty while the release's main program can
 *  place no record in a jurisdiction. `profiles` are the jurisdiction profiles held, by name and coverage. `aiPrograms`
 *  are the AI providers' own programs whose image can be made in the account, by the release's names for them; what
 *  each needs of the account's room for images is not known before it is made, and `Cost` says the most.
 *  `aiProgramsNotOffered` are those that their provider gives out only as a file (`ReleasedImage.supplied`): this
 *  installer takes no file, so none is ever installed by it, and the page says so of each by name. */
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
// canon:zn6py3 — The install offers the jurisdiction profiles held, none preselected, and an update never changes the choice
// canon:aw62az — A team chooses its level when it installs, and a copy can start at Institution, or at Enterprise once it is built, from day one
// canon:atr5ve — A team's record is placed near the team, chosen at install from the founder's location, and a team with a legal requirement can pick a region
// canon:c9jebq — Where the founder's location cannot be read, no region is guessed
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
export type Offers = {
  readonly levels: readonly { readonly level: Level; readonly available: boolean }[];
  readonly near: LocationHint | null;
  readonly keptIn: readonly ("eu" | "us")[];
  readonly profiles: readonly { readonly id: ProfileId; readonly name: string; readonly coverage: string }[];
  readonly aiPrograms: readonly string[];
  readonly aiProgramsNotOffered: readonly string[];
};

/** The release that this installer holds and what an install of it is offered, for whoever has given no permission yet:
 *  a founder chooses before Cloudflare is asked. */
// canon:7n78m9 — Create your Civicsmith team
export type Offered = Pick<Looked, "release" | "offers">;

/** What is to be done, whole, as the page sends it with every request: the browser keeps it, and the installer never.
 *
 *  An install names the account, the short name, which is the copy's for good, the level, the place, and the profiles,
 *  where none is a choice too. `forCopy` says that a team's copy is to be put back into it, so that nothing that a
 *  record begins with is written there: no profile is then given, whatever was chosen, and all else is as in any new
 *  copy. An update names the version chosen in the copy's own settings. Either may name AI providers' programs to add,
 *  each of those offered; one the copy has already stays.
 *
 *  Work that was begun and not finished goes on only by the plan it was begun with (`Copy.begun`): another is stopped
 *  by `plan_other`, since what was made already can't be made otherwise, the place of the record above all. The one
 *  that differs only in the AI providers' programs is taken, and an update to a newer release than the one begun. */
// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
// canon:mynezt — The install offers AI providers' programs by name, none preselected, and an update offers them again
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
 *  Paid. `payment`: a payment method, which the file stores need. `containers`: containers can be used. `room`: what
 *  the copy adds fits the account's limits, `what` naming the limit in the way. `name`: the short name is free for an
 *  install, or is a copy's for an update. `address`: the account has a name of its own for Workers' addresses, which
 *  only `AddressName` gives it. `parts`: every file of the release that this work needs can be had, and its images.
 *  `held`, for an update alone: the settings of a copy to be updated can be read, its place above all, and the release
 *  it is of. `alone`: nobody else installs in this account now. */
// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
export type CheckName =
  "sign_in" | "plan" | "payment" | "containers" | "room" | "name" | "address" | "parts" | "held" | "alone";

/** What an account has only so many of, for all that is in it: Workers, classes of objects, set times at which Workers
 *  run, and AI gateways. */
export type LimitName = "workers" | "classes" | "schedules" | "gateways";

/** One line: ready or not, or that it could not be told, which is not ready. `what` names what the line is about, where
 *  that is one thing: a permission that is lacking (`PermissionReason`), a limit (`LimitName`), a name that is taken, a
 *  file or an image that can't be had. A check that finds several things in the way has a line for each. `at` is the
 *  exact page of Cloudflare's where it is put right, `null` where nothing there does. */
// canon:r67dz0 — The installer handles every unready condition in its own interface
// canon:tm90ze — Where a read-back cannot tell, the answer is "undetermined", never a match
export type CheckLine = {
  readonly check: CheckName;
  readonly is: "ready" | "not_ready" | "undetermined";
  readonly what: string | null;
  readonly at: string | null;
};

/** The name that the founder chose for the account in the addresses of its Workers, `<program>.<name>.workers.dev`. It
 *  is the whole account's, and other Workers there have it too, so the page says that it is permanent. It is given by
 *  this request alone, which has a button of its own: `check` only says that the account has none, and the work never
 *  gives one, but stops at that line (`account_unready`). */
// canon:7n78m9 — Create your Civicsmith team
// canon:h2rg0v — An unready account is put right by walking the founder through the steps, or by provisioning it on their behalf with their permission
export type AddressName = { readonly account: string; readonly name: string };
/** The name the account now has. One it had already is answered as it is, and never changed. */
export type AddressNamed = { readonly name: string };

/** Something of the copy's that Cloudflare charges the team for: the paid plan; the record's storage; the files'; the
 *  containers; or the images of AI providers' programs, for a plan that names any. `each_month` is a fixed `dollars`;
 *  `by_use` is not known beforehand, and `dollars` is `null`. `gigabytes` is the most that what is chosen may take up,
 *  where that is known, as for the images: 2 for each. `at` is Cloudflare's own page of that price, which governs. */
// canon:98qqtz — Get ready: a plain guide, one numbered step each, with a button to the exact provider page
// canon:3wfedb — An instance runs on the provider's paid plan, and the installer refuses a free account
export type Cost = {
  readonly of: "paid_plan" | "record" | "files" | "containers" | "images";
  readonly charged: "each_month" | "by_use";
  readonly dollars: number | null;
  readonly gigabytes: number | null;
  readonly at: string;
};

/** Every line, whether all are ready, what the copy will be without, each named with the part, and what of it costs the
 *  team, which the page shows before the founder agrees to anything. Nothing is made that stays: where only a trial
 *  tells, what was tried is taken away again, and named in `left` where it could not be.
 *
 *  `strange` names what the account holds under a name that begins with this copy's, and that is neither this copy's nor
 *  another's (rule: what is a copy's). It is left where it is, and keeps no line from being ready; what has the very name
 *  that something of this copy's needs is in the line `name` instead.
 *
 *  What nothing in the account could mend is no line but a refusal, and then nothing was tried: `version_other`,
 *  `version_older` and `plan_other`. A plan that names something not offered is `request_malformed`. */
// canon:z726fp — "Install now" is offered only when every line is ready; the install's own stops are the second line of defense
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export type Checked = {
  readonly lines: readonly CheckLine[];
  readonly ready: boolean;
  readonly without: readonly Without[];
  readonly unbound: readonly Unbound[];
  readonly costs: readonly Cost[];
  readonly left: readonly string[];
  readonly strange: readonly string[];
};

/** A member the copy is without, and why. Two are as they should be: this release's main program does not call it yet
 *  (`not_called_yet`), and the founder declined what it needs (`declined`). Two are failures, over which no success is
 *  told: its image could not be made or pulled (`image`), which for one that can't be pulled shows only once its
 *  containers are put up, and the account refused it (`refused`). A file of the release that is not as it was signed is
 *  neither: it stops the work (`file_altered`). What the team can't do without the member is the page's to say. */
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
export type Without = {
  readonly member: MemberName;
  readonly why: "not_called_yet" | "declined" | "image" | "refused";
};

/** What a program can be bound to and is not, though the program itself is put up, each by the name its code reads.
 *  What the team can't do without it is the page's to say, and no failure is told over it.
 *
 *  - `network`: a connection to the organization's own network, which nothing here can name.
 *  - `key_store`: where the keyholder keeps the AI keys that a team pastes, with the lasting key it needs for that. The
 *    two go together, since the keyholder does nothing at all with only one of them. A new copy is given neither, and
 *    the installer makes no such key. An update leaves both as the copy has them, and names them where it has none.
 *  - `declined`: what the founder declined leave for: the two gateways. */
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export type Unbound = {
  readonly program: ProgramName;
  readonly bindings: readonly string[];
  readonly why: "network" | "key_store" | "declined";
};

// ---- the work ----

/** The steps, in order. A step that has nothing to do is passed over and said to be done already.
 *
 *  1. `check`: every check again; every file of the release that the work needs held to its signature, so that none is
 *     found wanting once something is made; and the lock taken, so that one install runs at a time in an account. With
 *     it the work's own credential is drawn (`serving`), by whose digest the lock knows the browser that holds it.
 *  2. `file_stores`: the plan written down (rule: what it makes for itself), and the two file stores, at the place
 *     chosen.
 *  3. `gateways`: the two AI gateways, and what the account's gateway is told of each listed AI provider it doesn't
 *     know by itself (`GatewaySettings.providers`), before a key for one can be entered. A provider already told is
 *     passed over, so an update tells of those its release adds.
 *  4. `main_first`: the main program, bound to the members the copy already has. Each drawn secret that the release
 *     names and the copy lacks is drawn as its program is put up, for its one binding: all of them for a new copy, and
 *     for an update those that its release adds. Its bytes are read back.
 *  5. `image`: one image made in the account, or found to be there; once for each.
 *  6. `member`: one member fetched, held to the release, put up with its containers and read back; once for each. The
 *     keyholder is before the members that are bound to it.
 *  7. `main_bound`: the main program again, bound to every member now there.
 *  8. `address`: the copy's address and the keyholder's, opened. What they will be is known before anything is made,
 *     from the short name and the account's name in addresses, so every program was told of them as it was put up. A
 *     copy that has a host of its own keeps it.
 *  9. `serving`: every part asked, through the copy itself, which release it serves, until each says this one
 *     (`instanceReport` of `kernel/instance`). It asks with a credential of the work's own, by which that and whether
 *     the copy was claimed can be asked and nothing else, and which this step gives the copy first, for an update too.
 *     Between requests that lies where the permission does (`Begun`), and the copy has it as a secret apart from the
 *     founder's, which an update neither reads nor changes. Where the browser lost it, another is drawn and given.
 *  10. `logging`: whether a logging job of the account's records who opens which file.
 *  11. `hand_over`: in one change to the copy, the work's own credential taken from it; for a new copy, the one-time
 *      password and the founder's credential drawn; and the mark that the work was finished and by which plan, where
 *      nothing is missing. Then the plan is taken away, where the work is whole, and the lock given up. */
// canon:s3kdm8 — Each install step is named and reported as it happens
// canon:j89ef9 — The main program is bound to its members in three acts, in a forced order
// canon:vxg0er — An update first binds the main program to all the members the copy already has
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
// canon:r211j0 — The installer tells the team's gateway of each listed AI provider it doesn't know, at an install and at an update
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

/** The lock is a Worker of a fixed name, one for an account, whichever copy is worked on (rule: what it makes for
 *  itself). How long the lock on an account outlasts the last request of the work that holds it, in seconds: ten
 *  minutes. Each request of that work renews it, and nothing has to run for it to end. So a browser closed for good
 *  holds nobody up for longer, and whoever comes next may go on with the work or remove the copy. It says whose it is by
 *  the digest of a credential that one browser alone has (`check` of `StepName`), so another waits, even with the same
 *  plan. A removal takes the lock too, so that nothing is removed under work that goes on. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const LOCK_SECONDS: 600 = LOCK_SECONDSImpl;

/** What `carry_on` answers: the step it did, whether the lock was taken for work that had been broken off, and what comes
 *  next; or, after the last, how it ended. The page asks again until then.
 *
 *  Nothing says how far the work was but the account itself, read anew each time. So a browser that was closed, or a
 *  permission that ended, loses nothing: the same plan sent again goes on from what is there. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export type CarriedOn =
  { readonly told: StepTold; readonly resumed: boolean; readonly next: StepName } | { readonly finished: Finished };

/** A part of the copy, and the release it serves. */
export type PartServing = { readonly part: ProgramName | "store" | "interface"; readonly version: string };

/** The work ended: said only once every part that was installed has answered, through the copy, that it serves this
 *  release. `whole` is false where a member failed (`Without`): the page then says that the work is not complete and
 *  names each, never that the install or the update succeeded; the copy runs with what it has, is not marked as
 *  finished, and the same plan sent again tries those members again. `without` names each member that was not
 *  installed, `unbound` what a program is not bound to, and `logging` what a logging job in the account would record,
 *  `undetermined` where the permission to look was declined, or the copy is reached at a host of the team's own, whose
 *  logging jobs are not the account's. `aiProgramsWithout` names the AI providers' programs that the copy was to have and
 *  whose image could not be made: it is not whole without them either. `left` names what the installer put there for
 *  itself, and Cloudflare refused to remove, as it was seen at the end; the copy is whole all the same.
 *
 *  `once` is of a new copy alone, and in this answer alone: the one-time password its founder claims it with, drawn in
 *  this step and never before, so that a connection lost earlier loses none; and the founder's own credential, drawn
 *  with it, which may ask the copy what the work's own may (`serving` of `StepName`), as a monitoring service would. A
 *  connection lost here leaves a copy nobody can claim: the same plan sent again draws both anew, until the copy is
 *  claimed. Where it was claimed before the work was whole, as while a member that failed is tried again, this is `null`
 *  too. An update draws neither: the founder's credential goes on working as it was. No other secret of the copy's
 *  is ever shown. */
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
// canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
// canon:memrfj — The installer checks that no logging job in the account records who opens which file
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
export type Finished = {
  readonly whole: boolean;
  readonly name: string;
  readonly address: string;
  readonly release: string;
  readonly before: Known<string> | null;
  readonly parts: readonly PartServing[];
  readonly without: readonly Without[];
  readonly aiProgramsWithout: readonly string[];
  readonly unbound: readonly Unbound[];
  readonly logging: "none" | "records_readers" | "undetermined";
  readonly owesTeam: Known<boolean>;
  readonly left: readonly string[];
  readonly once: { readonly password: string; readonly probe: string } | null;
};

// ---- stops ----

/** The work stopped. `step` is where, and `null` where no work goes on; `made` says whether anything was made or
 *  changed in the account by this work, or may have been, where the account doesn't tell; and a stop before `file_stores`
 *  has made nothing (rule: what it makes for itself); `detail` is what Cloudflare said, with nothing secret in it, `null` where it said nothing. A copy being
 *  updated goes on running as it was wherever the step is before `main_first` has ended, and afterward runs the new
 *  release with what is bound so far. */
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
/** The copy runs a newer release than the one this installer holds. Nothing was changed: a program refuses a record
 *  whose tables a newer one has moved on, so going back would leave the team with a copy that does not start. A copy
 *  whose release the account does not tell is stopped by `held_unreadable`, unless it is of a release too old to say. */
// canon:t3j48v — An update goes through the same steps as an install, and changes neither the team's credentials nor its record
export type VersionOlder = "version_older";
/** The copy was begun by another plan and is not finished. Nothing was changed: `Copy.begun` is the plan it goes on by. */
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
export type PlanOther = "plan_other";
/** The short name is a copy's already, or for an update no copy's. A copy that was begun and not finished is no reason:
 *  its own plan goes on. Nor is one that this very plan finished from this very release, while nobody has claimed it: it
 *  is handed over again (`Finished.once`). Or, as the work goes on, something that isn't known to be the copy's has a name
 *  that it needs: `detail` is that name, and the thing is left as it is. */
// canon:nepd3v — The check that nothing already exists probes the instance's file stores and fleet members, not only its main program
// canon:hcz2z9 — No install overwrites another instance's fleet
export type NameTaken = "name_taken";
export type NoSuchCopy = "no_such_copy";
/** Cloudflare gave the account no such name in addresses: it is somebody else's, or none it allows. Nothing was
 *  changed. */
export type AddressNameRefused = "address_name_refused";
/** Another install, update or removal runs in this account now, or was left less than `LOCK_SECONDS` ago: `detail` is the
 *  seconds until it is held to be left, after which the same request is taken. */
export type OtherInstallRuns = "other_install_runs";
/** What the copy's main program holds can't be read, where its record is placed and which release it is of among it, so
 *  it is not replaced. */
// canon:dcadhk — Every later upload of the main program restates the store's place and generation the held program carries, and never invents one
export type HeldUnreadable = "held_unreadable";
/** Cloudflare did not answer, or refused as too many were asked, for as long as the installer waits. */
export type CloudflareAway = "cloudflare_away";
/** Cloudflare refused what was asked. */
export type CloudflareRefused = "cloudflare_refused";
/** What was read back from the account is not what the release has: `detail` names the first thing that is otherwise. */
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
  | VersionOlder
  | PlanOther
  | NameTaken
  | NoSuchCopy
  | AddressNameRefused
  | OtherInstallRuns
  | HeldUnreadable
  | CloudflareAway
  | CloudflareRefused
  | ReadBackDiffers
  | PartsLag
  | NameNotTyped
  | StillThere;

// ---- removing a copy ----

/** What removing a copy deletes for good: every program, container and file store of its, with how many files each
 *  store holds, its AI gateways, and its images in the account's own registry; and nothing of any other copy's. The
 *  team's record is in the main program, and goes with it. Asked again as it is done, since it may have changed. Of a
 *  store with very many files not all are counted (`isAll`), and `number` is then the least it holds.
 *
 *  `strange` is as in `Checked`: under this copy's name and not known to be its own, so it is named and left.
 *  `stays` names what is left though it is known: the AI providers that the account's gateway was told of
 *  (`GatewaySettings.providers`), since they belong to the whole account and may serve another copy; and the copy's own
 *  gateways where leave for gateways was declined, without which they can't be taken away. `containersUnseen` is whether
 *  the account isn't on the paid plan any more, so that Cloudflare tells of no containers and no registry is asked: what
 *  the copy had of either may be left. */
// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export type Removal = {
  readonly copy: Copy;
  readonly programs: readonly string[];
  readonly containers: readonly string[];
  readonly fileStores: readonly {
    readonly name: string;
    readonly files: Known<{ readonly number: number; readonly isAll: boolean }>;
  }[];
  readonly gateways: readonly string[];
  readonly images: readonly string[];
  readonly strange: readonly string[];
  readonly stays: {
    readonly providers: readonly string[];
    readonly gateways: readonly string[];
    readonly containersUnseen: boolean;
  };
};
/** Leave to remove it: the short name as the founder typed it. */
export type RemovalAgreed = { readonly account: string; readonly name: string; readonly typed: string };
/** What was removed by this request, and what is still there: a large file store takes several, and the page asks again
 *  until nothing is left. `stays` names the copy's own gateways where this permission has no leave for gateways: the one
 *  by which `Removal` was read may have had it. Once the copy is gone nothing shows whose they are, so the page names
 *  them each time. Of a name that has nothing any more, as where the last answer was lost, all three are empty.
 *
 *  First the copy is shut: the addresses that Cloudflare gives it are closed (one at a host of the team's own answers
 *  until the main program goes), nothing of it runs by itself any more, and neither its plan nor an
 *  update goes on with it, so that one whose removal is broken off can only be removed. Then goes what carries no mark
 *  of its own, then the members, and the main program last, by which a removal broken off is found and gone on with. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type Removed = {
  readonly gone: readonly string[];
  readonly left: readonly string[];
  readonly stays: readonly string[];
};
/** What was typed is not the copy's short name. Nothing was removed. */
export type NameNotTyped = "name_not_typed";
/** Cloudflare would not remove something: `detail` names it. What was removed before it is gone. Where it is the maker of
 *  images, nothing was removed yet. */
export type StillThere = "still_there";
