// The contract of `intake/fetch`: every request the team's copy makes to an outside host, and what others can check a
// capture by. Whose act a fetch is and what directed it; the pace each host is kept to; one fetch of a public address by
// whatever route reaches it (the publisher, a Drive export, another public route of the same publisher, a web archive);
// a page's parts and its rendering; members' own sign-ins at a source; a fetch in a member's own browser; timestamps,
// archive saves and the team's own signed receipts. Every request to an outside party leaves by the team's own browser,
// `fleet/browser`, since one the main program sends itself names the team.
// It keeps no evidence: it answers bytes and what was observed, and the package that captures them hashes, stores and
// receipts them. Every refusal is a code with what was tried and what could be done next; the words are the edge's.

import type { Browser, BrowserNotice, MemberSecret, Opening, OwnerName, SignInTicket } from "@civicsmith/fleet-browser";
import type { CapturePlan, Fence } from "@civicsmith/found-html-capture";
import type { NS_TEAM } from "@civicsmith/found-signatures";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotAnAdministrator,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Accepted, Branded, Id, Instant, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  AddressVaried,
  CaptureUnseen,
  CopyStated,
  DirectedByNone,
  DirectingAct,
  DirectingActKind,
  Fetch as FetchMade,
  Provenance,
} from "@civicsmith/kernel-provenance";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { fenceOf as fenceOfImpl, readPublicAddress as readPublicAddressImpl } from "./src/address.ts";
import { archiveFolder as archiveFolderImpl, archiveRows as archiveRowsImpl } from "./src/archive.ts";
import {
  attemptsAfter as attemptsAfterImpl,
  fallbackFigures as fallbackFiguresImpl,
  reachabilityOf as reachabilityOfImpl,
} from "./src/attempts.ts";
import {
  armAttestations as armAttestationsImpl,
  attestationsOf as attestationsOfImpl,
  forgetDocument as forgetDocumentImpl,
  keepDocumentPlace as keepDocumentPlaceImpl,
  oweAttestations as oweAttestationsImpl,
  oweDayEndTimestamp as oweDayEndTimestampImpl,
  retryAttestations as retryAttestationsImpl,
  timestampMade as timestampMadeImpl,
  timestampToken as timestampTokenImpl,
} from "./src/attest.ts";
import { keepBrowser as keepBrowserImpl } from "./src/browsers.ts";
import { cutAddress as cutAddressImpl } from "./src/cut.ts";
import {
  archiveSaving as archiveSavingImpl,
  beginOwnBrowserFetch as beginOwnBrowserFetchImpl,
  beginSourceSignIn as beginSourceSignInImpl,
  FETCH_PACKAGE as FETCH_PACKAGEImpl,
  forgetSavedPassword as forgetSavedPasswordImpl,
  giveUpTeamAccount as giveUpTeamAccountImpl,
  hostPaces as hostPacesImpl,
  judgeOwnBrowserAddress as judgeOwnBrowserAddressImpl,
  mendSourceSignIns as mendSourceSignInsImpl,
  requestArchiveSave as requestArchiveSaveImpl,
  requestTimestamp as requestTimestampImpl,
  setArchiveSaving as setArchiveSavingImpl,
  setHostAppetite as setHostAppetiteImpl,
  sourceLogins as sourceLoginsImpl,
  withdrawSourceLogin as withdrawSourceLoginImpl,
} from "./src/declare.ts";
import { readDriveAddress as readDriveAddressImpl } from "./src/drive.ts";
import { fetchAddress as fetchAddressImpl, registerOtherRoutes as registerOtherRoutesImpl } from "./src/fetching.ts";
import { OWN_BROWSER_COSTS as OWN_BROWSER_COSTSImpl, takeHandOver as takeHandOverImpl } from "./src/hand-over.ts";
import {
  judgeOrder as judgeOrderImpl,
  registerMandateReader as registerMandateReaderImpl,
  registerUnattendedGate as registerUnattendedGateImpl,
} from "./src/order.ts";
import {
  APPETITE_MOST as APPETITE_MOSTImpl,
  askHost as askHostImpl,
  stateAppetite as stateAppetiteImpl,
} from "./src/pace.ts";
import { FETCH_READINGS as FETCH_READINGSImpl } from "./src/readings.ts";
import { renderPage as renderPageImpl } from "./src/render.ts";
import { addressVaried as addressVariedImpl } from "./src/series.ts";
import { callService as callServiceImpl, declareService as declareServiceImpl } from "./src/services.ts";
import {
  browserOwner as browserOwnerImpl,
  closeSourceSignIn as closeSourceSignInImpl,
  forgetMemberSignIns as forgetMemberSignInsImpl,
  joinSourceSignIn as joinSourceSignInImpl,
  openSourceSignIn as openSourceSignInImpl,
} from "./src/sign-ins.ts";
import {
  parseStatementKind as parseStatementKindImpl,
  signStatement as signStatementImpl,
  TEAM_NAMESPACE as TEAM_NAMESPACEImpl,
  teamKeys as teamKeysImpl,
} from "./src/signing.ts";
import { startFetch as startFetchImpl } from "./src/start.ts";
import { fetchPart as fetchPartImpl, openVisit as openVisitImpl } from "./src/visits.ts";

// ---- what fetch is given ----

/** The address of a timestamp authority, one of `found/signatures`' `TSA_ENDPOINTS` and no other, never a caller's. It
 *  is the one kind of address asked over http, which is all most authorities offer. Only this package asks one: it is
 *  sent a digest and nothing of the member or the document, no document is ever taken from it, and what it answers is a
 *  signed token checked against that digest, so a connection someone altered can only fail. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type TimestampAddress = Branded<string, "TimestampAddress">;

/** One request as it goes out: its address, a method, its headers and its body (`null` for none). */
export type OutgoingRequest = {
  readonly address: PublicAddress | TimestampAddress;
  readonly method: "GET" | "POST";
  readonly headers: readonly Header[];
  readonly body: Uint8Array | null;
};

/** A header, by name (lower case) and value. */
export type Header = { readonly name: string; readonly value: string };

/** What came back: the status, the headers in the order received, and the body in pieces (`null` for none), with any
 *  compression the transfer used already undone. */
export interface IncomingAnswer {
  readonly status: number;
  readonly headers: readonly Header[];
  readonly body: AsyncIterable<Uint8Array> | null;
}

/** What came of a request over the main program's own network that got no answer: the host could not be reached; no
 *  answer began in the time allowed; or the platform allows this invocation no further request, and nothing was
 *  sent. */
export type Unanswered = { readonly unanswered: "unreachable" | "no_answer" | RequestsSpent };

/** The main program's own network, given by the composition root to this package alone, which asks over it the team's
 *  own hosts and no one else's, since each request carries the team's name. It sends one request and answers what came
 *  back, waiting for the answer to begin no longer than the milliseconds given; it follows no redirect, and adds no
 *  header that tells of a browser or a member. */
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type Network = (request: OutgoingRequest, answerWithinMs: number) => Promise<IncomingAnswer | Unanswered>;

/** Answers whether that member is an active member of the team now, or `null` when it cannot tell, which refuses. Given
 *  by the composition root from `kernel/authority`, read at each fetch and never kept. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type ActiveMemberReader = (member: Actor) => boolean | null;

/** Answers whether that member is active and holds the contribute capability now, whoever is calling, or `null` when it
 *  cannot tell, which refuses. `ContributeReader` answers for a session alone; this one is asked where the assistant
 *  would use its member's sign-in to an account of the team's. Given by the composition root from `kernel/authority`,
 *  read at each fetch and never kept. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export type MemberContributesReader = (member: Actor) => boolean | null;

/** Answers the hosts that are the team's own: each a host's name, or a name beginning with a dot for every host under
 *  it. The address members reach Civicsmith at, its workers' and the team's own domain are among them. `null` when it
 *  cannot tell, which refuses every fetch. Given by the composition root and read at each fetch. */
export type OwnHostsReader = () => readonly string[] | null;

/** The team's own figures, as bound from outside: how many requests a minute it is willing to send one host, and when
 *  the archive fallback is due (after so many failures in a row, or after fewer once the first is so many days old). A
 *  value absent, or not a positive number, or an appetite over `APPETITE_MOST`, is ignored and its default holds: 12 a
 *  minute; 3 failures, or 2 with the first 14 days old. */
// canon:9ycse2 — The governor's figures
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export type FetchSettings = {
  readonly appetitePerMinute?: unknown;
  readonly fallbackAfterFailures?: unknown;
  readonly fallbackAfterFewerFailures?: unknown;
  readonly fallbackAfterDays?: unknown;
};

/** What fetch is given at startup: its store handle; its holds on ops and the scheduler; provenance's handle, whose
 *  receipts say what the system took in; the readers of the contribute capability, of active members and of whether one
 *  contributes, of the team's own hosts and of the locale its jurisdiction names (`null` for none); the team's own
 *  browser, by which every request to an outside party leaves, and which in a copy that has none answers so; the main
 *  program's own network, for the team's own hosts alone; the team's signing key as bound from outside (an Ed25519
 *  private key), absent where none is set; the team's settings; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type FetchStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly provenance: Provenance;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly memberContributes: MemberContributesReader;
  readonly ownHosts: OwnHostsReader;
  readonly locale: () => string | null;
  readonly browser: Browser;
  readonly ownNetwork: Network;
  readonly signingKey: unknown;
  readonly settings: FetchSettings;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

// ---- binding ----

/** What fetch declares to the store, to ops and to the scheduler: its name, the corpus, its tables, no id kind, and its
 *  dependencies. The tables that keep each host's pace, whose browser is whose and what of one is still to be
 *  destroyed, the team's setting for archive saves, the public keys it signed with and the last numbers given to an
 *  attempt and to an asking for an attestation are exempt from purge, so that a purge leaves no member's browser that
 *  nobody could destroy, never turns the saves on again, leaves what was signed to be checked, and has no number given
 *  twice; those last numbers leave for administrators only, so that a team's copy put back gives none of them again. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:pn1b6y — A cool-off survives a purge of the record
export const FETCH_PACKAGE: PackageDeclaration<CorpusScope> = FETCH_PACKAGEImpl;

/** What fetch's exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FETCH_READINGS: OwnerReadings = FETCH_READINGSImpl;

/** Fetch's handle, given by the composition root to the packages that fetch or attest. */
export type Fetching = Branded<object, "Fetching">;

/** One of fetch's consumers could not be registered; the detail carries the scheduler's code. */
export type ConsumerUnregistered = "consumer_unregistered";

