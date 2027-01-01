// The contract of `intake/member-sign-ins`: what a member's own access to a source brings. The sign-ins kept for a
// member in the team's browser, from their opening to their being forgotten; a copy handed over from a member's own
// browser; and which document came through which place.
//
// What is remembered of a sign-in is the browser's own to keep and to open (`fleet/browser`); a member's secret, an
// opening and a ticket pass through a call here and are written nowhere. A fetch made signed in is judged and made by
// `intake/fetch`, which asks this package through the slot `registerMemberPlaces`; and no request of a sign-in goes to
// an outside host but as that package lets it. Every refusal is a code; the words are the edge's.

import type { Browser, BrowserNotice, MemberSecret, Opening, OwnerName, SignInTicket } from "@civicsmith/fleet-browser";
import type {
  ActiveMemberReader,
  ActNotInForce,
  AddressCode,
  BrowserDown,
  BrowserFull,
  BrowserRefusal,
  ChargeMembersAct,
  Fetching,
  FetchNotCallers,
  HostMalformed,
  LoginAbsent,
  LoginNotDirected,
  MemberPlacesRegistered,
  NotRemembered,
  OwnHost,
  PublicAddress,
  SecretOther,
  SourcePlace,
} from "@civicsmith/intake-fetch";
import type {
  ArgumentsMalformed,
  CapabilityMissing,
  ContributeReader,
  NotASession,
} from "@civicsmith/kernel-authority";
import type { Accepted, Branded, Id, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { LastDepartureReader } from "@civicsmith/kernel-members";
import type { CallContext, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { CopyStated, Fetch as FetchMade } from "@civicsmith/kernel-provenance";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  CorpusScope,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { cutHandOvers as cutHandOversImpl } from "./src/cut.ts";
import {
  beginHeldCopy as beginHeldCopyImpl,
  beginOwnBrowserFetch as beginOwnBrowserFetchImpl,
  beginSourceSignIn as beginSourceSignInImpl,
  forgetSavedPassword as forgetSavedPasswordImpl,
  giveUpTeamAccount as giveUpTeamAccountImpl,
  judgeOwnBrowserAddress as judgeOwnBrowserAddressImpl,
  MEMBER_SIGN_INS_PACKAGE as MEMBER_SIGN_INS_PACKAGEImpl,
  mendSourceSignIns as mendSourceSignInsImpl,
  ownBrowserName as ownBrowserNameImpl,
  sourceLogins as sourceLoginsImpl,
  withdrawSourceLogin as withdrawSourceLoginImpl,
} from "./src/declare.ts";
import { OWN_BROWSER_COSTS as OWN_BROWSER_COSTSImpl, takeHandOver as takeHandOverImpl } from "./src/hand-over.ts";
import { forgetPlacesOf as forgetPlacesOfImpl, keepDocumentPlace as keepDocumentPlaceImpl } from "./src/places.ts";
import {
  armMemberSignIns as armMemberSignInsImpl,
  browserOwner as browserOwnerImpl,
  closeSourceSignIn as closeSourceSignInImpl,
  forgetMemberSignIns as forgetMemberSignInsImpl,
  joinSourceSignIn as joinSourceSignInImpl,
  openSourceSignIn as openSourceSignInImpl,
} from "./src/sign-ins.ts";
import { startMemberSignIns as startMemberSignInsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; fetch's handle, by
 *  which it judges an address and has a sign-in's requests let go; the readers of the contribute capability, of active
 *  members and of a member's latest deactivation; the team's own browser, which in a copy that has none answers so; the
 *  clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type MemberSignInsStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly fetching: Fetching;
  readonly contribute: ContributeReader;
  readonly activeMember: ActiveMemberReader;
  readonly lastDeparture: LastDepartureReader;
  readonly browser: Browser;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables, no id kind,
 *  and its dependencies. The tables that keep whose browser is whose, the places in it and what of one is still to be
 *  destroyed are exempt from purge, so that a purge leaves no member's browser that nobody could destroy. No row of any
 *  table ever leaves the team, so it states no readings for an export. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const MEMBER_SIGN_INS_PACKAGE: PackageDeclaration<CorpusScope> = MEMBER_SIGN_INS_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that open a member's sign-in for a run, take a
 *  copy from their own browser or keep a document that came signed in. */
export type MemberSignIns = Branded<object, "MemberSignIns">;

/** This package's consumer could not be registered; the detail carries the scheduler's code. */
export type ConsumerUnregistered = "consumer_unregistered";

/** Takes what this package is given; fills fetch's slot `registerMemberPlaces`; provides every op below; registers the
 *  consumer `forget-sign-ins`, which destroys what is to be destroyed of a member's browser, trying until that is
 *  confirmed; and returns the handle, or refuses. Called once by the composition root, at startup, after `startFetch`.
 *
 *  The consumer finds by itself, at every wake asked of it, that a member is no longer active, or was deactivated since
 *  their browser was drawn, and destroys that browser. Such a browser is used for nothing from the deactivation on: a
 *  member who came back before the wake has none of it, and is given another. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const startMemberSignIns: (
  start: MemberSignInsStart,
) => Outcome<
  MemberSignIns,
  ConsumerUnregistered | MemberPlacesRegistered | OpNotOwned | OpNameTaken,
  { readonly schedulerCode?: string }
> = startMemberSignInsImpl;

/** Takes the handle and leaves the alarm armed at the wake this package's consumer wants, returning the instant it is
 *  set for, or `null`. Called once a transaction that `forgetPlacesOf` joined has committed, and after `browserOwner`. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armMemberSignIns: (signIns: MemberSignIns) => Promise<Instant | null> = armMemberSignInsImpl;

// ---- a member's own sign-ins ----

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

/** Takes the handle and the context of a member's own session, and returns the name of the browser kept for that
 *  member, or refuses. Their page makes their secret with it (`memberSecret`), so whoever serves that page gives it to
 *  them. It is drawn at random the first time it is asked for, says nothing of who they are, and is another once they
 *  have left and come back: the one before may then still have to be destroyed, so the caller calls `armMemberSignIns`
 *  after it. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const browserOwner: (signIns: MemberSignIns, ctx: CallContext) => Outcome<OwnerName, NotASession> =
  browserOwnerImpl;

/** Takes nothing, and answers the caller the name of their own browser, as `browserOwner` returns it, drawing it the
 *  first time, for their page to make their secret with (`memberSecret` of `fleet/browser`). It takes no member's name
 *  and tells of nobody else's browser. Admitted to a member's session. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const ownBrowserName: Op<
  Record<never, never>,
  { readonly owner: OwnerName },
  ArgumentsMalformed | NotASession,
  "authored"
> = ownBrowserNameImpl;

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

/** Takes the handle, the context of a member's session, their page's own request for a connection and the ticket it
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
  signIns: MemberSignIns,
  ctx: CallContext,
  request: Request,
  ticket: unknown,
) => Promise<
  | Accepted<{ readonly response: Response; readonly ended: Promise<void> }>
  | Refused<NotASession | SignInOver>
  | BrowserRefusal
> = joinSourceSignInImpl;

/** Takes the handle, the context of the run's member's own session, a place of theirs, the run and their secret, and
 *  opens the place for that run, answering what the run carries in its `Order` of `intake/fetch` and until when, or
 *  refuses. It is asked by the package that keeps the run, in a call of the member's open page, when the run meets a
 *  source they are signed in to, and only while their direction to use it is being carried out (`Mandate.directsLogin`
 *  of `intake/fetch`); never on a timer, nor because a page was opened or stays open. The run asks again when it ends,
 *  and the member is asked nothing. Whoever holds the opening keeps it in the run's working memory alone. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const openSourceSignIn: (
  signIns: MemberSignIns,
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

/** Takes the handle, a member and an opening made for a run of theirs, and ends it, as when the direction it was
 *  made for is done; or, with `null`, ends every opening of theirs and any sign-in under way, as when they sign out.
 *  Where the browser cannot be asked they end by themselves, and none is taken here from now on. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const closeSourceSignIn: (signIns: MemberSignIns, member: Actor, opening: Opening | null) => Promise<void> =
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

/** Takes the handle and a member who has left the team, and has their whole browser destroyed, in a transaction of its
 *  own: none of it is used from then on, and the consumer destroys it, trying until that is confirmed; the alarm is
 *  armed for it before this ends. It joins no transaction, since members are kept in another scope: it is what
 *  `registerDepartureWatcher` of `kernel/members` is given, and is called once the deactivation is committed. Where
 *  nobody calls it, or it fails, the consumer finds by itself, at its next wake, that the member is no longer active,
 *  or was deactivated since their browser was drawn. One who comes back is given another, however soon. */
// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export const forgetMemberSignIns: (signIns: MemberSignIns, member: Actor) => Promise<void> = forgetMemberSignInsImpl;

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
 *  network, and Civicsmith asks the source nothing. Its effect cannot be taken back once the source is asked, and its
 *  weight says so. A copy that the browser holds already is `beginHeldCopy`'s. Admitted to a member's session alone, so
 *  that none is ever begun by the assistant or unattended. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const beginOwnBrowserFetch: Op<
  { readonly address: PublicAddress; readonly costsShown: readonly OwnBrowserCost[] },
  OwnBrowserAddress & { readonly ticket: HandOverTicket; readonly until: Instant },
  ArgumentsMalformed | NotASession | AddressCode | OwnHost | CostsUnshown,
  "authored"
> = beginOwnBrowserFetchImpl;

/** Takes the address of a copy that a tool installed in the member's browser holds already, and the costs the member was
 *  shown, and answers a ticket as `beginOwnBrowserFetch` does, as the member files the copy. The page was open and the
 *  source asked before this: nothing is opened, nobody is asked, and its weight says that nothing leaves. Admitted to a
 *  member's session alone. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
export const beginHeldCopy: typeof beginOwnBrowserFetch = beginHeldCopyImpl;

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

/** Takes the handle, the open transaction of the commit that begins the bytes' upload, which it joins, the call's
 *  context, a ticket from outside, the means and the account the member states, and what the browser stated of the copy
 *  (`null`, as where it is not given, for nothing), and spends the ticket, returning what the capture is to record once
 *  the bytes are in; or refuses, before any are sent. It is spent once, in the session of
 *  the member who began it, and only if the commit lands. The upload may outlast the ticket. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export const takeHandOver: (
  signIns: MemberSignIns,
  tx: Transaction,
  ctx: CallContext,
  ticket: unknown,
  means: HandOverMeans,
  signedInAs: FetchMade["signedInAs"],
  copy?: CopyStated | null,
) => Outcome<HandOver, HandOverAbsent> = takeHandOverImpl;

/** Takes the handle, the caller's open transaction, which it joins, an address and the shorter one it is kept as from
 *  now on, and ends every open hand-over of the longer, which `namesAddress` of `intake/fetch` finds. It is a part of
 *  `cutAddress` of `intake/attestations`, which alone calls it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cutHandOvers: (
  signIns: MemberSignIns,
  tx: Transaction,
  address: PublicAddress,
  kept: PublicAddress,
) => void = cutHandOversImpl;

// ---- the places a document came through ----

/** A sign-in a document came through: a member's, at a place; or every one another document came through, such as the
 *  page it is a part of. */
export type SignedInThrough =
  { readonly member: Actor; readonly place: SourcePlace } | { readonly document: Id<string> };

/** Takes the handle, the open transaction, which it joins, a document and a sign-in it came through: the one its
 *  arrival stated, which `oweAttestations` of `intake/attestations` passes on here, or another, as where a page's parts
 *  are finished at another place than the page was fetched at; and keeps it with the document, so that its expunging
 *  forgets that place too (`forgetPlacesOf`). One kept already is kept once. To name a site that is no host is a defect
 *  and throws. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const keepDocumentPlace: (
  signIns: MemberSignIns,
  tx: Transaction,
  document: Id<string>,
  through: SignedInThrough,
) => void = keepDocumentPlaceImpl;

/** Takes the handle, the open transaction, which it joins, and a document that is expunged, and has what is remembered
 *  for the member at each place it came through destroyed, since the source may keep the document's words there and
 *  nobody else could open it to look: it is used no more from the commit on, and the consumer destroys it
 *  (`armMemberSignIns`). Which sign-ins the document came through is removed in that transaction. It is a part of
 *  `forgetDocument` of `intake/attestations`, which alone calls it. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const forgetPlacesOf: (signIns: MemberSignIns, tx: Transaction, document: Id<string>) => void =
  forgetPlacesOfImpl;
