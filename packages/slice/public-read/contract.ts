// The contract of `slice/public-read`: the public door. It answers anyone, with no account, from what a team has
// published and from the public face the team gave itself, and from nothing else: a published case at an edition, its
// files, its docket and the docket's feed, the weekly seals opened for it, whether a fingerprint was published, the
// team's page with its signing keys, and the checker's program. It keeps the team's public face: the display name, the
// web domain and its verdict, the logo, the stake it declares, and what it chose to say of itself.
// A public read takes only what names a thing, never a caller. It writes nothing, and keeps nothing of who read, when
// or what. Whatever is not published, whether prepared, hidden, half signed, refused or never made, is answered in the
// one way an id that names nothing is.
// The members' interface, the assistant and a stranger read the same answers: as ops, or through the door
// (`openPublic`), which asks for no admission and reads the published scope alone. Every answer is codes and facts. The
// words of the page around a case are bound at the edge, and those of a case are its own.
// A copy put back holds what was published until it was made. Until an owner has settled the numbers of a case there,
// every page and every file of that case says that something later may be missing (`LaterMissing`).

import type { NS_DOCKET, NS_RATIFY, SshPublicKey } from "@civicsmith/found-signatures";
import type { Fetching } from "@civicsmith/intake-fetch";
import type { Branded, Id, Instant, JsonValue, Outcome, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type { Op, PackageOps } from "@civicsmith/kernel-ops";
import type { TeamReader } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  FilesUnavailable,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  PublishedScope,
  RangeMalformed,
} from "@civicsmith/kernel-store";
import type { AgainstBar, Bar, FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseFormat, FindingRole } from "@civicsmith/slice-case-document";
import type { Credit } from "@civicsmith/slice-case-facts";
import type { Network } from "@civicsmith/slice-network";
import type {
  CaseUnknown,
  DocketFormat,
  EditionRef,
  EditionStanding,
  EditionUnknown,
  EntryBody,
  EntryRef,
  EntryUnknown,
  NumbersStand,
  OrderRef,
  PositionUnknown,
  PublicDocket,
  PublishedEntry,
  Stamp,
} from "@civicsmith/slice-public-docket";
import type {
  CaseArchives,
  FileDeleted,
  FileLost,
  FilePlace,
  FileUnknown,
  FileWithheld,
  Publication,
  PublishedCase,
  PublishedEdition,
  RemovedFrom,
} from "@civicsmith/slice-publication";
import type { SealFormat, SealWeek } from "@civicsmith/slice-seal-format";
import type { CheckerVersion } from "@civicsmith/tool-case-checker";
import {
  claimedHost as claimedHostImpl,
  DOMAIN_FILE_MAX as DOMAIN_FILE_MAXImpl,
  DOMAIN_FILE_PATHS as DOMAIN_FILE_PATHSImpl,
  DOMAIN_STANDS_DAYS as DOMAIN_STANDS_DAYSImpl,
  domainFile as domainFileImpl,
} from "./src/domain.ts";
import { openPublic as openPublicImpl } from "./src/door.ts";
import {
  displayNameOf as displayNameOfImpl,
  IDENTITY_LIMITS as IDENTITY_LIMITSImpl,
  showMatterStake as showMatterStakeImpl,
  stampRendering as stampRenderingImpl,
  teamIdentityOf as teamIdentityOfImpl,
} from "./src/face.ts";
import { writeFeed as writeFeedImpl } from "./src/feed.ts";
import { PUBLIC_READ_ITEMS as PUBLIC_READ_ITEMSImpl } from "./src/items.ts";
import { writePublishedKeys as writePublishedKeysImpl } from "./src/keys.ts";
import { LOGO_MAX_BYTES as LOGO_MAX_BYTESImpl } from "./src/logo.ts";
import {
  checkDomain as checkDomainImpl,
  checkFingerprint as checkFingerprintImpl,
  claimDomain as claimDomainImpl,
  declareStake as declareStakeImpl,
  identitySettings as identitySettingsImpl,
  listCases as listCasesImpl,
  readCase as readCaseImpl,
  readCheckerPage as readCheckerPageImpl,
  readDocketEntry as readDocketEntryImpl,
  readDocket as readDocketImpl,
  readOpenedSeals as readOpenedSealsImpl,
  readPublishedFinding as readPublishedFindingImpl,
  readTeamPage as readTeamPageImpl,
  setDisplayName as setDisplayNameImpl,
  setLogo as setLogoImpl,
  showAccount as showAccountImpl,
} from "./src/ops.ts";
import {
  PUBLIC_CASE_LIMITS as PUBLIC_CASE_LIMITSImpl,
  PUBLIC_FORMAT as PUBLIC_FORMATImpl,
  PUBLIC_PAGE_BYTES as PUBLIC_PAGE_BYTESImpl,
  PUBLIC_PAGE_DEPTH as PUBLIC_PAGE_DEPTHImpl,
  PUBLIC_PAGE_MOST as PUBLIC_PAGE_MOSTImpl,
} from "./src/pages.ts";
import {
  publicAddressOf as publicAddressOfImpl,
  publicDataPath as publicDataPathImpl,
  publicPath as publicPathImpl,
  readPublicPath as readPublicPathImpl,
} from "./src/paths.ts";
import { readPulledPage as readPulledPageImpl } from "./src/pulled.ts";
import { PUBLIC_READ_READINGS as PUBLIC_READ_READINGSImpl } from "./src/readings.ts";
import { publicReadRebuild as publicReadRebuildImpl } from "./src/rebuild.ts";
import { startPublicRead as startPublicReadImpl } from "./src/start.ts";
import { PUBLIC_READ_PACKAGE as PUBLIC_READ_PACKAGEImpl } from "./src/tables.ts";

// ---- what it is given ----

/** What public-read declares to the store, to ops and to the scheduler: its name, the published scope, its tables, no
 *  id kind, and its dependencies. It adds rows and changes none but the copies it makes again and what its consumers
 *  note of when to ask next. A purge clears none of its tables: an opened seal is public, and stays so. The history of
 *  what administrators set names them, and is the one thing here that is not public: it is exported for administrators
 *  only, and no public read answers any of it. */
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_READ_PACKAGE: PackageDeclaration<PublishedScope> = PUBLIC_READ_PACKAGEImpl;

/** What public-read's rows name, for an export: each opened seal by its own text, and of the public face nothing that is
 *  held elsewhere. The composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_READ_READINGS: OwnerReadings = PUBLIC_READ_READINGSImpl;

/** Reads the owners' signing keys as they stand now, from the packages that keep keys and projects. `owners` takes
 *  the projects that have published, by opaque id (a case now; a "working on" notice too, once they are built), and
 *  gives each key whose signature would be accepted now of a member who owns one of them, and says neither whose it
 *  is nor of which project: an owner of nothing but projects that published nothing is never given, so that no key's
 *  coming or going tells of one. `revoked` says whether a key was revoked. Each answers `null` where it cannot tell.
 *  Asked only by the consumer that makes the copy, never for a reader. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:md8pv8 — Nothing crosses to the public outside a signed case
export type OwnerKeyReader = {
  readonly owners: (projects: readonly Id<string>[]) => readonly SshPublicKey[] | null;
  readonly revoked: (key: SshPublicKey) => boolean | null;
};

/** The address this copy is reached at by the public, as `https://` and a host, with a path where it has one, and no
 *  slash at its end; or `null` while none is known. Read afresh at each use. */
// canon:15k68j — Work products are reachable at a stable address; critical ones should be hosted on two independent platforms
export type OriginReader = () => string | null;

/** The checker's program as this release was built with it: the checker's version, the file's digest, size and name,
 *  the runtime it needs and from which version; the address, `https`, at which this release of Civicsmith publishes
 *  the same program with its digest, apart from any team's copy; and a reader of a range of it, `null` where the file
 *  cannot be read. The file is never held in memory between reads. */
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:yq4nrp — Checker
export type CheckerBuild = {
  readonly version: CheckerVersion;
  readonly sha256: Sha256Hex;
  readonly size: number;
  readonly name: string;
  readonly runs: { readonly runtime: string; readonly from: string };
  readonly releasedAt: string;
  readonly read: (range: ByteRange) => Promise<Uint8Array | null>;
};