/** Takes what fetch is given; provides every op below; registers the consumers `attest-captures`, which asks for what
 *  `oweAttestations` recorded as owed, and `forget-sign-ins`, which destroys what is to be destroyed of a member's
 *  browser, trying until that is confirmed; and returns the handle, or refuses. A signing key that cannot be read is no
 *  key. Called once by the composition root, at startup.
 *
 *  The first wakes when the next asking may be made: past a retry's delay or a host's hold, and never for what only
 *  waits for a signing key, which a start with a key finds. Where more is due than one batch, what has waited longest
 *  goes first, and what has waited alike, as the timestamps of a day's end have, in the order of its digest, so that no
 *  authority's numbering tells which came in first: fetch cannot see what objective a capture serves, so it claims no
 *  other order. The second finds by itself, at every wake asked of it, that a member is no longer active, and destroys
 *  their browser. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startFetch: (
  start: FetchStart,
) => Outcome<Fetching, ConsumerUnregistered | OpNotOwned | OpNameTaken, { readonly schedulerCode?: string }> =
  startFetchImpl;

// ---- addresses ----

/** An address that may be fetched, judged by its text: https or http, whichever it was given in saying nothing of how it
 *  is asked (`fetchAddress`), with no user name or password, and a host's name of two labels or more that is no number and
 *  does not end in a name kept for private or special use: `localhost`, `local`, `internal`, `intranet`, `private`,
 *  `lan`, `home`, `home.arpa`, `corp`, `test`, `invalid` or `onion`. Its scheme and host are lower case, a dot that
 *  ends the host is dropped, so that one host has one name everywhere here, the `.` and `..` segments of its path are
 *  resolved, as every reader of an address resolves them, so that what an act is asked of is what is fetched, its
 *  fragment is dropped, and the rest is as given. What the name resolves to is not judged here: the browser judges it
 *  as it connects (`PrivateAddress`). Made by `readPublicAddress`. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type PublicAddress = Branded<string, "PublicAddress">;

/** The value is not text that spells an address. */
export type AddressMalformed = "address_malformed";
/** The address is neither https nor http; or it is http, or leads to http, where https alone will do: signed in, since
 *  nothing a source knows a member by crosses a connection that is not protected, and to a declared service. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type AddressNotHttps = "address_not_https";
/** The address names no public host, or carries a user name or a password. */
export type AddressNotPublic = "address_not_public";
/** The host's name leads to an address that is not on the public internet. It is found as the browser connects, for
 *  each connection anew, so no judgment made before says it. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type PrivateAddress = "private_address";

/** Why a value is no public address. */
export type AddressCode = AddressMalformed | AddressNotHttps | AddressNotPublic;

/** Takes a value from outside and returns it as a public address, or refuses it. Pure: it asks no one. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const readPublicAddress: (value: unknown) => Outcome<PublicAddress, AddressCode> = readPublicAddressImpl;

/** Takes fetch's handle and returns the fence `found/html-capture` asks of each part a page names: whether the address
 *  is public and none of the team's own hosts. While those hosts cannot be read it passes none. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const fenceOf: (fetching: Fetching) => Fence = fenceOfImpl;

/** What a Google Drive address is. `document`, `spreadsheet` and `presentation` are fetched as the OpenDocument export
 *  named; `file`, whose address does not say its kind, is asked for as it was uploaded; `published` is an ordinary
 *  page. `folder` is a list, and `unknown` a form not known here: neither is a document. */
// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
export type DriveAddress =
  | {
      readonly shape: "document" | "spreadsheet" | "presentation";
      readonly export: PublicAddress;
      readonly format: "odt" | "ods" | "odp";
    }
  | { readonly shape: "file"; readonly download: PublicAddress }
  | { readonly shape: "published" | "folder" | "unknown" };

/** Takes a public address and returns what it is on Google Drive, or `null` when it is on none of Drive's hosts. The
 *  address to fetch is made here from the link alone. Pure. */
// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
export const readDriveAddress: (address: PublicAddress) => DriveAddress | null = readDriveAddressImpl;

/** Takes an address that was found and one that is asked for, and returns how the second was made from the first, for a
 *  receipt to say; or `null` where they are the same, or differ in anything but a date or a number of at most 4 figures.
 *  The scheme, the host and the port are the same. One number is changed, or one date: in as many places as it stands
 *  in, its month and day with its year or without, by the month's English name or in figures, and always written as it
 *  was. Two years that name one budget are one date; two numbers never are, but where they are written just as a date
 *  is: nothing in an address tells number 7 of 2025 from July 2025. Pure. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const addressVaried: (found: PublicAddress, asked: PublicAddress) => AddressVaried | null = addressVariedImpl;

// ---- whose act a fetch is, and what directed it ----

/** What an act that directs fetches authorizes, as the package that keeps it answers now: the member it is done for;
 *  whether it names that address, asked of the address itself and again of each address a redirect leads to; whether it
 *  only finishes what a member asked for in their own session, which a pause of unattended fetching does not stop (so
 *  it is `true` of another team's case being brought in, and `false` of a watch on its docket, both of the kind
 *  `import`); and
 *  whether that member directed the run to use their sign-in at that place. An address an assistant's run asks for is
 *  covered only where the run's owner found it word for word in what the system fetched during the run, or in a document
 *  of the record that the run read and that is not confidential.
 *
 *  `covers` is asked of an address in both its schemes, and either answer will do, since which of the two a site offers
 *  says nothing of what the act named. Where the fetch is signed in, an address a redirect leads to is given without its
 *  query, which may hold the session's own key, unless it is the very address asked for.
 *
 *  `variedFrom` is asked of a run alone, about an address it does not cover, in both schemes too: it answers the address
 *  so found that this one was made from, within the few such tries a run has, else `null`. Fetch compares the two
 *  itself (`addressVaried`) and refuses the address where more than a date or a short number was changed.
 *
 *  `directsLogin` is asked of a run alone, at every order it is given for and before its member's page opens the place
 *  for it. It answers `true` only where the run's own member, in a session of theirs that is live at this instant, told
 *  the assistant to use that very sign-in in this run: the words were the member's, and no page or document's. Once
 *  that session has ended, or the direction was carried out, it answers `false`, so nothing is ever fetched signed in
 *  for a member who is away. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:q9qeww — Fetching follows from the research being a person's
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export type Mandate = {
  readonly member: Actor;
  readonly covers: (address: PublicAddress, reached: "asked" | "by_redirect") => boolean;
  readonly variedFrom?: (address: PublicAddress, reached: "asked" | "by_redirect") => PublicAddress | null;
  readonly finishes: boolean;
  readonly directsLogin: (place: SourcePlace) => boolean;
};

/** Takes the call's context and an act's id, and answers what the act authorizes; or `null` when it is not held, the
 *  call may not see it, or it is not in force (unratified, paused, closed, over). Read at each fetch. */
export type MandateReader = (ctx: CallContext, act: Id<string>) => Mandate | null;

/** A reader is already registered for acts of that kind. */
export type MandateReaderRegistered = "mandate_reader_registered";

/** Takes fetch's handle, a kind of directing act and the reader the package that keeps such acts offers, and registers
 *  it; there is one for each kind. Until a kind has one, no act of it directs a fetch. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
export const registerMandateReader: (
  fetching: Fetching,
  kind: DirectingActKind,
  reader: MandateReader,
) => Outcome<true, MandateReaderRegistered> = registerMandateReaderImpl;

/** Answers whether unattended fetching may run now: `false` while an administrator has paused it, `null` when that
 *  cannot be told, which stops it too. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type UnattendedGate = () => boolean | null;

/** A gate is already registered. */
export type UnattendedGateRegistered = "unattended_gate_registered";

/** Takes fetch's handle and the gate, and registers it; there is one, filled by the package that keeps the pause. It is
 *  asked at every fetch made in the scheduler's call, save one that finishes what a member asked for. Until it is
 *  registered those fetches are refused. */
// canon:4ser98 — Unattended fetching can be paused, and the due slate exported to run by hand
export const registerUnattendedGate: (
  fetching: Fetching,
  gate: UnattendedGate,
) => Outcome<true, UnattendedGateRegistered> = registerUnattendedGateImpl;

/** Takes fetch's handle and the context of a member's own call, and keeps the identification that member's browser
 *  presented, with the hints it sent beside it, in place of what was kept before, for the fetches later made for them
 *  when they are not there. A package calls it where a member's act creates or takes over standing intent, before that
 *  act's own transaction: it commits by itself, so it is not called inside a transaction. Fetch keeps it itself at each
 *  of its authored ops and at each fetch made in a member's own call, never at a look. A browser that presents none is
 *  kept as presenting none. A context of any other class, or of a member who is away, keeps nothing. No item answers
 *  what is kept. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export const keepBrowser: (fetching: Fetching, ctx: CallContext) => void = keepBrowserImpl;

/** Where a member is signed in: the source's site, by its host's name alone, and whose account it is, their own or one
 *  of the team's. Each member signs in to the team's for themselves, and no place is anybody's but the member's who
 *  signed in there. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SourcePlace = { readonly site: string; readonly whose: "own" | "team" };

/** How a fetch is signed in: the place, and what opens it. In a member's own call that is the secret their page holds
 *  (`memberSecret` of `fleet/browser`), with what they were shown that the source charges, `null` where it states no
 *  charge: fetch opens the place for this one call and closes it when the call's work ends, or its body does. In the
 *  assistant's it is the opening `openSourceSignIn` gave for its run. Neither is ever kept, logged or answered here. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SignIn =
  | { readonly place: SourcePlace; readonly secret: MemberSecret; readonly chargeShown: string | null }
  | { readonly place: SourcePlace; readonly opening: Opening };

/** What is to be fetched, and by what right. With no directing act, the address is one the member named in this very
 *  call. A fetch is signed in only in a member's own call, under no act or under a request of that same member's; or in
 *  the assistant's, under its own run, at the place its member directed it to use (`Mandate.directsLogin`), and then
 *  only where that place states no charge. An address signed in to is fetched over https alone. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type Order = {
  readonly address: PublicAddress;
  readonly directedBy: DirectingAct | DirectedByNone;
  readonly signIn: SignIn | null;
};

/** The call may direct no such fetch: a stranger's or the operator's; an assistant's, save under the act that is its
 *  own run; the scheduler's with no act; one made for a member who is away; or a fetch signed in that is the
 *  scheduler's, is under a sweep, something followed or an import, is a member's under a run, is under another member's request,
 *  or is opened by what is the other class's to open it by. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type FetchNotCallers = "fetch_not_callers";
/** No act of that id, in force and seen by the call, directs a fetch; the cases are not told apart. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type ActNotInForce = "act_not_in_force";
/** The act does not name that address; or it is a run's, made from an address it found by changing more than a date or a
 *  short number. */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export type AddressNotCovered = "address_not_covered";
/** Unattended fetching is paused, or whether it is cannot be told. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type UnattendedPaused = "unattended_paused";
/** The member the fetch is for is not an active member, or that cannot be told. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type MemberGone = "member_gone";
/** The member's browser has never been read, so there is nothing true to present as. It is read at the next of their
 *  acts that `keepBrowser` names: capturing an address, an authored op here, or creating or taking over standing
 *  intent. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type BrowserUnread = "browser_unread";
/** The address, or one a redirect leads to, is one of the team's own hosts, or those cannot be read. */
export type OwnHost = "own_host";
/** The account is the team's, and the caller, or the member the assistant's run is for, does not hold contribute. */
export type LoginAbsent = "login_absent";
/** The place is another host's, and what is remembered there is an answer to the browser's own sign-in box or a key,
 *  which goes to its one host alone. A sign-in made on a page is never refused so: the source's own cookies say where
 *  they are sent. */
export type LoginOtherHost = "login_other_host";
/** Nothing is remembered at the place for the member, or it is to be forgotten: they sign in there first. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type NotRemembered = "not_remembered";
/** What is remembered was sealed with another secret of the member's: their Civicsmith password was changed, or set
 *  anew, since. `mendSourceSignIns` with the earlier one mends it; without it the member forgets the place and signs in
 *  again. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SecretOther = "secret_other";
/** The opening ended, or is not of this run, this member and this place: the assistant asks the member's page for
 *  another. A member's own opening may end so too, where the place is forgotten while it is used. */
export type OpeningOver = "opening_over";
/** The source charges, and the member was not shown the charge the place states. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export type ChargeUnshown = "charge_unshown";
/** The fetch is the assistant's, and its member has not directed it to use that sign-in, or their session has ended.
 *  The assistant may ask them. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type LoginNotDirected = "login_not_directed";
/** The fetch is the assistant's, and the place states a charge: only its member makes this one, in a call of their own,
 *  with the charge shown to them. The assistant may offer them the step. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export type ChargeMembersAct = "charge_members_act";

/** Why a fetch is not made at all, or, where an opening ended or a sign-in was forgotten while it was used, no further:
 *  the answer's `source` says whether anything was asked by then (`SaysAsked`). */
