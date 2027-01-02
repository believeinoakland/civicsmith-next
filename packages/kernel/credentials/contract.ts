// The contract of `kernel/credentials`: sessions and passwords, signing keys, AI credentials and their runs, and the
// resolver that tells ops who a presented credential is. Its tables live in the head. It holds every secret it checks
// only as a digest, and answers a secret once, when it is issued. It also keeps outside secrets for the packages that
// must present them again: those it holds only encrypted, and opens only to the package that keeps them.

import type { KeyKind, SshPublicKey } from "@civicsmith/found-signatures";
import type {
  CustodyReader,
  MemberAbsent,
  MemberSecrets,
  NotAnAdministrator,
  NotASession,
  PasswordWeak,
  ProjectId,
  ProjectReader,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  ItemHold,
  ItemKind,
  ItemKindRaised,
  ItemKindUnbound,
  ItemProducerMalformed,
  ItemProducerName,
  ItemProducerTaken,
} from "@civicsmith/kernel-notice";
import type {
  CallContext,
  CallerClass,
  CallerCountry,
  ClassResolver,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
} from "@civicsmith/kernel-ops";
import type {
  Actor,
  Clock,
  HeadScope,
  OwnerReadings,
  PackageDeclaration,
  PackageName,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import { awayCredentials as awayCredentialsImpl } from "./src/away.ts";
import { firstEntry as firstEntryImpl } from "./src/first-entry.ts";
import {
  administratorLinksUsed as administratorLinksUsedImpl,
  aiCredentials as aiCredentialsImpl,
  changePassword as changePasswordImpl,
  closeRun as closeRunImpl,
  endSignIn as endSignInImpl,
  issueRecoveryCodes as issueRecoveryCodesImpl,
  issueResetLink as issueResetLinkImpl,
  keyRoster as keyRosterImpl,
  keyStanding as keyStandingImpl,
  mintAiCredential as mintAiCredentialImpl,
  openRun as openRunImpl,
  recover as recoverImpl,
  recoveryCodesLeft as recoveryCodesLeftImpl,
  registerMemberKey as registerMemberKeyImpl,
  registerOwnKey as registerOwnKeyImpl,
  resetPassword as resetPasswordImpl,
  revokeAiCredential as revokeAiCredentialImpl,
  revokeOwnKey as revokeOwnKeyImpl,
  runOf as runOfImpl,
  securityPeriod as securityPeriodImpl,
  setKeyStatus as setKeyStatusImpl,
  signIn as signInImpl,
  signIns as signInsImpl,
  signOutEverywhere as signOutEverywhereImpl,
  signOut as signOutImpl,
  twoHoldRecoveryCodes as twoHoldRecoveryCodesImpl,
  withdrawResetLink as withdrawResetLinkImpl,
} from "./src/handles.ts";
import {
  ownerKeyReader as ownerKeyReaderImpl,
  pendingKeysReader as pendingKeysReaderImpl,
  SIGNING_KEY_KINDS as SIGNING_KEY_KINDSImpl,
} from "./src/keys.ts";
import {
  bindSecretsPackage as bindSecretsPackageImpl,
  declareSecretPurpose as declareSecretPurposeImpl,
  destroySecret as destroySecretImpl,
  keepSecret as keepSecretImpl,
  openSecret as openSecretImpl,
  parseSealedSecretId as parseSealedSecretIdImpl,
  replaceSecret as replaceSecretImpl,
  sealedSecrets as sealedSecretsImpl,
} from "./src/sealed.ts";
import {
  attemptFigures as attemptFiguresImpl,
  registerSecurityItems as registerSecurityItemsImpl,
  SECURITY_ITEMS as SECURITY_ITEMSImpl,
  SECURITY_PERIOD_DAYS as SECURITY_PERIOD_DAYSImpl,
} from "./src/security.ts";
import {
  exploringRuns as exploringRunsImpl,
  registerQuestionCheck as registerQuestionCheckImpl,
  runBearers as runBearersImpl,
  runSubjectOf as runSubjectOfImpl,
  sessionReader as sessionReaderImpl,
  startCredentials as startCredentialsImpl,
} from "./src/start.ts";
import {
  CREDENTIALS_PACKAGE as CREDENTIALS_PACKAGEImpl,
  CREDENTIALS_READINGS as CREDENTIALS_READINGSImpl,
} from "./src/tables.ts";
import { attemptCounter as attemptCounterImpl, attemptsWaiting as attemptsWaitingImpl } from "./src/tally.ts";
import { liveToken as liveTokenImpl, PUBLISHED_TOKENS as PUBLISHED_TOKENSImpl } from "./src/tokens.ts";

// ---- issued secrets and ids ----

/** A session's secret, as the interface presents it on every call. Answered once, at sign-in. */
export type SessionSecret = Branded<string, "SessionSecret">;

/** What a browser holds so that a later sign-in there is known to be from it: random, saying nothing of its member or
 *  itself, and good for nothing else but the reset link of an administrator, which opens only where they signed in
 *  (`resetPassword`). One a browser gives that was never issued is replaced. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export type BrowserMark = Branded<string, "BrowserMark">;

/** A session's id: what the record names the session by when it states which session delivered an attested act. Never
 *  the secret. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type SessionId = Branded<string, "SessionId">;

/** A bearer of an AI credential, as the assistant presents it for one segment of its run. Answered once, by
 *  `RunBearers`, and never to a session. */
export type RunBearer = Branded<string, "RunBearer">;

/** An AI credential's id: what the record names it by, and what its principal revokes it by. */
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
export type AiCredentialId = Branded<string, "AiCredentialId">;

/** A one-time link to choose a new password, answered once to the administrator who issued it. */
export type ResetSecret = Branded<string, "ResetSecret">;

/** A recovery code, answered once in a set to its member. */
export type RecoveryCode = Branded<string, "RecoveryCode">;

/** The credential the scheduler presents when it makes its own call's context: held by the composition root, given to
 *  the scheduler at startup, never presented at the door. */
export type SchedulerCredential = Branded<object, "SchedulerCredential">;

/** The credential under which a member away is looked for: held by the package given what makes it, for as long as one
 *  look takes, never presented at the door and never kept. */
export type AwayCredential = Branded<object, "AwayCredential">;

/** A run's id. */
export type RunId = Branded<string, "RunId">;

/** A signing key as its member registers it: the bare base64 of a public key's wire form, of either kind (`KeyKind` of
 *  `found/signatures`), as `normalizeKey` there reads it. */
export type SigningKey = Branded<string, "SigningKey">;

// ---- credentials read from the environment ----

/** The digest, through `kernel/grammar`'s `sha256`, of every token value ever published: a value whose digest is listed
 *  can never authenticate. Listed as digests, so the list does not publish the values again. */
export const PUBLISHED_TOKENS: ReadonlySet<Sha256Hex> = PUBLISHED_TOKENSImpl;

/** Takes a credential's value as read from the environment, and answers whether it is live: a non-empty string whose
 *  digest is not on `PUBLISHED_TOKENS`. A value that is not live is treated as not set, so a credential left blank or
 *  published refuses every call that presents it rather than letting one through. Every credential this package reads
 *  from the environment passes this test at its boundary. */
export const liveToken: (value: unknown) => boolean = liveTokenImpl;

// ---- binding and the resolver ----

/** What credentials declares to the store and to ops: its name, the head scope, its tables and its dependencies. The
 *  composition root binds it once to each. */
export const CREDENTIALS_PACKAGE: PackageDeclaration<HeadScope> = CREDENTIALS_PACKAGEImpl;

/** What credentials' rows name, for an export: no file, text or history, stated for each table whose rows travel. The
 *  composition root registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CREDENTIALS_READINGS: OwnerReadings = CREDENTIALS_READINGSImpl;

/** The value presented is not one of this package's credentials in form. */
export type CredentialMalformed = "credential_malformed";
/** No credential of that form is held: never issued, or no longer kept. */
export type CredentialUnknown = "credential_unknown";
/** The credential's term is over. */
export type CredentialExpired = "credential_expired";
/** The credential was revoked, or its session ended, or its run closed, or it was issued before its member's latest
 *  deactivation. */
export type CredentialRevoked = "credential_revoked";

/** The codes the class resolver refuses with. */
export type ResolveCode = CredentialMalformed | CredentialUnknown | CredentialExpired | CredentialRevoked;

/** Credentials' hold for the composition root: where the question check is registered, and what the issuer of bearers
 *  is taken from. Held by the composition root alone. */
export type CredentialsRoot = Branded<object, "CredentialsRoot">;

/** What starting credentials gives the composition root: its hold, the class resolver to register with ops, the member
 *  secrets to register with `kernel/authority`, the scheduler's credential, the sealed secrets it binds each keeping
 *  package to, and the password confirmer it gives the packages whose acts ask for one. The resolver names, from a
 *  presented credential: nothing presented, a caller with no credential, in the stranger's class; a session, its
 *  member, in the interface class; a bearer of an AI credential, that credential as the caller, in the assistant's
 *  class, with the run it is for and what that run is over, acting for the member it was minted for, or, minted for the
 *  team, for no member (`actsFor` is `null`), and refused once its run is closed; the scheduler's credential, the
 *  scheduler, in its class; the operator's bearer token, the operator, in the operator's class, carrying no member's
 *  sight (`actsFor` is `null`); and what `awayCredentials` makes, the member it was made for, away, in the interface
 *  class with that member's sight and no session. A credential resolves only to its own class, and no other credential
 *  is resolved: a probe resolves to nothing (`credential_unknown`), its class being undecided. No bearer token is
 *  issued in a member's name, so a member's credential is only a session, and a bearer token in a member's name
 *  resolves to nothing (`credential_unknown`). A session, or an AI credential minted for a member, issued before that
 *  member's latest deactivation is refused `credential_revoked` once they are active again, whether or not it was
 *  presented meanwhile. */
// canon:ca16ch — The credential that delivers an act decides when the record changes
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:pnz6j9 — An act delivered by a machine credential is recorded as the credential's class
// canon:f2erec — Session and machine credential
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
export type CredentialsStarted = {
  readonly root: CredentialsRoot;
  readonly resolver: ClassResolver<ResolveCode>;
  readonly secrets: MemberSecrets;
  readonly scheduler: SchedulerCredential;
  readonly sealed: SealedSecrets;
  readonly confirmPassword: PasswordConfirmer;
};

/** Takes credentials' store handle, its ops hold, the clock and randomness, and the operator's bearer token as read
 *  from the environment, provides every op below, and returns what the composition root registers, or refuses as
 *  `provideOp` does. A token that is not live (`liveToken`) is treated as not set, and then no bearer token resolves.
 *  The key outside secrets are sealed under, as read from the environment, is treated as not set when it is left out,
 *  is not live, or is shorter than 32 characters, and then no secret is sealed or opened (`seal_key_missing`). A key
 *  once used is never replaced: what was sealed under it opens under no other.
 *  Whether a member exists and is active it reads through `kernel/authority`'s `MEMBERS_EXPOSURE`, in the head with it.
 *  Called once, at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:49xw68 — An update never restates a held key that seals members' account references
export const startCredentials: (
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
  sealKey?: unknown,
) => Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> = startCredentialsImpl;

// ---- a member away ----

/** Takes a member, and makes the credential under which the system looks for them while they are away, as when it asks
 *  their standing question again: given to ops' `admitPackageCaller`, it gives a context said to be `away`, which
 *  carries that member's sight as it stands then, only reads and reaches no op. It answers for any handle: one no
 *  member holds, or whose member is deactivated, is refused when the context is asked for, by the code of whoever
 *  produces sight. It opens no session, is no use of one, and is made anew for each look. Whoever holds this looks for
 *  a member only at what that member asked for; but `intake/source-parts` looks for every active member at what they
 *  may see of a source, asked or not, while a complete copy of the team's record is made, to lock it for them alone or
 *  to tell them alone that it isn't locked; `slice/case-preparation` looks for each owner of a project whether something
 *  suggested against a claim of a prepared case waits for their decision, of which others learn only that their
 *  agreement is awaited; and the composition root looks for the member behind a sweep, whether the team already holds
 *  a more final document of what a link of its run names, and for a member who has a request for work, or is to be
 *  given one, whether they may see all it names. What is found is told to that member alone, but such a document, which
 *  whoever reads the sweep is told, and which is only ever one that the whole team may see; and that a request for work
 *  isn't with that member, or can't be given to them, with no reason. And it looks whether a member who may ask for a
 *  litigation hold's locked copies, or did, sees that hold (`holdFor` of `slice/held-copies`), which whoever is told of
 *  the asking learns by how it stands; and, as such copies are first downloaded for a lawyer, of every active member
 *  whether they may see something that stayed out of the file, and as a member downloads a file of their own, what
 *  (`asMember` there), which that member alone is told. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type AwayCredentials = (member: Actor) => AwayCredential;

/** Takes credentials' hold, and returns what makes the credential of a member away, for the composition root to give
 *  the package that keeps standing questions, `slice/case-preparation`, which keeps prepared cases and what their owners
 *  agreed to, and `intake/source-parts`, which locks each member's part of a team's copy, and no other; the root itself
 *  uses it to answer `heldLater` of `intake/gathering` for the member behind a sweep, `mayBeAsked` of `ui/feed` for a
 *  member a request for work is with, and `holdFor` and `asMember` of `slice/held-copies`. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const awayCredentials: (root: CredentialsRoot) => AwayCredentials = awayCredentialsImpl;

// ---- refusal codes shared by the ops ----

/** An argument is missing or not of its type. */
export type ArgumentsMalformed = "arguments_malformed";
/** The handle and password do not match a member's, or the member is deactivated; the answer says none of which. */
export type SignInRefused = "sign_in_refused";
/** The password given is not the caller's. */
export type PasswordWrong = "password_wrong";
/** The reset link was used already. */
// canon:91cyry — Choose a new password
export type ResetUsed = "reset_used";
/** The reset link's term is over. */
// canon:91cyry — Choose a new password
export type ResetExpired = "reset_expired";
/** The reset link was withdrawn, or was issued before its member's latest deactivation. */
// canon:91cyry — Choose a new password
export type ResetWithdrawn = "reset_withdrawn";
/** The reset link is one that an administrator made for whoever administers the team now, and this browser is none that it
 *  opens in (`resetPassword`). It isn't spent, and may be opened in another; the answer names nobody, and doesn't say who
 *  signed in here. */
// canon:91cyry — Choose a new password
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export type ResetBrowserUnknown = "reset_browser_unknown";
/** The value given is no reset link that was ever issued. */
export type ResetUnknown = "reset_unknown";
/** The handle and recovery code do not match an active member's unspent code; the answer says none of which. */
export type RecoveryRefused = "recovery_refused";
/** Too many attempts were refused lately, on the account the attempt names or from the caller it comes from, so this
 *  one was not judged and nothing changed. Ten refused attempts on one account (its handle, a reset link's member,
 *  the member of the session that asks, or the founder's claim, an account of its own) or from one caller (the call's
 *  `CallerSource`, callers that carry none counted together) in any ten minutes pause the next attempt there; signing
 *  in, recovery, using a reset link, giving a password again to confirm an act or to change it, and the founder's claim
 *  share the counts, a paused attempt is not counted, and an accepted one empties neither. An attempt is counted before
 *  it is judged and taken back if accepted, so attempts made at once are capped as attempts made one by one (those
 *  still being judged count meanwhile). The answer says neither which count was full nor for how long, takes as long as
 *  any other refused attempt of its kind (one password derivation for signing in, recovery and a password given again,
 *  none for a reset link or a claim, refused before any), and is given alike whether a member holds the handle. A
 *  session open meanwhile stays open, and is refused only the acts that ask for the password. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
// canon:vb18n4 — A paused attempt is told only that signing in is paused, never when it ends, which count was full, or whether the handle exists
export type SignInPaused = "sign_in_paused";

// ---- sessions and passwords ----

/** Whose computer a session is on, as whoever signs in says: their own, or one that others use too. */
export type Computer = "own" | "shared";
/** What kind of thing a session began on, as its browser said at the sign-in, and nothing finer: no make, version or
 *  browser. It is for the member alone, to tell one of their sign-ins from another, and proves nothing. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export type Device = "phone" | "tablet" | "computer";

/** A session issued: its secret, answered this once, its id, whose computer it is on, when it ends unless renewed by
 *  use, and what the browser is to hold and give at the next sign-in there. */
export type SessionIssued = {
  readonly session: SessionSecret;
  readonly id: SessionId;
  readonly member: Actor;
  readonly computer: Computer;
  readonly ends: Instant;
  readonly browser: BrowserMark;
};

/** Takes a handle and a password, whose computer it is (`computer`; a shared one where it is left out), what kind of
 *  thing it is (`device`, a `Device`; not known where it is left out or `null`), and what the browser holds from an
 *  earlier sign-in (`browser`; `BrowserMark`), and issues a session for the active member they name, or refuses alike whatever did not match; paused after too many refusals (`sign_in_paused`). A session ends when
 *  it was not used for 15 minutes on a shared computer, and for 12 hours on the member's own; and 30 days after sign-in,
 *  however much it is used. A member is told once, and nobody else is, of a browser they never signed in from
 *  (`SECURITY_ITEMS`), but not at their first sign-in of all to this copy. Admitted to a caller with no credential. */
// canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
// canon:cagrsg — Your team's page
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const signIn: Op<
  {
    readonly handle: unknown;
    readonly password: unknown;
    readonly computer?: unknown;
    readonly device?: unknown;
    readonly browser?: unknown;
  },
  SessionIssued,
  ArgumentsMalformed | SignInRefused | SignInPaused,
  "authored"
> = signInImpl;

/** One place where the caller is signed in: its session's id, whose computer it is, what kind of thing, `null` where that
 *  wasn't told, since when, when it was last used, to the minute, and whether it is the one that asks. It says no place,
 *  address or browser. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export type SignedIn = {
  readonly session: SessionId;
  readonly computer: Computer;
  readonly device: Device | null;
  readonly since: Instant;
  readonly used: Instant;
  readonly here: boolean;
};

/** Takes nothing, and answers every live session of the caller's member, the last used first. Admitted to a session. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const signIns: Op<Record<never, never>, readonly SignedIn[], NotASession, "look"> = signInsImpl;

/** No live session of the caller's member has that id. */
export type SessionAbsent = "session_absent";

/** Takes the id of one of the caller's member's live sessions, the one that asks among them, and ends it. Admitted to a
 *  session. */
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
export const endSignIn: Op<
  { readonly session: SessionId },
  { readonly session: SessionId },
  ArgumentsMalformed | NotASession | SessionAbsent,
  "authored"
> = endSignInImpl;

/** Takes nothing, and ends the caller's own session. Admitted to a session. */
export const signOut: Op<Record<never, never>, { readonly ended: number }, NotASession, "authored"> = signOutImpl;

/** Takes nothing, and ends every session of the caller's member, this one included. Admitted to a session. */
export const signOutEverywhere: Op<
  Record<never, never>,
  { readonly ended: number },
  NotASession,
  "authored"
> = signOutEverywhereImpl;

/** Takes the caller's current password and a new one, keeps the new one, and ends the member's other sessions. A wrong
 *  current password counts among the refused attempts to sign in, and too many pause it (`sign_in_paused`). A session
 *  ended, or a password replaced, while the change was being made changes nothing. Admitted to a session. */
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export const changePassword: Op<
  { readonly current: unknown; readonly password: unknown },
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | PasswordWrong | PasswordWeak | SignInPaused,
  "authored"
> = changePasswordImpl;

/** A one-time reset link issued: its secret, answered this once to whoever made it, who sends it by their own channel, and
 *  when it lapses. Made by an administrator for another, it does nothing for the one who made it (`resetPassword`). */
// canon:rj5yxh — Civicsmith sends no email
export type ResetIssued = { readonly link: ResetSecret; readonly lapses: Instant };

/** Takes an active member, and issues a one-time link with which that member chooses a new password, withdrawing any
 *  earlier link of theirs. It asks for the caller's password (`kernel/ops`' `asksPassword`), because a link, the caller's
 *  own or another administrator's, sets a password that then confirms anything: without it a session left open could
 *  change who administers. A link for a member who administers the team as it is used opens only for them, in a browser
 *  they signed in from (`resetPassword`): whoever offers this says so before it is made. Admitted to an administrator's
 *  session. */
// canon:rj5yxh — Civicsmith sends no email
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
// canon:dn5rkf — A reset link that an administrator makes for another administrator works only for the one who lost their password
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:4bdaaa — Forgot your password
// canon:2dn2ej — An administrator's powers over membership
export const issueResetLink: Op<
  { readonly member: Actor },
  ResetIssued,
  ArgumentsMalformed | NotASession | NotAnAdministrator | MemberAbsent,
  "authored"
> = issueResetLinkImpl;

/** The member has no unused, unexpired reset link. */
export type ResetAbsent = "reset_absent";

/** Takes a member, and withdraws their unused reset link; it then answers `reset_withdrawn`. Admitted to an
 *  administrator's session. */
// canon:91cyry — Choose a new password
// canon:2dn2ej — An administrator's powers over membership
export const withdrawResetLink: Op<
  { readonly member: Actor },
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | NotAnAdministrator | ResetAbsent,
  "authored"
> = withdrawResetLinkImpl;

/** A reset link that an administrator made and that was used to choose a new password: whose account it was for, who made
 *  it, also where they have left since or made it for themself, and when it was used. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
export type AdministratorLinkUsed = { readonly member: Actor; readonly by: Actor; readonly at: Instant };

/** Takes a member, or none for every member, and answers each reset link by an administrator that was used on their account
 *  in the last 90 days, the latest first; one not used, and one made by whoever holds the hosting account (`FirstEntry`),
 *  is no part of it, and no link is told by anything that opens or names it. It judges nobody and stops nothing: whoever
 *  offers the act by which an administrator agrees to a member's becoming one (`endorseAdministrator` of
 *  `kernel/members`) shows this first. A copy put back begins with none. Admitted to an administrator's session. */
// canon:xr00fe — A later administrator needs the endorsement of every existing one
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export const administratorLinksUsed: Op<
  { readonly member: Actor | null },
  readonly AdministratorLinkUsed[],
  ArgumentsMalformed | NotASession | NotAnAdministrator,
  "look"
> = administratorLinksUsedImpl;

/** Takes a reset link's secret and a new password, keeps the password, spends the link and ends the member's sessions;
 *  a link that cannot be used says which way; paused after too many refusals (`sign_in_paused`). `browser` is what the
 *  browser holds (`BrowserMark`), given by the door from what the browser itself sent and never from what a page says.
 *  A link that an administrator made, and whose member administers the team as it is used, whatever they were when it
 *  was made, is refused `reset_browser_unknown`, and not spent, unless that member signed in from this browser in the
 *  last 400 days; and also where whoever made it for them signed in from it too, so that it does nothing for its maker.
 *  A link for any other member, and one made by whoever holds the hosting account (`FirstEntry`), opens in any browser.
 *  Spent, such a link also voids the member's unspent recovery codes, and no browser they signed in from until then counts
 *  as theirs for a link: so whatever somebody else gained by a link used in their place ends with the next one. They sign
 *  in anew with the password just chosen, in this browser or any other, which counts from then on, and make new codes.
 *  Whoever offers the link, and the page that opens it, say so first.
 *  Admitted to a caller with no credential. */
// canon:91cyry — Choose a new password
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
// canon:dn5rkf — A reset link that an administrator makes for another administrator works only for the one who lost their password
export const resetPassword: Op<
  { readonly link: unknown; readonly password: unknown; readonly browser?: unknown },
  { readonly member: Actor },
  | ArgumentsMalformed
  | ResetUsed
  | ResetExpired
  | ResetWithdrawn
  | ResetBrowserUnknown
  | ResetUnknown
  | PasswordWeak
  | SignInPaused,
  "authored"
> = resetPasswordImpl;

// ---- the way in by the hosting account ----

/** The one named does not administer the team now: no member, deactivated, or a member who is no administrator. */
export type AdministratorAbsent = "administrator_absent";
/** The administrators who have no password here, as in a copy just put back, and so wait to be let in: the founder where
 *  they still administer the team, who is to be named before any other, `null` where they do not or have a password; and
 *  the others, one of whom may be named first instead, with a reason. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export type FirstEntryChoices = { readonly founder: Actor | null; readonly others: readonly Actor[] };

/** Lets an administrator in by whoever holds the hosting account, where no administrator's link would: in a team's copy
 *  put back, where nobody has a password and no browser is known, and in a team at work, for one who lost their password,
 *  their recovery codes and every browser they had signed in from. Held by the package that puts a copy back, and by no
 *  other. `choices` answers who has no password here. `letIn` takes that package's transaction in the head, the call and
 *  a member, and issues the one-time link with which that member, any present administrator, chooses a new password
 *  (`resetPassword`), in the same commit, withdrawing any earlier link of theirs and nobody else's; or refuses. Issued in
 *  a call of the operator's class, it opens in any browser. It doesn't judge who calls, and keeps no reason: its holder
 *  does, and tells every administrator. It may be asked again. `entered` answers each instant at which the member chose a
 *  password by such a link here, the oldest first. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export type FirstEntry = {
  readonly choices: () => FirstEntryChoices;
  readonly letIn: (tx: Transaction, ctx: CallContext, member: Actor) => Outcome<ResetIssued, AdministratorAbsent>;
  readonly entered: (member: Actor) => readonly Instant[];
};

/** Takes credentials' hold and authority's reader of who administers and who the founder is (`custodyReader`), and
 *  returns what lets an administrator in, for the composition root to give the package that puts a copy back. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const firstEntry: (root: CredentialsRoot, custody: CustodyReader) => FirstEntry = firstEntryImpl;

/** Takes nothing, and issues the caller a new set of recovery codes, answered this once, voiding any earlier set. It asks
 *  for their password (`kernel/ops`' `asksPassword`), because a code sets a new one, which then confirms anything:
 *  without it a session left open could change who administers. Admitted to a session. */
// canon:btggfk — Recovery codes
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const issueRecoveryCodes: Op<
  Record<never, never>,
  { readonly codes: readonly RecoveryCode[] },
  NotASession,
  "authored"
> = issueRecoveryCodesImpl;

/** Takes nothing, and answers how many of the caller's recovery codes are left unspent. Admitted to a session. */
// canon:btggfk — Recovery codes
export const recoveryCodesLeft: Op<
  Record<never, never>,
  { readonly left: number },
  NotASession,
  "look"
> = recoveryCodesLeftImpl;

/** Takes nothing, and answers whether at least two of the team's active administrators have a recovery code unspent, and
 *  never who or how many. Admitted to an administrator's session. */
// canon:btggfk — Recovery codes
export const twoHoldRecoveryCodes: Op<
  Record<never, never>,
  { readonly two: boolean },
  NotASession | NotAnAdministrator,
  "look"
> = twoHoldRecoveryCodesImpl;

/** Takes a handle, one of its member's recovery codes and a new password, keeps the password, spends the code and ends
 *  the member's sessions; paused after too many refusals (`sign_in_paused`). Admitted to a caller with no
 *  credential. */
// canon:4bdaaa — Forgot your password
export const recover: Op<
  { readonly handle: unknown; readonly code: unknown; readonly password: unknown },
  { readonly member: Actor },
  ArgumentsMalformed | RecoveryRefused | PasswordWeak | SignInPaused,
  "authored"
> = recoverImpl;

/** Confirms, for another package's act, that whoever holds the caller's session knows the member's password: takes the
 *  call's context and the password as presented. It answers for the caller alone, for this once, and keeps nothing of a
 *  confirmation, so an act that asks for it asks at every call. A session ended since the call was admitted, by signing
 *  out, by its member's deactivation or by its term running out, confirms nothing (`not_a_session`), and neither does a
 *  password replaced meanwhile. A wrong password counts among the refused attempts to sign in, on the member's account
 *  and from the caller, and while those are paused nothing is confirmed (`sign_in_paused`), so whoever holds an open
 *  session tries no more passwords than whoever holds none. It commits by itself, so it is not called inside a
 *  transaction. The composition root registers it with ops (`registerPasswordCheck`), whose door asks it of every act
 *  declared to ask for the password; and gives it to the packages whose act takes the password among its arguments, one
 *  of which not given it refuses the act. */
// canon:7gsw18 — Connect an AI
// canon:5fms5n — Choose when it becomes public, enter your password again, and sign
// canon:f1tz9m — The cap covers every place a password, a recovery code or a reset link is given
export type PasswordConfirmer = (
  ctx: CallContext,
  password: unknown,
) => Promise<Outcome<true, NotASession | PasswordWrong | SignInPaused>>;

/** Answers whether a session is live now, by the id the call it made carried (`CallContext`'s `session`): `false` once
 *  it was signed out, ended with the member's others or left unused past its term, once its member was deactivated,
 *  though they are active again since, and for an id no session has. It asks no caller and is no use of the session,
 *  whose term it does not renew. It is for work that goes on only while a member's session does, such as a fetch with
 *  a login the member told the assistant to use; read at each use, never kept, and callable inside a transaction. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
// canon:szpcqh — A member is never deleted
export type SessionReader = (session: SessionId) => boolean;

/** Takes credentials' hold, and returns the reader of whether a session is live, for the composition root to give the
 *  package that runs the assistant. */
// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export const sessionReader: (root: CredentialsRoot) => SessionReader = sessionReaderImpl;

// ---- how hard the team is being tried ----

/** An attempt to get in that was refused: a sign-in, a recovery, a reset link, a password given again, or the founder's
 *  claim. */
export type AttemptSignIn = "signin";
/** A key or a link that was refused: a wrong or lapsed invitation, a wrong website key, an assistant's or the
 *  operator's credential that is none. A member's own session that ran out is no attempt. */
export type AttemptCredential = "credential";
/** A request turned away for coming too often: an attempt paused (`SignInPaused`), or one over a limit elsewhere. */
export type AttemptRate = "rate";
/** A hand-over from a member's own browser that was refused. */
export type AttemptHandOver = "handover";
/** A sign-in, a recovery, a reset link or the founder's claim that was accepted within an hour of a pause on the same
 *  account: whoever was trying may have got in, though it is most often its member. */
export type AttemptThrough = "through";
/** What the security tally counts, by the names a log tool is sent them under. */
export type AttemptKind = AttemptSignIn | AttemptCredential | AttemptRate | AttemptHandOver | AttemptThrough;

/** Counts one attempt, given its kind and the platform's label for the country its request came from (`null`, or
 *  anything that is no such label, for none), in the present hour. It keeps those and nothing else: no address, no
 *  name, no time within the hour. It never fails: a count that cannot be written is dropped, and the refusal counted
 *  stands. It commits by itself, so it is not called inside a transaction. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export type AttemptCounter = (kind: AttemptCredential | AttemptRate | AttemptHandOver, country: unknown) => void;

/** Takes credentials' hold, and returns the counter of what is refused outside this package, for the composition root,
 *  which counts at the door a credential, an invitation and a key refused there, and gives it to whatever else turns a
 *  request away. Called at startup: until it is, `credential` and `handover` are counted by nobody, and every read
 *  says so rather than answering none. Credentials itself counts what it refuses, pauses and lets through. */
export const attemptCounter: (root: CredentialsRoot) => AttemptCounter = attemptCounterImpl;

/** The refused attempts whose country waits beside their account's keyed digest. `due` answers the instant the first of
 *  them has waited its hour, or `null` when none waits; `settle` gives each that has its country, or none where somebody
 *  got into the account, and forgets the account. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export type AttemptsWaiting = { readonly due: () => Instant | null; readonly settle: () => void };

/** Takes credentials' hold, and returns what forgets the accounts of refused attempts, for the composition root to run
 *  from the alarm: it wakes at `due`, and is armed after a call at the door left one waiting. Every later attempt and
 *  every session's use does the same work, so this is what keeps the hour where nobody uses the site. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export const attemptsWaiting: (root: CredentialsRoot) => AttemptsWaiting = attemptsWaitingImpl;

/** Attempts by kind, and in all. */
export type AttemptFigures = Readonly<Record<AttemptKind | "total", number>>;

/** One hour of a period: the instant it began, what was counted in it, and its usual: for each figure, the median of
 *  the same hour of the day on each of the 28 days before it, a day with no count standing at none. */
export type SecurityHour = { readonly hour: Instant; readonly counts: AttemptFigures; readonly usual: AttemptFigures };

/** How hard the team is being tried, against its own usual. An hour is unusual when ten attempts or more were counted
 *  in it, and more than five times its usual, or more than five where its usual is none. `high`: an attempt got through
 *  in the period (`AttemptThrough`), or the period reaches the present and the hour now going on, or the one before it,
 *  is unusual. `raised`: any other hour of it was. `ordinary`: none was. */
// canon:3xma62 — How hard the team is being tried: the security screen's level and hour grid
export type SecurityLevel = "ordinary" | "raised" | "high";

/** What administrators are shown of a period: the whole hours it covers; its level, and the first hour that was unusual
 *  or in which an attempt got through (`null` for none); the kinds that are counted, a figure of any other being
 *  unknown and not none; each hour, in order; the totals, with the busiest hour, the first of equals (`null` where
 *  nothing was counted); the countries the platform reported, most attempts first; and how many attempts have none
 *  said. A country is proof of nobody. A refused attempt on an account has its country only once an hour has passed in
 *  which nobody got into that account, and none if somebody did; one made in a member's own session never has one. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
// canon:8ghvb1 — Undetermined is a first-class answer
export type SecurityPicture = {
  readonly from: Instant;
  readonly to: Instant;
  readonly level: SecurityLevel;
  readonly since: Instant | null;
  readonly counted: readonly AttemptKind[];
  readonly hours: readonly SecurityHour[];
  readonly totals: {
    readonly counts: AttemptFigures;
    readonly usual: AttemptFigures;
    readonly busiest: Instant | null;
  };
  readonly countries: readonly { readonly country: CallerCountry; readonly count: number }[];
  readonly unplaced: number;
};

/** The longest period answered at once, in days. */
export const SECURITY_PERIOD_DAYS: 31 = SECURITY_PERIOD_DAYSImpl;

/** The period does not end after it begins, is longer than `SECURITY_PERIOD_DAYS`, begins more than 90 days ago, or
 *  ends after the present hour. */
export type PeriodMalformed = "period_malformed";

/** Takes the instants a period lies between, widened to whole hours, and answers how hard the team was tried in it.
 *  Admitted to an administrator's session. */
// canon:pe24m0 — Security
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export const securityPeriod: Op<
  { readonly from: Instant; readonly to: Instant },
  SecurityPicture,
  ArgumentsMalformed | NotASession | NotAnAdministrator | PeriodMalformed,
  "look"
> = securityPeriodImpl;

/** Answers how many attempts of each kind were counted in the hours that begin from one instant up to another, leaving
 *  out each kind nobody counts, or `null` when they cannot be read or are kept no longer. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export type AttemptFiguresReader = (
  from: Instant,
  to: Instant,
) => Promise<{ readonly [Kind in AttemptKind]?: number } | null>;

/** Takes credentials' hold, and returns the reader of the hourly figures, for the composition root to give the package
 *  that sends them to the team's log tools. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const attemptFigures: (root: CredentialsRoot) => AttemptFiguresReader = attemptFiguresImpl;

/** What an item about the security level says: that it is high; that attempts are above the team's usual, or that one
 *  got through; and that it has been high for longer than the counts go back. */
export type SecurityItemCode = "level_high" | "above_usual" | "got_through" | "since_before_counts";
/** What an item about a signing key says: that it was approved, and what to do where that wasn't meant. */
export type KeyItemCode = "key_approved" | "if_not_meant";
/** What an item about a browser says: that the member's account was used from one not seen before, on a phone, a tablet or
 *  a computer where that was told, and what to do where that was somebody else. */
export type BrowserItemCode = "new_browser" | "new_phone" | "new_tablet" | "new_computer" | "if_not_you";
/** The kinds of item credentials puts before members. */
export type SecurityItemKinds = readonly [ItemKind<SecurityItemCode>, ItemKind<KeyItemCode>, ItemKind<BrowserItemCode>];

/** The kinds of item credentials puts before members, for the composition root to bind to the catalog, each Noticed and
 *  worked out when it is read. The first goes to the administrators, seen by them alone, once for each unbroken run of
 *  hours at the end of which the level of the day just past was high. It keeps its id while the level lasts, says since
 *  when and, once over, until when, and is answered for a week after, so that a night's attempts are not missed. It
 *  offers `securityPeriod`. The second goes to the administrators too, for each signing key approved, by whom (`by`) and
 *  whose (`member`), for 30 days, revoked meanwhile or not, and offers to revoke it while it is approved. The third
 *  goes to one member alone, once for each browser their account was signed in to from that they had never used, but at
 *  their first sign-in of all to this copy: it says when, and never where, for 30 days, and offers to end that sign-in
 *  while it lasts, and to change the password. */
// canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:b6rdve — A member sees where they are signed in, can end each, and is told once of a browser not seen before
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const SECURITY_ITEMS: SecurityItemKinds = SECURITY_ITEMSImpl;

/** Takes credentials' hold and its hold on the catalog of items, bound with `SECURITY_ITEMS`, and registers the
 *  producers that raise them, one for each kind in its order; or refuses as `registerItemProducer` does. Called by the composition root, at startup. */
// canon:a2kr29 — When the team's security level becomes high, administrators are told once, as Noticed
export const registerSecurityItems: (
  root: CredentialsRoot,
  items: ItemHold,
) => Outcome<
  readonly ItemProducerName[],
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: PackageName }
> = registerSecurityItemsImpl;

