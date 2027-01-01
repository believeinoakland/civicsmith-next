// Starting judgments: its kinds, its two sets of relationship kinds and its detail validators registered with the
// core, its ops provided, and its handle made.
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
import {
  type Claimed,
  type KindRegistration,
  type KindsClosed,
  type NormKind,
  type OwnKind,
  type RegistrationMalformed,
  registerLayer,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { linkJudgmentRun, recordTreatmentRun } from "./acts.ts";
import { checkCitationsRun } from "./citations.ts";
import * as D from "./declare.ts";
import { validators } from "./detail.ts";
import { proceedingPutRightRun, withdrawProceedingRun } from "./entered-twice.ts";
import { accept, refuse } from "./outcome.ts";
import { correctProceedingRun, proceedingsRun, readProceedingRun, registerProceedingRun } from "./proceedings.ts";
import { judgmentsInRun, readJudgmentRun } from "./reads.ts";
import { stillStandingRun } from "./standing.ts";
import { JudgmentsState } from "./state.ts";

/** An op's run: takes judgments' state, the call's context and the arguments from outside, and answers the op's value
 *  or one of its own codes. */
type Run<T extends JsonValue, Codes extends string> = (
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, Codes, OffendingItems>>;

/** A court's and an agency's judgment: undetermined for a body nothing puts it in force for, imposing nothing, never
 *  restricted, its text kept team-wide. */
// canon:4z0mxm — Judgment, a decision or order of a court, or of a regulator or agency in a proceeding, held as a norm
// canon:ztny68 — A regulator's or agency's decision in a proceeding is a judgment, with the agency as its forum
const KINDS: readonly KindRegistration[] = D.JUDGMENT_KINDS.map((kind) => ({
  kind,
  imposes: false,
  restrictable: false,
  textKeptInTeam: null,
}));

/** The kinds of law a link reads, and of policy one requires. */
const LAWS: readonly NormKind[] = ["statute", "regulation", "ordinance"];
const POLICIES: readonly NormKind[] = ["policy"];

/** Each relationship kind's hub bound. */
const HUB_BOUND = 1000;

/** The treatments only an agency's judgment receives. */
// canon:xh46j3 — A treatment records what a later decision did to an earlier one, citing its passage, effective at its stated start
const AGENCY_ONLY: readonly C.Treatment[] = ["rehearing_granted", "modified", "annulled", "set_aside"];

/** Judgments' own kinds: each link from a judgment to a law's portion (a policy's for `requires`), and each treatment
 *  from the later judgment to the earlier. */
// canon:s4mh9y — A court's link to the law it reads is interprets, applies or holds invalid, from its passage to a held law's portion
// canon:0n8ye2 — A fourth link, requires, runs from a decree paragraph or a court's or agency's order to a portion of a held policy
// canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
const OWN: readonly OwnKind[] = [
  ...D.LINK_KINDS.map((link) => ({
    name: D.kindName(link),
    set: D.LINK_SET,
    from: D.JUDGMENT_KINDS,
    to: link === "requires" ? POLICIES : LAWS,
    hubBound: HUB_BOUND,
  })),
  ...D.TREATMENTS.map((treatment) => ({
    name: D.kindName(treatment),
    set: D.TREATMENT_SET,
    from: D.JUDGMENT_KINDS,
    to: AGENCY_ONLY.includes(treatment) ? (["agency"] as const) : D.JUDGMENT_KINDS,
    hubBound: HUB_BOUND,
  })),
];

/** Takes what judgments is given and starts it. Each handler runs its op's parser first, as the door does, so a
 *  package's call is held to the same checks as a request from outside. */
export function startJudgments(
  start: C.JudgmentsStart,
): Outcome<
  C.Judgments,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> {
  const state = new JudgmentsState(start);
  const hold = registerLayer(start.norms, {
    layer: D.PACKAGE_NAME,
    kinds: KINDS,
    roles: [],
    own: OWN,
    detail: validators(state),
  });
  if (!hold.ok) return refuse("registration_refused", { kernelCode: hold.code });
  state.hold = hold.value;
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, Codes, N>,
    run: Run<T, Codes>,
  ) => provideOp(start.ops, op, (ctx, given) => run(state, ctx, given), null, null);
  const provisions = [
    provide(D.registerProceeding, registerProceedingRun),
    provide(D.correctProceeding, correctProceedingRun),
    provide(D.withdrawProceeding, withdrawProceedingRun),
    provide(D.proceedingPutRight, proceedingPutRightRun),
    provide(D.readProceeding, readProceedingRun),
    provide(D.proceedings, proceedingsRun),
    provide(D.linkJudgment, linkJudgmentRun),
    provide(D.recordTreatment, recordTreatmentRun),
    provide(D.stillStanding, stillStandingRun),
    provide(D.checkCitations, checkCitationsRun),
    provide(D.readJudgment, readJudgmentRun),
    provide(D.judgmentsIn, judgmentsInRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("judgments: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as C.Judgments);
}