/** What public-read is given at startup. `items` is its hold on the catalog of what is put before members, bound with
 *  `PUBLIC_READ_ITEMS`. `publication` is the handle of the editions, and `docket` that of the public docket of each
 *  case. `fetching` is `intake/fetch`'s handle, by which it asks the team's own domain and nothing
 *  else. `network` is asked for the openings of the weekly seals, only by the consumer that copies them, never for a
 *  reader. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
export type PublicReadStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly clock: Clock;
  readonly items: ItemHold;
  readonly publication: Publication;
  readonly docket: PublicDocket;
  readonly network: Network;
  readonly team: TeamReader;
  readonly keys: OwnerKeyReader;
  readonly fetching: Fetching;
  readonly origin: OriginReader;
  readonly checker: CheckerBuild;
};

/** Public-read's handle, held by the edge that serves the public and by the packages above. */
export type PublicRead = Branded<object, "PublicRead">;

/** Takes the door, and returns what public-read does over its own tables once a team's copy is put back: the slug, the
 *  owners' keys and the published projects are copied again from the packages that keep them. The openings it had read
 *  and when the domain may be asked again are made again by its consumers. The composition root registers it with the
 *  package that puts a copy back. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const publicReadRebuild: (door: PublicRead) => OwnerRebuild = publicReadRebuildImpl;

/** An op, a consumer or a producer of items could not be registered; the detail names the package that refused
 *  (`kernel`) and its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what public-read is given, provides every op below, registers its three consumers and the producer of
 *  `PUBLIC_READ_ITEMS`, and returns the handle, or refuses. Called once, at startup.
 *
 *  `public-domain` asks the claimed domain again: a day after a verdict; after one that could not be reached, in an
 *  hour, then at doubled intervals up to a day; at once where the latest verdict is of an address or a slug this copy
 *  no longer has; and never before the pace allows. A check that could not begin is no verdict (`DomainUnasked`), and
 *  is tried again when the pace allows, or within the hour. A team that claims no domain costs nothing.
 *
 *  `public-keys` copies the team's slug, the owners' keys and which listed keys are revoked into the published scope,
 *  so that no public read ever asks another. It wants to run as soon as what is kept elsewhere differs from the copy,
 *  which is asked afresh at every arming. So a key registered or revoked reaches the page at the firing that follows
 *  the next request to the copy, a reader's included, and an idle copy polls nothing. The slug, the owners' keys and
 *  each key's revocation are judged each by itself: what cannot be told is recorded as such once, and holds back
 *  nothing else.
 *
 *  `public-seals` copies each opening of a weekly seal into the published scope, in the order made and once, under
 *  its own digest. It wants to run as soon as one is not copied, which is asked at every arming, that of the run that
 *  opened it included. It chooses none and changes none. Where none is new it costs one read of the openings.
 *
 *  Each may be stopped at any instant and run beside another: a run writes its answer in one commit, and what is owed
 *  is worked out again from what is stored. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export const startPublicRead: (
  start: PublicReadStart,
) => Outcome<PublicRead, RegistrationRefused, { readonly kernel?: string; readonly kernelCode?: string }> =
  startPublicReadImpl;

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The caller does not administer: the call's sight says so. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export type NotAnAdministrator = "not_an_administrator";

// ---- the team, as the public sees it ----

/** The team's name wherever it is shown: its slug, always, and its display name, or `null` where it has set none. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
export type TeamNamed = { readonly slug: TeamSlug; readonly displayName: string | null };

/** No team is recorded in this copy. */
export type TeamUnrecorded = "team_unrecorded";
/** Which team this is has not been copied here yet, or could not be told; that says nothing of whether one is
 *  recorded. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type TeamUntold = "team_untold";

/** What a team, or a project of it, has at stake, in the team's own words, and since when it is so declared. */
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
export type Stake = { readonly says: string; readonly since: Instant };

/** The team's public face, which heads every public page and goes with everything the team sends or publishes: its
 *  name, or which of the two reasons there is none to give; its domain with the instant of the verdict, only while
 *  the latest verdict, as `DomainCheck` has it, is verified and is of this copy's address and slug as they stand now,
 *  and otherwise `null`, which never says that one is claimed; its logo; and its declared stake, or `null` where it
 *  declares none. */
// canon:x7n3hk — Show the team's public identity
// canon:ezdzd5 — Everything public is the team's; its name heads every public page
// canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:1s6rpv — An administrator may add the team's logo, always with the name in words beside it
export type TeamIdentity = {
  readonly team: TeamNamed | TeamUnrecorded | TeamUntold;
  readonly domain: { readonly host: string; readonly verifiedAt: Instant } | null;
  readonly logo: { readonly sha256: Sha256Hex; readonly media: LogoMedia } | null;
  readonly stake: Stake | null;
};

/** Takes the handle and returns the team's public face as it stands, for whatever the packages above send or show. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const teamIdentityOf: (publicRead: PublicRead) => TeamIdentity = teamIdentityOfImpl;

/** Takes the handle and returns the team's display name as it stands, or `null` where it set none, whether or not the
 *  slug can be told: for the composition root, which gives it to `slice/publication` for what an edition is published
 *  under. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export const displayNameOf: (publicRead: PublicRead) => string | null = displayNameOfImpl;

/** A kind of team, one of those named or in the team's own words. */
// canon:tb8wcx — Kinds of team
// canon:v74v0c — An administrator chooses the kind of team it is
export type TeamKind =
  "professional" | "issue_specific" | "neighborhood_or_community" | "catch_all" | { readonly inItsWords: string };

/** What a team says of itself to the public: its kinds, what it focuses on, and why it exists, each `null` where the
 *  team did not choose to show it. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export type TeamAccount = {
  readonly kinds: readonly [TeamKind, ...TeamKind[]] | null;
  readonly focus: readonly [string, ...string[]] | null;
  readonly why: string | null;
};

/** One of the team's public signing keys: whether it was revoked, or `null` where that cannot be told now, which is
 *  never said as not revoked. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:8ghvb1 — Undetermined is a first-class answer
export type TeamKey = { readonly key: SshPublicKey; readonly revoked: boolean | null };

/** The team's public signing keys, with no name and nothing of whose they are, in the order of their own text, so
 *  that the order says nothing either: every key that signed something published here (`signingKeys`), whoever holds
 *  it since, so that an old case still finds its key; and every key that an owner of a project that has published, a
 *  "working on" notice included once they are built, signs with now. An owner whose projects have published nothing
 *  is left out, and no answer says that anyone is. A revoked one is marked, and listed only where it signed something
 *  published. That a key's holder left, or owns nothing now, is not said.
 *
 *  The first are read from the published record at each answer, never from a copy. So a list taken from here after a
 *  case was had from anywhere holds that case's key, if the team published it. `owners` is of the second alone: when
 *  they were last copied, and whether they are known to be still so or cannot be told now; `null` where they have never
 *  been told, and then only keys of the first are listed. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type TeamKeys = {
  readonly keys: readonly TeamKey[];
  readonly owners: { readonly copiedAt: Instant; readonly current: boolean } | null;
};

/** Takes the team's keys and its slug, or `null` where it cannot be told, and returns them as the text a reader gives
 *  the checker: one key a line, each a whole key line that says its kind, as `readPublishedKeys` reads it. A line that opens with `#` comes first, with the slug
 *  and what `owners` says, and another above each key whose revocation cannot be told, saying so. Pure. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const writePublishedKeys: (team: TeamSlug | null, keys: TeamKeys) => string = writePublishedKeysImpl;

// ---- setting the public face ----

/** The most characters (Unicode code points) of a display name; of a declared stake; of a kind or a focus in what a
 *  team says of itself; and of why it exists, which may be as long as the team likes, so that its bound only keeps a
 *  page that can be loaded; and the most items the lists hold. */
// canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
export const IDENTITY_LIMITS: {
  readonly displayName: 120;
  readonly stake: 1000;
  readonly accountText: 10000;
  readonly accountWhy: 100000;
  readonly accountItems: 50;
} = IDENTITY_LIMITSImpl;

/** The text is empty, is past its bound in `IDENTITY_LIMITS`, or holds a control character. A line break is refused so
 *  too, but in a declared stake and in why the team exists, which may have as many lines as they like. A text is never
 *  cut to fit. */
// canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
export type TextRefused = "text_refused";

