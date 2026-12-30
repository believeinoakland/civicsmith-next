// Starting standards: its kind, its role and its validators registered with the core, its ops provided, and its
// handle made.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import { type NormBindings, registerEditionsReader } from "@civicsmith/substrate-norm-binding";
import type * as N from "@civicsmith/substrate-norms";
import { type Norms, registerLayer } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import * as D from "./declare.ts";
import { areEditions, isAmended, keptInTeam, takesWhole, validators } from "./detail.ts";
import { incorporateRun } from "./incorporate.ts";
import { accept, refuse } from "./outcome.ts";
import { editionInForceRun, readStandardRun, standardsByDesignationRun } from "./reads.ts";
import { StandardsState } from "./state.ts";

type Run<T extends JsonValue> = (
  state: StandardsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** Registers standards with the core and provides its ops. Each handler runs its op's parser first, as the door does,
 *  so a package's call is held to the same checks as a request from outside. */
// canon:pcme27 — A standard that binds no body here is still held, as a benchmark
// canon:thhz5q — Standards keep team-wide sight
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
export function startStandards(
  ops: PackageOps,
  norms: Norms,
  bindings: NormBindings,
): Outcome<
  C.Standards,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: N.KindsClosed | N.Claimed | N.RegistrationMalformed }
> {
  const state = new StandardsState(norms, bindings);
  const registered = registerLayer(norms, {
    layer: D.PACKAGE_NAME,
    kinds: [
      {
        kind: "standard",
        imposes: false,
        restrictable: false,
        textKeptInTeam: keptInTeam,
      },
    ],
    roles: [{ role: "incorporates", from: ["statute", "regulation", "ordinance"], to: ["standard"] }],
    own: [],
    detail: validators(state),
  });
  if (!registered.ok) return refuse("registration_refused", { kernelCode: registered.code });
  state.hold = registered.value;
  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  if (!registerEditionsReader(bindings, { areEditions, takesWhole, isAmended }).ok)
    return refuse("registration_refused");
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    op: Op<A, T, Codes, N>,
    run: Run<T>,
  ) =>
    provideOp(
      ops,
      op,
      (ctx, given) => run(state, ctx, given) as Promise<Outcome<T, Codes, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.incorporate, incorporateRun),
    provide(D.readStandard, readStandardRun),
    provide(D.standardsByDesignation, standardsByDesignationRun),
    provide(D.editionInForce, editionInForceRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("standards: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  return accept(state.handle());
}

/** The name `kernel/dimension` gave `law_incorporates`. */
export function incorporatesKind(standards: C.Standards): ReturnType<StandardsState["incorporates"]> {
  return StandardsState.of(standards).incorporates();
}