// ---- signing keys ----

/** What is told of a kind of key where a member registers one, as facts for the screen that says it: whether another
 *  program where the member signs could copy the key once it is opened, and sign elsewhere as them; and whether
 *  Civicsmith advises the kind. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
export type KeyKindOffered = { readonly kind: KeyKind; readonly canBeCopied: boolean; readonly advised: boolean };

/** The kinds of key a member may register, in the order they are offered: a personal key first, which is the ordinary
 *  way and asks for no device, and then a device's. This is the one place the advice is kept. A screen says it once,
 *  where a key is registered, and nowhere else: a key's kind changes nothing that its member may do, and neither
 *  `keyRoster` nor `keyStanding` advises or warns. The type states each fact, so that a package that runs in the
 *  browser, and can't bring this one there, is held to them by the type alone. */
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
// canon:yj3j5p — The member is respected
export const SIGNING_KEY_KINDS: readonly [
  { readonly kind: "personal"; readonly canBeCopied: true; readonly advised: false },
  { readonly kind: "device"; readonly canBeCopied: false; readonly advised: true },
] = SIGNING_KEY_KINDSImpl;

/** A key's standing: waiting for an administrator's approval, approved, or revoked. */
export type KeyStatus = "pending" | "approved" | "revoked";

/** Why a signature under a key would not be accepted now. */
export type KeyUnaccepted = "key_pending" | "key_revoked" | "member_inactive";