export type OrderCode =
  | FetchNotCallers
  | ActNotInForce
  | AddressNotCovered
  | UnattendedPaused
  | MemberGone
  | BrowserUnread
  | OwnHost
  | LoginAbsent
  | LoginOtherHost
  | NotRemembered
  | SecretOther
  | OpeningOver
  | ChargeUnshown
  | LoginNotDirected
  | ChargeMembersAct;

// ---- the team's browser not answering ----

/** The team's browser, by which every request to an outside party leaves, could not carry this one. It is a fact about
 *  the team's copy and never about the source, which may have been asked where the browser stopped at its work. Nothing
 *  is sent another way, since that would name the team. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type BrowserDown = "browser_down";
/** As much is under way in the team's browser as it does at once. This request was not sent, though one before it in the
 *  same fetch may have been (`SaysAsked`); `until` says when to ask again. */
export type BrowserFull = "browser_full";

/** What is wrong with the browser. `absent` and `not_installed` last until somebody sets it up; `other_build` until the
 *  two are of one release again; the others may be over at the next asking. */
export type BrowserFault =
  /** The copy has none. */
  | "absent"
  /** It lacks a setting. */
  | "not_installed"
  /** It answered as no browser of this release does. */
  | "other_build"
  /** It could not be asked. */
  | "unreachable"
  /** Its container did not start in time. */
  | "not_started"
  /** Its container stopped at its work, or a request of its was not ruled on in time. */
  | "stopped";

/** Why the browser carried nothing. An op here answers the fault as `browser` and the instant as `askAgain`, the names
 *  under which `kernel/ops` passes them on to the member who called. */
export type BrowserRefusal =
  Refused<BrowserDown, { readonly fault: BrowserFault }> | Refused<BrowserFull, { readonly until: Instant }>;

// ---- the pace of a host ----

/** A host that refused is left alone until the instant given. Only too many requests, a forbidding and an
 *  unavailability count as such a refusal; no other outcome changes a host's pace. */
// canon:gmxz18 — A refusal starts a cool-off that lengthens with each consecutive refusal, up to a cap
// canon:spy7an — Any other outcome is not a capacity signal and changes nothing in the governor
// canon:h5w9ba — Cool-off
export type CoolingOff = "cooling_off";
/** The team's own allowance for the host is spent until the instant given. */
// canon:kaesh3 — Appetite
export type AllowanceSpent = "allowance_spent";

/** What a request to a host would be answered now: admitted, after a gap of at most 8,000 milliseconds; or held, with
 *  why and until when. A longer gap is a hold. */
export type HostAnswer =
  | { readonly admitted: true; readonly waitMs: number }
  | { readonly admitted: false; readonly why: CoolingOff | AllowanceSpent; readonly until: Instant };

/** Takes fetch's handle and an address, and returns what a request to its host would be answered at this instant,
 *  having written, spent and counted nothing. The jittered gap after a request is drawn when that request is admitted,
 *  so asking and then fetching at the same instant answer alike. */
// canon:z6eks0 — An admission may be asked without booking
// canon:fze6hd — The gap between admitted fetches is jittered, never fixed
export const askHost: (fetching: Fetching, address: PublicAddress) => HostAnswer = askHostImpl;

/** The most requests a minute that documents, pages, archives and timestamps are asked of one host at: 60. No setting
 *  of the founder's, the operator's, the team's or a part's goes over it. A service declared on the same host may be
 *  allowed more, and what `fetchAddress` asks of that host still keeps to this. */
// canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
export const APPETITE_MOST: 60 = APPETITE_MOSTImpl;

/** The figure is not a number above zero; or, but for a service's, it is over `APPETITE_MOST`. */
export type AppetiteMalformed = "appetite_malformed";

/** Takes fetch's handle, a host's name and a number of requests a minute, and states it as that host's appetite, for
 *  the part of the system that knows the party. It stands above the team's figure for every host and below the one the
 *  founder or the operator set for this one, and is stated afresh at each start. This package states the web archive's,
 *  24. */
// canon:cwk1n8 — The governor names no host
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const stateAppetite: (
  fetching: Fetching,
  host: string,
  perMinute: number,
) => Outcome<true, HostMalformed | AppetiteMalformed> = stateAppetiteImpl;

/** Whose figure a host's appetite is: the founder's or the operator's for that host, whichever was set last; a part's
 *  that knows the party; the team's for every host; or the default. */
// canon:9ycse2 — The governor's figures
// canon:tw15x6 — Administrators do not run the copy
export type AppetiteSource = "founder" | "operator" | "part" | "team" | "default";

/** One host as members see it: its name, its appetite and whose figure that is, and, while it is held, until when and
 *  which kind of refusal began it. It counts no request and names no address, no member and no act. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export type HostPace = {
  readonly host: string;
  readonly perMinute: number;
  readonly from: AppetiteSource;
  readonly held: { readonly until: Instant; readonly after: "too_many" | "forbidden" | "unavailable" } | null;
};

/** Takes nothing, and answers the hosts held now and those the founder or the operator set a figure for, by name.
 *  Admitted to every member's session and to the operator. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
// canon:gs8532 — That a host is being held is shown in place: the capture is paced, not broken
export const hostPaces: Op<Record<never, never>, readonly HostPace[], ArgumentsMalformed, "look"> = hostPacesImpl;

/** The session is not the founder's. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export type NotTheFounder = "not_the_founder";

/** Takes a host and a number of requests a minute, or `null` to go back to the figure that would hold without it, and
 *  answers the host's pace. A cool-off in force stands. Admitted to the founder's session and to the operator. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
// canon:tw15x6 — Administrators do not run the copy
// canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
export const setHostAppetite: Op<
  { readonly host: string; readonly perMinute: number | null },
  HostPace,
  ArgumentsMalformed | NotTheFounder | HostMalformed | AppetiteMalformed,
  "authored"
> = setHostAppetiteImpl;

// ---- what a source answered ----

/** Why a source refused, read from the status and headers of its answer and never guessed from the words of a page. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export type SourceReason =
  /** It asks for a login. */
  | "login"
  /** It asks for a payment. */
  | "fee"
  /** It refuses automated readers, or forbids without saying why, which is how most sources say so. */
  | "forbidden"
  /** It has had too many requests. */
  | "too_many"
  /** It is unavailable for now. */
  | "unavailable"
  /** It holds nothing at the address, or no longer does. */
  | "not_found"
  /** It may not serve the document for a legal reason. */
  | "legal"
  /** Another refusal; the status is beside it. */
  | "other";

/** What stopped an answer from being one. */
export type FailureReason =
  /** The host could not be reached, or its connection failed. */
  | "unreachable"
  /** No answer began within the time allowed. */
  | "no_answer"
  /** The source answered that it failed. */
  | "source_error"
  /** The answer held no bytes. */
  | "empty";

/** One redirect followed: from where, to where, and the status that sent it. */
export type Redirect = { readonly from: PublicAddress; readonly to: PublicAddress; readonly status: number };

/** What was observed of an answer: the address asked for, as the order or the route names it; the headers sent, but for
 *  a sign-in's and the member's browser identification and its hints, of which only whether one was presented is told;
 *  each redirect followed; the address the bytes came from and its host; whether the connection was unprotected; the
 *  status and the headers, in the order received, but for any that sets a cookie or repeats a sign-in; the media type
 *  stated, if any; the sizes the source stated, never used as a check; and the instant the request went out.
 *
 *  `unprotected` is `true` where the bytes, or any redirect that led to them, came over http: anyone between the source
 *  and the system could have changed them unseen, or led the fetch elsewhere. What was captured so is graded no higher
 *  than an archive's copy, and says so.
 *
 *  No address in it carries a login, nor does any in a refusal or an `Attempt`: a user name and password are taken out,
 *  and, where the fetch was signed in, so is the query of every address a redirect led to, since a source may put the
 *  session's own key there. What a source writes into the bytes it serves signed in is not looked for: they may hold
 *  such a key, and are judged before anyone outside is shown them. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type Observed = {
  readonly requested: PublicAddress;
  readonly sent: readonly Header[];
  readonly presented: boolean;
  readonly redirects: readonly Redirect[];
  readonly servedFrom: PublicAddress;
  readonly servedBy: string;
  readonly unprotected: boolean;
  readonly status: number;
  readonly headers: readonly Header[];
  readonly mediaType: string | null;
  readonly statedBytes: number | null;
  readonly at: Instant;
};

/** What a source gave to ask later whether its answer has changed: its entity tag and its modification date, as
 *  sent. */
export type Validators = { readonly etag: string | null; readonly lastModified: string | null };

/** The body is larger than the bound given, as the source stated or as it arrived; no more of it is read. `OverLimit`
 *  goes with it. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type BodyTooLarge = "body_too_large";
/** What is told of a body over its bound: the size the source stated, `null` where it stated none or one the body went
 *  past; and the bound, both in bytes. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type OverLimit = { readonly statedBytes: number | null; readonly limitBytes: number };
/** The body ended before the source had finished it. */
export type BodyInterrupted = "body_interrupted";

/** A body as it arrives, never held whole here. `begins` is the offset of its first byte in the whole. `next` returns
 *  the next piece, or `null` at the end, and refuses once and for all when the body breaks off or passes its bound, or
 *  the team's browser stops before its end, which says nothing of the source. `stop` drops the rest. A caller reads to
 *  the end or stops it. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export interface Body {
  readonly begins: number;
  next(): Promise<
    | Accepted<Uint8Array | null>
    | Refused<BodyTooLarge, OverLimit>
    | Refused<BodyInterrupted>
    | Refused<BrowserDown, { readonly fault: BrowserFault }>
  >;
  stop(): Promise<void>;
}

// ---- whether the source was asked ----

/** Whether the source was asked anything in this call, by any route, redirect or scheme, whatever the call then came
 *  to. `yes`: a host answered, or took the request and gave no answer. `perhaps`: a request was let go, and it can't be
 *  told whether it arrived. `no`: none was let go to the source; `archive` then says whether a web archive was, or may
 *  have been, asked in its place, which is not the source unless the order's own address is the archive's. `host` and
 *  `at` are of the first request known to have been asked, else of the first that may have been: the host's name alone,
 *  never an address, and when it was let go. It is noted as each request goes, and never read from a refusal's code. A
 *  call that gives no answer, cut off or thrown, says nothing: its caller takes it as `perhaps`, but for a rendering of
 *  a page that an archive served in the source's place, which asks that archive alone (`renderPage`). */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type SourceAsked =
  | { readonly asked: "yes" | "perhaps"; readonly host: string; readonly at: Instant }
  | { readonly asked: "no"; readonly archive: boolean };

/** What every answer of a fetch, a visit's opening, a part or a rendering says beside what it brought or why it brought
 *  nothing. A body still to be read changes nothing of it: whoever served one was asked already. */
export type SaysAsked = { readonly source: SourceAsked };

// ---- a fetch ----

/** Served by the publisher at the document's own address, or where its redirects ended. */
// canon:6hst3j — The team captures directly from the publisher wherever it can; a web archive is a backup
export type FromPublisher = { readonly route: "publisher" };
/** Served by the publisher through another public route to the same record, such as its open-data interface. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export type FromOtherRoute = { readonly route: "other_route"; readonly address: PublicAddress };
/** Served by Google Drive: the OpenDocument export it made of the document as it was asked, or, for a file it did not
 *  convert, the file as uploaded (`format` `null`). */