/** Takes the team's name as people should read it, or `null` to show the slug alone, and sets it. It changes what
 *  heads every page from now on, those of cases already published too, and nothing signed; an edition already
 *  published still says what the team called itself then, on its page and in its files. Admitted to an
 *  administrator's session; the caller is judged before the text. Its weight is reversible, with no effect outside:
 *  the same act sets it back, and a name tells a reader nothing of the team that it could wish unread. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setDisplayName: Op<
  { readonly name: string | null },
  TeamIdentity,
  ArgumentsMalformed | NotAnAdministrator | TextRefused,
  "authored"
> = setDisplayNameImpl;

/** Takes what the team has at stake in the matters it works on, or `null` to declare none, and sets it. It is shown
 *  from now on, with its date, with everything the team publishes, cases already published included; nothing signed
 *  changes, and a signed case keeps the stake it states, as it was at signing. Admitted to an administrator's
 *  session, judged before the text. Its weight is reversible, since the same act sets it back, with an effect outside
 *  (`effectOutside`), since a stake once read cannot be unread. */
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
export const declareStake: Op<
  { readonly says: string | null },
  TeamIdentity,
  ArgumentsMalformed | NotAnAdministrator | TextRefused,
  "authored"
> = declareStakeImpl;

/** The administrator was not shown that those the team examines will see what it says. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export type WarningUnshown = "warning_unshown";

/** Takes what the team says of itself to the public, or `null` to show nothing of it, and whether the warning was
 *  shown, and shows exactly that. Nothing is public until this act, and what is not given is not shown. What the team
 *  keeps of itself for its members only is another package's and never comes here: a change there changes nothing shown
 *  until this act is made again. Admitted to an administrator's session, judged before all else. It can be taken off
 *  the page by the same act, but not out of the hands of whoever read it, and its weight says so (`effectOutside`). */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
export const showAccount: Op<
  { readonly account: TeamAccount | null; readonly warned: boolean },
  { readonly account: TeamAccount | null },
  ArgumentsMalformed | NotAnAdministrator | WarningUnshown | TextRefused,
  "authored"
> = showAccountImpl;

/** The kinds of picture a logo may be. */
export type LogoMedia = "image/png" | "image/jpeg";

/** The most bytes of a logo. */
export const LOGO_MAX_BYTES: 200000 = LOGO_MAX_BYTESImpl;

/** The picture is past `LOGO_MAX_BYTES`. */
export type LogoTooLarge = "logo_too_large";
/** The picture is of neither kind a logo may be. */
export type LogoNotAKind = "logo_not_a_kind";
/** The picture is of a kind a logo may be, and does not open. */
export type LogoDoesNotOpen = "logo_does_not_open";

/** Why a picture cannot be the logo. */
export type LogoRefused = LogoTooLarge | LogoNotAKind | LogoDoesNotOpen;

/** Takes a picture as base64, or `null` for no logo, and sets the team's logo, kept inside the team's copy without any
 *  detail of who made it or where. It is never shown without the team's name beside it: every answer that gives the one
 *  gives the other. Admitted to an administrator's session, judged before the picture. Its weight is reversible, with
 *  no effect outside, as the display name's is. */
// canon:1s6rpv — An administrator may add the team's logo, always with the name in words beside it
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const setLogo: Op<
  { readonly picture: string | null },
  TeamIdentity,
  ArgumentsMalformed | NotAnAdministrator | LogoRefused,
  "authored"
> = setLogoImpl;

// ---- the web domain ----

/** How a claimed domain stands: its file names this copy's address and the team's slug; it has no such file; its file
 *  says something else; or it could not be told, which is never said as absent. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:8ghvb1 — Undetermined is a first-class answer
export type DomainVerdict = "verified" | "absent" | "mismatched" | "undetermined";

/** One check of a claimed domain: its verdict, when it was begun, and why. A check that Civicsmith could not begin is
 *  none (`DomainUnasked`), and the latest stands. Once `DOMAIN_STANDS_DAYS` have passed since the latest was begun,
 *  or since the claim where there was none, the latest is `undetermined`, for `not_checked`, from the instant they
 *  passed: it is worked out at each reading, so it holds though no consumer ran. An answer is kept only if the claim,
 *  the copy's address and the slug are still those it was asked for when it comes, and is otherwise dropped and asked
 *  again. Of two checks that overlap, the one begun last is the latest, whichever ends first, and the other is
 *  dropped. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:8ghvb1 — Undetermined is a first-class answer
export type DomainCheck = { readonly at: Instant } & (
  | { readonly verdict: "verified" }
  /** Neither file is there, or the domain sends the question to another address, which is never followed. */
  | { readonly verdict: "absent"; readonly why: "no_file" | "redirected" }
  /** The file names another address, another team, or is not such a file at all. */
  | { readonly verdict: "mismatched"; readonly why: "other_address" | "other_team" | "not_the_file" }
  /** The domain did not answer; or answered with an error of its own, or with more than is read before its status
   *  could be told; or there is nothing to compare, since no team or no address is recorded; or Civicsmith has not
   *  been able to begin a check for `DOMAIN_STANDS_DAYS`, which says nothing of the domain. */
  | {
      readonly verdict: "undetermined";
      readonly why: "no_answer" | "other_answer" | "no_team" | "no_origin" | "not_checked";
    }
);

/** The days a verdict stands while no further check could begin. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const DOMAIN_STANDS_DAYS: 3 = DOMAIN_STANDS_DAYSImpl;

/** The path of the team's file on its own domain, and the one a team used before Civicsmith's name changed, asked only
 *  where the first is absent. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const DOMAIN_FILE_PATHS: readonly ["/.well-known/civicsmith-group.json", "/.well-known/civicos-group.json"] =
  DOMAIN_FILE_PATHSImpl;

/** The most bytes of the file; a longer one is not the file. */
export const DOMAIN_FILE_MAX: 16384 = DOMAIN_FILE_MAXImpl;

/** Takes the copy's address and the team's slug, and returns the text to put at the first of `DOMAIN_FILE_PATHS`: a
 *  JSON object whose `instance` is the address and whose `group` is the slug. Pure. */
// canon:5ckr3n — If your team has a website of its own, choose “Yes” and verify its address
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const domainFile: (origin: string, team: TeamSlug) => string = domainFileImpl;

/** The value is not a bare host's name: it has a scheme, a port, a path or a user, is a number's address, or is not a
 *  public name of two parts or more. */
export type DomainMalformed = "domain_malformed";

/** A claimed domain as members see it: the host; who claimed it and when; the file to put on it, or `null` while no
 *  team or no address is recorded; and its latest check against the copy's address and slug as they stand now, or
 *  `null` before the first. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:x7n3hk — Show the team's public identity
export type DomainClaim = {
  readonly host: string;
  readonly by: Actor;
  readonly at: Instant;
  readonly file: { readonly path: string; readonly text: string } | null;
  readonly latest: DomainCheck | null;
};

/** Why a check could not begin, which is no fault of the domain's and no verdict: the host is held by the team's own
 *  pace until an instant; the platform allows this invocation no further request; or which hosts are the team's own
 *  could not be read. The check is made again soon. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export type DomainUnasked =
  { readonly why: "host_held"; readonly until: Instant } | { readonly why: "requests_spent" | "own_hosts_unread" };

/** What came of asking a domain: the claim as it stands afterwards; and why nothing was asked and nothing recorded,
 *  or `null` where it was asked. A domain verified before stays verified meanwhile, as `DomainCheck` says. */
export type DomainAsked<Claim extends DomainClaim | null> = {
  readonly claim: Claim;
  readonly unasked: DomainUnasked | null;
};

/** Takes a host's name, or `null` to claim none, records the claim, and asks the domain at once, answering the claim as
 *  it then stands. A claim stands whatever the verdict, and is public only while the latest is verified. A new claim
 *  starts with none, even of a domain claimed before. Admitted to an administrator's session, judged before the name.
 *  Its weight is reversible, with no effect outside, as the display name's is. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:a1yezp — Name the team and choose its jurisdiction profiles
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const claimDomain: Op<
  { readonly host: string | null },
  DomainAsked<DomainClaim | null>,
  ArgumentsMalformed | NotAnAdministrator | DomainMalformed,
  "authored"
> = claimDomainImpl;

/** The team claims no domain. */
export type DomainUnclaimed = "domain_unclaimed";

/** Takes nothing, asks the claimed domain now, and answers the claim as it then stands, for whoever has just put the
 *  file there. It records what was observed, whatever it is, and has no rung on that ground. Admitted to an
 *  administrator's session. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export const checkDomain: Op<
  Record<never, never>,
  DomainAsked<DomainClaim>,
  NotAnAdministrator | DomainUnclaimed,
  "authored"
> = checkDomainImpl;

/** Takes the handle and returns the host claimed, whatever its verdict, or `null`: for the composition root, which
 *  tells `intake/fetch` which hosts are the team's own, at each asking, so that a host just claimed is among them. */
