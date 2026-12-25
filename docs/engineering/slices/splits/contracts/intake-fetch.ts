// The contract of `intake/fetch`: every request the team's copy makes to an outside host. Whose act a fetch is and what
// directed it; the pace each host is kept to; one fetch of a public address by whatever route reaches it (the publisher,
// a Drive export, another public route of the same publisher, a web archive); a page's parts and its rendering; what
// asking an address has come to, and what web archives hold of it. Every request to an outside party leaves by the
// team's own browser, `fleet/browser`, since one the main program sends itself names the team.
//
// It keeps no evidence: it answers bytes and what was observed, and the package that captures them hashes, stores and
// receipts them. Members' sign-ins are kept by `intake/member-sign-ins`, and what others can check a capture by is
// `intake/attestations`'. Every refusal is a code with what was tried and what could be done next; the words are the
// edge's.

import type { Browser, MemberSecret, Opening, Oversight } from "@civicsmith/fleet-browser";
import type { CapturePlan, Fence } from "@civicsmith/found-html-capture";
import type { ArgumentsMalformed, ContributeReader } from "@civicsmith/kernel-authority";
import type { Accepted, Branded, Id, Instant, Outcome, Refused, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type {
  AddressVaried,
  DirectedByNone,
  DirectingAct,
  DirectingActKind,
  Fetch as FetchMade,
} from "@civicsmith/kernel-provenance";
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
 *  answer began in the time allowed; or none may be sent (`RequestsSpent`). */
export type Unanswered = { readonly unanswered: "unreachable" | "no_answer" | RequestsSpent };

/** The main program's own network, given by the composition root to this package alone, which asks over it the team's
 *  own hosts and no one else's, since each request carries the team's name. It sends one request and answers what came
 *  back, waiting for the answer to begin no longer than the milliseconds given; it follows no redirect, and adds no
 *  header that tells of a browser or a member. */
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type Network = (request: OutgoingRequest, answerWithinMs: number) => Promise<IncomingAnswer | Unanswered>;

/** Answers whether that member is an active member of the team now, or `null` when it cannot tell, which refuses. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type ActiveMemberReader = (member: Actor) => boolean | null;

/** Answers whether that member is active and holds the contribute capability now, whoever is calling, or `null` when it
 *  cannot tell, which refuses. `ContributeReader` answers for a session alone; this one is asked where the assistant
 *  would use its member's sign-in to an account of the team's. */
// canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
export type MemberContributesReader = (member: Actor) => boolean | null;

/** Answers the hosts that are the team's own: each a host's name, or a name beginning with a dot for every host under
 *  it. The address members reach Civicsmith at, its workers' and the team's own domain are among them. `null` when it
 *  cannot tell, which refuses every fetch. */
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

/** What fetch is given at startup: its store handle; its hold on ops; the readers, each asked at each fetch and never
 *  kept, of the contribute capability, of active members and of whether one contributes, of the team's own hosts and of
 *  the locale its jurisdiction names (`null` for none); the team's own browser, by which every request to an outside
 *  party leaves, and which in a copy that has none answers so; the main program's own network, for the team's own hosts
 *  alone; the team's settings; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
export type FetchStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly memberContributes: MemberContributesReader;
  readonly ownHosts: OwnHostsReader;
  readonly locale: () => string | null;
  readonly browser: Browser;
  readonly ownNetwork: Network;
  readonly settings: FetchSettings;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

// ---- binding ----

/** What fetch declares to the store and to ops: its name, the corpus, its tables, no id kind, and its dependencies. The
 *  tables that keep each host's pace and the last number given to an attempt are exempt from purge, so that a purge has
 *  no number given twice; that last number leaves for administrators only, so that a team's copy put back does not give
 *  it again. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:pn1b6y — A cool-off survives a purge of the record
export declare const FETCH_PACKAGE: PackageDeclaration<CorpusScope>;

/** What fetch's exported rows name, for an export: nothing a check follows. The composition root registers it with the
 *  package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export declare const FETCH_READINGS: OwnerReadings;

/** Fetch's handle, given by the composition root to the packages that fetch. */
export type Fetching = Branded<object, "Fetching">;

/** Takes what fetch is given; provides every op below; and returns the handle, or refuses. It registers no consumer.
 *  Called once by the composition root, at startup. */
export declare const startFetch: (start: FetchStart) => Outcome<Fetching, OpNotOwned | OpNameTaken>;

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

/** The host is not a public host's name. */
export type HostMalformed = "host_malformed";

/** Takes a value from outside and returns it as a public address, or refuses it. Pure: it asks no one. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export declare const readPublicAddress: (value: unknown) => Outcome<PublicAddress, AddressCode>;

/** Takes fetch's handle and returns the fence `found/html-capture` asks of each part a page names: whether the address
 *  is public and none of the team's own hosts. While those hosts cannot be read it passes none. */
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export declare const fenceOf: (fetching: Fetching) => Fence;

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
export declare const readDriveAddress: (address: PublicAddress) => DriveAddress | null;

/** Takes an address that was found and one that is asked for, and returns how the second was made from the first, for a
 *  receipt to say; or `null` where they are the same, or differ in anything but a date or a number of at most 4 figures.
 *  The scheme, the host and the port are the same. One number is changed, or one date: in as many places as it stands
 *  in, its month and day with its year or without, by the month's English name or in figures, and always written as it
 *  was. Two years that name one budget are one date; two numbers never are, but where they are written just as a date
 *  is: nothing in an address tells number 7 of 2025 from July 2025. Pure. */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export declare const addressVaried: (found: PublicAddress, asked: PublicAddress) => AddressVaried | null;

// ---- whose act a fetch is, and what directed it ----

/** What a fetch is for: `read`, where what comes is only read, and nothing of it becomes evidence; or `capture`, where
 *  it may enter the record. An act may let an address be read that nobody may capture under it. */
export type FetchPurpose = "read" | "capture";

/** What an act that directs fetches authorizes, as the package that keeps it answers now: the member it is done for;
 *  whether it names that address, asked of the address itself and again of each address a redirect leads to; whether it
 *  only finishes what a member asked for in their own session, which a pause of unattended fetching does not stop (so
 *  it is `true` of another team's case being brought in, and `false` of a watch on its docket, both of the kind
 *  `import`); and whether that member directed the run to use their sign-in at that place. An address an assistant's
 *  run asks to capture is covered only where the run's owner found it word for word in what the system fetched during
 *  the run, or in a document of the record that the run read and that is not confidential.
 *
 *  `covers` is told how the address was reached and what the fetch is for. One that a redirect leads to is judged by a
 *  request or a sweep as any other. A run covers it while it is open, since the source named it and not the assistant,
 *  in an answer fetched during the run, unless only a confidential document shows it.
 *
 *  `covers` is asked of an address in both its schemes, and either answer will do, since which of the two a site offers
 *  says nothing of what the act named. Where the fetch is signed in, an address a redirect leads to is given without
 *  its query, which may hold the session's own key, unless it is the very address asked for.
 *
 *  `variedFrom` is asked of a run alone, about an address it does not cover, in both schemes too: it answers the
 *  address so found that this one was made from, within the few such tries a run has, else `null`. Fetch compares the
 *  two itself (`addressVaried`) and refuses the address where more than a date or a short number was changed.
 *
 *  `whyNot` is asked of a run alone, in that run's own call and about the order's own address, where neither lets the
 *  fetch be made: it answers why, or `null` where that would tell the caller what they may not see.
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
  readonly covers: (address: PublicAddress, reached: "asked" | "by_redirect", purpose: FetchPurpose) => boolean;
  readonly variedFrom?: (address: PublicAddress, reached: "asked" | "by_redirect") => PublicAddress | null;
  readonly whyNot?: (address: PublicAddress, purpose: FetchPurpose) => NotCoveredWhy | null;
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
export declare const registerMandateReader: (
  fetching: Fetching,
  kind: DirectingActKind,
  reader: MandateReader,
) => Outcome<true, MandateReaderRegistered>;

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
export declare const registerUnattendedGate: (
  fetching: Fetching,
  gate: UnattendedGate,
) => Outcome<true, UnattendedGateRegistered>;

/** Takes fetch's handle and the context of a member's own call, and keeps the identification that member's browser
 *  presented, with the hints it sent beside it, in place of what was kept before, for the fetches later made for them
 *  when they are not there. A package calls it where a member's act creates or takes over standing intent, before that
 *  act's own transaction: it commits by itself, so it is not called inside a transaction. Fetch keeps it itself at each
 *  fetch made in a member's own call, and it is kept at each authored op of this package, of `intake/member-sign-ins`
 *  and of `intake/attestations`, never at a look. A browser that presents none is kept as presenting none. A context of
 *  any other class, or of a member who is away, keeps nothing. No item answers what is kept. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export declare const keepBrowser: (fetching: Fetching, ctx: CallContext) => void;

/** Where a member is signed in: the source's site, by its host's name alone, and whose account it is, their own or one
 *  of the team's. Each member signs in to the team's for themselves, and no place is anybody's but the member's who
 *  signed in there. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SourcePlace = { readonly site: string; readonly whose: "own" | "team" };

/** How a fetch is signed in: the place, and what opens it. In a member's own call that is the secret their page holds
 *  (`memberSecret` of `fleet/browser`), with what they were shown that the source charges, `null` where it states no
 *  charge: fetch opens the place for this one call and closes it when the call's work ends, or its body does. In the
 *  assistant's it is the opening `openSourceSignIn` of `intake/member-sign-ins` gave for its run. Neither is ever kept,
 *  logged or answered here. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export type SignIn =
  | { readonly place: SourcePlace; readonly secret: MemberSecret; readonly chargeShown: string | null }
  | { readonly place: SourcePlace; readonly opening: Opening };

/** What is to be fetched, and by what right. With no directing act, the address is one the member named in this very
 *  call. A fetch is signed in only in a member's own call, under no act or under a request of that same member's; or in
 *  the assistant's, under its own run, at the place its member directed it to use (`Mandate.directsLogin`), and then
 *  only where that place states no charge. `purpose` is `capture` where it is left out; whoever says `read` captures
 *  nothing of what comes. */
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export type Order = {
  readonly address: PublicAddress;
  readonly directedBy: DirectingAct | DirectedByNone;
  readonly signIn: SignIn | null;
  readonly purpose?: FetchPurpose;
};

/** The call may direct no such fetch: a stranger's or the operator's; an assistant's, save under the act that is its
 *  own run; the scheduler's with no act; one made for a member who is away; or a fetch signed in otherwise than an
 *  `Order` says, one opened by what is the other class's to open it by among them. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type FetchNotCallers = "fetch_not_callers";

/** No act of that id, in force and seen by the call, directs a fetch; the cases are not told apart. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
export type ActNotInForce = "act_not_in_force";

/** The act does not name that address; or it is a run's, made from an address it found by changing more than a date or
 *  a short number. A reason the caller may be told is answered in its place (`NotCoveredWhy`). */
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
export type AddressNotCovered = "address_not_covered";

/** Why a run does not cover an address, where its owner lets the caller be told (`Mandate.whyNot`). */
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export type NotCoveredWhy =
  /** Its member alone showed it the address: it may read it, and only they capture it. */
  | "address_undirected"
  /** A confidential document alone holds it, so asking there could tell its owner who has it: a member decides. */
  | "address_in_confidence"
  /** It was made from one the run found, and the run has tried as many such as it may. */
  | "varied_spent";

/** Unattended fetching is paused, or whether it is cannot be told. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export type UnattendedPaused = "unattended_paused";

/** The member the fetch is for is not an active member, or that cannot be told. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export type MemberGone = "member_gone";

/** The member's browser has never been read, so there is nothing true to present as. It is read at the next of their
 *  acts that `keepBrowser` names. */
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
 *  anew, since. `mendSourceSignIns` of `intake/member-sign-ins`, with the earlier one, mends it; without it the member
 *  forgets the place and signs in again. */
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
  | NotCoveredWhy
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

// ---- the places members are signed in at ----

/** A place where a member is remembered: the place, its site's name in the one form a host's has in a `PublicAddress`;
 *  and what the source charges, in the words of the member who signed in, or `null`. */
export type PlaceHeld = { readonly place: SourcePlace; readonly charge: string | null };

/** A place opened for the work of one call: what the browser takes it by; and `end`, called when that work ends, which
 *  closes what was opened for this call alone, does nothing a second time and never fails. */
export type PlaceOpened = { readonly opening: Opening; readonly end: () => Promise<void> };

/** What the package that keeps members' sign-ins answers of them, at each fetch made signed in. Fetch judges by it
 *  whose sign-in the order may use, whether a team's account may be used, and whether the charge was shown.
 *
 *  `placeFor` and `standsFor` answer at once, from rows of the corpus, and neither write nor ask the browser, so that
 *  an order can be judged inside an open transaction (`judgeOrder`). `placeFor` takes a member, a place and the
 *  address' host, and answers the place as it is held, or that nothing is remembered there, or that what is goes to
 *  another host alone. `standsFor` answers whether an opening was made for that member, place and run, and has not
 *  ended.
 *
 *  `open` opens the member's place for one call: with their secret, or by the opening their page made for the run,
 *  which it leaves open. Where it was not known until then how they are known there, it asks the browser, and may
 *  refuse what `placeFor` let pass. An answer that throws counts as `not_remembered`. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export interface MemberPlaces {
  placeFor(member: Actor, place: SourcePlace, host: string): Outcome<PlaceHeld, NotRemembered | LoginOtherHost>;
  standsFor(opening: Opening, member: Actor, place: SourcePlace, run: Id<string>): boolean;
  open(
    member: Actor,
    signIn: SignIn,
    host: string,
  ): Promise<Outcome<PlaceOpened, NotRemembered | SecretOther | LoginOtherHost | OpeningOver> | BrowserRefusal>;
}

/** The places members are signed in at are already registered. */
export type MemberPlacesRegistered = "member_places_registered";

/** Takes fetch's handle and what answers of the places members are signed in at, and registers it; there is one, which
 *  `intake/member-sign-ins` gives as it starts. Until it is registered nothing is fetched signed in: every such order
 *  is refused as `not_remembered`. */
export declare const registerMemberPlaces: (
  fetching: Fetching,
  places: MemberPlaces,
) => Outcome<true, MemberPlacesRegistered>;

/** Takes fetch's handle, the context of a member's session, a run and a place as `PlaceHeld` names it, and answers
 *  whether that run is in force, is the caller's own and was directed by them to use that sign-in
 *  (`Mandate.directsLogin`), or refuses. It is for the package that opens a place for a run, which asks it each time
 *  before it does. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export declare const loginDirected: (
  fetching: Fetching,
  ctx: CallContext,
  run: Id<string>,
  place: SourcePlace,
) => Outcome<true, ActNotInForce | FetchNotCallers | LoginNotDirected>;

/** Takes fetch's handle, and returns what the team's browser asks of each request of a member's sign-in at a source,
 *  and tells of each answer. The page they sign in on is let go at its host's pace, on an admission of its own; each
 *  other request, of which only the origin is told, goes unless its host is held; and none goes to a host that is not
 *  public or is one of the team's own. What a host answers is heard by its pace as any fetch's answer is. */
// canon:y0zxhv — How a fetch is admitted
// canon:fta7mj — There is one allowance and one cool-off per host for the whole instance, and admissions are serialized
export declare const signInOversight: (fetching: Fetching) => Oversight;

// ---- the team's browser not answering ----

/** The team's browser, by which every request to an outside party leaves, could not carry this one. It is a fact about
 *  the team's copy and never about the source, which may have been asked where the browser stopped at its work. Nothing
 *  is sent another way. */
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
export declare const askHost: (fetching: Fetching, address: PublicAddress) => HostAnswer;

/** The most requests a minute that documents, pages, archives and timestamps are asked of one host at: 60. No setting
 *  of the founder's, the operator's, the team's or a part's goes over it. A service declared on the same host may be
 *  allowed more, and what `fetchAddress` asks of that host still keeps to this. */
// canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
export declare const APPETITE_MOST: 60;

/** The figure is not a number above zero; or, but for a service's, it is over `APPETITE_MOST`. */
export type AppetiteMalformed = "appetite_malformed";

/** Takes fetch's handle, a host's name and a number of requests a minute, and states it as that host's appetite, for
 *  the part of the system that knows the party. It stands above the team's figure for every host and below the one the
 *  founder or the operator set for this one, and is stated afresh at each start. This package states the web archive's,
 *  24. */
// canon:cwk1n8 — The governor names no host
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export declare const stateAppetite: (
  fetching: Fetching,
  host: string,
  perMinute: number,
) => Outcome<true, HostMalformed | AppetiteMalformed>;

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
export declare const hostPaces: Op<Record<never, never>, readonly HostPace[], ArgumentsMalformed, "look">;

/** The session is not the founder's. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
export type NotTheFounder = "not_the_founder";

/** Takes a host and a number of requests a minute, or `null` to go back to the figure that would hold without it, and
 *  answers the host's pace. A cool-off in force stands. Admitted to the founder's session and to the operator. */
// canon:6xms4q — Every signed-in member may see what the governor is holding; among signed-in people only the founder changes an appetite
// canon:tw15x6 — Administrators do not run the copy
// canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
export declare const setHostAppetite: Op<
  { readonly host: string; readonly perMinute: number | null },
  HostPace,
  ArgumentsMalformed | NotTheFounder | HostMalformed | AppetiteMalformed,
  "authored"
>;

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
  /** Sign in to the source on its own page (`beginSourceSignIn` of `intake/member-sign-ins`), or use a place
   *  its `sourceLogins` answers this member.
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
 *  the source set only where a browser would. A sign-in is used for the address the order names and on no other route.
 *
 *  An address, in whichever scheme it was given, is asked over https first, and over http only where its site offers no
 *  https: no connection could be made, or its certificate did not hold, or it leads back to http. Both are asked on one
 *  admission. So is one a redirect leads to. Drive's file and an archive's copy are asked over https alone, which their
 *  hosts offer, and so is whatever is signed in to.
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
export declare const fetchAddress: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  bounds: FetchBounds,
) => Promise<(Accepted<Served | Unchanged> | (FetchRefusal & Explained)) & SaysAsked>;

/** Takes fetch's handle, the call's context and an order, and judges the order now as `fetchAddress` would in this same
 *  call, answering `true` or the refusal, so that a fetch asked for later can be refused as it is asked for. It asks
 *  the act that directs it of the order's own address alone. It sends nothing, books no admission, keeps no browser and
 *  records nothing, so it may be called inside a transaction; and it opens no place, so `secret_other` shows only at
 *  the fetch, as may `not_remembered`, `login_other_host` and `opening_over`, of which the browser has the last word.
 *  It promises nothing of the fetch itself, which is judged again when it is made. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:f5meeh — Fetching is governed by policy, never by the caller
export declare const judgeOrder: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
) => Outcome<true, Exclude<OrderCode, SecretOther>>;

/** Answers the other public addresses by which the publisher itself serves the record at an address, best first; none
 *  where it knows none. It makes them from what the system knows of the publisher's own interfaces. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export type OtherRoutes = (address: PublicAddress) => readonly PublicAddress[];

/** Other routes are already registered. */
export type OtherRoutesRegistered = "other_routes_registered";

/** Takes fetch's handle and the reader of a publisher's other public routes, and registers it; there is one. Until it
 *  is registered none is tried. */
// canon:0k1v7p — The public sources of any jurisdiction are reached with no setup by a member or administrator
export declare const registerOtherRoutes: (
  fetching: Fetching,
  routes: OtherRoutes,
) => Outcome<true, OtherRoutesRegistered>;

// ---- a page's parts ----

/** The visit is over, is another page's or member's, or is no longer known: the caller opens one with `openVisit`, and
 *  where that refuses so too, fetches the page again. */
export type VisitOver = "visit_over";

/** Takes fetch's handle, the call's context, the order a page was fetched under and a visit it was given, over or not,
 *  judges the order again, books one admission of the page's host and waits its gap, and returns a visit for taking up
 *  parts still to come, asking the host nothing, so its `source` always says `no`. The visit given says which serving
 *  of the page the parts are of, since those of an archived page come from its archive. It is known for thirty days. */
// canon:y0zxhv — How a fetch is admitted
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
export declare const openVisit: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  served: Visit,
) => Promise<(Accepted<Visit> | FetchRefusal | Refused<VisitOver>) & SaysAsked>;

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
export declare const fetchPart: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  plan: CapturePlan,
  bounds: Pick<FetchBounds, "mostBytes" | "answerWithinMs">,
) => Promise<(Accepted<PartServed> | FetchRefusal | Refused<VisitOver | NoPartLeft | AddressCode>) & SaysAsked>;