/** One key on the roster of keys: which kind it is, its member, its status, when it was registered and by whom, and whether a signature
 *  under it would be accepted now, with why not where it would not. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
export type KeyEntry = {
  readonly key: SigningKey;
  readonly kind: KeyKind;
  readonly member: Actor;
  readonly status: KeyStatus;
  readonly registeredBy: Actor;
  readonly at: Instant;
  readonly accepted: boolean;
  readonly why: KeyUnaccepted | null;
};

/** The value given is not a public key of either kind. */
export type KeyMalformed = "key_malformed";
/** The key is already registered, to this member or another. */
export type KeyHeld = "key_held";
/** No such key is registered to the member, or to the caller. */
export type KeyAbsent = "key_absent";
/** The member is not enrolled and active. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export type MemberNotActive = "member_not_active";

/** Takes a public key of either kind (for a device's, what `deviceKeyOf` of `found/signatures` makes of the browser's
 *  answer) and registers it to the caller, pending an administrator's approval. Every administrator is
 *  told by the task feed, which reads the pending keys by `pendingKeysReader`; credentials records the key as pending, and
 *  tells no one itself. Admitted to a session. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export const registerOwnKey: Op<
  { readonly key: unknown },
  KeyEntry,
  ArgumentsMalformed | NotASession | KeyMalformed | KeyHeld | MemberNotActive,
  "authored"
> = registerOwnKeyImpl;

/** Takes a member and a public key, and registers the key to them, pending an administrator's approval. Every
 *  administrator is told by the task feed, which reads the pending keys by `pendingKeysReader`; credentials records the
 *  key as pending, and tells no one itself. Admitted to the operator's class alone, and recorded as the operator's. */
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export const registerMemberKey: Op<
  { readonly member: Actor; readonly key: unknown },
  KeyEntry,
  ArgumentsMalformed | KeyMalformed | KeyHeld | MemberNotActive,
  "authored"