export const claimedHost: (publicRead: PublicRead) => string | null = claimedHostImpl;

/** What an item about the team's domain says: that it is no longer shown to the public, and why, as `DomainCheck` has
 *  it. */
export type DomainItemCode =
  | "domain_no_longer_shown"
  | "no_file"
  | "redirected"
  | "other_address"
  | "other_team"
  | "not_the_file"
  | "no_answer"
  | "other_answer"
  | "no_team"
  | "no_origin"
  | "not_checked";

/** The kinds of item public-read puts before members, for the composition root to bind to the catalog: one, a Status
 *  item to the administrators, seen by them alone, under the team's own Civicsmith. It is open from when the claimed
 *  domain, once verified under this claim, is so no longer, whether by a check, by `not_checked` or because the
 *  copy's address changed, and until it is verified again, another is claimed or none is. It offers `checkDomain` and
 *  `claimDomain`. A domain never verified raises none, since nothing shown was lost. It is worked out when it is
 *  read. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const PUBLIC_READ_ITEMS: readonly [ItemKind<DomainItemCode>] = PUBLIC_READ_ITEMSImpl;

/** One setting as it was: what it was set to, `null` for none, by whom and when. */
// canon:xx89t3 — Every authored act is attributed
export type SetTo<T> = { readonly to: T | null; readonly by: Actor; readonly at: Instant };

/** The team's public face as its members see it: what the public sees; the domain's claim, its undetermined state said
 *  as such; the domain's checks, newest first, at most 20; every name, stake, account, logo and domain it had, oldest
 *  first; and the copy's public address, or `null` while none is known. */
// canon:x7n3hk — Show the team's public identity
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:xx89t3 — Every authored act is attributed
export type IdentitySettings = {
  readonly shown: TeamIdentity;
  readonly account: TeamAccount | null;
  readonly origin: string | null;
  readonly domain: DomainClaim | null;
  readonly checks: readonly DomainCheck[];
  readonly history: {
    readonly displayName: readonly SetTo<string>[];
    readonly stake: readonly SetTo<string>[];
    readonly account: readonly SetTo<TeamAccount>[];
    readonly logo: readonly SetTo<Sha256Hex>[];
    readonly domain: readonly SetTo<string>[];
  };
};

/** Takes nothing and answers the team's public face with its settings and their history. Admitted to a member's session
 *  alone: it names who set each. */
// canon:x7n3hk — Show the team's public identity
// canon:xx89t3 — Every authored act is attributed
export const identitySettings: Op<Record<never, never>, IdentitySettings, never, "look"> = identitySettingsImpl;

// ---- a stake in one matter ----

/** The project has published no case. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export type NothingPublished = "nothing_published";

/** No stake is declared in the matter. */
export type StakeNone = "stake_none";
/** The package that keeps the stake in a matter has not said what it is, which is never shown as none. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type StakeUntold = "stake_untold";

/** The stake the team declares in one case's own matter, as every page that gives the case has it. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type MatterStake = Stake | StakeNone | StakeUntold;

/** Takes the handle, a project's opaque id and the stake the team declares in that project's matter, or `null` for
 *  none, and shows it from now on beside the team's own, never in place of it, wherever a page gives one of that
 *  project's cases: the case's own page, its docket, an entry, its feed, its opened seals, a finding's page and the
 *  list of cases; or refuses a project that has published nothing, so that a hidden project's stake is never held
 *  here. The package that keeps the stake calls it at each change, and in the same turn as the project's first case
 *  is published, with `null` too, so that no reader meets the case without it. Who declared it stays with that
 *  package. */
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
export const showMatterStake: (
  publicRead: PublicRead,
  project: Id<string>,
  stake: Stake | null,
) => Outcome<true, NothingPublished> = showMatterStakeImpl;

// ---- public addresses ----

/** What the public may ask for. A case with no edition named is asked for as it stands now, and answers its newest
 *  edition, saying which; one named is answered itself, whatever came after. `after` is a position a list gave, or
 *  `null` for its start. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:zxpz05 — Public page
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type PublicTarget =
  | { readonly at: "team" }
  | { readonly at: "keys" }
  | { readonly at: "logo" }
  | { readonly at: "cases"; readonly after: string | null }
  | { readonly at: "case"; readonly case: Id<"CASE">; readonly edition: number | null }
  | { readonly at: "complete_edition"; readonly case: Id<"CASE">; readonly edition: number }
  | { readonly at: "seals"; readonly case: Id<"CASE">; readonly edition: number; readonly after: string | null }
  | { readonly at: "finding"; readonly question: Id<"INQ">; readonly after: string | null }
  | { readonly at: "docket"; readonly case: Id<"CASE">; readonly after: string | null }
  | { readonly at: "entry"; readonly case: Id<"CASE">; readonly entry: number }
  | { readonly at: "feed"; readonly case: Id<"CASE"> }
  | { readonly at: "file"; readonly sha256: Sha256Hex }
  | { readonly at: "fingerprint"; readonly sha256: Sha256Hex }
  | { readonly at: "checker" }
  | { readonly at: "program" }
  | { readonly at: "specification"; readonly format: CaseFormat | SealFormat };

/** The targets answered by a page, each of which can also be had as data; every other is a file. */
export type PageTarget = Extract<PublicTarget, { readonly at: PublicPage["at"] }>;

/** Whether an address asks for a page drawn for a person, or for the page as data: the `PublicPage` as canonical JSON.
 *  A file, and a feed as a feed reader takes it, are asked for as the first. */
export type PublicForm = "drawn" | "data";

/** Takes a target and returns its address beneath a copy's own, from its first slash. It and `publicDataPath` are the
 *  only makers of a public address. An address is fixed once a release has served it, in every team's copy alike, since
 *  cases, feeds and other teams' copies hold it:
 *
 *       team               /
 *       keys               /public/keys
 *       logo               /public/logo
 *       cases              /public/cases
 *       case               /public/cases/<case>, or with /editions/<edition> where one is named
 *       complete_edition   /public/cases/<case>/editions/<edition>/complete
 *       seals              /public/cases/<case>/editions/<edition>/seals
 *       finding            /public/findings/<question>
 *       docket             /public/cases/<case>/docket
 *       entry              /public/cases/<case>/docket/<entry>
 *       feed               /public/cases/<case>/feed
 *       file               /public/files/<sha256>
 *       fingerprint        /public/fingerprints/<sha256>
 *       checker            /public/checker
 *       program            /public/checker/program
 *       specification      /public/specifications/<format>, its own slash included
 *
 *  A list's position follows as `?after=<position>`, percent-encoded, and nothing where it is `null`. Pure. */
// canon:15k68j — Work products are reachable at a stable address; critical ones should be hosted on two independent platforms
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:048veg — The reader cites the edition, and follows corrections on the docket; may read an unofficial translation
export const publicPath: (target: PublicTarget) => string = publicPathImpl;

/** Takes a page's target and returns the address of that page as data: `publicPath`'s, with `as=data` last in its
 *  query. By it a citing copy or a directory asks for the text `readPulledPage` reads. Pure. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const publicDataPath: (target: PageTarget) => string = publicDataPathImpl;

/** The address names nothing the public door has. */
export type AddressUnknown = "address_unknown";

/** Takes an address from outside, beneath the copy's own, and returns what it asks for and in which form, or refuses
 *  it. A fingerprint may be in capitals. It judges the form alone and reads nothing. Pure, and never throws. */
// canon:qsmmrd — A constrained endpoint takes only a selector, and is idempotent
export const readPublicPath: (
  path: string,
) => Outcome<{ readonly target: PublicTarget; readonly form: PublicForm }, AddressUnknown> = readPublicPathImpl;

/** Takes the handle and a target and returns its whole address, or `null` while the copy's own is not known. That of
 *  `team` is the one a case document gives as its point of contact. */
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
export const publicAddressOf: (publicRead: PublicRead, target: PublicTarget) => string | null = publicAddressOfImpl;

// ---- the pages ----

/** The format of every page as data, which other teams' copies and directories read too. A change to a field or its
 *  meaning is a new one. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type PublicFormat = "civicsmith-public/1";

/** The format pages are given in. */
export const PUBLIC_FORMAT: PublicFormat = PUBLIC_FORMATImpl;

