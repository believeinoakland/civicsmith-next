// Starting people: its claims and person facts registered as row kinds with `kernel/record`, its kinds, their read and
// what it answers to a search with `kernel/dimension`, every op provided, and its handle made.
import { type RelationshipKindName, registerDimension } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import { registerRowKind } from "@civicsmith/kernel-record";
import type { LinkKeyMalformed, People, PeopleStart, RegistrationRefused } from "../contract.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { peopleFind } from "./find.ts";
import { parseLinkKey } from "./fingerprint.ts";
import {
  claimIdentityRun,
  claimRow,
  claimSeen,
  claimsOfPersonRun,
  identityOfRun,
  samePersonCandidatesRun,
  withdrawIdentityClaimRun,
} from "./identity.ts";
import { HUB_BOUND, kindsToRegister, neighboursOf } from "./neighbours.ts";
import { claimsGone } from "./notes.ts";
import { accept, refuse } from "./outcome.ts";
import {
  factRow,
  factView,
  linkSourceToPersonRun,
  personFactsOfRun,
  personFactsRemovedRun,
  readSourceLinkRun,
  recordPersonFactRun,
  sourceLinksOfRun,
  withdrawPersonFactRun,
} from "./people.ts";
import { personAtRun } from "./person-at.ts";
import { removedOfPersonRun } from "./removed.ts";
import { PeopleState } from "./state.ts";

type Run<T extends JsonValue, C extends string> = (
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what people is given and starts it. A claim and a person fact are row kinds whose resolver answers one only
 *  where the call may see what it rests on. Each handler marks people as serving, closing its slots, and runs its op's
 *  parser first. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startPeople(
  start: PeopleStart,
): Outcome<
  People,
  LinkKeyMalformed | RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const linkKey = parseLinkKey(start.linkKey);
  if (linkKey === null) return refuse("link_key_malformed");
  const state = new PeopleState(start, linkKey);
  const rowKinds = [
    registerRowKind(state.record, D.IDENTITY_CLAIM_ID, (id, ctx) => {
      const row = claimRow(state, id);
      return row !== null && claimSeen(state, ctx, row);
    }),
    registerRowKind(state.record, D.PERSON_FACT_ID, (id, ctx) => {
      const held = factRow(state, id);
      return held !== null && factView(state, ctx, held.row) !== null;
    }),
  ];
  for (const row of rowKinds)
    if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const registered = registerDimension(state.dimension, {
    recordTypes: [D.IDENTITY_CLAIM_TYPE, D.PERSON_FACT_TYPE],
    relationshipKinds: kindsToRegister().map((name) => ({
      name,
      graded: true,
      hubBound: HUB_BOUND,
      class: "evidenced",
    })),
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    removed: (ctx, { node }) => claimsGone(state.serve(), ctx, [node]),
    find: peopleFind(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  state.kinds = new Map(D.CLAIM_KINDS.map((kind, i) => [kind, registered.value[i] as RelationshipKindName]));
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.claimIdentity, claimIdentityRun),
    provide(D.withdrawIdentityClaim, withdrawIdentityClaimRun),
    provide(D.identityOf, identityOfRun),
    provide(D.claimsOfPerson, claimsOfPersonRun),
    provide(D.samePersonCandidates, samePersonCandidatesRun),
    provide(D.recordPersonFact, recordPersonFactRun),
    provide(D.withdrawPersonFact, withdrawPersonFactRun),
    provide(D.personFactsOf, personFactsOfRun),
    provide(D.personFactsRemoved, personFactsRemovedRun),
    provide(D.personAt, personAtRun),
    provide(D.linkSourceToPerson, linkSourceToPersonRun),
    provide(D.sourceLinksOf, sourceLinksOfRun),
    provide(D.readSourceLink, readSourceLinkRun),
    provide(D.expungeOfPerson, expungeRun),
    provide(D.removedOfPerson, removedOfPersonRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("people: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as People);
}