> = registerMemberKeyImpl;

/** Takes one of the caller's keys and revokes it. Admitted to a session. */
export const revokeOwnKey: Op<
  { readonly key: SigningKey },
  KeyEntry,
  ArgumentsMalformed | NotASession | KeyAbsent,
  "authored"
> = revokeOwnKeyImpl;

/** Takes a member's key and the status it is to have, approved or revoked, and sets it. Admitted to an administrator's
 *  session, and to the operator's class, which may only revoke: an approval it asks for is refused
 *  `not_an_administrator`. The operator's revocation is recorded as the operator's. Approving, the caller's own key
 *  included, asks for their password (`kernel/ops`' `asksPassword`) and is told to every administrator
 *  (`SECURITY_ITEMS`); revoking does neither. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:2dn2ej — An administrator's powers over membership
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
export const setKeyStatus: Op<
  { readonly member: Actor; readonly key: SigningKey; readonly status: "approved" | "revoked" },
  KeyEntry,
  ArgumentsMalformed | NotASession | NotAnAdministrator | KeyAbsent | MemberNotActive,
  "authored"
> = setKeyStatusImpl;

/** Takes a member, or none for every member, and answers the roster of keys: every member's to an administrator, the
 *  caller's own to anyone else, and none to anyone else who names another member. Admitted to a session. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
export const keyRoster: Op<
  { readonly member: Actor | null },
  readonly KeyEntry[],
  ArgumentsMalformed | NotASession,
  "look"
> = keyRosterImpl;

/** Answers an administrator's session the signing keys that wait for approval, as `keyRoster` gives them, the longest
 *  waiting first, whoever registered them, the caller included; and any other caller none. A key whose member is
 *  deactivated is left out until they are active again, since nobody can approve it meanwhile. `setKeyStatus` approves
 *  one, or revokes it. Synchronous, read from the record at every call and never kept. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
// canon:2dn2ej — An administrator's powers over membership
export type PendingKeysReader = (ctx: CallContext) => readonly KeyEntry[];

/** Takes credentials' hold, and returns the reader of the signing keys that wait for approval, for the composition root
 *  to give the package that makes each member's feed. */