/** What every page begins with: its format; the page's own address, which for a case names the edition answered, so
 *  that it may be cited, or `null` while the copy's address is not known, and on a page no public address asks for, one
 *  project's list of cases (`listCases`); and the team, whose name heads it. */
// canon:ezdzd5 — Everything public is the team's; its name heads every public page
// canon:ff60cc — The team leads on the public face; Civicsmith is never presented as the publisher
// canon:048veg — The reader cites the edition, and follows corrections on the docket; may read an unofficial translation
export type PageHead = {
  readonly format: PublicFormat;
  readonly address: string | null;
  readonly identity: TeamIdentity;
};

/** Why something later of a published case may be missing here, as `NumbersStand` has it: the copy was put back, when,
 *  and no owner has said since whether anything later was published; or an owner found that something was, which this
 *  copy lacks, with the last edition and the last entry published. What an order withheld or a deletion took by an
 *  entry that is missing may be shown again meanwhile. On a page it is `null` for a case that lacks nothing. */
// canon:krb8v7 — A published case is revised only as a new edition
export type LaterMissing = Exclude<NumbersStand, { readonly numbers: "sure" }>;

/** The most items a page of a list holds, which is what the door gives; an op takes a limit of one to this. A page
 *  holds fewer, and at least one, where more would take it past `PUBLIC_PAGE_BYTES`; only `next` says whether it is
 *  the last. A position from outside is judged by its form alone (`readPosition`), so what comes of one tells nothing
 *  of what a court order withholds; one of another list is `position_unknown`. */
export const PUBLIC_PAGE_MOST: 100 = PUBLIC_PAGE_MOSTImpl;

/** The most bytes, as UTF-8, of the canonical JSON of a page another copy takes, and the most `readPulledPage` reads, of
 *  every page but a case's (`PUBLIC_CASE_LIMITS`). Every such `PulledPage` given here is within it, but a list's page that
 *  a single item, with what the page says beside it, takes past it: that one is given whole. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const PUBLIC_PAGE_BYTES: 8388608 = PUBLIC_PAGE_BYTESImpl;

/** The most levels of nesting of such a page, and the most `readPulledPage` reads. Every such `PulledPage` given here is
 *  within it. */
export const PUBLIC_PAGE_DEPTH: 32 = PUBLIC_PAGE_DEPTHImpl;

/** The same two bounds of a case's page, which holds an edition's whole text and every signature of it: 32 MiB, and as
 *  deep as a case document may nest beneath where the page has it, with an order's `Withholding` in the place of a value
 *  at its deepest. A page given here is always within the second. It is given whole where it is past the first, as one of a case of many thousands of documents can be: another copy then
 *  refuses it as too large, and that case is brought to it as files. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
export const PUBLIC_CASE_LIMITS: { readonly bytes: 33554432; readonly depth: 37 } = PUBLIC_CASE_LIMITSImpl;

/** The team's own page: who it is, as far as it chose to say, and its signing keys. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
// canon:cagrsg — Your team's page
export type TeamPage = PageHead & {
  readonly at: "team";
  readonly account: TeamAccount | null;
  readonly keys: TeamKeys;
};

/** The published cases, the most recently published first, each with the stake in its own matter and whether something
 *  later of it may be missing; and the position the
 *  page begins after, or `null` for the start. `firstReliedOn` is the first finding the newest edition relies on, in
 *  the case's order, in its own words; what an order withholds of it said in its place, as where it withholds whether
 *  an earlier one is relied on, or its key, by which the words would tell which it is; and `null` where the case
 *  relies on none, or that edition was deleted (`standing`). */
// canon:7xc2hd — The public never reaches the working record
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type CasesPage = PageHead & {
  readonly at: "cases";
  readonly after: string | null;
  readonly cases: readonly (PublishedCase & {
    readonly firstReliedOn: string | Withheld | null;
    readonly matterStake: MatterStake;
    readonly laterMissing: LaterMissing | null;
  })[];
  readonly next: string | null;
};

/** Something a court order withholds, said where it would have stood, by the order; by the one placed first, where
 *  several withhold it. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type Withheld = { readonly withheld: OrderRef };

/** Something of an edition since deleted for cause, said where it would have stood, by the docket entry that deleted the
 *  edition and says why. It is said whatever an order withholds. */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type Deleted = { readonly deleted: EntryRef };

/** A bar as it may be shown, each axis by itself; an axis is withheld whole where an order names any part of it. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type BarShown = { readonly [A in keyof Bar]: Bar[A] | Withheld };

/** A strength as it may be shown, each axis by itself; an axis is withheld whole where an order names any part of
 *  it. A letter whose `sourceWithheld` is true is never shown without the mark "source withheld". */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type StrengthShown = { readonly [A in keyof FrozenStrength]: FrozenStrength[A] | Withheld };

/** What a finding opens with, for one case: its key in the case; its question; its role and the project's bar, `null`
 *  where the project declared none; then its strength, a letter for each axis and never one for all; and how that
 *  strength stands to the bar, axis by axis, or `null` where any of the bar or of the strength is withheld, since it
 *  would tell of what is. It is read from the signed text as it may be shown, and nothing is judged again. Whatever an
 *  order withholds of it, by naming the field or one that holds it, is said in its place. */
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
// canon:5ph26k — A case has no strength of its own
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
export type FindingOpening = {
  readonly key: string | Withheld;
  readonly question: Id<"INQ"> | Withheld;
  readonly role: FindingRole | Withheld;
  readonly bar: BarShown | null | Withheld;
  readonly strength: StrengthShown | Withheld;
  readonly against: AgainstBar | null;
};

/** One signature a reader can check by itself with ordinary tools: what it is over, the exact statement signed, the
 *  namespace, and the armored signature, followed where one signature covers several statements by the lines that make
 *  it this one's (`stateTogether` of `found/signatures`), or `null` where an order withholds it or the text it is over. The key is the
 *  edition's. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export type SignedStatement = {
  readonly over: "case" | { readonly finding: string } | { readonly material: Sha256Hex };
  readonly statement: string;
  readonly namespace: typeof NS_RATIFY;
  readonly signature: string | null;
};

/** One edition of a case in the list of them: its number, its signed text's digest, when it was published and how it
 *  stands. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export type EditionListed = {
  readonly edition: number;
  readonly document: Sha256Hex;
  readonly publishedAt: Instant;
  readonly standing: EditionStanding;
};

/** An edition as a page gives it: all that `publishedEdition` answers, the name the team went by when it published
 *  among it, shown beside the slug at the head of the case and said to be no part of what was signed; its signed text
 *  as it may be shown. Shown whole, it is the text itself, from which `readCaseDocument` gives the facts it states;
 *  in part, the facts, each field an order withholds replaced by its `Withholding`; and of an edition deleted, the
 *  entry that deleted it, beside its number and its digest, which stay. One from which a document was deleted is shown
 *  as it was: the note of what was done and why, which stands in the document's place, is its stamp `document_deleted`,
 *  by the fingerprint the text states of it. Its signature is among the page's. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type EditionShown = Omit<PublishedEdition, "document"> & {
  readonly document:
    | { readonly shown: "whole"; readonly text: string }
    | { readonly shown: "in_part"; readonly facts: JsonValue }
    | { readonly shown: "withheld" }
    | { readonly shown: "deleted"; readonly by: EntryRef };
};

/** A document of an edition that can't be had from it now, by its place among the `materials` of the edition's text,
 *  counted from zero: a court order withholds its file, whichever part of the order names it and in whichever form, by
 *  the order placed first; or it was destroyed alone, by the docket entry that did. One of which both hold is given for
 *  each. Why stands in the stamp of that order or entry. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type DocumentTaken = { readonly at: number } & (Withheld | Deleted);

/** A published case as a reader meets it, at one edition: whether that edition was asked for or is the newest; the
 *  edition, with when it was signed and when it was published, its text as it may be shown, its links, its stamps and
 *  what is withheld; how each finding opens, in the case's order; its signatures, one withheld where its statement or
 *  what it is over would tell a key or a question that is; the stake the team declares in the case's own matter; every
 *  edition; its case file, by digest, `files` being how many it was published with, one deleted since among them, and
 *  `filesDeleted` each of these by its path, or by the order that withholds the manifest, which states every path, and
 *  the entry that deleted it, so that a check that misses it can be told why; how many entries its docket has;
 *  `documentsTaken`, each document to say it of in its place, and none where the list of documents, or the whole text,
 *  isn't shown; and `removed`, for whoever would build on the edition: what was taken from it, by which stamps, that its conclusions weren't changed,
 *  and which later one to rely on instead, or `null` where nothing is, or it was deleted whole. An edition deleted is answered as any other
 *  is, and says so, with why among its stamps, and gives nothing it said; as the newest it is answered where no edition
 *  is named, since an older one is never put in its place. It gives the case no strength of its own, and says nothing of
 *  a case prepared or a project hidden. */
