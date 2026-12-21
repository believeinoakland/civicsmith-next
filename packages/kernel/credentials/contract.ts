// The contract of `kernel/credentials`: sessions and passwords, signing keys, AI credentials and their runs, and the
// resolver that tells ops who a presented credential is. Its tables live in the head. It holds every secret it checks
// only as a digest, and answers a secret once, when it is issued.

import type {
  MemberAbsent,
  MemberSecrets,
  NotAnAdministrator,
  NotASession,
  PasswordWeak,
  ProjectId,
} from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ClassResolver, DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Actor, Clock, HeadScope, PackageDeclaration, PackageStore, Randomness } from "@civicsmith/kernel-store";
import {
  aiCredentials as aiCredentialsImpl,
  changePassword as changePasswordImpl,
  closeRun as closeRunImpl,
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
  setKeyStatus as setKeyStatusImpl,
  signIn as signInImpl,
  signOutEverywhere as signOutEverywhereImpl,
  signOut as signOutImpl,
  withdrawResetLink as withdrawResetLinkImpl,
} from "./src/handles.ts";
import { startCredentials as startCredentialsImpl } from "./src/start.ts";
import { CREDENTIALS_PACKAGE as CREDENTIALS_PACKAGEImpl } from "./src/tables.ts";
import { liveToken as liveTokenImpl, PUBLISHED_TOKENS as PUBLISHED_TOKENSImpl } from "./src/tokens.ts";

// ---- issued secrets and ids ----

/** A session's secret, as the interface presents it on every call. Answered once, at sign-in. */
export type SessionSecret = Branded<string, "SessionSecret">;

/** A session's id: what the record names the session by when it states which session delivered an attested act. Never
 *  the secret. */
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
export type SessionId = Branded<string, "SessionId">;

/** An AI credential's secret, as the assistant presents it. Answered once, when minted. */
export type AiSecret = Branded<string, "AiSecret">;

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

/** A run's id. */
export type RunId = Branded<string, "RunId">;

/** A signing key as its member registers it: the bare base64 of an ssh-ed25519 public key's wire form, as
 *  `found/signatures` reads it. */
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

/** The value presented is not one of this package's credentials in form. */
export type CredentialMalformed = "credential_malformed";
/** No credential of that form is held: never issued, or no longer kept. */
export type CredentialUnknown = "credential_unknown";
/** The credential's term is over. */
export type CredentialExpired = "credential_expired";
/** The credential was revoked, or its session ended, or it was issued before its member's latest deactivation. */
export type CredentialRevoked = "credential_revoked";

/** The codes the class resolver refuses with. */
export type ResolveCode = CredentialMalformed | CredentialUnknown | CredentialExpired | CredentialRevoked;

/** What starting credentials gives the composition root: the class resolver to register with ops, the member secrets
 *  to register with `kernel/authority`, and the scheduler's credential. The resolver names, from a presented
 *  credential: nothing presented, a caller with no credential, in the stranger's class; a session, its member, in the
 *  interface class; an AI credential, that credential as the caller, in the assistant's class, carrying the sight of
 *  the member it was minted for, or, minted for the team, carrying no member's sight (`actsFor` is `null`); the
 *  scheduler's credential, the scheduler, in its class; the operator's bearer token, the operator, in the operator's
 *  class, carrying no member's sight (`actsFor` is `null`). A credential resolves only to its own class, and no other
 *  credential is resolved: a probe resolves to nothing (`credential_unknown`), its class being undecided. No bearer token is issued in a member's name, so a member's credential is only a session,
 *  and a bearer token in a member's name resolves to nothing (`credential_unknown`). A session, or an AI credential
 *  minted for a member, issued before that member's latest deactivation is refused `credential_revoked` once they
 *  are active again, whether or not it was presented meanwhile. */
// canon:ca16ch — The credential that delivers an act decides when the record changes
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:pnz6j9 — An act delivered by a machine credential is recorded as the credential's class
// canon:f2erec — Session and machine credential
// canon:86wenk — An AI credential sees no more than the one it acts for
// canon:fpr392 — An AI credential acts for the principal it was minted for: a member or the team
// canon:m3rm3b — An AI credential minted for the team sees only the team-wide record, never a project's own thinking
export type CredentialsStarted = {
  readonly resolver: ClassResolver<ResolveCode>;
  readonly secrets: MemberSecrets;
  readonly scheduler: SchedulerCredential;
};