export const pendingKeysReader: (root: CredentialsRoot) => PendingKeysReader = pendingKeysReaderImpl;

/** Takes a member and a key, and answers whether a signature under that key would be accepted as the member's now, and
 *  why not where it would not. What a signature is over and whether it verifies is the signing package's; this answers
 *  only for the key. Admitted to every class but the stranger's. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
export const keyStanding: Op<
  { readonly member: Actor; readonly key: SigningKey },
  { readonly accepted: boolean; readonly why: KeyUnaccepted | KeyAbsent | null },
  ArgumentsMalformed,
  "look"
> = keyStandingImpl;

/** Reads members' signing keys for a package that names no member. `owners` takes projects, and answers each key under
 *  which a signature would be accepted now of a member who owns one of them, once each and in the order of the keys
 *  themselves, so neither the answer nor its order says whose a key is, of which project or since when; a project whose
 *  id names none has no owner. It answers for every project it is given, a hidden one and one that has published
 *  nothing included, since credentials cannot tell which have published: its holder gives it only projects that have,
 *  or what it publishes would tell of a project nobody was told of. `revoked` takes a key, and answers whether it
 *  stands revoked now, or `null` for one registered to nobody, of which it cannot tell; a key waiting for approval, or
 *  whose member is deactivated, is not revoked. Each asks no caller, and is read at every call and never kept. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
export type OwnerKeyReader = {
  readonly owners: (projects: readonly Id<string>[]) => readonly SshPublicKey[];
  readonly revoked: (key: SshPublicKey) => boolean | null;
};

/** Takes credentials' hold and `kernel/authority`'s reader of a project's owners, and returns the reader of the owners'
 *  keys, for the composition root to give the package that serves the public. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
export const ownerKeyReader: (root: CredentialsRoot, projects: ProjectReader) => OwnerKeyReader = ownerKeyReaderImpl;

// ---- AI credentials ----

/** Minted for the caller, acting only for them. */
export type ForSelf = "self";
/** Minted for the team, acting for anybody within it; an administrator's act. */
export type ForTeam = "team";