// ---- a page as a visitor saw it ----

/** One thing a page loaded as it rendered: its address, the kind the browser gave it, what became of it, and its bytes
 *  where the browser gave them. `blocked` is one this package did not let out. Where the page was signed in to, the
 *  address is given without its query, as `Observed` keeps one, and `addressSha256` is the digest of the whole as it
 *  was asked, by which it is matched to an address the page itself holds; else it is `null`. */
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
 *  named over https, is asked once, by a request with no browser, before the first of its parts. A part named over
 *  https at any other host is asked for so, as a browser asks. Loads are handed over one at a time, none after the
 *  answer, and never kept here. The document's bound is `found/runtime-limits`' for a rendered page.
 *
 *  A page that moves itself to another address, by its code or its markup, is held to all that a redirect is
 *  (`RedirectRefused`). A page an archive served is rendered from that archive's copies alone, as `fetchPart` takes its
 *  parts. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:dmsfv8 — A request's addresses and a sweep's source constraints are explicit allowlists of origins
// canon:xy09dq — Signed-in fetches and page rendering run in a browser of the team's own, in a container in its account
// canon:rfv6pz — Capture a page as a visitor saw it, from a web archive, or from a Drive link
// canon:y0zxhv — How a fetch is admitted
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export declare const renderPage: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  visit: Visit,
  take: (load: RenderLoad) => Promise<void>,
) => Promise<(Accepted<Rendered> | FetchRefusal | Refused<VisitOver | RenderEmpty>) & SaysAsked>;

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
export declare const reachabilityOf: (fetching: Fetching, address: PublicAddress) => Reachability | null;