/** Takes credentials' store handle, its ops hold, the clock and randomness, and the operator's bearer token as read
 *  from the environment, provides every op below, and returns what the composition root registers, or refuses as
 *  `provideOp` does. A token that is not live (`liveToken`) is treated as not set, and then no bearer token resolves.
 *  Whether a member exists and is active it reads through `kernel/authority`'s `MEMBERS_EXPOSURE`, in the head with it.
 *  Called once, at startup. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const startCredentials: (
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
) => Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> = startCredentialsImpl;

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
/** The value given is no reset link that was ever issued. */
export type ResetUnknown = "reset_unknown";
/** The handle and recovery code do not match an active member's unspent code; the answer says none of which. */
export type RecoveryRefused = "recovery_refused";
/** Too many attempts were refused lately, on the account the attempt names or from the caller it comes from, so this
 *  one was not judged and nothing changed. Ten refused attempts on one account (its handle, or a reset link's member)
 *  or from one caller (the call's `CallerSource`, callers that carry none counted together) in any ten minutes pause
 *  the next attempt there; signing in, recovery and using a reset link share the counts, a paused attempt is not
 *  counted, and an accepted one empties neither. An attempt is counted before it is judged and taken back if accepted,
 *  so attempts made at once are capped as attempts made one by one (those still being judged count meanwhile). The answer says neither which count was full nor
 *  for how long, takes as long as any other refused attempt of its kind (one password derivation for signing in and
 *  recovery, none for a reset link, which is refused before any), and is given alike whether a member holds the
 *  handle. */
// canon:6gywwn — Refused attempts are capped per account and per caller: ten in any ten minutes pause the next
// canon:f1tz9m — The cap covers signing in, recovering with a code, and using a reset link
// canon:vb18n4 — A paused attempt is told only that signing in is paused, never when it ends, which count was full, or whether the handle exists
export type SignInPaused = "sign_in_paused";

// ---- sessions and passwords ----

/** A session issued: its secret, answered this once, its id, and when it ends unless renewed by use. */
export type SessionIssued = {
  readonly session: SessionSecret;
  readonly id: SessionId;
  readonly member: Actor;
  readonly ends: Instant;
};

/** Takes a handle and a password, and issues a session for the active member they name, or refuses alike whatever did
 *  not match; paused after too many refusals (`sign_in_paused`). Admitted to a caller with no credential. */
// canon:p6kewz — You are who you signed in as: no screen asks who you are, and no one acts as anyone else
export const signIn: Op<
  { readonly handle: unknown; readonly password: unknown },
  SessionIssued,
  ArgumentsMalformed | SignInRefused | SignInPaused,
  "authored"
> = signInImpl;

/** Takes nothing, and ends the caller's own session. Admitted to a session. */
export const signOut: Op<Record<never, never>, { readonly ended: number }, NotASession, "authored"> = signOutImpl;

/** Takes nothing, and ends every session of the caller's member, this one included. Admitted to a session. */
export const signOutEverywhere: Op<
  Record<never, never>,
  { readonly ended: number },
  NotASession,
  "authored"
> = signOutEverywhereImpl;

/** Takes the caller's current password and a new one, keeps the new one, and ends the member's other sessions.
 *  Admitted to a session. */
export const changePassword: Op<
  { readonly current: unknown; readonly password: unknown },
  { readonly member: Actor },
  ArgumentsMalformed | NotASession | PasswordWrong | PasswordWeak,
  "authored"
> = changePasswordImpl;

/** A one-time reset link issued: its secret, answered this once to the administrator, who sends it by their own
 *  channel, and when it lapses. */
// canon:rj5yxh — Civicsmith sends no email
export type ResetIssued = { readonly link: ResetSecret; readonly lapses: Instant };

/** Takes an active member, and issues a one-time link with which they choose a new password, withdrawing any earlier
 *  link of theirs. Admitted to an administrator's session. */
// canon:rj5yxh — Civicsmith sends no email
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

/** Takes a reset link's secret and a new password, keeps the password, spends the link and ends the member's sessions;
 *  a link that cannot be used says which way; paused after too many refusals (`sign_in_paused`). Admitted to a caller
 *  with no credential. */
// canon:91cyry — Choose a new password
export const resetPassword: Op<
  { readonly link: unknown; readonly password: unknown },
  { readonly member: Actor },
  ArgumentsMalformed | ResetUsed | ResetExpired | ResetWithdrawn | ResetUnknown | PasswordWeak | SignInPaused,
  "authored"
> = resetPasswordImpl;

/** Takes nothing, and issues the caller a new set of recovery codes, answered this once, voiding any earlier set.
 *  Admitted to a session. */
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

/** Takes a handle, one of its member's recovery codes and a new password, keeps the password, spends the code and ends
 *  the member's sessions; paused after too many refusals (`sign_in_paused`). Admitted to a caller with no credential. */
