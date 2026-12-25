// Starting authority: its ops provided, its hold made, the sight producer given to the composition root; and the reader
// of what is kept from AI registered.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { MembersAsked } from "@civicsmith/kernel-members";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageStore, Randomness } from "@civicsmith/kernel-store";
import type { AuthorityRoot, AuthorityStarted, KeepAwayReader, KeepAwayRegistered } from "../contract.ts";
import { Authority } from "./authority.ts";
import { provideExpunging } from "./expunge.ts";
import { provideMarks } from "./marks.ts";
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
  members: MembersAsked,
): Outcome<AuthorityStarted, OpNotOwned | OpNameTaken | DryRunMismatch> {
  const auth = new Authority(store, clock, randomness, members);
  const refused =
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

export function registerKeepAway(root: AuthorityRoot, reader: KeepAwayReader): Outcome<true, KeepAwayRegistered> {
  const auth = Authority.of(root);
  if (auth.keepAway !== null) return refuse("keep_away_registered");
  auth.keepAway = reader;
  return accept(true);
}
