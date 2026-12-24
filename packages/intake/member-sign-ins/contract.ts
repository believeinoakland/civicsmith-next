// The contract of `intake/member-sign-ins`: what a member's own access to a source brings. The sign-ins kept for a
// member in the team's browser, from their opening to their being forgotten; a copy handed over from a member's own
// browser; and which document came through which place.
//
// Every request to an outside host, and the judging of a fetch made signed in, are `intake/fetch`'s. For now this
// contract only passes items on from `intake/fetch`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Fetching as MemberSignIns } from "@civicsmith/intake-fetch";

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
  judgeOwnBrowserAddress,
  OWN_BROWSER_COSTS,
  takeHandOver,
} from "@civicsmith/intake-fetch";

// ---- timestamps and archive saves ----

export type { SignedInThrough } from "@civicsmith/intake-fetch";
export { keepDocumentPlace } from "@civicsmith/intake-fetch";