// canon:s8x8sk — A Google Drive link keeps the link as the address, and the capture is the OpenDocument export with its hop recorded
// canon:8qphvx — A Drive export keeps capture grade B, and its conversion step's cap is undetermined until calibrated
export type FromDrive = {
  readonly route: "drive";
  readonly address: PublicAddress;
  readonly format: "odt" | "ods" | "odp" | null;
};
/** Served by a web archive: which one, the address it says it copied and when, the status it recorded, and its digest
 *  as its own claim. Everything here is the archive's statement, with nothing signed. The bytes are asked for as the
 *  archive took them in, without what it adds to show them. An address that is itself an archived copy's is answered so
 *  too. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
// canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
// canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
export type FromArchive = {
  readonly route: "archive";
  readonly archive: string;
  readonly original: string;
  readonly archivedAt: Instant;
  readonly status: number | null;
  readonly claimedDigest: string | null;
};

/** The route the bytes came by. */
export type Through = FromPublisher | FromOtherRoute | FromDrive | FromArchive;

/** Leave to take up the parts of one page on the admission already given for it, for ten minutes. A plain value, good
 *  only for the page and the member it was given for. */
// canon:y0zxhv — How a fetch is admitted
export type Visit = Branded<string, "Visit">;

/** Bytes were served: the route; what was observed; how the fetch was made, as provenance records it; the body, to be
 *  read by the caller, who hashes it; the source's validators; and the page's visit. */
// canon:nb25g1 — A self-recorded hash proves integrity since capture, not origin
// canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
export type Served = {
  readonly answer: "served";
  readonly through: Through;
  readonly observed: Observed;
  readonly made: FetchMade;
  readonly body: Body;
  readonly validators: Validators;
  readonly visit: Visit;
};

/** The source answered that what it holds is what the validators given describe. It served no bytes. */
export type Unchanged = { readonly answer: "unchanged"; readonly observed: Observed; readonly made: FetchMade };

/** The host is held or the team's allowance for it is spent: a fact about the team's copy, never about the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:q547cn — A refused or cooling host is answered to the caller at once, with how long to wait
export type HostHeld = "host_held";
/** The source refused, or holds nothing there. */
// canon:jdn93k — A refusal by a source is recorded as a refusal
export type SourceRefused = "source_refused";
/** The source did not answer, or not with a document. */
export type SourceFailed = "source_failed";
/** A redirect, or a rendered page's own move, led where the fetch does not go: to an address that is not public, by its
 *  text or by what its host's name leads to; to http, signed in; to one of the team's own hosts; to one the directing
 *  act does not cover; or on past ten redirects. The target is given, as `Observed` keeps addresses, and was not asked;
 *  it is `null` where a page signed in to led to http, which the browser stops without saying where. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export type RedirectRefused = "redirect_refused";
/** The address is a Drive folder, or of a form on Drive not known here. */
export type DriveNotADocument = "drive_not_a_document";
/** Drive answered with its own page in place of the document. */
// canon:dy96k0 — A Drive shell, the page and not the export, is refused by name
export type DriveShell = "drive_shell";
/** The platform allows this invocation no further request over the main program's own network, which only a service of
 *  the team's own is asked over; the same request may be made in a later one. */
export type RequestsSpent = "requests_spent";
/** The source asks the member to sign in again: it no longer knows the browser kept for them, or led the document to a
 *  page that asks for a password. Nothing was filled in and no other sign-in tried. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SignInAsked = "sign_in_asked";

/** Why a fetch brought no bytes, with what each case can say. */
export type FetchRefusal =
  | Refused<OrderCode | DriveNotADocument | DriveShell | PrivateAddress | SignInAsked>
  | BrowserRefusal
  | Refused<BodyTooLarge, OverLimit>
  | Refused<HostHeld, { readonly host: string; readonly why: CoolingOff | AllowanceSpent; readonly until: Instant }>
  | Refused<
      SourceRefused,
      {
        readonly reason: SourceReason;
        readonly status: number;
        readonly signedIn: boolean;
        /** Whether signing in to the source could answer the refusal, as it could any 401. It does not say whether
         *  anyone has. A page served in the document's place that asks for a password is no refusal here: whoever reads
         *  it tells it (`asksPassword` of `found/html-capture`, or `Rendered`), and signing in answers it alike. */
        readonly takesLogin: boolean;
        readonly until: Instant | null;
        /** Whether the refusal came over an unprotected connection, as `Observed` has it, so that anyone on the way
         *  could have made it in the source's name. */
        readonly unprotected: boolean;
      }
    >
  | Refused<SourceFailed, { readonly reason: FailureReason; readonly status: number | null }>
  | Refused<
      RedirectRefused,
      {
        readonly target: string | null;
        readonly why: AddressCode | PrivateAddress | OwnHost | AddressNotCovered | "too_many";
      }
    >;

/** One route this fetch tried, and how it came out: a refusal's code, or `nothing_held` for an archive with no usable
 *  copy. It speaks of this fetch alone, never of what was tried before or for anyone else. */
export type Tried = {
  readonly route: Through["route"];
  readonly outcome: FetchRefusal["code"] | "nothing_held";
  readonly at: Instant;
};

/** What could be done next to get the document, in the order that asks least of the member; but where a login is what
 *  the source asks for, signing in to it comes before the member's own browser, since what the system captures itself
 *  is the stronger evidence. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export type NextStep =
  /** Wait: the host may be asked again from the instant given. */
  | { readonly step: "wait"; readonly until: Instant }
  /** Sign in to the source on its own page (`beginSourceSignIn`), or use a place `sourceLogins` answers this member.
   *  The assistant offers it, never signs in, and uses a place only as the member then directs. */
  | { readonly step: "sign_in" }
  /** Fetch it in the member's own browser. */
  | { readonly step: "own_browser" }
  /** Upload a copy the member obtained. */
  | { readonly step: "upload" }
  /** Send the body a records request. */
  | { readonly step: "records_request" };

/** What accompanies every fetch that brought no bytes: each route tried, in order, and the steps left. An address or an
 *  order refused before anything was sent has none tried; the steps are empty where none would help. Under the
 *  assistant's class it is the same, so that every provider's assistant is told of a refusal, and may offer what comes
 *  next, alike. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
export type Explained = { readonly tried: readonly Tried[]; readonly next: readonly NextStep[] };

/** How a fetch is bounded. `routes`: `publisher` asks the document's own address only (its Drive export or file for a
 *  Drive link); `any` goes on, when that fails, to what needs no one: the publisher's other public routes, then a web
 *  archive once the fallback is due. `archive` says that instead of the count kept here, which is of every asking of
 *  the address, whoever's: `may`, that one may be asked where the others failed; `not_yet`, that none is; left out, the
 *  count here decides. It is for an act that counts its own failures, so that by which route an answer came tells
 *  nothing of another's. `mostBytes` bounds the whole document, what was taken up before `from` included, and
 *  `answerWithinMs` the wait for an answer to begin. `unlessChanged` gives the validators of the copy held. `from`
 *  takes up a body broken off at that offset: the source is asked for the rest only on its strong entity tag, and where
 *  it sends the whole again, or has no such rest and is asked for the whole, the body begins at 0. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export type FetchBounds = {
  readonly routes: "publisher" | "any";
  readonly archive?: "may" | "not_yet";
  readonly mostBytes: number;
  readonly answerWithinMs: number;
  readonly unlessChanged: Validators | null;
  readonly from: { readonly offset: number; readonly etag: string } | null;
};

/** Takes fetch's handle, the call's context, an order and its bounds, and answers the bytes and what was observed, or
 *  the refusal with what was tried and what could be done next.
 *
 *  The order is judged first, and nothing is sent when it is refused. The fetch is made as the act of the member it is
 *  for: the act's own member, whosever call this is, or the caller where no act directs it. It presents that member's
 *  browser identification and its hints, as this call carried them where the call is their own and else as last kept,
 *  and no other header that would tell of a browser or of them. It books one admission of the host, waits the gap, and
 *  is refused at once with the time to come back where the host is held, as `askHost` answers; so it is with each host
 *  a redirect leads to. A pace that cannot be read or written never stops a fetch.
 *
 *  Every request leaves by the team's own browser: with no browser where the fetch is not signed in, and where it is,
 *  in the one kept for the member at that place, which presents as the browser they signed in there with and sends what
 *  the source set only where a browser would. A sign-in is used for the address the order names and on no other route,
 *  and where the source asks for one again no other sign-in is tried.
 *
 *  An address, in whichever scheme it was given, is asked over https first, and over http only where its site offers no
 *  https: no connection could be made, or its certificate did not hold, or it leads back to http. Both are asked on one
 *  admission. So is one a redirect leads to. Drive's file and an archive's copy are asked over https alone, which their
 *  hosts offer, and so is whatever is signed in to. `Observed.unprotected` tells how it was reached.
 *
 *  The act that directs a fetch is asked of the document's address, of each address its redirects lead to and of each
 *  other public route, and a route it does not cover is not tried. Of an archive's copy it is asked of the address the
 *  copy finally served says it is of, since an archive repeats old redirects, and a copy the act does not cover counts
 *  as none held. It is not asked of Drive's file, nor of the archive's or Drive's own addresses, those Google serves a
 *  file or a sign-in from among them; each is still public and none of the team's own hosts.
 *
 *  Where no route brought bytes, the refusal answered is the publisher's own. What came of each route asked is
 *  recorded, as `Attempt` says, before it is answered, and a body that breaks off is recorded as a failure when it
 *  does, or as held where the browser stopped. No evidence is written. */
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:q547cn — A refused or cooling host is answered to the caller at once, with how long to wait
// canon:jk6t0d — A governor that cannot be reached never blocks a fetch
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const fetchAddress: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  bounds: FetchBounds,
) => Promise<(Accepted<Served | Unchanged> | (FetchRefusal & Explained)) & SaysAsked> = fetchAddressImpl;

/** Takes fetch's handle, the call's context and an order, and judges the order now as `fetchAddress` would in this same
 *  call, answering `true` or the refusal, so that a fetch asked for later can be refused as it is asked for. It asks
 *  the act that directs it of the order's own address alone. It sends nothing, books no admission, keeps no browser and
 *  records nothing, so it may be called inside a transaction; and it opens no place, so `secret_other` shows only at
 *  the fetch, as may `not_remembered`, `login_other_host` and `opening_over`, of which the browser has the last word.
 *  It promises nothing of the fetch itself, which is judged again when it is made. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
export const judgeOrder: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
) => Outcome<true, Exclude<OrderCode, SecretOther>> = judgeOrderImpl;

/** Answers the other public addresses by which the publisher itself serves the record at an address, best first; none
 *  where it knows none. It makes them from what the system knows of the publisher's own interfaces. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export type OtherRoutes = (address: PublicAddress) => readonly PublicAddress[];

/** Other routes are already registered. */
export type OtherRoutesRegistered = "other_routes_registered";

/** Takes fetch's handle and the reader of a publisher's other public routes, and registers it; there is one. Until it
 *  is registered none is tried. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export const registerOtherRoutes: (fetching: Fetching, routes: OtherRoutes) => Outcome<true, OtherRoutesRegistered> =
  registerOtherRoutesImpl;

// ---- a page's parts ----

/** The visit is over, is another page's or member's, or is no longer known: the caller opens one with `openVisit`, and
 *  where that refuses so too, fetches the page again. */
export type VisitOver = "visit_over";

/** Takes fetch's handle, the call's context, the order a page was fetched under and a visit it was given, over or not,
 *  judges the order again, books one admission of the page's host and waits its gap, and returns a visit for taking up
 *  parts still to come, asking the host nothing, so its `source` always says `no`. The visit given says which serving of the page the parts are of, since
 *  those of an archived page come from its archive. It is known for thirty days; after that, or where it is another
 *  page's or member's, the page is fetched again. */
// canon:y0zxhv — How a fetch is admitted
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export const openVisit: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  served: Visit,
) => Promise<(Accepted<Visit> | FetchRefusal | Refused<VisitOver>) & SaysAsked> = openVisitImpl;

/** The plan has no part left to fetch in this invocation. */
export type NoPartLeft = "no_part_left";

