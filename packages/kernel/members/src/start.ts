// Starting the package: its ops provided, its hold made, and what `kernel/authority` asks; the seams registered; and the
// install act that keeps the claim's one-time password.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type {
  ClaimSecretEmpty,
  ClaimSpent,
  DemandKindReader,
  DemandKindsRegistered,
  DepartureWatcher,
  DepartureWatcherRegistered,
  FoundingAct,
  FoundingActRegistered,
  MemberSecrets,
  MembersRoot,
  MembersStarted,
  SecretsRegistered,
} from "../contract.ts";
import { provideAdministrators } from "./administrators.ts";
import { askedOf } from "./asked.ts";
import { provideCovers } from "./covers.ts";
import { provideDoors } from "./doors.ts";
import { provideExpunging } from "./expunge.ts";
import { keepClaim, provideMembers } from "./members.ts";
import { accept, refuse } from "./outcome.ts";
import { Members } from "./state.ts";

// Every op is provided here, at startup, before the composition root admits a caller.
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startMembers(
  store: PackageStore,
  ops: PackageOps,
  clock: Clock,
  randomness: Randomness,
): Outcome<MembersStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const auth = new Members(store, clock, randomness);
  const refused =
    provideMembers(auth, ops) ??
    provideAdministrators(auth, ops) ??
    provideCovers(auth, ops) ??
    provideDoors(auth, ops) ??
    provideExpunging(auth, ops);
  if (refused !== null) {
    // No op here declares a standing check, so a mismatch there is a defect here.
    if (refused.code === "standing_check_mismatch") throw new TypeError("members: a standing check does not match");
    return refuse(refused.code);
  }
  // The hold is the package's own state, branded as the root's: `Members.of` takes it back.
  const hold: object = auth;
  return accept({ root: hold as MembersRoot, asked: askedOf(auth) });
}

export function registerMemberSecrets(root: MembersRoot, secrets: MemberSecrets): Outcome<true, SecretsRegistered> {
  const auth = Members.of(root);
  if (auth.secrets !== null) return refuse("secrets_registered");
  auth.secrets = secrets;
  return accept(true);
}

export function registerDemandKinds(root: MembersRoot, reader: DemandKindReader): Outcome<true, DemandKindsRegistered> {
  const auth = Members.of(root);
  if (auth.demandKnown !== null) return refuse("demand_kinds_registered");
  auth.demandKnown = reader;
  return accept(true);
}

export function installClaim(root: MembersRoot, oneTime: unknown): Outcome<true, ClaimSpent | ClaimSecretEmpty> {
  return keepClaim(Members.of(root), oneTime);
}

export function registerFoundingAct(root: MembersRoot, act: FoundingAct): Outcome<true, FoundingActRegistered> {
  const auth = Members.of(root);
  if (auth.founding !== null) return refuse("founding_act_registered");
  auth.founding = act;
  return accept(true);
}

// canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
export function registerDepartureWatcher(
  root: MembersRoot,
  watcher: DepartureWatcher,
): Outcome<true, DepartureWatcherRegistered> {
  const auth = Members.of(root);
  if (auth.departures !== null) return refuse("departure_watcher_registered");
  auth.departures = watcher;
  return accept(true);
}
