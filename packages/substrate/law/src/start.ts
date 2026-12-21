// Starting law: its kinds, roles and detail validators registered with the core, its ops provided, and its handle
// made.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type ForeignCode,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import type { JurisdictionReader } from "@civicsmith/substrate-entities";
import {
  type Claimed,
  type DetailValidators,
  type Force,
  type KindRegistration,
  type KindsClosed,
  type LayerHold,
  type Norms,
  type RegistrationMalformed,
  registerLayer,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { addressesOfRun } from "./addresses.ts";
import * as D from "./declare.ts";
import { lawsRun } from "./laws.ts";
import { accept, refuse } from "./outcome.ts";
import { readProvisionRun } from "./provision.ts";
import { ranksRun } from "./ranks.ts";
import { relateLawRun } from "./relate.ts";
import { LawState } from "./state.ts";

/** The forces a law's provision may hold. */
// canon:efsctg — Force, of a provision
const LAW_FORCES: readonly Force[] = ["requires", "recommends", "allows"];

/** A code of law's force validator, carried to the core as a foreign code. */
const foreign = (code: C.LawForceRefusal): ForeignCode => code as string as ForeignCode;

/** Law's judgment of a force's detail: a law's force is requires, recommends or allows, and takes no detail. */
// canon:efsctg — Force, of a provision
const detail: DetailValidators = {
  force: (_ctx, judged) => {
    if (!LAW_FORCES.includes(judged.force)) return refuse(foreign("force_not_laws"));
    if (judged.detail !== null) return refuse(foreign("detail_not_taken"));
    return accept(null);
  },
};

/** Each of law's kinds: undetermined unbound, may impose, never restricted, its text never kept inside the team. */
// canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
const kindOf = (kind: KindRegistration["kind"]): KindRegistration => ({
  kind,
  unbound: "undetermined",
  imposes: true,
  restrictable: false,
  textKeptInTeam: null,
});

type Run<T extends JsonValue> = (
  state: LawState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** Takes law's ops hold, the core's handle and the jurisdiction reader, registers law with the core, and provides its
 *  ops. Each handler runs its op's parser first, as the door does, so a package's call is held to the same checks as a
 *  request from outside. */
// canon:5g138k — To a member and in a case, laws, standards, policies and judgments are four dimensions over one shared core
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
export function startLaw(
  ops: PackageOps,
  norms: Norms,
  jurisdiction: JurisdictionReader,
): Outcome<
  C.Law,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> {
  const registered = registerLayer(norms, {
    layer: D.PACKAGE_NAME,
    kinds: D.LAW_KINDS.map(kindOf),
    roles: [
      ...D.TEMPORAL_ROLES.map((role) => ({ role, from: D.LAW_KINDS, to: D.LAW_KINDS })),
      ...D.REFERENTIAL_ROLES.map((role) => ({ role, from: D.LAW_KINDS, to: null })),
    ],
    own: [],
    detail,
  });
  if (!registered.ok) return refuse("registration_refused", { kernelCode: registered.code });
  // The hold stays here, given only to the handler that writes through it, never to the handle.
  const hold: LayerHold = registered.value;
  const state = new LawState(norms, jurisdiction);
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored" | "propose">(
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
    provide(D.relateLaw, (at, ctx, given) => relateLawRun(at, hold, ctx, given)),
    provide(D.addressesOf, addressesOfRun),
    provide(D.ranks, ranksRun),
    provide(D.readProvision, readProvisionRun),
    provide(D.laws, lawsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("law: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as C.Law);
}

export function lawKinds(law: C.Law): Readonly<Record<C.LawRole, RelationshipKindName>> {
  return LawState.of(law).kinds();
}
