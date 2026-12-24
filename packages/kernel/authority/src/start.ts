// Starting authority: its ops provided, its hold made, the sight producer given to the composition root; the seam of
// member secrets and the reader of what is kept from AI registered; the install act that keeps the claim's one-time
// password; and the reader of the contribute capability given to other packages.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  AuthorityStarted,
  ClaimSecretEmpty,
  ClaimSpent,
  ContributeReader,
  DemandKindReader,
  DemandKindsRegistered,
  KeepAwayReader,
  KeepAwayRegistered,
  MemberSecrets,
  SecretsRegistered,
} from "../contract.ts";
import { provideAdministrators } from "./administrators.ts";
import { Authority } from "./authority.ts";
import { provideDoors } from "./doors.ts";
import { provideExpunging } from "./expunge.ts";
import { provideMarks } from "./marks.ts";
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
    provideMarks(auth, ops) ??
    provideParticipation(auth, ops) ??
    provideExpunging(auth, ops);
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

export function registerKeepAway(root: AuthorityRoot, reader: KeepAwayReader): Outcome<true, KeepAwayRegistered> {
  const auth = Authority.of(root);
  if (auth.keepAway !== null) return refuse("keep_away_registered");
  auth.keepAway = reader;
  return accept(true);
}

export function registerDemandKinds(
  root: AuthorityRoot,
  reader: DemandKindReader,
): Outcome<true, DemandKindsRegistered> {
  const auth = Authority.of(root);
  if (auth.demandKnown !== null) return refuse("demand_kinds_registered");
  auth.demandKnown = reader;
  return accept(true);
}

export function installClaim(root: AuthorityRoot, oneTime: unknown): Outcome<true, ClaimSpent | ClaimSecretEmpty> {
  return keepClaim(Authority.of(root), oneTime);
}

// The same test every op gating on a capability makes: a member's own session, active, holding it.
// canon:16bxxq — Capabilities gate a session, not a credential
export function contributeReader(root: AuthorityRoot): ContributeReader {
  const auth = Authority.of(root);
  return (ctx: CallContext) => {
    const session = auth.session(ctx);
    return session.ok && auth.holds(session.value, "contribute").ok;
  };
}
