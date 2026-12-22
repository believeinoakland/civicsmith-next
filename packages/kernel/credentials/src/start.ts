// Starting credentials: its ops provided, and its hold, the resolver, the seam of member secrets and the scheduler's
// credential given to the composition root; the question check registered, and the issuer of bearers taken from the hold.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type {
  CredentialsRoot,
  CredentialsStarted,
  QuestionCheck,
  QuestionCheckRegistered,
  RunBearers,
  SchedulerCredential,
} from "../contract.ts";
import { issueBearer, provideAi } from "./ai.ts";
import { Credentials } from "./credentials.ts";
import { provideKeys } from "./keys.ts";
import { accept, refuse } from "./outcome.ts";
import { memberSecrets, provideSessions } from "./passwords.ts";
import { classResolver } from "./resolver.ts";
import { digestOf } from "./secrets.ts";
import { liveToken } from "./tokens.ts";

// Every op is provided here, at startup, before the composition root admits a caller.
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startCredentials(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
): Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  return startJudgingTokens(store, ops, clock, randomness, operatorToken, liveToken);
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
  const cr = Credentials.of(root);
  return (run) => issueBearer(cr, run);
}

/** Starts credentials as `startCredentials` does, judging the operator's token by the live-token test given. */
export function startJudgingTokens(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
  operatorToken: unknown,
  live: (value: unknown) => boolean,
): Outcome<CredentialsStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const cr = new Credentials(store, ops, clock, randomness);
  const refused = provideSessions(cr, ops) ?? provideKeys(cr, ops) ?? provideAi(cr, ops);
  if (refused !== null) {
    // No op declares a target, so a standing check's mismatch is a defect here.
    if (refused.code === "standing_check_mismatch") throw new TypeError("credentials: a standing check does not match");
    return refuse(refused.code);
  }
  // The scheduler's credential is an object no request can carry: the door's credentials arrive as text, so only the
  // composition root, which holds this one, can present it.
  const scheduler = Object.freeze({}) as SchedulerCredential;
  // The operator's token is read from the environment, so it passes the live-token test, and is held only as its
  // digest.
  const operator = live(operatorToken) ? digestOf(operatorToken as string) : null;
  // The hold is credentials itself, branded as the root's: `Credentials.of` takes it back.
  const hold: object = cr;
  return accept({
    root: hold as CredentialsRoot,
    resolver: classResolver(cr, scheduler, operator),
    secrets: memberSecrets(cr),
    scheduler,
  });
}