/** A part served: the route, the publisher's or an archive's; what was observed, how it was fetched, and its body. */
export type PartServed = {
  readonly through: FromPublisher | FromArchive;
  readonly observed: Observed;
  readonly made: FetchMade;
  readonly body: Body;
};

/** Takes fetch's handle, the call's context, the page's order and visit, the capture plan `found/html-capture` made of
 *  the page, and bounds, and answers the part the plan asks for now, or refuses. The address is taken from the plan,
 *  with `nextFetch` and `fenceOf`, and never from the caller, who settles the step with what came. That the plan was
 *  made of this page is the caller's to see to: fetch cannot see it.
 *
 *  The order is judged again. The act is asked of the page and not of its parts, which ride the page's admission, each
 *  after a small random stagger, whatever host serves them; a host that is held is asked nothing, and one that refuses
 *  is held for all. Where the page's order is signed in, each part is asked for in the member's browser at that place,
 *  as the page would ask, and is that signed-in act's. No other route is tried for a part.
 *
 *  A part that a page names over http is asked for over https alone where the page itself came over a protected
 *  connection, as a browser asks for it, or is signed in to; and where it did not, each part, in whichever scheme it is
 *  named, is asked for as `fetchAddress` asks, but that one named over http at the page's own host and port, or at one
 *  that led to it over http, is not asked for over https again.
 *
 *  The parts of a page an archive served are asked of that archive alone, as it held them nearest the page's own
 *  instant, and never of the publisher, whose parts of today are not that page's; a part it copied over `http` is
 *  judged as its `https` address would be, since the archive answers over `https`; `through` gives each one's own
 *  instant, and one the archive does not hold is `source_refused`, `not_found`. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:y0zxhv — How a fetch is admitted
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const fetchPart: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  plan: CapturePlan,
  bounds: Pick<FetchBounds, "mostBytes" | "answerWithinMs">,
) => Promise<(Accepted<PartServed> | FetchRefusal | Refused<VisitOver | NoPartLeft | AddressCode>) & SaysAsked> =
  fetchPartImpl;

// ---- a page as a visitor saw it ----

/** One thing a page loaded as it rendered: its address, the kind the browser gave it, what became of it, and its bytes
 *  where the browser gave them. `blocked` is one this package did not let out. Where the page was signed in to, the
 *  address is given without its query, which may hold the session's own key, and `addressSha256` is the digest of the
 *  whole as it was asked, by which it is matched to an address the page itself holds; else it is `null`. */
export type RenderLoad = {
  readonly address: string;
  readonly addressSha256: Sha256Hex | null;
  readonly kind: string;
  readonly outcome: "completed" | "failed" | "blocked" | "still_open";
  readonly status: number | null;
  readonly bytes: Uint8Array | null;
};

/** How the wait for the page ended: nothing was in flight; nothing but requests held open by design was; or the time
 *  allowed ran out, and the page may not be whole. It is stated beside the page and never read into its grade. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
export type RenderEnded = "settled" | "settled_with_open_requests" | "timed_out";

/** A page as rendered: the address its document was served from, whatever the page wrote in its place; the document
 *  after rendering, as UTF-8 bytes; how the wait ended; the browser's own name and version, the size of its window, its
 *  locale and its time zone, each `null` where it did not say; whether the host alone supplied the page's data and ran
 *  its code, `null` where the browser could not say, and every other origin that did either; whether it shows a field
 *  for a password, read from its fields and never from its words, by which a page that asks for a sign-in is told from
 *  the document; whether any of it came over an unprotected connection, as `Observed` has it, a part that completed
 *  counted; how the fetch was made; and the instant. */
// canon:3z3f4w — A rendered capture's authority is the host only when the host alone supplied it
// canon:mfgg9y — Authority follows the data, not the code that rendered it
export type Rendered = {
  readonly servedFrom: PublicAddress;
  readonly document: Uint8Array;
  readonly ended: RenderEnded;
  readonly engine: string | null;
  readonly viewport: { readonly width: number; readonly height: number } | null;
  readonly locale: string | null;
  readonly timeZone: string | null;
  readonly hostAlone: boolean | null;
  readonly otherOrigins: readonly string[];
  readonly asksPassword: boolean;
  readonly unprotected: boolean;
  readonly made: FetchMade;
  readonly at: Instant;
};

/** The browser gave no document, one with nothing in it, or a file in place of a page. */
export type RenderEmpty = "render_empty";

/** Takes fetch's handle, the call's context, the order and visit of a page already served, and what takes each load as
 *  it completes, and answers the page as a visitor's browser shows it, or refuses. The team's own browser presents the
 *  member's identification and its hints in place of its engine's; and, for an order signed in, is the one kept for the
 *  member at that place. Every request the page makes is held until its address is known to be public and none of the
 *  team's own, and is blocked otherwise, and what a page could send without being held so (a socket, a call to another
 *  browser, a page fetched ahead) it is kept from. The visit's admission covers the page and what it loads, and a host
 *  that is held is asked nothing. A page served over a protected connection is shown over one, with every part it names
 *  over http asked for over https, as a browser asks. Of any other page, each address goes over https too unless its
 *  site offers none: the page's own host and port, and those that led to it over http, are known not to for what is
 *  named over http; and each other that the page names over http or moves itself to, and those same ones for what is
 *  named over https, is asked once, by a request with no browser, before the first of its parts. A part named over https
 *  at any other host is asked for so, as a browser asks. Loads are handed over one at a time, none after the answer,
 *  and never kept here. The document's bound is `found/runtime-limits`' for a rendered page.
 *
 *  A page that moves itself to another address, by its code or its markup, is held to all that a redirect is: the act
 *  is asked of the address first, and one it does not cover is not followed and refuses the render, as
 *  `redirect_refused`. A page an archive served is rendered from that archive's copies alone, as `fetchPart` takes its
 *  parts. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
// canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
// canon:y0zxhv — How a fetch is admitted
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export const renderPage: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  take: (load: RenderLoad) => Promise<void>,
) => Promise<(Accepted<Rendered> | FetchRefusal | Refused<VisitOver | RenderEmpty>) & SaysAsked> = renderPageImpl;

// ---- reachability ----

/** How asking one route came out. `served` and `unchanged` end a run of failures of the publisher's, and `refused` and
 *  `failed` lengthen it. The two others do neither. */
export type AttemptOutcome =
  /** It served a document. */
  | "served"
  /** It answered that nothing has changed. */
  | "unchanged"
  /** It refused, or gave Drive's own page in place of the document. */
  | "refused"
  /** It failed; or it, or its redirects, led to no public address, or never ended. */
  | "failed"
  /** It answered, and the team's copy did not take it: over the bound, or a redirect to one of the team's own hosts or
   *  to where the act does not cover. */
  | "not_taken"
  /** The team's own pace held it back, or the team's browser was down or full. */
  | "held";

/** What the team's own asking says of an address: how many times in a row its publisher has failed or refused since it
 *  last served, and since when; how many times the team's own copy held it back in that time, counted apart; when it
 *  last served; and whether the archive fallback is due. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export type Reachability = {
  readonly failures: number;
  readonly firstFailure: Instant | null;
  readonly held: number;
  readonly lastServed: Instant | null;
  readonly fallbackDue: boolean;
};

/** Takes fetch's handle and an address, and returns what asking its publisher has come to, or `null` for one never
 *  asked. Only the publisher's own address and its Drive file count, never another route or an archive; and no fetch
 *  made signed in counts, whatever came of it, since what a login opens or closes says nothing of the public's way in.
 *  It takes no context and names no member, project or act: a caller shows it only to someone who may see an act that
 *  asks for that address, since that it was asked for is itself something the evidence does not tell. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const reachabilityOf: (fetching: Fetching, address: PublicAddress) => Reachability | null = reachabilityOfImpl;

/** The three figures the archive fallback is due by, as set for the team or by default: after so many failures in a
 *  row, or after the fewer once the first is so many days old. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export type FallbackFigures = {
  readonly afterFailures: number;
  readonly afterFewerFailures: number;
  readonly afterDays: number;
};

/** Takes fetch's handle, and returns the figures in force, for an act that counts its own failures
 *  (`FetchBounds.archive`). */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export const fallbackFigures: (fetching: Fetching) => FallbackFigures = fallbackFiguresImpl;

/** A position in the feed of attempts. Positions only increase. */
export type AttemptPosition = Branded<number, "AttemptPosition">;

/** One route asked for a document: its position; the document's address; the route, so that a copy got another way
 *  counts as a look; how it came out; why, where it brought nothing; where a redirect led, whether it was followed or
 *  refused, as `Observed` keeps addresses; and the instant. One made signed in leaves none, nor does a page's part or
 *  its rendering. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:jdn93k — A refusal by a source is recorded as a refusal
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export type Attempt = {
  readonly position: AttemptPosition;
  readonly address: PublicAddress;
  readonly route: Through["route"];
  readonly outcome: AttemptOutcome;
  readonly reason:
    | SourceReason
    | FailureReason
    | CoolingOff
    | AllowanceSpent
    | BrowserDown
    | BrowserFull
    | PrivateAddress
    | RedirectRefused
    | DriveShell
    | BodyTooLarge
    | null;
  readonly movedTo: string | null;
  readonly at: Instant;
};

/** Takes fetch's handle, a position to read after (`null` for the start) and a limit, and returns the attempts recorded
 *  after it, in order, with the position to read the next page after. It is for the packages that follow addresses, and
 *  is shown as `reachabilityOf` says. */
export const attemptsAfter: (
  fetching: Fetching,
  after: AttemptPosition | null,
  limit: number,
) => { readonly attempts: readonly Attempt[]; readonly next: AttemptPosition | null } = attemptsAfterImpl;

// ---- what web archives hold ----

