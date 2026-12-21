// Starting authority: its ops provided, its hold made, the sight producer given to the composition root; the seam of
// member secrets registered; and the install act that keeps the claim's one-time password.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  AuthorityStarted,
  ClaimSecretEmpty,
  ClaimSpent,
  MemberSecrets,
  SecretsRegistered,
} from "../contract.ts";
import { provideAdministrators } from "./administrators.ts";
import { Authority } from "./authority.ts";
import { provideDoors } from "./doors.ts";
import { keepClaim, provideMembers } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { provideParticipation } from "./participation.ts";
import { provideProjects } from "./projects.ts";
import { sightProducer } from "./sight.ts";

// Every op is provided here, at startup, before the composition root admits a caller.
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startAuthority(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
): Outcome<AuthorityStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const auth = new Authority(store, clock, randomness);
  const refused =
    provideMembers(auth, ops) ??
    provideAdministrators(auth, ops) ??
    provideDoors(auth, ops) ??
    provideProjects(auth, ops) ??
    provideParticipation(auth, ops);
  if (refused !== null) {
    // Every op declares its standing check with its target, so a mismatch there is a defect here.
    if (refused.code === "standing_check_mismatch") throw new TypeError("authority: a standing check does not match");
    return refuse(refused.code);
  }
  // The hold is authority itself, branded as the root's: `Authority.of` takes it back.
  const hold: object = auth;
  return accept({ root: hold as AuthorityRoot, sight: sightProducer(auth) });
}

export function registerMemberSecrets(root: AuthorityRoot, secrets: MemberSecrets): Outcome<true, SecretsRegistered> {
  const auth = Authority.of(root);
  if (auth.secrets !== null) return refuse("secrets_registered");
  auth.secrets = secrets;
  return accept(true);
}

export function installClaim(root: AuthorityRoot, oneTime: unknown): Outcome<true, ClaimSpent | ClaimSecretEmpty> {
  return keepClaim(Authority.of(root), oneTime);
}
