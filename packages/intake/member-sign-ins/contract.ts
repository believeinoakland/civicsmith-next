// The contract of `intake/member-sign-ins`: what a member's own access to a source brings. The sign-ins kept for a
// member in the team's browser, from their opening to their being forgotten; a copy handed over from a member's own
// browser; and which document came through which place.
//
// Every request to an outside host, and the judging of a fetch made signed in, are `intake/fetch`'s. For now this
// contract has its own declaration, start and handle, and passes the rest on from `intake/fetch`: each of those items is
// declared, explained, bound and provided in that package, and this one keeps nothing. Whoever needs one of them takes
// it from here, and gives it this package's handle.

import type { Browser } from "@civicsmith/fleet-browser";
import type { ActiveMemberReader, Fetching } from "@civicsmith/intake-fetch";
import type { ContributeReader } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { LastDepartureReader } from "@civicsmith/kernel-members";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type { Clock, CorpusScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import { MEMBER_SIGN_INS_PACKAGE as MEMBER_SIGN_INS_PACKAGEImpl } from "./src/declare.ts";
import { startMemberSignIns as startMemberSignInsImpl } from "./src/start.ts";

// ---- binding ----

/** What this package is given at startup: its store handle; its holds on ops and the scheduler; fetch's handle; the
 *  readers of the contribute capability, of active members and of a member's latest deactivation; the team's own
 *  browser, which in a copy that has none answers so; the clock and the randomness. */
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

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, no table and no id kind,
 *  and its dependencies. */
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const MEMBER_SIGN_INS_PACKAGE: PackageDeclaration<CorpusScope> = MEMBER_SIGN_INS_PACKAGEImpl;

/** This package's handle, given by the composition root to the packages that open a member's sign-in for a run, take a
 *  copy from their own browser or keep a document that came signed in. */
export type MemberSignIns = Fetching;

/** Takes what this package is given, and returns its handle, which is fetch's own, since every item passed on here reads
 *  what fetch keeps. It refuses nothing. Called once by the composition root, at startup, after `startFetch`. */
export const startMemberSignIns: (start: MemberSignInsStart) => Outcome<MemberSignIns, never> = startMemberSignInsImpl;

// ---- a member's own sign-ins ----

export type {
  ChargeMalformed,
  LoginKind,
  NoticesUntold,
  SignInForgotten,
  SignInOver,
  SourceLogin,
} from "@civicsmith/intake-fetch";
export {
  armMemberSignIns,
  beginSourceSignIn,
  browserOwner,
  closeSourceSignIn,
  forgetMemberSignIns,
  forgetSavedPassword,
  giveUpTeamAccount,
  joinSourceSignIn,
  mendSourceSignIns,
  openSourceSignIn,
  sourceLogins,
  withdrawSourceLogin,
} from "@civicsmith/intake-fetch";

// ---- a fetch in a member's own browser ----

export type {
  CostsUnshown,
  HandOver,
  HandOverAbsent,
  HandOverMeans,
  HandOverTicket,
  OwnBrowserAddress,
  OwnBrowserCost,
} from "@civicsmith/intake-fetch";
export {
  beginOwnBrowserFetch,
  cutHandOvers,
  judgeOwnBrowserAddress,
  OWN_BROWSER_COSTS,
  takeHandOver,
} from "@civicsmith/intake-fetch";

// ---- the places a document came through ----

export type { SignedInThrough } from "@civicsmith/intake-fetch";
export { forgetPlacesOf, keepDocumentPlace } from "@civicsmith/intake-fetch";