/** One row of an archive's index, as the archive states it and as first read here: which archive; the address and the
 *  instant it copied; the status the source gave it; its media type and digest, each the archive's claim; whether it
 *  says the bytes were the same as an earlier copy's; and whether it may stand for the document, which only a
 *  successful answer with a body does. When it was read is kept, and is not told: a date before the caller's own asking
 *  would say that someone else had asked about the address. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
// canon:cevn43 — An archive index row is used only when it records a successful response with a non-empty body
// canon:yd8gkb — What a web archive can attest
// canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
export type ArchiveRow = {
  readonly archive: string;
  readonly original: string;
  readonly archivedAt: Instant;
  readonly status: number | null;
  readonly mediaType: string | null;
  readonly claimedDigest: string | null;
  readonly sameAsEarlier: boolean;
  readonly usable: boolean;
};

/** Takes fetch's handle, the call's context, an order and the instant the question is about, and returns what the web
 *  archives say they held of the address up to then, newest first. What was read before is answered from the record; an
 *  archive is asked only for the time no earlier reading covers, through its index of captures, which alone states
 *  what the source answered, at its own pace, and what it says is kept. `whole` is false where an archive could not be
 *  asked, or listed more than was read, so that a gap never reads as nothing held. It fetches no copy. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
// canon:yd8gkb — What a web archive can attest
// canon:6d4f1e — Archive interchange and per-document checking, the direction for the future
export const archiveRows: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  upTo: Instant,
) => Promise<Accepted<{ readonly rows: readonly ArchiveRow[]; readonly whole: boolean }> | Refused<OrderCode>> =
  archiveRowsImpl;

/** Takes fetch's handle, the call's context, the order for an address a document is held from, and an instant, and
 *  returns the addresses the web archives' index lists in that address' own folder up to then, each by its first copy
 *  there: not the address itself, nor any in a folder under it. It reads, keeps and answers as `archiveRows` does, and
 *  fetches none of them. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const archiveFolder: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  upTo: Instant,
) => Promise<Accepted<{ readonly rows: readonly ArchiveRow[]; readonly whole: boolean }> | Refused<OrderCode>> =
  archiveFolderImpl;

/** Takes fetch's handle, the caller's open transaction, which it joins, an address and the shorter one it is kept as
 *  from now on, and drops the longer from everything held here: attempts are kept under the shorter, without where they
 *  led; what asking the longer came to, the archives' index rows of it, its visits and its open hand-overs go; and so
 *  do an archive's copy and the team's signed receipt that name it, which cannot be told without it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutAddress: (fetching: Fetching, tx: Transaction, address: PublicAddress, kept: PublicAddress) => void =
  cutAddressImpl;

// ---- a member's own sign-ins ----

/** The host is not a public host's name. */
export type HostMalformed = "host_malformed";
/** The statement of what the source charges is longer than 2,000 characters. */
export type ChargeMalformed = "charge_malformed";
/** The member was not told everything `fleet/browser` has them told before a sign-in is first kept. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type NoticesUntold = "notices_untold";

/** How a member is known to a source: by what it set when they signed in on its page; by a name and password given to
 *  the browser's own sign-in box; or by a key in a header. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
export type LoginKind = "page" | "box" | "key";

/** One place of a member's own, as that member alone sees it, and never any part of a sign-in: the place; its kind;
 *  what the source charges, in the words of the member who signed in, or `null`; since when it is remembered and when
 *  it was last used; whether the source has asked for a sign-in since; and whether a name and password are saved, to be
 *  filled in then. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type SourceLogin = SourcePlace & {
  readonly kind: LoginKind;
  readonly charge: string | null;
  readonly since: Instant;
  readonly used: Instant;
  readonly asksAgain: boolean;
  readonly saved: boolean;
};

/** Takes fetch's handle and the context of a member's own session, and returns the name of the browser kept for that
 *  member, or refuses. Their page makes their secret with it (`memberSecret`), so whoever serves that page gives it to
 *  them. It is drawn at random the first time it is asked for, says nothing of who they are, and is another once they
 *  have left and come back. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const browserOwner: (fetching: Fetching, ctx: CallContext) => Outcome<OwnerName, NotASession> = browserOwnerImpl;

/** Takes a place, the page to sign in on, on the site or on whatever host it signs its visitors in at, or `null` to
 *  give a key; the size of the window it is shown in; the notices the member was told; what the source charges, as they
 *  state it, or `null`; and their secret; and begins a sign-in, answering what joins their page to it and when that
 *  lapses if none does. The member then signs in on the source's own page, by their own hand (`joinSourceSignIn`), and
 *  what that sets is remembered for them alone, presenting as the browser this call came from. One begun earlier in the
 *  same place ends, and what is still to be forgotten there is destroyed first. The charge stands from now on, whatever
 *  comes of it. Admitted to a session of a member who holds contribute, so none is ever begun by the assistant. */
// canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const beginSourceSignIn: Op<
  SourcePlace & {
    readonly page: string | null;
    readonly window: { readonly width: number; readonly height: number };
    readonly told: readonly BrowserNotice[];
    readonly charge: string | null;
    readonly secret: MemberSecret;
  },
  { readonly ticket: SignInTicket; readonly until: Instant },
  | ArgumentsMalformed
  | NotASession
  | CapabilityMissing
  | HostMalformed
  | OwnHost
  | AddressCode
  | ChargeMalformed
  | NoticesUntold
  | SecretOther
  | BrowserDown
  | BrowserFull,
  "authored"
> = beginSourceSignInImpl;

/** No sign-in of the caller's own is under way by that ticket, in the session it was begun in. */
export type SignInOver = "sign_in_over";

/** Takes fetch's handle, the context of a member's session, their page's own request for a connection and the ticket it
 *  was opened with, and joins the page to the sign-in, or joins it again: a page that lost its connection, or whose
 *  joining came to its time, asks by the same ticket. It answers the `response` to give the page unchanged, and
 *  `ended`, which settles when this joining is over and never rejects; the caller hands `ended` to its runtime to wait
 *  for, in the storage object and never in a plain Worker, since the requests the source's page makes are ruled on
 *  until then.
 *
 *  The first page is admitted at its host's pace. Each other request of the sign-in is told by its origin alone, and is
 *  let go unless that host is one of the team's own or is held. */
// canon:y0zxhv — How a fetch is admitted
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const joinSourceSignIn: (
  fetching: Fetching,
  ctx: CallContext,
  request: Request,
  ticket: unknown,
) => Promise<
  | Accepted<{ readonly response: Response; readonly ended: Promise<void> }>
  | Refused<NotASession | SignInOver>
  | BrowserRefusal
> = joinSourceSignInImpl;

/** Takes fetch's handle, the context of the run's member's own session, a place of theirs, the run and their secret,
 *  and opens the place for that run, answering what the run carries in its `Order` and until when, or refuses. It is
 *  asked by the package that keeps the run, in a call of the member's open page, when the run meets a source they are
 *  signed in to, and only while their direction to use it is being carried out (`Mandate.directsLogin`); never on a
 *  timer, nor because a page was opened or stays open. The run asks again when it ends, and the member is asked
 *  nothing. Whoever holds the opening keeps it in the run's working memory alone. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const openSourceSignIn: (
  fetching: Fetching,
  ctx: CallContext,
  asked: { readonly place: SourcePlace; readonly run: Id<string>; readonly secret: MemberSecret },
) => Promise<
  | Accepted<{ readonly opening: Opening; readonly until: Instant }>
  | Refused<
      | NotASession
      | FetchNotCallers
      | ActNotInForce
      | LoginAbsent
      | LoginNotDirected
      | ChargeMembersAct
      | NotRemembered
      | SecretOther
    >
  | BrowserRefusal
> = openSourceSignInImpl;

/** Takes fetch's handle, a member and an opening made for a run of theirs, and ends it, as when the direction it was
 *  made for is done; or, with `null`, ends every opening of theirs and any sign-in under way, as when they sign out.
 *  Where the browser cannot be asked they end by themselves, and none is taken here from now on. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const closeSourceSignIn: (fetching: Fetching, member: Actor, opening: Opening | null) => Promise<void> =
  closeSourceSignInImpl;

/** Takes nothing, and answers the places remembered for the caller, those of the team's accounts among them only while
 *  they hold contribute, and none that is to be forgotten. No one is told that another member has any, an administrator
 *  included. It opens none. Admitted to a member's session. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const sourceLogins: Op<
  Record<never, never>,
  readonly SourceLogin[],
  ArgumentsMalformed | NotASession | BrowserDown | BrowserFull,
  "look"
> = sourceLoginsImpl;

/** Whether what was to be destroyed is destroyed already. Where it is not, the browser could not be asked: it is used
 *  no more from now on, and is asked for again until it is confirmed. The source is told nothing: the member signs out
 *  there if they wish it to forget them too. */
export type SignInForgotten = { readonly destroyed: boolean };

/** Takes a place, and destroys what is remembered for the caller there, a saved name and password included. One where
 *  nothing is remembered is answered alike. Admitted to a member's session. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const withdrawSourceLogin: Op<
  SourcePlace,
  SignInForgotten,
  ArgumentsMalformed | NotASession | HostMalformed,
  "authored"
> = withdrawSourceLoginImpl;

/** Takes a site, and has what is remembered of the team's account there destroyed in every member's browser, as when
 *  the team gives the account up. It is not told whose, or how many, there were. A member may sign in there again.
 *  Admitted to a session of a member who holds contribute. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const giveUpTeamAccount: Op<
  { readonly site: string },
  { readonly site: string },
  ArgumentsMalformed | NotASession | CapabilityMissing | HostMalformed,
  "authored"
> = giveUpTeamAccountImpl;

/** Takes a place, and destroys the name and password saved for the caller there, leaving the sign-in; where that is an
 *  answer to the browser's own box or a key, it is the sign-in, and goes. It is refused where the browser could not be
 *  asked, with nothing changed. Admitted to a member's session. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const forgetSavedPassword: Op<
  SourcePlace,
  SignInForgotten,
  ArgumentsMalformed | NotASession | HostMalformed | BrowserDown | BrowserFull,
  "authored"
> = forgetSavedPasswordImpl;

/** Takes the caller's earlier secret and their present one, and seals what is remembered for them anew under the
 *  second, losing nothing: as they change a password they still know, or when `secret_other` is met later. Done again
 *  it answers alike. Admitted to a member's session. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const mendSourceSignIns: Op<
  { readonly from: MemberSecret; readonly to: MemberSecret },
  { readonly mended: true },
  ArgumentsMalformed | NotASession | SecretOther | BrowserDown | BrowserFull,
  "authored"
> = mendSourceSignInsImpl;

/** Takes fetch's handle, the caller's open transaction, which it joins, and a member who has left the team, and has
 *  their whole browser destroyed: none of it is used from the commit on, and the consumer destroys it, trying until
 *  that is confirmed. Whoever calls it arms the alarm afterwards (`armAttestations`). Where nobody calls it, the
 *  consumer finds by itself, at its next wake, that the member is no longer active. One who comes back is given
 *  another. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const forgetMemberSignIns: (fetching: Fetching, tx: Transaction, member: Actor) => void =
  forgetMemberSignInsImpl;

// ---- a fetch in a member's own browser ----

/** What fetching in one's own browser tells others, each shown to the member before they act: */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export type OwnBrowserCost =
  /** the source sees the member's own network address, and can tell when they asked; */
  | "source_sees_your_address"
  /** the source sees whatever the member's browser is signed in as, and its cookies; */
  | "source_sees_your_sign_in"
  /** the record names the member as the one who brought the copy, to everyone who may see the document. */
  | "record_names_you";

/** Every such cost, in the order shown. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const OWN_BROWSER_COSTS: readonly OwnBrowserCost[] = OWN_BROWSER_COSTSImpl;

/** The one-time mark of one fetch a member began in their own browser. It is no credential: it carries no one's name
 *  and lets in no bytes by itself. */
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export type HandOverTicket = Branded<string, "HandOverTicket">;

/** The member was not shown every cost. */
export type CostsUnshown = "costs_unshown";

/** An address as a member's own browser would be sent to it, and whether it is one over http, so that anyone between the
 *  source and the member could change what comes unseen. No scheme is tried here but the one given, since only the
 *  member's browser asks. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export type OwnBrowserAddress = { readonly address: PublicAddress; readonly unprotected: boolean };

/** Takes an address, and answers it as `beginOwnBrowserFetch` would take it now, or refuses it with the code that would
 *  meet; it begins nothing, writes nothing and asks the source nothing. It is for the page that receives a copy from a
 *  tool in the member's browser, before it takes any of it. Admitted to every member's session. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export const judgeOwnBrowserAddress: Op<
  { readonly address: string },
  OwnBrowserAddress,
  ArgumentsMalformed | AddressCode | OwnHost,
  "look"
> = judgeOwnBrowserAddressImpl;

/** Takes an address and the costs the member was shown, and begins one fetch of it in their own browser, answering its
 *  ticket, when that ends, an hour on, and whether the address is unprotected, as `judgeOwnBrowserAddress` does. The interface then opens the address on the member's device, over their own
 *  network, and Civicsmith asks the source nothing. Its effect cannot be taken back once the source is asked. Where a
 *  tool installed in the browser already holds the copy, the page was open and the source asked before this: nothing is
 *  opened, and this begins as the member files the copy. Admitted to a member's session alone, so that none is ever
 *  begun by the assistant or unattended. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const beginOwnBrowserFetch: Op<
  { readonly address: PublicAddress; readonly costsShown: readonly OwnBrowserCost[] },
  OwnBrowserAddress & { readonly ticket: HandOverTicket; readonly until: Instant },
  ArgumentsMalformed | NotASession | AddressCode | OwnHost | CostsUnshown,
  "authored"
> = beginOwnBrowserFetchImpl;

/** How the bytes came from the member's browser into their session: read by Civicsmith's own page, where the source
 *  lets other sites read it; a file the member saved and gave; or read by a tool installed in the browser, which gives
 *  them to Civicsmith's page. */