// canon:zxpz05 — Public page
// canon:681g39 — On the public page each finding opens with its role and the project's bar, then its grades against the bar
// canon:wbh9js — The public page of an edition shows when it was signed and when it was published
// canon:t5sg25 — A citation names an edition, and is never silently redirected
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:5ph26k — A case has no strength of its own
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export type CasePage = PageHead & {
  readonly at: "case";
  readonly asked: "this_edition" | "newest";
  readonly edition: EditionShown;
  readonly documentsTaken: readonly DocumentTaken[];
  readonly removed: RemovedFrom | null;
  readonly laterMissing: LaterMissing | null;
  /** Withheld as one where an order withholds the whole edition, or all its findings, their number included. */
  readonly findings: readonly (FindingOpening | Withheld)[] | Withheld | Deleted;
  /** Withheld, or deleted, as one where `findings` is. */
  readonly signatures: readonly (SignedStatement | Withheld)[] | Withheld | Deleted;
  readonly matterStake: MatterStake;
  readonly editions: readonly EditionListed[];
  readonly caseFile:
    | {
        readonly manifest: Sha256Hex;
        readonly completeEdition: Sha256Hex;
        readonly files: number;
        readonly archives: CaseArchives;
        readonly filesDeleted: readonly { readonly path: string | Withheld; readonly by: EntryRef }[];
      }
    | Deleted;
  readonly docketEntries: number;
};

/** What each published edition that has a question as a finding says of it, oldest first: the edition and its case's
 *  title; the stake in the case's own matter; whether something later of that case may be missing; the finding's own
 *  edition number; its claim; how it opens there, never joined with another case's; how the edition stands; and what
 *  was taken from it, for whoever would cite it or build on it, as `CasePage` has it.
 *
 *  An edition is listed only where what may be shown of it still names the question as its finding. Where an order
 *  withholds that, or the whole edition, or the edition was deleted, it is left out, and neither the page's length nor `next` tells: a page is
 *  filled past it, and `next`, where an edition that may be shown follows, stands after the last one listed.
 *  `someWithheld` says whether any published edition is withheld so now, or was deleted (`anyFindingWithheld`), whatever
 *  question it has. It is the same on every question's page, so it tells nothing of this one. None listed therefore says that no
 *  published case has the question, or, where `someWithheld`, none that may be shown. That is all that is said of a
 *  question never published, hidden or never asked. */
// canon:6cn64k — A finding serves many cases, and a project may span several
// canon:5ph26k — A case has no strength of its own
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
export type FindingPage = PageHead & {
  readonly at: "finding";
  readonly question: Id<"INQ">;
  readonly published: readonly {
    readonly in: EditionRef;
    readonly title: string | Withheld;
    readonly matterStake: MatterStake;
    readonly laterMissing: LaterMissing | null;
    readonly findingEdition: number | Withheld;
    readonly claim: string | Withheld;
    readonly opening: FindingOpening;
    readonly standing: EditionStanding;
    readonly removed: RemovedFrom | null;
  }[];
  readonly someWithheld: boolean;
  readonly next: string | null;
};

/** A case's public docket, oldest first: the case, its title, the stake in its matter, its editions, the position the
 *  page begins after, or `null` for the start, and its entries, each with the signed text and signature another team's
 *  copy verifies again. The statement each signature is over is `docketStatement` of the case, the entry's number and
 *  its text's digest, in `namespace`. */
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:cn9keg — The docket has three shelves
// canon:e21jw9 — A case's point of contact is the team's public page, and its status and challenges are the docket's
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type DocketPage = PageHead & {
  readonly at: "docket";
  readonly case: Id<"CASE">;
  readonly after: string | null;
  readonly title: string | Withheld | Deleted;
  readonly matterStake: MatterStake;
  readonly laterMissing: LaterMissing | null;
  readonly namespace: typeof NS_DOCKET;
  readonly editions: readonly EditionListed[];
  readonly entries: readonly PublishedEntry[];
  readonly next: string | null;
};

/** One entry of a case's docket, as a stamp or an order points to it, with the stake in the case's matter. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type EntryPage = PageHead & {
  readonly at: "entry";
  readonly case: Id<"CASE">;
  readonly matterStake: MatterStake;
  readonly laterMissing: LaterMissing | null;
  readonly namespace: typeof NS_DOCKET;
  readonly entry: PublishedEntry;
};

/** A case's feed: the digest of its first edition's signed text, which stands for the case wherever the copy moves; its
 *  title, that of its newest edition; the stake in its matter; when it last changed: an entry placed, one that deletes an
 *  edition among them, an order that withholds something it shows, or,
 *  with neither, the case published; and its newest entries, newest first, at most `PUBLIC_PAGE_MOST`, each with its
 *  address and when what is shown of it last changed: when it was placed, taken back, or withheld by the order that
 *  withholds it, so that a feed reader that holds its words takes it again. Nobody subscribes to it and nobody
 *  is told: whoever wants it asks, and no list of them is kept. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type FeedPage = PageHead & {
  readonly at: "feed";
  readonly case: Id<"CASE">;
  readonly firstEdition: Sha256Hex;
  readonly title: string | Withheld | Deleted;
  readonly matterStake: MatterStake;
  readonly laterMissing: LaterMissing | null;
  readonly updated: Instant;
  readonly entries: readonly {
    readonly address: string | null;
    readonly updated: Instant;
    readonly entry: PublishedEntry;
  }[];
};

/** One opening of a weekly seal, copied as it was made: its week, when it was opened, its text and that text's
 *  digest, by which it is served as a file too. `readOpening` gives the facts it states, and `checkOpening` or the
 *  checker says whether they agree. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export type SealShown = {
  readonly week: SealWeek;
  readonly openedAt: Instant;
  readonly sha256: Sha256Hex;
  readonly text: string;
};

/** The weekly seals opened for one edition, in the order opened: the case, its title, the stake in its matter, the
 *  edition, the position the page begins after, or `null` for the start, and the openings. An opening is given whole
 *  or not at all: one with a line whose record an order now withholds the naming of in that edition is `Withheld`,
 *  and its week is not said. They are withheld as one where an order withholds the whole edition, their number
 *  included, and so are they not shown of an edition deleted, since each names what only that edition named. A copy of an
 *  opening somebody holds is checked beside the case file they hold as before.
 *
 *  None listed says that none was opened so far, never that no work was done: a week may still open once it has its
 *  timestamp. That lines stay closed is not said, here or in any opening. The page as drawn always says, beside the
 *  openings, what they do not prove (`Opening`) and where the specification is. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:m3nb22 — A count is a disclosure
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export type SealsPage = PageHead & {
  readonly at: "seals";
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly after: string | null;
  readonly title: string | Withheld | Deleted;
  readonly matterStake: MatterStake;
  readonly laterMissing: LaterMissing | null;
  readonly openings: readonly (SealShown | Withheld)[] | Withheld | Deleted;
  readonly next: string | null;
};

/** Where a published opening of a weekly seal is: the edition it was opened for, and its week. */
export type SealFilePlace = { readonly at: EditionRef; readonly sealOf: SealWeek };

/** Where a published file is, in a case file, at a path made with a finding's key or a document's digest that an order
 *  withholds from the edition: the edition, and the order in the path's place. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export type WithheldPath = { readonly at: EditionRef; readonly path: Withheld };

/** Whether the team published bytes of a digest: where, in every case and docket that has them, or as an opened seal, or
 *  had them in an edition since deleted, or as or with a document deleted from one that stands, by the entry that
 *  deleted it, so that whoever holds the file still learns that the team published it and has destroyed it, whatever an
 *  order withholds; that they were and a court order withholds them; or that nothing published has them. The last is an answer, no
 *  refusal and no fault of anyone's file: a file never published, the original of a photo or a document whose copy alone was, and a file
 *  not yet published are not told apart. In a copy put back, `laterMissing` names each case among the places of which
 *  something later may be missing, by which the file may have been withheld or deleted since; and where nothing has the
 *  file, `putBackAt` says when the copy was last put back, since something published before then may be missing here
 *  and have it. That bytes were published says these bytes, where they are said to come from
 *  and when, and never that they are true or an official record. */