/** The three figures the archive fallback is due by, as set for the team or by default (`FetchSettings`). */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export type FallbackFigures = {
  readonly afterFailures: number;
  readonly afterFewerFailures: number;
  readonly afterDays: number;
};

/** Takes fetch's handle, and returns the figures in force, for an act that counts its own failures
 *  (`FetchBounds.archive`). */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export declare const fallbackFigures: (fetching: Fetching) => FallbackFigures;

/** A position in the feed of attempts. Positions only increase. */
export type AttemptPosition = Branded<number, "AttemptPosition">;

/** One route asked for a document: its position; the document's address; the route, so that a copy got another way
 *  counts as a look; how it came out; why, where it brought nothing; where a redirect led, whether it was followed or
 *  refused, as `Observed` keeps addresses; and the instant. One made signed in leaves none, nor does a page's part or
 *  its rendering. It names no member, project or act, and stands for everyone who asks there; so what is expunged of
 *  one of them, an import's words or a request among it, leaves it, and only `cutFetchedAddress` takes an address out,
 *  from everyone who asks there. */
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
export declare const attemptsAfter: (
  fetching: Fetching,
  after: AttemptPosition | null,
  limit: number,
) => { readonly attempts: readonly Attempt[]; readonly next: AttemptPosition | null };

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
export declare const archiveRows: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  upTo: Instant,
) => Promise<Accepted<{ readonly rows: readonly ArchiveRow[]; readonly whole: boolean }> | Refused<OrderCode>>;