/** An AI credential as its principal and administrators see it. It is for one run, and it holds no secret of its own:
 *  what the assistant presents is a bearer of it. */
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
export type AiCredential = {
  readonly id: AiCredentialId;
  readonly principal: Actor | ForTeam;
  readonly mintedBy: Actor;
  readonly scope: string;
  readonly expires: Instant;
  readonly revoked: boolean;
};

/** The term given is not a whole number of days from 1 to 365. */
export type TermMalformed = "term_malformed";

/** Takes the principal (the caller, or the team), the task scope it is declared for, and its term in days; mints an AI
 *  credential naming its principal; and answers it. Nothing the assistant could present is answered here or to any
 *  session; the credential reaches nothing until its run is opened and a bearer issued. Minting for the team takes an
 *  administrator. Admitted to a member's session, never to the assistant. */
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:2rav70 — Mint an AI credential
// canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
export const mintAiCredential: Op<
  { readonly principal: ForSelf | ForTeam; readonly scope: string; readonly days: number },
  AiCredential,
  ArgumentsMalformed | NotASession | NotAnAdministrator | TermMalformed,
  "authored"
> = mintAiCredentialImpl;

/** No such AI credential is the caller's to revoke; or, to open a run under, none the caller minted that is live. */
export type AiCredentialAbsent = "ai_credential_absent";

/** Takes an AI credential the caller minted, or, for an administrator, one minted for the team, and revokes it; its
 *  next call is refused. Admitted to a session. */
export const revokeAiCredential: Op<
  { readonly credential: AiCredentialId },
  AiCredential,
  ArgumentsMalformed | NotASession | AiCredentialAbsent,
  "authored"
> = revokeAiCredentialImpl;

/** Takes nothing, and answers the AI credentials the caller minted, and to an administrator also the team's. Admitted
 *  to a session. */
export const aiCredentials: Op<Record<never, never>, readonly AiCredential[], NotASession, "look"> = aiCredentialsImpl;

// ---- runs ----

/** A run over a question: it consults no project. Whether the id names a question the caller can see is judged by the
 *  check registered with `registerQuestionCheck`. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type QuestionContext = { readonly kind: "question"; readonly item: Id<string> };
/** A run over a project: its principal must be a joined participant. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type ProjectContext = { readonly kind: "project"; readonly item: ProjectId };

/** A run over the team's record alone, for what a member asks outside any question and project. It names no item, and
 *  sees what a run over a question sees: no project. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RecordContext = { readonly kind: "record" };

/** What a run is over, from the closed list. */
export type RunContext = QuestionContext | ProjectContext | RecordContext;

/** A run: its id, the credential that opened it, its principal, its context, and whether it is closed. */
export type Run = {
  readonly id: RunId;
  readonly credential: AiCredentialId;
  readonly principal: Actor | ForTeam;
  readonly context: RunContext;
  readonly opened: Instant;
  readonly closed: Instant | null;
};

/** The item the context names is of another kind than the context, or is one the caller cannot see; the two answer
 *  alike. */
// canon:388sqf — A run's context kind must match the item it names
export type ContextAbsent = "context_absent";
/** The run's context is a project the principal has not joined. */
export type NotJoinedParticipant = "not_joined_participant";
/** No such run is the caller's: it is another principal's, or was opened under another credential, or its principal
 *  is the team and the caller is not the credential that opened it. */