export type HandOverMeans = "page" | "saved_file" | "browser_tool";

/** What a hand-over states of the bytes the member brings: the address, the member, when they began and by what means
 *  the bytes came, and whose account the browser was signed in under at the source, as the member says; whether the
 *  address is one over http, so that the connection was unprotected; and what the browser stated of the copy, `null`
 *  where it stated nothing (`kernel/provenance`'s `OwnBrowser` keeps both). That the bytes
 *  are what the address served is the member's statement, bound by nothing: they are received, not fetched, and take
 *  the grade of received material. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:hdyjxk — A received capture's grade is the member's authored letter, bounded by the computed ceiling
export type HandOver = {
  readonly address: PublicAddress;
  readonly member: Actor;
  readonly began: Instant;
  readonly means: HandOverMeans;
  readonly signedInAs: FetchMade["signedInAs"];
  readonly unprotected: boolean;
  readonly copy: CopyStated | null;
};

/** No hand-over of the caller's own is open under that ticket: it is over, was taken, or is another's. */
export type HandOverAbsent = "hand_over_absent";

/** Takes fetch's handle, the open transaction of the commit that begins the bytes' upload, which it joins, the call's
 *  context, a ticket from outside, the means and the account the member states, and what the browser stated of the copy
 *  (`null`, as where it is not given, for nothing), and spends the ticket, returning what the capture is to record once
 *  the bytes are in; or refuses, before any are sent. It is spent once, in the session of
 *  the member who began it, and only if the commit lands. The upload may outlast the ticket. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const takeHandOver: (
  fetching: Fetching,
  tx: Transaction,
  ctx: CallContext,
  ticket: unknown,
  means: HandOverMeans,
  signedInAs: FetchMade["signedInAs"],
  copy?: CopyStated | null,
) => Outcome<HandOver, HandOverAbsent> = takeHandOverImpl;

// ---- whether captures ask a public archive ----

/** The team's setting for archive saves: whether a capture asks a public archive to save its address where its member
 *  does not choose; and who set it and when, both `null` where nobody has, when it is on. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export type ArchiveSaving = { readonly on: boolean; readonly setBy: Actor | null; readonly at: Instant | null };

/** Takes nothing, and answers the setting, so that whoever captures is shown whether the public will be told before
 *  they act, and may choose otherwise. Admitted to every member's session and to the assistant. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const archiveSaving: Op<Record<never, never>, ArchiveSaving, ArgumentsMalformed, "look"> = archiveSavingImpl;

/** Takes on or off, sets it for the team, and answers it; every earlier setting is kept. Turned off, it ends every save
 *  still owed by the setting alone, and none of those a member asked for, and each capture's record says so from then on
 *  (`team_turned_off`); turned on, it asks for none of what was captured before. It stops no member asking for one
 *  capture (`requestArchiveSave`), and changes no timestamp. Admitted to an administrator's session. */
// canon:y830vm — An administrator's powers beyond membership, and nothing else
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export const setArchiveSaving: Op<
  { readonly on: boolean },
  ArchiveSaving,
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "authored"
> = setArchiveSavingImpl;

// ---- timestamps and archive saves ----

/** Why asking for an attestation brought none. */
export type AttestFailure =
  /** The service was asked and did not answer. */
  | "not_reached"
  /** The service refused. */
  | "refused"
  /** Its answer could not be read. */
  | "unreadable"
  /** The timestamp it gave is over other bytes. */
  | "other_bytes"
  /** The timestamp it gave answers another request: it echoes another nonce than the one sent, or none. */
  | "other_request"
  /** The archive named no copy of the address made within an hour of the asking. */
  | "no_copy_named";

/** Whether an attestation was asked for as the capture came in; later by a member's act, when it shows only that the
 *  bytes, or the address, stood so by then; or, of a timestamp, as the one asked for at 03:00 UTC once the day the
 *  material came in had ended (`day_end`), which tells no hour of its coming in. It is recorded as the asking is owed
 *  and never judged from a date: a first request that failed may be answered the next day. */
// canon:a91wgz — Document
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type Asked = "at_capture" | "later" | "day_end";

/** Whose coming in a timestamp was asked for: `given`, that of material a person gave, whose hour it may tell; or
 *  `not_given`, that of a capture no person gave. A later try keeps what it was owed for. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type ArrivalStamped = "given" | "not_given";

/** A trusted timestamp held over a capture's digest: the authority; the instant the token itself states, `null` where
 *  it cannot be read; the token's digest, by which `timestampToken` answers it; when it was asked for and how; and for
 *  which arrival, `null` for one asked for by a member's own later act or at a day's end. It proves that the bytes
 *  existed then, and nothing of where they came from. */
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
// canon:7bffs7 — Co-attestation's words state the question it answers: when these exact bytes existed
export type TimestampHeld = {
  readonly kind: "timestamp";
  readonly outcome: "held";
  readonly service: string;
  readonly states: Instant | null;
  readonly token: Sha256Hex;
  readonly asked: Asked;
  readonly arrival: ArrivalStamped | null;
  readonly at: Instant;
};
/** A copy a public archive made of the capture's address, and where anyone may see it. It is the archive's own fetch,
 *  and its bytes are not compared with the capture's. */
// canon:yevgcz — Co-attestation
export type ArchiveCopyHeld = {
  readonly kind: "archive_save";
  readonly outcome: "held";
  readonly service: string;
  readonly copy: string;
  readonly asked: Asked;
  readonly at: Instant;
};
/** An asking that brought nothing, kept beside those that did. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export type AttestationFailed = {
  readonly kind: "timestamp" | "archive_save";
  readonly outcome: "failed";
  readonly service: string;
  readonly why: AttestFailure;
  readonly asked: Asked;
  readonly at: Instant;
};
/** Every service that could be asked is held by the team's own pace, or the team's browser could not carry the request,
 *  the first of them until the instant given; or another call or the consumer is asking for the same attestation, and
 *  is done by then at the latest. None was asked: it is no attempt and counts as no failure, and what was wanted is
 *  owed, for the consumer to ask for then. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type AttestationPaced = {
  readonly kind: "timestamp" | "archive_save";
  readonly outcome: "paced";
  readonly until: Instant;
};
/** One asking and how it came out. */
export type AttestationAttempt = TimestampHeld | ArchiveCopyHeld | AttestationFailed;

/** What the act that captured something says of an archive save: the capturing member's own choice for this one
 *  capture, either way; or `team_setting`, where they made none or no member was there to make one. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export type ArchiveSaveChoice = "ask" | "declined" | "team_setting";

/** Why no archive save is asked of a capture that could have one: its member declined at every act that captured it;
 *  or nobody asked for one, and an act that left it to the team's setting found it off (`team_off`); or the setting was
 *  on at the act and a save was owed by it, and it was turned off before an archive had made a copy, tried and failed or
 *  not yet asked (`team_turned_off`), so that whoever relies on that save learns it will not be made. Or why it can have
 *  none: it only ever was received, was fetched signed in, had the address it was fetched from cut back since, so that
 *  what is left is another page's (`address_cut`), came from an archive, was cut from a container, whose own
 *  save stands for it, came with a page, whose own save stands for it (`with_page`), is a redacted copy, which no
 *  outside source served (`redacted`), is the part kept of a public register's file, which no address serves as it was
 *  kept (`register_part`), or was made or obtained in person. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export type NoArchiveSave =
  | "declined"
  | "team_off"
  | "team_turned_off"
  | "received"
  | "signed_in"
  | "address_cut"
  | "from_archive"
  | "unpacked"
  | "with_page"
  | "redacted"
  | "register_part"
  | "in_person";

/** The team's signature over a statement: the exact text signed, the signature as an armored SSH signature that
 *  `ssh-keygen -Y verify` checks in the namespace `TEAM_NAMESPACE`, and the public key. The text is `kernel/grammar`'s
 *  canonical JSON of a `TeamReceipt` or a `TeamStatement`, and a newline. */
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:azw8qf — A trust primitive with no verification path outside Civicsmith is not adopted
export type TeamSignature = { readonly statement: string; readonly signature: string; readonly publicKey: string };

/** What the team's signed receipt of an archive's copy states: that at this instant the team fetched, from this
 *  address, which is the archive's own, bytes that hashed to this value. */
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
export type TeamReceipt = {
  readonly kind: "capture-receipt/1";
  readonly fetchedAt: Instant;
  readonly fetchedFrom: string;
  readonly sha256: Sha256Hex;
};

/** What the team signs for another package: a kind, and the digest of what it is about. */
export type TeamStatement = { readonly kind: StatementKind; readonly sha256: Sha256Hex };

/** What the record holds to show when a capture's bytes existed: every asking, oldest first; which are still owed, a
 *  timestamp of a day's end told apart from the others; why no archive save is asked, or `null`, as while one is owed
 *  or held; when the team's setting ended the save that was owed, `null` but for `team_turned_off`, and unmoved when
 *  the setting is turned on again; whether it is co-attested, which takes a timestamp, whenever asked for, and, where
 *  any arrival the context may see was from an address, an archive's copy too, held over the capture itself or over one
 *  container it was cut from; the team's signed receipts of a
 *  copy fetched from an archive; and, for a file cut from a captured archive, each container's own, which it carries
 *  unchanged, nearest first, with whether that container is co-attested.
 *
 *  One capture may arrive many times. An archive save may be asked of it when any one arrival allows it, of the address
 *  that arrival came from, the latest first; declining at one act does not bind the next; and only receipts the context
 *  may see are weighed. The same bytes may be held as several documents, one for each circle of readers: each is
 *  attested for itself, and what was asked, held, declined or signed for one the context may not see is not told. */
// canon:yevgcz — Co-attestation
// canon:jnt858 — A co-attested Grade B is sufficient to publish
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
export type Attestations = {
  readonly attempts: readonly AttestationAttempt[];
  readonly owed: readonly ("timestamp" | "day_end_timestamp" | "archive_save" | "signed_receipt")[];
  readonly noArchiveSave: NoArchiveSave | null;
  readonly archiveSaveEnded: Instant | null;
  readonly coAttested: boolean;
  readonly signedReceipts: readonly TeamSignature[];
  readonly carried: readonly {
    readonly container: Sha256Hex;
    readonly attempts: readonly AttestationAttempt[];
    readonly coAttested: boolean;
  }[];
};

/** What whoever captured something says of its coming in that no receipt does: whether a person gave it, by an upload
 *  they handed over or a knock a member pulled, a second sighting, a redacted copy made of such a document and the part
 *  kept of a register's file that is one among them, whether or not who gave it is withheld; and the place it was
 *  fetched signed in at, as the `Order` named it, `null` where it was not. */
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
export type ArrivalStated = { readonly givenByPerson: boolean; readonly place: SourcePlace | null };

