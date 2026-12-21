// Starting policies: its kinds, its claim on `implements` and its detail validators registered with the core, its ops
// provided, and its handle made; and the slot the composition root fills before the first call.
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
import type { DocumentSight, Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import {
  type Claimed,
  type KindRegistration,
  type KindsClosed,
  type Norms,
  type RegistrationMalformed,
  registerLayer,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { recordImplementsRun, recordOverrideRun, releasePolicyRun } from "./acts.ts";
import * as D from "./declare.ts";
import { judgeForce, judgeNorm } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import { policiesInFamilyRun, readPolicyRun } from "./reads.ts";
import { PoliciesState } from "./state.ts";

type Run<T extends JsonValue> = (
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** A policy and a commitment: each binds its issuer and is otherwise a benchmark, never imposes, and may keep the sight
 *  of the confidential material its text was captured from. */
// canon:nyrt0k — A policy binds the body that issued it
// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
// canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
const KINDS: readonly KindRegistration[] = (["policy", "commitment"] as const).map((kind) => ({
  kind,
  unbound: "benchmark",
  imposes: false,
  restrictable: true,
  textKeptInTeam: null,
}));

/** Takes what policies is given and starts it. Each handler marks policies as serving, closing its slot, and runs its
 *  op's parser first, as the door does, so a package's call is held to the same checks as a request from outside. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startPolicies(
  ops: PackageOps,
  norms: Norms,
  jurisdiction: JurisdictionReader,
  entities: Entities,
  sight: DocumentSight,
): Outcome<
  C.Policies,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernelCode?: KindsClosed | Claimed | RegistrationMalformed }
> {
  const state = new PoliciesState(ops, norms, jurisdiction, entities, sight);
  const hold = registerLayer(norms, {
    layer: D.PACKAGE_NAME,
    kinds: KINDS,
    // canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
    roles: [{ role: "implements", from: ["policy", "commitment"], to: null }],
    own: [],
    detail: {
      norm: (ctx, judged) => judgeNorm(state, ctx, judged),
      force: (ctx, judged) => judgeForce(state, ctx, judged),
    },
  });
  if (!hold.ok) return refuse("registration_refused", { kernelCode: hold.code });
  state.hold = hold.value;
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored" | "propose">(
    op: Op<A, T, Codes, N>,
    run: Run<T>,
  ) =>
    provideOp(
      ops,
      op,
      (ctx, given) => run(state.serve(), ctx, given) as Promise<Outcome<T, Codes, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.recordImplements, recordImplementsRun as never),
    provide(D.recordOverride, recordOverrideRun as never),
    provide(D.releasePolicy, releasePolicyRun as never),
    provide(D.readPolicy, readPolicyRun as never),
    provide(D.policiesInFamily, policiesInFamilyRun as never),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("policies: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as C.Policies);
}

/** Registers an origin check under its name, while none is and no call has been served. */
// canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export function registerTextOriginCheck(
  policies: C.Policies,
  name: C.TextOriginCheckName,
  check: C.TextOriginCheck,
): Outcome<true, C.SlotClosed> {
  const state = PoliciesState.of(policies);
  if (state.checks.has(name) || state.served) return refuse("slot_closed");
  state.checks.set(name, check);
  return accept(true);
}