/** Takes fetch's handle, the call's context, the order for an address a document is held from, and an instant, and
 *  returns the addresses the web archives' index lists in that address' own folder up to then, each by its first copy
 *  there: not the address itself, nor any in a folder under it. It reads, keeps and answers as `archiveRows` does, and
 *  fetches none of them. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export declare const archiveFolder: (
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  upTo: Instant,
) => Promise<Accepted<{ readonly rows: readonly ArchiveRow[]; readonly whole: boolean }> | Refused<OrderCode>>;

/** Takes fetch's handle, the open transaction, which it joins, a document and an address it came at, and keeps what the
 *  archives' index says of that address with the document, what is read of it later too, so that those rows leave in an
 *  export with it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export declare const keepIndexRows: (
  fetching: Fetching,
  tx: Transaction,
  document: Id<string>,
  address: string,
) => void;

/** Takes fetch's handle, the open transaction, which it joins, and a document that is expunged, and removes the index
 *  rows kept with it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const forgetIndexRows: (fetching: Fetching, tx: Transaction, document: Id<string>) => void;

// ---- an address cut back ----

/** Takes a text that was kept as an address, and an address, and returns whether the text is that address, in either
 *  scheme and however it is spelled, or a web archive's address of a copy of it. It is for whoever keeps an address
 *  beside fetch and cuts it back where fetch does. Pure. */