// canon:4bdaaa — Forgot your password
export const recover: Op<
  { readonly handle: unknown; readonly code: unknown; readonly password: unknown },
  { readonly member: Actor },
  ArgumentsMalformed | RecoveryRefused | PasswordWeak | SignInPaused,
  "authored"
> = recoverImpl;

// ---- signing keys ----

/** A key's standing: waiting for an administrator's approval, approved, or revoked. */
export type KeyStatus = "pending" | "approved" | "revoked";

/** Why a signature under a key would not be accepted now. */
export type KeyUnaccepted = "key_pending" | "key_revoked" | "member_inactive";

/** One key on the roster of keys: its member, its status, when it was registered and by whom, and whether a signature
 *  under it would be accepted now, with why not where it would not. */
// canon:a2zz5p — The roster of keys says whether each key's signature would be accepted now
export type KeyEntry = {
  readonly key: SigningKey;
  readonly member: Actor;
  readonly status: KeyStatus;
  readonly registeredBy: Actor;
  readonly at: Instant;
  readonly accepted: boolean;
  readonly why: KeyUnaccepted | null;
};

/** The value given is not an ssh-ed25519 public key. */
export type KeyMalformed = "key_malformed";
/** The key is already registered, to this member or another. */
export type KeyHeld = "key_held";
/** No such key is registered to the member, or to the caller. */
export type KeyAbsent = "key_absent";
/** The member is not enrolled and active. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export type MemberNotActive = "member_not_active";

/** Takes a public key and registers it to the caller, pending an administrator's approval. Every administrator is
 *  told by the task feed, which reads the pending keys on `keyRoster`; credentials records the key as pending, and
 *  tells no one itself. Admitted to a session. */
// canon:t9ncqh — A signing key is registered only to an enrolled, active member
export const registerOwnKey: Op<
  { readonly key: unknown },
  KeyEntry,
  ArgumentsMalformed | NotASession | KeyMalformed | KeyHeld | MemberNotActive,
  "authored"
> = registerOwnKeyImpl;

/** Takes a member and a public key, and registers the key to them, pending an administrator's approval. Every
 *  administrator is told by the task feed, which reads the pending keys on `keyRoster`; credentials records the key
 *  as pending, and tells no one itself. Admitted to the operator's class alone, and recorded as the operator's. */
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
 *  `not_an_administrator`. The operator's revocation is recorded as the operator's. */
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

// ---- AI credentials ----

/** Minted for the caller, acting only for them. */
export type ForSelf = "self";
/** Minted for the team, acting for anybody within it; an administrator's act. */
export type ForTeam = "team";

/** An AI credential as its principal and administrators see it, never its secret. */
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

/** The term given is not a whole number of days within the bounds kept. */
export type TermMalformed = "term_malformed";

/** Takes the principal (the caller, or the team), the task scope it is declared for, and its term in days; mints an AI
 *  credential naming its principal; and answers it, with its secret this once. Minting for the team takes an
 *  administrator. Admitted to a member's session, never to the assistant. */
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
// canon:2rav70 — Mint an AI credential
export const mintAiCredential: Op<
  { readonly principal: ForSelf | ForTeam; readonly scope: string; readonly days: number },
  { readonly credential: AiCredential; readonly secret: AiSecret },
  ArgumentsMalformed | NotASession | NotAnAdministrator | TermMalformed,
  "authored"
> = mintAiCredentialImpl;

/** No such AI credential is the caller's to revoke. */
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

/** A run over a question: it consults no project. Until the package that owns questions registers a check of its
 *  ids, `openRun` accepts as a question's any well-formed id that is not a project's, so it judges neither that the id
 *  names a question nor that the principal can see it. */
// canon:4d7cme — A run names its context, a question or a project
export type QuestionContext = { readonly kind: "question"; readonly item: Id<string> };
/** A run over a project: its principal must be a joined participant. */
// canon:4d7cme — A run names its context, a question or a project
export type ProjectContext = { readonly kind: "project"; readonly item: ProjectId };

/** What a run is over, from the closed list. */
export type RunContext = QuestionContext | ProjectContext;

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

/** Takes a context, and opens a run under the caller's AI credential for its principal. Admitted to the assistant's
 *  class; the op proposes, holding the run apart from the record's state. */
// canon:4d7cme — A run names its context, a question or a project
// canon:388sqf — A run's context kind must match the item it names
export const openRun: Op<
  { readonly context: RunContext },
  Run,
  ArgumentsMalformed | ContextAbsent | NotJoinedParticipant,
  "propose"
> = openRunImpl;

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