// canon:r5nsz0 — A run is driven and closed only by its principal
// canon:fxhvg0 — A run is resumed only under the credential that opened it
export type RunAbsent = "run_absent";
/** The run is closed. */
export type RunClosed = "run_closed";
/** The AI credential already holds the one run it is for. */
export type AiCredentialUsed = "ai_credential_used";
/** The run's credential was revoked, its term is over, or it was minted before its member's latest deactivation. */
export type RunCredentialEnded = "run_credential_ended";
/** No check of a question's id is registered, so no run over a question is opened. */
export type QuestionsUnready = "questions_unready";

/** Takes an AI credential the caller minted, live and holding no run, and a context, and opens the credential's one run
 *  for its principal. A project must be one the caller has joined; a credential minted for the team opens none over a
 *  project, which answers as absent. A run over the record needs nothing but its credential. Admitted to a member's
 *  session, never to the assistant: a run starts at a member's act, but for exploring's (`ExploringRuns`). */
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:388sqf — A run's context kind must match the item it names
export const openRun: Op<
  { readonly credential: AiCredentialId; readonly context: RunContext },
  Run,
  | ArgumentsMalformed
  | NotASession
  | AiCredentialAbsent
  | AiCredentialUsed
  | QuestionsUnready
  | ContextAbsent
  | NotJoinedParticipant,
  "authored"
> = openRunImpl;

/** Takes the context a run is opened in and an id that is not a project's, and answers whether it names a question that
 *  context can see and a run over it could read. The context is that of the member's own call; or, for a run that
 *  explores, one made for that member while they are away, or the scheduler's for a run the team is the principal of. A
 *  run over a question sees no project, so of one kept to a project it answers `false`, though the context can see
 *  it. */
// canon:388sqf — A run's context kind must match the item it names
export type QuestionCheck = (ctx: CallContext, item: Id<string>) => Promise<boolean>;

/** A question check is already registered. */
export type QuestionCheckRegistered = "question_check_registered";

/** Takes credentials' hold and the check of a question's id, and registers it; there is one, filled by the package that
 *  owns questions. Until it is registered every run over a question is refused `questions_unready`. */
// canon:388sqf — A run's context kind must match the item it names
export const registerQuestionCheck: (
  root: CredentialsRoot,
  check: QuestionCheck,
) => Outcome<true, QuestionCheckRegistered> = registerQuestionCheckImpl;

/** Whom a run that explores is for: a member, whose own account explores; or the team, where an account of the team's
 *  or a project's does, with the member who switched exploring on there. */
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
// canon:g9d4dd — A member's own subscription serves only that member
export type ExploringFor = { readonly member: Actor } | { readonly team: true; readonly switchedOnBy: Actor };

/** What opens a run with no member's call, in the hands of the package that runs the assistant, for exploring alone.
 *  `open` takes whom the run is for, a question, and the credential's term in days; mints an AI credential for that
 *  principal, its task scope `exploring`, and opens its one run over the question, both or neither. The credential is
 *  recorded as minted by the member, whose switching exploring on is the act it rests on: for a member, that member;
 *  for the team, the one given. The run is afterwards as any other: worked under bearers, seeing no more than a run a
 *  member opened, and ended by its principal, its credential or its term.
 *
 *  It judges the member and the question as they stand: a member who is not active opens none, neither the one it is
 *  for nor the one whose switching exploring on it rests on; and a question that member, or for the team every member,
 *  could not see is absent, as is a project's id and what is no id at all. Whether exploring is on, by whose act, and within
 *  what limit is its holder's to judge before each one. It opens a run over no project and none over the record. */
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
// canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type ExploringRuns = {
  readonly open: (asked: {
    readonly for: ExploringFor;
    readonly question: Id<string>;
    readonly days: number;
  }) => Promise<Outcome<Run, MemberNotActive | TermMalformed | QuestionsUnready | ContextAbsent>>;
};

/** Takes credentials' hold, and returns what opens exploring's runs. The composition root gives it to the package that
 *  runs the assistant and to no other; no op opens a run without a member's session. */
// canon:fxg4qc — Every AI run starts at a member's act, with four exceptions
export const exploringRuns: (root: CredentialsRoot) => ExploringRuns = exploringRunsImpl;

/** Takes credentials' hold and the name an act was done under, and returns what the one run of that AI credential is
 *  over, closed or not; `null` for a member's name, another machine's, and a credential that opened no run. Internal: it
 *  applies no sight, and who asks for a call tells nothing of it but what that call may see. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export const runSubjectOf: (root: CredentialsRoot, caller: string) => RunContext | null = runSubjectOfImpl;

/** A bearer issued: what the assistant presents, answered this once, and when it ends. */
export type BearerIssued = { readonly bearer: RunBearer; readonly ends: Instant };

/** What gives a run its bearers and ends them, in the hands of the package that runs the assistant. It judges the run
 *  and its credential, not who asks: whether the run may go on is its holder's to judge before each `issue`, and a run
 *  over a project does not go on once its principal is no longer a joined participant, or the project is kept from
 *  AI. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunBearers = {
  /** Takes a run, and issues a bearer of the credential that opened it, for one segment of the run; the bearer issued
   *  before it, if any, stops at once, so one segment is live at a time. A bearer ends an hour after it is issued, or
   *  with its credential if sooner, and is never renewed: a run goes on under another bearer of the same credential. */
  // canon:fxhvg0 — A run is resumed only under the credential that opened it
  readonly issue: (run: RunId) => Outcome<BearerIssued, RunAbsent | RunClosed | RunCredentialEnded>;
  /** Takes a run, and ends its live bearer at once, as when its segment finishes or pauses; with none live it changes
   *  nothing. The run stays open, and goes on under the next bearer issued. */
  readonly end: (run: RunId) => Outcome<true, RunAbsent>;
};

/** Takes credentials' hold, and returns what issues and ends bearers. The composition root gives it to the package that
 *  runs the assistant and to no other; no op answers a bearer, so none reaches a session. */
// canon:8nygg5 — The assistant never travels on a member's token
// canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
export const runBearers: (root: CredentialsRoot) => RunBearers = runBearersImpl;

/** Takes a run, and answers it to its principal, or to the credential that opened it, which alone may go on with it. A
 *  run whose principal is the team has no member's session for a principal, so only its credential reads it.
 *  Admitted to a session and to the assistant's class. */
// canon:fxhvg0 — A run is resumed only under the credential that opened it
export const runOf: Op<{ readonly run: RunId }, Run, ArgumentsMalformed | RunAbsent, "look"> = runOfImpl;

/** Takes a run, and closes it. Only its principal's session, or the credential that opened it, closes it; no other
 *  member, administrators included. A run whose principal is the team is driven and closed only by the credential that
 *  opened it. Admitted to a session and to the assistant's class. */
// canon:r5nsz0 — A run is driven and closed only by its principal
export const closeRun: Op<{ readonly run: RunId }, Run, ArgumentsMalformed | RunAbsent | RunClosed, "propose"> =
  closeRunImpl;

// ---- sealed secrets ----

/** The outside secrets kept sealed: those Civicsmith must present again to someone else, such as a source's login, a
 *  file safety tool's key or a provider's sign-in token. Held by the composition root alone, which binds each package
 *  that keeps some. */
export type SealedSecrets = Branded<object, "SealedSecrets">;

/** What a package keeps secrets for: the package that owns the purpose, its name, and the classes of caller in whose
 *  calls a secret of the purpose may be opened. Made only by `declareSecretPurpose`. */
export type SecretPurpose = Branded<
  { readonly owner: PackageName; readonly name: string; readonly opensFor: readonly CallerClass[] },
  "SecretPurpose"
>;

/** The purpose's name is not lower-case words of `[a-z0-9]` joined by underscores, no class is named, or one
 *  named is no class of caller. */
export type SecretPurposeMalformed = "secret_purpose_malformed";

/** Takes the owning package's name, the purpose's name and the classes of caller whose calls may open its secrets, and
 *  returns the purpose, or refuses it. Pure: it registers nothing. */
