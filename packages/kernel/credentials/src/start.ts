// Starting credentials: its ops provided, and its hold, the resolver, the seam of member secrets, the scheduler's
// credential, the sealed secrets and the password confirmer given to the composition root; the question check
// registered, and the issuer of bearers and the reader of live sessions taken from the hold.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type {
  CredentialsRoot,
  CredentialsStarted,
  ExploringRuns,
  QuestionCheck,
  QuestionCheckRegistered,
  RunBearers,
  RunContext,
  SessionReader,
} from "../contract.ts";
import { bearersOf, exploringOf, provideAi, subjectOfRun } from "./ai.ts";
import { Credentials } from "./credentials.ts";
import { provideKeys } from "./keys.ts";
import { accept, refuse } from "./outcome.ts";
import { memberSecrets, passwordConfirmer, provideSessions } from "./passwords.ts";
import { classResolver } from "./resolver.ts";
import { SEAL_KEY_LEAST, sealedSecretsUnder } from "./sealed.ts";
import { digestOf } from "./secrets.ts";
import { provideSecurity } from "./security.ts";
import { liveToken } from "./tokens.ts";

// Every op is provided here, at startup, before the composition root admits a caller.
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startCredentials(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
  sealKey?: unknown,
): Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  return startJudgingTokens(store, ops, clock, randomness, operatorToken, liveToken, sealKey);
}

export function registerQuestionCheck(
  root: CredentialsRoot,
  check: QuestionCheck,
): Outcome<true, QuestionCheckRegistered> {
  const cr = Credentials.of(root);
  if (cr.questions !== null) return refuse("question_check_registered");
  cr.questions = check;
  return accept(true);
}

export function runBearers(root: CredentialsRoot): RunBearers {
  return bearersOf(Credentials.of(root));
}

export function exploringRuns(root: CredentialsRoot): ExploringRuns {
  return exploringOf(Credentials.of(root));
}

export function runSubjectOf(root: CredentialsRoot, caller: string): RunContext | null {
  return subjectOfRun(Credentials.of(root), caller);
}

// canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
export function sessionReader(root: CredentialsRoot): SessionReader {
  const cr = Credentials.of(root);
  return (session) => cr.sessionLive(session);
}

/** Starts credentials as `startCredentials` does, judging the operator's token and the seal key by the live-token test
 *  given. */
export function startJudgingTokens(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
  live: (value: unknown) => boolean,
  sealKey?: unknown,
): Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const cr = new Credentials(store, ops, clock, randomness);
  const refused = provideSessions(cr, ops) ?? provideKeys(cr, ops) ?? provideAi(cr, ops) ?? provideSecurity(cr, ops);
  if (refused !== null) {
    // No op declares a target, so a standing check's mismatch is a defect here.
    if (refused.code === "standing_check_mismatch") throw new TypeError("credentials: a standing check does not match");
    return refuse(refused.code);
  }
  const { scheduler } = cr;
  // The operator's token is read from the environment, so it passes the live-token test, and is held only as its
  // digest.
  const operator = live(operatorToken) ? digestOf(operatorToken as string) : null;
  // The hold is credentials itself, branded as the root's: `Credentials.of` takes it back.
  const hold: object = cr;
  // The seal key is read from the environment too; unlike the token it must be used again, so it is held as it is, in
  // memory alone.
  const sealed = sealedSecretsUnder(
    cr,
    live(sealKey) && String(sealKey).length >= SEAL_KEY_LEAST ? String(sealKey) : null,
  );
  return accept({
    root: hold as CredentialsRoot,
    resolver: classResolver(cr, scheduler, operator),
    secrets: memberSecrets(cr),
    scheduler,
    sealed,
    confirmPassword: passwordConfirmer(cr),
  });
}