/** Takes fetch's handle, the open transaction in which a capture's receipt was recorded, which it joins, the context
 *  that recorded it, the capture's digest, its document, what the act that captured it says of an archive save, and
 *  what it says of the arrival, and records what is owed over that arrival, the latest receipt of the capture at that
 *  document: a timestamp always; of material a person gave a second, asked for at 03:00 UTC after the day of the
 *  receipt has ended, one hour for every team and every file; an archive save where that act asks, or leaves it to the
 *  team's setting and that is on now, and this arrival allows one; and the team's signed receipt where an archive
 *  served it. Of a file cut from a container it records nothing: the container's stand for it, neither stronger nor
 *  weaker, and a member may still ask for a timestamp of its own. What is held already for that document is not owed
 *  again, and an archive is asked to save only an address that came at it. The two timestamps stand apart, and neither
 *  held spares the other. An arrival no person gave is owed one of its own where the only one held or owed was for a
 *  person's, since that one may never be shown.
 *
 *  A document fetched signed in is kept with the place it came through, so that its expunging forgets that place
 *  (`forgetDocument`). To state none of one the caller itself fetched signed in is a defect and throws.
 *
 *  It asks no one, so a slow service delays no capture. The consumer then asks, only over a capture provenance answers
 *  a receipt of; where every service asked failed it asks again an hour and a day later, and then leaves it as failed.
 *  A service held by the team's own pace was not asked, which spends none of those. A receipt waits for a signing key.
 *  A pause of unattended fetching does not stop the consumer: it finishes captures already made, and whether an archive
 *  is asked was settled at the act. The team's setting is read again before an archive is asked for its sake alone. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export const oweAttestations: (
  fetching: Fetching,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  archiveSave: ArchiveSaveChoice,
  arrival: ArrivalStated,
) => void = oweAttestationsImpl;

/** Takes fetch's handle, the context of a member's session and a capture, and owes it a timestamp asked for as one of a
 *  day's end, where the document it is at has none, or refuses: for a case that needs one of a document that was owed
 *  none, such as a file cut from an archive a person gave. It answers when it is asked for, the next 03:00 UTC that no
 *  arrival's own day still holds, or `null` where one is held. Only this and `oweAttestations` make such a
 *  timestamp. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:fj0ceq — Material a person gave gets a second timestamp, at a fixed hour after the day it came in has ended
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const oweDayEndTimestamp: (
  fetching: Fetching,
  ctx: CallContext,
  capture: Sha256Hex,
) => Promise<Outcome<{ readonly due: Instant | null }, NotASession | CaptureUnseen>> = oweDayEndTimestampImpl;

/** Takes fetch's handle and leaves the alarm armed at the wake its consumers want, returning the instant it is set for,
 *  or `null`. Called once the transaction `oweAttestations`, `forgetDocument` or `forgetMemberSignIns` joined has
 *  committed. What is owed and never armed for is still found at the next start, at the next firing, or at a
 *  request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armAttestations: (fetching: Fetching) => Promise<Instant | null> = armAttestationsImpl;

/** A sign-in a document came through: a member's, at a place; or every one another document came through, such as the
 *  page it is a part of. */
export type SignedInThrough =
  { readonly member: Actor; readonly place: SourcePlace } | { readonly document: Id<string> };

/** Takes fetch's handle, the open transaction, which it joins, a document and a sign-in it came through beside the one
 *  its arrival stated to `oweAttestations`, as where a page's parts are finished at another place than the page was
 *  fetched at; and keeps it with the document, so that its expunging forgets that place too (`forgetDocument`). One
 *  kept already is kept once. To name a site that is no host is a defect and throws. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const keepDocumentPlace: (
  fetching: Fetching,
  tx: Transaction,
  document: Id<string>,
  through: SignedInThrough,
) => void = keepDocumentPlaceImpl;

/** Takes fetch's handle, the open transaction of the package that expunges a document, which it joins, and the
 *  document, and removes everything held here of its captures: what is owed, every asking and token, the team's
 *  receipts, and the archives' index rows that would leave with it. A key the team signed with stays. Where it came
 *  signed in, what is remembered for the member at each place it came through goes too, since the source may keep the
 *  document's words there and nobody else could open it to look: it is used no more from the commit on, and the
 *  consumer destroys it (`armAttestations`). The member signs in there again. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetDocument: (fetching: Fetching, tx: Transaction, document: Id<string>) => void = forgetDocumentImpl;

/** Takes fetch's handle, the call's context and a capture's digest, and returns its attestations, or refuses a capture
 *  of which the context may see no receipt, held or not. A container's are carried only where its own receipt may be
 *  seen. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
export const attestationsOf: (
  fetching: Fetching,
  ctx: CallContext,
  capture: Sha256Hex,
) => Outcome<Attestations, CaptureUnseen> = attestationsOfImpl;

/** The capture holds no such token. */
export type TokenUnknown = "token_unknown";

/** Takes fetch's handle, the call's context, a capture and the digest of a timestamp's token, and returns the token's
 *  own bytes, for anyone to check with a standard tool, or refuses. */
// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
// canon:n6erg1 — The formats: SHA-256, RFC 3161 timestamps, WARC or WACZ, public archives and documented plain JSON
export const timestampToken: (
  fetching: Fetching,
  ctx: CallContext,
  capture: Sha256Hex,
  token: Sha256Hex,
) => Outcome<Uint8Array, CaptureUnseen | TokenUnknown> = timestampTokenImpl;

/** Takes fetch's handle, the context of a member's session and a capture, asks now for whichever of its attestations is
 *  not held, but never for a timestamp of a day's end, and returns its attestations as they then stand; for a cut file
 *  it asks for its containers'. An archive is asked only where a member had asked for that save, at the capture or
 *  since, or where the team's setting asked for it then and is on now, so nothing is made public that neither a member
 *  nor the team chose; the act that calls this still says so to its member. It is for the retry before a case is
 *  signed. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const retryAttestations: (
  fetching: Fetching,
  ctx: CallContext,
  capture: Sha256Hex,
) => Promise<Outcome<Attestations, NotASession | CaptureUnseen>> = retryAttestationsImpl;

/** Takes a capture and asks now for a trusted timestamp over it, answering how that came out. The service is sent the
 *  digest alone. It is never one of a day's end. Admitted to a member's session. */
// canon:erg9nx — Get a trusted timestamp or co-attest a capture
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const requestTimestamp: Op<
  { readonly capture: Sha256Hex },
  TimestampHeld | AttestationFailed | AttestationPaced,
  ArgumentsMalformed | NotASession | CaptureUnseen,
  "authored"
> = requestTimestampImpl;

/** No archive save may be asked of the capture: no arrival of it the caller may see was fetched from the source itself
 *  without a login and keeps its address whole. `NoArchiveSave` says which it was. */
export type NotArchivable = "not_archivable";

/** Takes a capture and asks a public archive now to copy its address, answering how that came out. It publishes that
 *  someone is interested in the address, which cannot be taken back; the request says nothing of the team or the
 *  member. One declined at the capture, or not made because the team's setting was off or was turned off, may be asked
 *  here. Admitted to a member's session. */
// canon:a91wgz — Document
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const requestArchiveSave: Op<
  { readonly capture: Sha256Hex },
  ArchiveCopyHeld | AttestationFailed | AttestationPaced,
  ArgumentsMalformed | NotASession | CaptureUnseen | NotArchivable,
  "authored"
> = requestArchiveSaveImpl;

/** Takes fetch's handle and bytes the team itself made, such as a sealed summary, and asks for a trusted timestamp over
 *  them, returning the authority, the instant the token states (`null` where it cannot be read) and the token; or why
 *  none was given, `host_held` also where the team's browser could not carry the request. These bytes have no receipt,
 *  since they were made here and not taken in; the team vouches for them by having made them. It takes the bytes, never
 *  a digest, so none is asked over what was not seen; and it keeps nothing. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:yx50q3 — A timestamp is requested only over bytes the system took in, as its own receipt shows, or made itself
export const timestampMade: (
  fetching: Fetching,
  made: Uint8Array,
) => Promise<
  | Outcome<{ readonly service: string; readonly states: Instant | null; readonly token: Uint8Array }, AttestFailure>
  | Refused<HostHeld, { readonly until: Instant }>
> = timestampMadeImpl;

// ---- the team's own signature ----

/** The namespace every signature of the team's own key is made in, `found/signatures`' `NS_TEAM`, so that none is read
 *  as a member's or a release's. */
export const TEAM_NAMESPACE: typeof NS_TEAM = TEAM_NAMESPACEImpl;

/** What kind of statement the team signs for another package: lower-case words of `[a-z0-9]` joined by hyphens, a slash
 *  and a version. It is never a `TeamReceipt`'s own kind. Made by `parseStatementKind`. */
export type StatementKind = Branded<string, "StatementKind">;

/** The value is not a statement's kind, or is the receipt's. */
export type StatementKindMalformed = "statement_kind_malformed";

/** Takes a value and returns it as a statement's kind, or refuses it. */
export const parseStatementKind: (value: unknown) => Outcome<StatementKind, StatementKindMalformed> =
  parseStatementKindImpl;

/** No signing key is set, or the one set cannot be read. */
export type SigningKeyMissing = "signing_key_missing";

/** Takes fetch's handle, a kind and a digest, and signs, with the team's key, the `TeamStatement` of the two; or
 *  refuses. Whether the statement may be made is its caller's to judge. */
export const signStatement: (
  fetching: Fetching,
  kind: StatementKind,
  digest: Sha256Hex,
) => Promise<Outcome<TeamSignature, SigningKeyMissing>> = signStatementImpl;

/** Takes fetch's handle, and returns every public key the team has signed with and when it first did, oldest first, so
 *  that what was signed before a key was replaced can still be checked. The private key is never kept or answered. */
export const teamKeys: (fetching: Fetching) => readonly { readonly publicKey: string; readonly firstUsed: Instant }[] =
  teamKeysImpl;

// ---- requests in a service's own protocol ----

/** A service another package speaks to in the service's own protocol, such as an AI provider, or the team's own domain
 *  as it answers the public. Held by the package that declared it. */
export type Service = Branded<object, "Service">;

/** Takes fetch's handle, a host's name, the requests a minute the service allows, or `null` for the ordinary appetite,
 *  and whether the host is an outside party's or the team's own, and returns the service, or refuses. It is for a party
 *  whose protocol the declaring package itself speaks; a document, a search and anything a member or the assistant
 *  names goes through `fetchAddress`. An outside service is asked by the team's browser, as every outside party is, and
 *  an own one over the main program's own network. An outside service is never one of the team's own hosts, and an own
 *  one always is. It may be declared at any time, since a member may connect a service of the team's own choosing; the
 *  figure may be over `APPETITE_MOST`, which documents asked of that host still keep to. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:cwk1n8 — The governor names no host
export const declareService: (
  fetching: Fetching,
  host: string,
  perMinute: number | null,
  whose: "outside" | "own",
) => Outcome<Service, HostMalformed | AppetiteMalformed | OwnHost | NotOwnHost> = declareServiceImpl;

/** The host is not one of the team's own, or those cannot be read. */
export type NotOwnHost = "not_own_host";

/** The address is not on the service's host. */
export type ServiceOtherHost = "service_other_host";

/** A header of the request tells of a browser, a cookie or a host. */
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export type ServiceHeaderRefused = "service_header_refused";

/** What a service answered, whatever its status. It says nothing of how a fetch was made, for whom or by what act, so
 *  provenance records no receipt from it and it becomes no capture. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type ServiceAnswer = { readonly status: number; readonly headers: readonly Header[]; readonly body: Body };

/** Takes fetch's handle, a service, a request to its host over https and bounds, and returns what it answered, or
 *  refuses. It keeps the host's one allowance and cool-off, follows no redirect, presents no member's browser, and
 *  neither keeps nor logs the request. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export const callService: (
  fetching: Fetching,
  service: Service,
  request: OutgoingRequest & { readonly address: PublicAddress },
  bounds: Pick<FetchBounds, "mostBytes" | "answerWithinMs">,
) => Promise<
  | Accepted<ServiceAnswer>
  | Refused<ServiceOtherHost | ServiceHeaderRefused | AddressNotHttps | PrivateAddress | RequestsSpent>
  | BrowserRefusal
  | Refused<BodyTooLarge, OverLimit>
  | Refused<HostHeld, { readonly host: string; readonly why: CoolingOff | AllowanceSpent; readonly until: Instant }>
  | Refused<SourceFailed, { readonly reason: FailureReason; readonly status: number | null }>
> = callServiceImpl;