// canon:aws2cd — A published fingerprint claims these bytes, this address, this date, this chain of custody, and no more
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
// canon:wft8ra — Verification is mechanical
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export type FingerprintPage = PageHead & { readonly at: "fingerprint"; readonly sha256: Sha256Hex } & (
    | {
        readonly found: "published";
        readonly places: readonly (FilePlace | WithheldPath | SealFilePlace)[];
        readonly laterMissing: readonly Id<"CASE">[];
      }
    | { readonly found: "withheld"; readonly by: OrderRef }
    | { readonly found: "not_published"; readonly putBackAt: Instant | null }
  );

/** What anyone needs to check a case, or an opened seal, without the team: the checker's program, by version, digest,
 *  size and name, with the runtime it runs on; where this release of Civicsmith publishes the same program and its
 *  digest, apart from any team's copy; and the formats published here, each with its specification but the docket's.
 *  A team that is being checked could serve another program, so the page as drawn leads with the release's address
 *  and gives the team's own copy after it. */
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
// canon:ndm7nh — The case file's format is published and versioned, under an open specification
// canon:xkq190 — The reader checks the signature, or recreates the case, without the team's help
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export type CheckerPage = PageHead & {
  readonly at: "checker";
  readonly program: Omit<CheckerBuild, "read">;
  readonly formats: readonly CaseFormat[];
  readonly docketFormats: readonly DocketFormat[];
  readonly sealFormats: readonly SealFormat[];
};

/** Every page there is. */
export type PublicPage =
  | TeamPage
  | CasesPage
  | CasePage
  | FindingPage
  | DocketPage
  | EntryPage
  | FeedPage
  | SealsPage
  | FingerprintPage
  | CheckerPage;

// ---- the same pages, as ops ----

/** The limit is not a whole number from one to `PUBLIC_PAGE_MOST`. */
export type LimitRefused = "limit_refused";

/** Takes nothing and answers the team's page. This op, and each below it, admits every class of caller, the stranger's
 *  among them, answers all alike, and tells the assistant what it is for. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
export const readTeamPage: Op<Record<never, never>, TeamPage, never, "look"> = readTeamPageImpl;

/** Takes a project's id, or `null` for every one, a position and a limit, and answers a page of published cases. A
 *  project that published nothing, a hidden one and an id that names none give the same empty page. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const listCases: Op<
  { readonly project: Id<string> | null; readonly after: string | null; readonly limit: number },
  CasesPage,
  ArgumentsMalformed | PositionUnknown | LimitRefused,
  "look"
> = listCasesImpl;

/** Takes a case and an edition's number, or `null` for the newest, and answers it. A case prepared and unsigned is
 *  answered as an id that names nothing. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const readCase: Op<
  { readonly case: Id<"CASE">; readonly edition: number | null },
  CasePage,
  ArgumentsMalformed | CaseUnknown | EditionUnknown,
  "look"
> = readCaseImpl;

/** Takes a question, a position and a limit, and answers what each published edition says of it. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const readPublishedFinding: Op<
  { readonly question: Id<"INQ">; readonly after: string | null; readonly limit: number },
  FindingPage,
  ArgumentsMalformed | PositionUnknown | LimitRefused,
  "look"
> = readPublishedFindingImpl;

/** Takes a published case, a position and a limit, and answers a page of its docket. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:13rwhh — After publication the world responds without changing the case, on a docket that grows beside it
export const readDocket: Op<
  { readonly case: Id<"CASE">; readonly after: string | null; readonly limit: number },
  DocketPage,
  ArgumentsMalformed | CaseUnknown | PositionUnknown | LimitRefused,
  "look"
> = readDocketImpl;

/** Takes a published case and an entry's number, and answers that entry. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export const readDocketEntry: Op<
  { readonly case: Id<"CASE">; readonly entry: number },
  EntryPage,
  ArgumentsMalformed | CaseUnknown | EntryUnknown,
  "look"
> = readDocketEntryImpl;

/** Takes a published case, an edition's number, a position and a limit, and answers a page of the weekly seals opened
 *  for that edition. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
export const readOpenedSeals: Op<
  { readonly case: Id<"CASE">; readonly edition: number; readonly after: string | null; readonly limit: number },
  SealsPage,
  ArgumentsMalformed | CaseUnknown | EditionUnknown | PositionUnknown | LimitRefused,
  "look"
> = readOpenedSealsImpl;

/** Takes a SHA-256 digest, in capitals or not, and answers whether the team published it, and where. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:wft8ra — Verification is mechanical
export const checkFingerprint: Op<{ readonly sha256: string }, FingerprintPage, ArgumentsMalformed, "look"> =
  checkFingerprintImpl;

/** Takes nothing and answers what anyone needs to check a case. */
// canon:qmqx5v — Anybody can review, and even recreate, a published case without a Civicsmith copy
export const readCheckerPage: Op<Record<never, never>, CheckerPage, never, "look"> = readCheckerPageImpl;

// ---- the door ----

/** A range of bytes, as `readPublishedFile` takes it. */
export type ByteRange = { readonly offset: number; readonly length: number };

/** The checker's program cannot be read from this copy just now; that says nothing of any case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type ProgramUnavailable = "program_unavailable";

/** A file served to anyone, whether a file of the published record, an opened seal by its text's digest, the logo or
 *  what Civicsmith publishes to check a case with: its digest and size, told without reading it; a name to save it
 *  by, which tells nothing an order withholds; its media type; how it may be shown; and a reader of any range of it, which judges a court order again at each
 *  read, so that one placed while the file is being taken stops the rest; and `laterMissing`, each case that carries
 *  it of which something later may be missing here, which whoever serves it says beside it, since its bytes can't.
 *
 *  What a case carries came from outside and may be made to do harm. So only what Civicsmith itself wrote is ever
 *  `in_page`: a complete edition, as HTML; a manifest, a signed text, a signature, an opened seal, the keys and a
 *  specification, as plain text or JSON; and the logo. Everything else is `download`, as `application/octet-stream`,
 *  whatever its name says, and is never opened by a browser under the team's own address. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
export type PublicFile = {
  readonly sha256: Sha256Hex;
  readonly size: number;
  readonly name: string;
  readonly media: string;
  readonly show: "in_page" | "download";
  readonly laterMissing: readonly Id<"CASE">[];
  readonly read: (
    range: ByteRange,
  ) => Promise<
    Outcome<
      Uint8Array,
      FileUnknown | FileWithheld | FileDeleted | FileLost | RangeMalformed | FilesUnavailable | ProgramUnavailable,
      { readonly order?: EntryRef }
    >
  >;
};

/** What the door answers: a page or a file, with a tag of exactly what it says, a file's being its digest, or, while
 *  something later of a case that carries it may be missing, a digest of both; or that what the asker holds, by its
 *  tag, is still what would be answered. A page's tag is the digest of its canonical JSON, so it stands for the page as
 *  data alone. What the edge draws from a page, a feed included, also changes with the release's words, so it is tagged
 *  with the release beside this tag. */
export type PublicAnswer =
  | { readonly as: "page"; readonly page: PublicPage; readonly tag: Sha256Hex }
  | { readonly as: "file"; readonly file: PublicFile; readonly tag: Sha256Hex }
  | { readonly as: "unchanged"; readonly tag: Sha256Hex };

/** Why the door has no answer: nothing of that name is published; an order withholds the file; it was deleted wherever it
 *  was carried, which the detail's `order`, a docket entry, says why; or Civicsmith could not
 *  read it, which is said as its own failure and never as anything about the case. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
export type PublicRefusal =
  | CaseUnknown
  | EditionUnknown
  | EntryUnknown
  | FileUnknown
  | LogoUnset
  | KeysNotCopied
  | PositionUnknown
  | FileWithheld
  | FileDeleted
  | FileLost
  | FilesUnavailable
  | ProgramUnavailable;

/** The team has no logo. */
export type LogoUnset = "logo_unset";
/** No key can be given: nothing published here was signed yet, and the owners' keys have never been told. It does not
 *  say that there are none. */
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export type KeysNotCopied = "keys_not_copied";

/** Takes the handle, a target and the tag of an answer the asker holds, or `null`, and answers anyone. It is the one
 *  way from outside to what is published but the ops, and it needs no admission: it takes no credential and is given
 *  none, reads the published scope alone, writes nothing, and keeps nothing of the asker. A page is the same as its
 *  op's.
 *
 *  The edge draws a page for a person, or gives it as canonical JSON where the address asks for data, a feed as
 *  `writeFeed` writes it. No answer may be kept by anything between and shown again without asking: a court order takes
 *  hold at the next request, and the tag makes asking cheap. */
// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:3a0xv6 — Published: signed editions, pinned by hash and read-only, all the public door reads
// canon:7xc2hd — The public never reaches the working record
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
// canon:rpzs7r — Rebuilding the published record needs nothing
export const openPublic: (
  publicRead: PublicRead,
  target: PublicTarget,
  holds: string | null,
) => Promise<Outcome<PublicAnswer, PublicRefusal, { readonly order?: EntryRef }>> = openPublicImpl;

// ---- the feed's text ----

/** The keys of the words a feed prints: its title and each entry's, by kind; what stands where an order withholds an
 *  entry or a title, the edition whose title it is was deleted, or an entry was taken back; the stake the team declares, its stake in the case's own matter,
 *  and that the latter was never told; and that something later of the case may be missing. */
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type FeedWordKey =
  | "feed.title"
  | "feed.title_withheld"
  | "feed.title_deleted"
  | "feed.stake"
  | "feed.matter_stake"
  | "feed.matter_stake_untold"
  | "feed.later_missing"
  | `entry.${EntryBody["kind"]}`
  | "entry.withheld"
  | "entry.taken_back";

/** A feed's words, a phrase for each key, `{name}` in one filled from the page. The edge gives them, so a kind of entry
 *  without words does not compile. Every phrase may name `{team}`, the display name or, without one, the slug;
 *  `{slug}`; and `{case}`. Each may also name what it speaks of: `feed.title`, `{title}`; a stake's, `{stake}` and
 *  `{since}`; an entry's, `{entry}` and `{date}`; `entry.taken_back`, besides those, `{what}`, the phrase of the entry's
 *  kind, and `{by}` and `{byDate}`, of the entry that took it back; and what an order withholds, or a deletion took
 *  away, `{orderCase}` and `{orderEntry}`, of the order's entry or the deletion's. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type FeedWords = Readonly<Record<FeedWordKey, string>>;

/** The copy's own address is not known, and a feed cannot be written without it. */
export type OriginUnknown = "origin_unknown";

/** Takes a feed's page and its words and returns the Atom document a feed reader takes. An entry's id is the digest of
 *  its signed text and the feed's is `firstEdition`, each as an address of the `ni` scheme (RFC 6920), so that no entry
 *  is shown twice, whatever address the copy moves to, or when an order withholds it. The addresses are links only.
 *  Every text of the page's is written as text, never as markup. Pure: the same page and words give the same bytes. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export const writeFeed: (page: FeedPage, words: FeedWords) => Outcome<string, OriginUnknown> = writeFeedImpl;

// ---- reading another team's pages ----

/** An edition's standing as another team's copy says it. One of an older release doesn't say why an order stamped the
 *  edition, and the stamp then has no `why`. */
export type PulledStanding = Omit<EditionStanding, "stamps"> & {
  readonly stamps: readonly (
    | Exclude<Stamp, { readonly is: "ordered" }>
    | (Omit<Extract<Stamp, { readonly is: "ordered" }>, "why"> &
        Partial<Pick<Extract<Stamp, { readonly is: "ordered" }>, "why">>)
  )[];
};

type PulledListed = Omit<EditionListed, "standing"> & { readonly standing: PulledStanding };
type PulledFiles = Exclude<CasePage["caseFile"], Deleted>;

/** The pages one team's copy, or a directory, takes from another's. A copy of an older release says nothing of what was
 *  taken from an edition beside its stamps (`documentsTaken`, `removed`, `filesDeleted`, a stamp's `why`), nor whether
 *  something later may be missing (`laterMissing`). Its page is read all the same, and what it doesn't say is absent:
 *  untold, which is neither that nothing was taken nor that nothing is missing. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type PulledPage =
  | TeamPage
  | (Omit<CasesPage, "cases"> & {
      readonly cases: readonly (Omit<CasesPage["cases"][number], "standing" | "laterMissing"> & {
        readonly standing: PulledStanding;
        readonly laterMissing?: LaterMissing | null;
      })[];
    })
  | (Omit<CasePage, "edition" | "documentsTaken" | "removed" | "laterMissing" | "editions" | "caseFile"> & {
      readonly edition: Omit<EditionShown, "standing"> & { readonly standing: PulledStanding };
      readonly documentsTaken?: CasePage["documentsTaken"];
      readonly removed?: RemovedFrom | null;
      readonly laterMissing?: LaterMissing | null;
      readonly editions: readonly PulledListed[];
      readonly caseFile: (Omit<PulledFiles, "filesDeleted"> & Partial<Pick<PulledFiles, "filesDeleted">>) | Deleted;
    })
  | (Omit<DocketPage, "laterMissing" | "editions"> & {
      readonly laterMissing?: LaterMissing | null;
      readonly editions: readonly PulledListed[];
    });

/** The page is in a format this package does not read; the detail is what it names, or `null` for none. */
export type PublicFormatUnknown = "public_format_unknown";
/** The page is past `PUBLIC_PAGE_BYTES` or `PUBLIC_PAGE_DEPTH`, or a case's past `PUBLIC_CASE_LIMITS`, which says nothing
 *  else of it. */
export type PublicPageTooLarge = "public_page_too_large";
/** The page is not of its format; the detail is the path of the first field that is not as it must be, or `null` for
 *  the page as a whole. */
export type PublicPageMalformed = "public_page_malformed";
/** The page is of its format, but is another than the one asked for: another kind, another case, another edition, one
 *  answered as the newest where an edition was named or the reverse, or a list from another position; the detail is the path of the field that differs. */
export type PublicPageOther = "public_page_other";

/** What one team's copy, or a directory, asks another's for. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
export type PulledTarget = Extract<PublicTarget, { readonly at: PulledPage["at"] }>;

/** Takes what was asked for and the text another team's copy answered at its `publicDataPath`, and returns that page,
 *  or refuses it. The text is hostile until read, and its size and nesting are judged before anything else. What it
 *  returns is what that copy says, and proves nothing: whoever relies on an entry verifies its signature over its text
 *  (`readDocketEntry`), and on an edition verifies its own over its text, which is only shown here to be of the digest the
 *  page gives, and reads that text by `readCaseDocument`; and shows no name, domain or stake as more than that team's
 *  word. A docket that cannot be read,
 *  or is not the one asked for, is refused, never answered as an empty one. Pure, and never throws. */
// canon:2xm2c4 — The docket travels by pull only; nothing is pushed and Civicsmith sends no email
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export const readPulledPage: <Asked extends PulledTarget>(
  asked: Asked,
  text: string,
) => Outcome<
  Extract<PulledPage, { readonly at: Asked["at"] }>,
  PublicFormatUnknown | PublicPageTooLarge | PublicPageMalformed | PublicPageOther,
  { readonly at: string | null }
> = readPulledPageImpl;

// ---- what leaves addressed to someone ----

/** What anything leaving the copy addressed to someone carries on itself: the digest and size of exactly what was
 *  rendered; its date; its author, credited as they chose; the project's bar, each axis said, or `null` where it
 *  declares none; and, beside these and in no digest, who the team is and what is at stake for it, in this matter
 *  too. */
// canon:0bcsnr — In-band stamp
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export type InBandStamp = {
  readonly format: "civicsmith-stamp/1";
  readonly sha256: Sha256Hex;
  readonly bytes: number;
  readonly date: Instant;
  readonly author: Credit;
  readonly bar: Bar | null;
  readonly identity: TeamIdentity;
  readonly matterStake: Stake | null;
};

/** Takes the handle, the bytes of a rendering without its stamp, its date, its author, the bar, and the stake declared
 *  in the matter, or `null`, and returns the stamp it carries. It is one for every rendering addressed to someone, a
 *  review copy or a letter: what differs between audiences is the act of rendering, which the package that renders
 *  states, and never the case. It holds and sends nothing. What is published to all is addressed to no one and needs
 *  none. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:h4cz3c — Every difference between audiences is a property of the output act, not of the case
// canon:q68aq6 — A second audience costs a new kind of output act and a rendering, never a field on the case
export const stampRendering: (
  publicRead: PublicRead,
  rendering: {
    readonly bytes: Uint8Array;
    readonly date: Instant;
    readonly author: Credit;
    readonly bar: Bar | null;
    readonly matterStake: Stake | null;
  },
) => InBandStamp = stampRenderingImpl;
