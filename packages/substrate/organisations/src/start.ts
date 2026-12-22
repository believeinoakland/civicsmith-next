// Starting organisations: its lines, claims and person facts registered as row kinds with `kernel/record`, its kinds
// and their read with `kernel/dimension`, its two consumers with `kernel/scheduler`, every op provided, and its handle
// made.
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
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type {
  Capacity,
  ClaimKind,
  LineKind,
  Organisations,
  OrganisationsStart,
  RegistrationRefused,
} from "../contract.ts";
import {
  checkResultsRun,
  checksConsumer,
  defineCheckRun,
  interestChecksRun,
  recordCheckGateRun,
  switchCheckRun,
} from "./checks.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { organisationsFind } from "./find.ts";
import {
  claimIdentityRun,
  claimSeen,
  identityOfRun,
  samePersonCandidatesRun,
  withdrawIdentityClaimRun,
} from "./identity.ts";
import { importSourceLinesRun, linesOfRun, readLineRun, recordLineRun, withdrawLineRun } from "./line-acts.ts";
import { isTie, lineRow, lineView } from "./lines.ts";
import { HUB_BOUND, kindsToRegister, neighboursOf } from "./neighbours.ts";
import { sectorsOfRun, seedOfficesRun, setSectorRun } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import {
  factRow,
  factView,
  linkSourceToPersonRun,
  personFactsOfRun,
  recordPersonFactRun,
  sourceLinksOfRun,
  withdrawPersonFactRun,
} from "./people.ts";
import {
  acceptOrganisationsProposalRun,
  openOrganisationsProposalsRun,
  proposeToOrganisationsRun,
  setAsideOrganisationsProposalRun,
} from "./proposals.ts";
import { OrgState } from "./state.ts";
import {
  careerOfRun,
  holderAtRun,
  partiesOfRun,
  personAtRun,
  proceedingLinksRun,
  staffingAtRun,
  structureAtRun,
} from "./structure.ts";
import { IDENTITY_CLAIM } from "./tables.ts";
import {
  attestTiesRun,
  declareTieRun,
  disclosedTiesRun,
  discloseTieRun,
  tieDisclosuresOfRun,
  tieMatchesConsumer,
  tieMatchesRun,
  tiesOfRun,
} from "./ties.ts";

type Run<T extends JsonValue, C extends string> = (
  state: OrgState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, C, OffendingItems>>;

/** Takes what organisations is given and starts it. A line, a claim and a person fact are row kinds whose resolver
 *  answers one only where the call may see what it rests on; a member's declared tie resolves to no one, so no
 *  finding cites one. Each handler marks organisations as serving, closing its slots, and runs its op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startOrganisations(
  start: OrganisationsStart,
): Outcome<
  Organisations,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new OrgState(start);
  const rowKinds = [
    registerRowKind(state.record, D.LINE_ID, (id, ctx) => {
      const row = lineRow(state, id);
      return row !== null && !isTie(row) && lineView(state, ctx, row, "no ties") !== null;
    }),
    registerRowKind(state.record, D.IDENTITY_CLAIM_ID, (id, ctx) => {
      const [row] = state.rows(sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE id = ${id}`);
      return row !== undefined && claimSeen(state, ctx, row);
    }),
    registerRowKind(state.record, D.PERSON_FACT_ID, (id, ctx) => {
      const held = factRow(state, id);
      return held !== null && factView(state, ctx, held.row) !== null;
    }),
  ];
  for (const row of rowKinds)
    if (!row.ok) return refuse("registration_refused", { kernel: "record", kernelCode: row.code });
  const names = kindsToRegister();
  const registered = registerDimension(state.dimension, {
    recordTypes: [D.LINE_TYPE, D.IDENTITY_CLAIM_TYPE, D.PERSON_FACT_TYPE],
    relationshipKinds: names.map((name) => ({ name, graded: true, hubBound: HUB_BOUND, class: "evidenced" })),
    // A member's declared tie is never answered or counted by either read, whoever calls.
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    find: organisationsFind(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernel: "dimension", kernelCode: registered.code });
  const byName = new Map<string, RelationshipKindName>(
    names.map((name, i) => [name, registered.value[i] as RelationshipKindName]),
  );
  const pick = <K extends string>(keys: readonly K[], prefix: string) =>
    new Map<K, RelationshipKindName>(keys.map((key) => [key, byName.get(`${prefix}${key}`) as RelationshipKindName]));
  state.kinds = {
    lines: pick(
      D.LINE_KINDS.filter((kind): kind is Exclude<LineKind, "holds"> => kind !== "holds"),
      "line_",
    ),
    holds: pick<Capacity>(D.CAPACITIES, "line_holds_"),
    identity: pick<ClaimKind>(D.CLAIM_KINDS, "identity_"),
  };
  for (const consumer of [checksConsumer(state), tieMatchesConsumer(state)]) {
    const made = registerConsumer(state.scheduler, consumer);
    if (!made.ok) return refuse("registration_refused", { kernel: "scheduler", kernelCode: made.code });
  }
  const provide = <A, T extends JsonValue, C extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, C, N>,
    run: Run<T, C>,
  ) => provideOp(state.ops, op, (ctx, given) => run(state.serve(), ctx, given), null, null);
  const provisions = [
    provide(D.recordLine, recordLineRun),
    provide(D.withdrawLine, withdrawLineRun),
    provide(D.importSourceLines, importSourceLinesRun),
    provide(D.setSector, setSectorRun),
    provide(D.sectorsOf, sectorsOfRun),
    provide(D.seedOffices, seedOfficesRun),
    provide(D.readLine, readLineRun),
    provide(D.linesOf, linesOfRun),
    provide(D.structureAt, structureAtRun),
    provide(D.holderAt, holderAtRun),
    provide(D.partiesOf, partiesOfRun),
    provide(D.proceedingLinks, proceedingLinksRun),
    provide(D.careerOf, careerOfRun),
    provide(D.staffingAt, staffingAtRun),
    provide(D.declareTie, declareTieRun),
    provide(D.tiesOf, tiesOfRun),
    provide(D.attestTies, attestTiesRun),
    provide(D.discloseTie, discloseTieRun),
    provide(D.tieDisclosuresOf, tieDisclosuresOfRun),
    provide(D.disclosedTies, disclosedTiesRun),
    provide(D.tieMatches, tieMatchesRun),
    provide(D.claimIdentity, claimIdentityRun),
    provide(D.withdrawIdentityClaim, withdrawIdentityClaimRun),
    provide(D.identityOf, identityOfRun),
    provide(D.samePersonCandidates, samePersonCandidatesRun),
    provide(D.recordPersonFact, recordPersonFactRun),
    provide(D.withdrawPersonFact, withdrawPersonFactRun),
    provide(D.personFactsOf, personFactsOfRun),
    provide(D.personAt, personAtRun),
    provide(D.linkSourceToPerson, linkSourceToPersonRun),
    provide(D.sourceLinksOf, sourceLinksOfRun),
    provide(D.expunge, expungeRun),
    provide(D.defineCheck, defineCheckRun),
    provide(D.switchCheck, switchCheckRun),
    provide(D.recordCheckGate, recordCheckGateRun),
    provide(D.interestChecks, interestChecksRun),
    provide(D.checkResults, checkResultsRun),
    provide(D.proposeToOrganisations, proposeToOrganisationsRun),
    provide(D.openOrganisationsProposals, openOrganisationsProposalsRun),
    provide(D.acceptOrganisationsProposal, acceptOrganisationsProposalRun),
    provide(D.setAsideOrganisationsProposal, setAsideOrganisationsProposalRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("organisations: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Organisations);
}