export const declareSecretPurpose: (
  owner: PackageName,
  name: string,
  opensFor: readonly CallerClass[],
) => Outcome<SecretPurpose, SecretPurposeMalformed> = declareSecretPurposeImpl;

/** A package's hold on the sealed secrets: through it the package keeps, lists, opens, replaces and destroys the
 *  secrets of its own purposes, and reaches no other package's. Held by that package alone. */
export type SecretsHold = Branded<object, "SecretsHold">;

/** A package of that name is already bound to the sealed secrets. */
export type SecretsPackageBound = "secrets_package_bound";
/** The purpose is another package's, or is not one the hold was bound with. */
export type SecretPurposeNotOwned = "secret_purpose_not_owned";
/** Two of the package's purposes share a name. */
export type SecretPurposeDuplicated = "secret_purpose_duplicated";

/** Takes the sealed secrets, the keeping package's name and its purposes, and returns its hold, or refuses. Called
 *  once per package by the composition root, at startup. A purpose not made by `declareSecretPurpose` is a defect: it
 *  throws. Secrets of a purpose the package kept under before and no longer names stay listed and may be destroyed, and
 *  open to no one. */
export const bindSecretsPackage: (
  sealed: SealedSecrets,
  owner: PackageName,
  purposes: readonly SecretPurpose[],
) => Outcome<SecretsHold, SecretsPackageBound | SecretPurposeNotOwned | SecretPurposeDuplicated> =
  bindSecretsPackageImpl;

/** A sealed secret's id, by which its owner refers to it. It opens nothing by itself. */
export type SealedSecretId = Branded<string, "SealedSecretId">;

/** A value given as a sealed secret's id is not one in the form `keepSecret` makes. */
export type SealedSecretIdMalformed = "sealed_secret_id_malformed";

/** Takes a value from outside and returns it as a sealed secret's id, or refuses it. */
export const parseSealedSecretId: (value: unknown) => Outcome<SealedSecretId, SealedSecretIdMalformed> =
  parseSealedSecretIdImpl;

/** A sealed secret as it is listed, never the secret, any part of it, its length or its digest: its id; its purpose's
 *  name; the member whose own it is, or `null` for the team's; what it is for, as its owner states it (a source's host,
 *  a tool's name); who kept it and when; when it was last replaced and in whose call, both `null` where it never was;
 *  and when it was destroyed and by whom, both `null` while it is held, and the second `null` too where no one's act
 *  but its member's deactivation destroyed it. */
// canon:xx89t3 — Every authored act is attributed
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export type SealedSecret = {
  readonly id: SealedSecretId;
  readonly purpose: string;
  readonly member: Actor | null;
  readonly subject: string;
  readonly keptBy: Actor;
  readonly kept: Instant;
  readonly replaced: Instant | null;
  readonly replacedBy: Actor | null;
  readonly destroyed: Instant | null;
  readonly destroyedBy: Actor | null;
};

/** No live key to seal under is set, so nothing is sealed or opened. */
export type SealKeyMissing = "seal_key_missing";
/** The secret given is not text of 1 to 16,384 characters (Unicode code points), or holds half of a surrogate pair. */
export type SecretMalformed = "secret_malformed";
/** The secret is, or would be, a member's own, and the call is not that member's: another member's session, an AI
 *  credential of another principal, a caller who can act for no member, or a session, AI credential or run that has
 *  ended since the call was admitted. */
export type SecretNotCallers = "secret_not_callers";

/** What a package gives to be sealed: its purpose, the member whose own it is or `null` for the team's, what it is for
 *  (1 to 500 characters, counted and judged as the secret's are, and listed in the clear, so never itself secret), and
 *  the secret as presented. */
export type SecretToKeep = {
  readonly purpose: SecretPurpose;
  readonly member: Actor | null;
  readonly subject: string;
  readonly secret: unknown;
};

/** Takes a package's hold, the call's context and a secret of one of its purposes, and keeps it encrypted, answering
 *  its entry, never the secret. A member's own is kept only in that member's session; who may keep one of the team's
 *  its owner judges. Whose an entry is, its purpose and its subject are fixed: another is a destruction and a new
 *  keeping. It commits by itself, so it is not called inside a transaction. This and the three below throw in a call
 *  made for a member who is away, which only reads. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
export const keepSecret: (
  hold: SecretsHold,
  ctx: CallContext,
  given: SecretToKeep,
) => Promise<
  Outcome<
    SealedSecret,
    ArgumentsMalformed | SecretPurposeNotOwned | SecretNotCallers | SecretMalformed | SealKeyMissing
  >
> = keepSecretImpl;

/** Takes a package's hold, and answers every secret it keeps, held and destroyed, in the order kept, those of a
 *  purpose it no longer names included. Who may see which its owner judges. Not called inside a transaction. */
export const sealedSecrets: (hold: SecretsHold) => readonly SealedSecret[] = sealedSecretsImpl;

/** A secret opened, for the one call it was opened in: `reveal` answers it. The value shows nothing when it is logged
 *  or turned into JSON, and its holder keeps neither it nor what it reveals past the call. */
export interface OpenedSecret {
  reveal(): string;
}

/** The package keeps no secret of the id; another package's is answered alike. */
export type SecretAbsent = "secret_absent";
/** The purpose does not open its secrets in a call of this class of caller, or the package no longer names it. */
export type SecretClassRefused = "secret_class_refused";
/** The secret was destroyed: by its owner, or because its member was deactivated. */
export type SecretDestroyed = "secret_destroyed";
/** What is held does not open: it was sealed under another key, or altered, or moved from another secret's place. */
export type SecretUnreadable = "secret_unreadable";

/** Takes a package's hold, the call's context and a secret's id, and opens the secret for that call. It opens only to
 *  the package that owns its purpose, only in a call of a class the purpose names, and a member's own only in that
 *  member's session or under an AI credential minted for them; the scheduler's class, where the purpose names it, acts
 *  for no one, so there its owner answers for whose work the secret serves. Where the secret is replaced while it is
 *  being opened, what replaced it is opened. A deactivated member's own is destroyed, and stays so when they return.
 *  Not called inside a transaction. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
// canon:szpcqh — A member is never deleted
export const openSecret: (
  hold: SecretsHold,
  ctx: CallContext,
  secret: SealedSecretId,
) => Promise<
  Outcome<
    OpenedSecret,
    SecretAbsent | SecretClassRefused | SecretNotCallers | SecretDestroyed | SealKeyMissing | SecretUnreadable
  >
> = openSecretImpl;

/** The secret was replaced since it was opened. What replaced it stands: open it again. */
export type SecretReplaced = "secret_replaced";

/** Takes a package's hold, the call's context, a secret `openSecret` opened and the one that takes its place, and keeps
 *  the new one encrypted under the same id, purpose, member and subject, answering the entry, never the secret; nothing
 *  of the old one is kept. It is for a secret its other end trades for the next, as a provider's sign-in token is while
 *  a member's work goes on, and is allowed exactly where the secret may be opened, so an assistant's call or the
 *  scheduler's may replace a member's own, which `keepSecret` leaves to that member's session. Of two calls that opened
 *  the same one, the first to replace it stands and the other is refused, so a token already traded never overwrites
 *  the one that followed it. A secret `openSecret` did not open is a defect: it throws. It commits by itself, so it is
 *  not called inside a transaction. */
// canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
// canon:xx89t3 — Every authored act is attributed
export const replaceSecret: (
  hold: SecretsHold,
  ctx: CallContext,
  opened: OpenedSecret,
  replacement: unknown,
) => Promise<
  Outcome<
    SealedSecret,
    | SecretAbsent
    | SecretClassRefused
    | SecretNotCallers
    | SecretDestroyed
    | SecretReplaced
    | SecretMalformed
    | SealKeyMissing
  >
> = replaceSecretImpl;

/** Takes a package's hold, the call's context and a secret's id, and destroys what is held of the secret, keeping its
 *  entry; one destroyed already is answered as it stands. It needs no key. Who may destroy it its owner judges. It
 *  commits by itself, so it is not called inside a transaction. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const destroySecret: (
  hold: SecretsHold,
  ctx: CallContext,
  secret: SealedSecretId,
) => Outcome<SealedSecret, SecretAbsent> = destroySecretImpl;
