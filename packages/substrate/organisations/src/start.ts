// Starting organisations: its lines registered as a row kind with `kernel/record`, its kinds and their read with
// `kernel/dimension`, its consumers with `kernel/scheduler`, every op provided, and its handle made.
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
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import type { Capacity, LineKind, Organisations, OrganisationsStart, RegistrationRefused } from "../contract.ts";
import * as D from "./declare.ts";
import { expungeRun } from "./expunge.ts";
import { forgetOrganisationsWords, organisationsExpunged } from "./expunged.ts";
import { organisationsFind } from "./find.ts";
import { importSourceLinesRun, linesOfRun, readLineRun, recordLineRun, withdrawLineRun } from "./line-acts.ts";
import { isTie, lineRow, lineView } from "./lines.ts";
import { HUB_BOUND, kindsToRegister, neighboursOf } from "./neighbours.ts";
import { linesGone } from "./notes.ts";
import { confirmOfficesRun, correctOfficeRun, officesAsHeldRun } from "./office-acts.ts";
import { sectorRemovedRun, sectorsOfRun, seedOfficesRun, setSectorRun } from "./offices.ts";
import { accept, refuse } from "./outcome.ts";
import {
  acceptOrganisationsProposalRun,
  openOrganisationsProposalsRun,
  proposeToOrganisationsRun,
  setAsideOrganisationsProposalRun,
} from "./proposals.ts";
import { linesRemovedOfRun } from "./removed.ts";
import { OrgState } from "./state.ts";
import {
  careerOfRun,
  holderAtRun,
  partiesOfRun,
  proceedingLinksRun,
  staffingAtRun,
  structureAtRun,
} from "./structure.ts";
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

/** Takes what organisations is given and starts it. A line is a row kind whose resolver answers one only where the
 *  call may see what it rests on; a member's declared tie resolves to no one, so no
 *  finding cites one. Each handler marks organisations as serving, closing its slots, and runs its op's parser first. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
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
  const rowKind = registerRowKind(state.record, D.LINE_ID, (id, ctx) => {
    const row = lineRow(state, id);
    return row !== null && !isTie(row) && lineView(state, ctx, row, "no ties") !== null;
  });
  if (!rowKind.ok) return refuse("registration_refused", { kernel: "record", kernelCode: rowKind.code });
  const forgets = registerWordsForgetter(state.work, forgetOrganisationsWords(state));
  if (!forgets.ok) return refuse("registration_refused", { kernel: "work", kernelCode: forgets.code });
  const names = kindsToRegister();
  const registered = registerDimension(state.dimension, {
    recordTypes: [D.LINE_TYPE],
    relationshipKinds: names.map((name) => ({ name, graded: true, hubBound: HUB_BOUND, class: "evidenced" })),
    // A member's declared tie is never answered or counted by either read, whoever calls.
    neighbours: (ctx, ask) => neighboursOf(state.serve(), ctx, ask),
    removed: (ctx, { node }) => linesGone(state.serve(), ctx, node),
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
  };
  for (const consumer of [tieMatchesConsumer(state), organisationsExpunged(state)]) {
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
    provide(D.sectorRemoved, sectorRemovedRun),
    provide(D.seedOffices, seedOfficesRun),
    provide(D.officesAsHeld, officesAsHeldRun),
    provide(D.confirmOffices, confirmOfficesRun),
    provide(D.correctOffice, correctOfficeRun),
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
    provide(D.expunge, expungeRun),
    provide(D.linesRemovedOf, linesRemovedOfRun),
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