export declare const namesAddress: (kept: string, address: PublicAddress) => boolean;

/** Takes fetch's handle, the caller's open transaction, which it joins, an address and the shorter one it is kept as
 *  from now on, and drops the longer from everything fetch holds, for everyone who asks there: attempts are kept under
 *  the shorter, without where they led; what asking the longer came to, the archives' index rows of it and its visits
 *  go. It is a part of `cutAddress` of `intake/attestations`, which alone calls it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export declare const cutFetchedAddress: (
  fetching: Fetching,
  tx: Transaction,
  address: PublicAddress,
  kept: PublicAddress,
) => void;

// ---- asking for an attestation ----

/** What the act that captured something says of an archive save: the capturing member's own choice for this one
 *  capture, either way; or `team_setting`, where they made none or no member was there to make one. */
// canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
export type ArchiveSaveChoice = "ask" | "declined" | "team_setting";

/** What is asked of a service that attests: of one of the timestamp authorities `found/signatures` lists, a timestamp,
 *  by that package's own request, which holds a digest and nothing else; or of the public archive, to copy an
 *  address. */
export type AttestorAsked =
  | { readonly of: "authority"; readonly authority: string; readonly request: Uint8Array }
  | { readonly of: "archive"; readonly address: PublicAddress };

/** What asking one came to. `answered`: the status; an authority's answer whole, `null` where it broke off or is over 1
 *  MiB, and for the archive; and the address of the copy the archive names, where that is of the address asked and was
 *  made within an hour of the asking, else `null`. `not_reached`: no answer came. `held`: the service is held by its
 *  host's pace, or the team's browser could not carry the request, until then; it is no attempt. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export type AttestorAnswer =
  | {
      readonly answer: "answered";
      readonly status: number;
      readonly bytes: Uint8Array | null;
      readonly copy: string | null;
      readonly at: Instant;
    }
  | { readonly answer: "not_reached"; readonly at: Instant }
  | { readonly answer: "held"; readonly until: Instant };

/** Takes fetch's handle and what is asked, sends one request to that service at its host's pace, naming nobody, and
 *  answers what it came to; it asks no other and tries nothing again. To name an authority that is not listed is a
 *  defect and throws. It is for `intake/attestations` alone, which settles whether the archive may be asked: that tells
 *  the public that someone is interested in the address. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export declare const askAttestor: (fetching: Fetching, asked: AttestorAsked) => Promise<AttestorAnswer>;

// ---- requests in a service's own protocol ----

/** A service another package speaks to in the service's own protocol, such as an AI provider, or the team's own domain
 *  as it answers the public. Held by the package that declared it. */
export type Service = Branded<object, "Service">;

/** Takes fetch's handle, a host's name, the requests a minute the service allows, or `null` for the ordinary appetite,
 *  and whether the host is an outside party's or the team's own, and returns the service, or refuses. It is for a party
 *  whose protocol the declaring package itself speaks; a document, a search and anything a member or the assistant
 *  names goes through `fetchAddress`. An outside service is never one of the team's own hosts, and an own one always
 *  is. It may be declared at any time, since a member may connect a service of the team's own choosing; the figure may
 *  be over `APPETITE_MOST`. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
// canon:cwk1n8 — The governor names no host
export declare const declareService: (
  fetching: Fetching,
  host: string,
  perMinute: number | null,
  whose: "outside" | "own",
) => Outcome<Service, HostMalformed | AppetiteMalformed | OwnHost | NotOwnHost>;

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
export declare const callService: (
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
>;
