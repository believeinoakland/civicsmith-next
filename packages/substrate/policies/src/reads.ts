// Policies' reads: a policy with its detail and its owner, the policies of a family, the targets held on policies and
// commitments, a norm's policy detail, and a provision's discretion. Each reads through the core, so a norm the call
// may not see is answered as the core answers it: absent, and counted nowhere.
import type { PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { PositionMalformed } from "@civicsmith/substrate-entities";
import { type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import {
  type ArgumentsMalformed,
  type EntityUnknown,
  type Norm,
  type NormId,
  type NormUnknown,
  normOf,
  normsOfKinds,
  type PortionUnknown,
  portionOf,
  readNorm,
  roleKinds,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { parsePoliciesInFamily, parseReadPolicy } from "./declare.ts";
import { detailOf, isPolicyKind, POLICY_KINDS } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import { asSegment, FAMILY_FIELD_MAX, memberText } from "./shapes.ts";
import { PoliciesState } from "./state.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The name `kernel/dimension` gave `law_implements`, which `openNorms` registered for policies' claim. */
export function implementsKindOf(state: PoliciesState): RelationshipKindName {
  const name = roleKinds(state.norms).implements;
  if (name === undefined) throw new TypeError("policies: the core has not opened");
  return name;
}

export function implementsKind(policies: C.Policies): RelationshipKindName {
  return implementsKindOf(PoliciesState.of(policies).serve());
}

/** A policy as read: the core's norm, its detail, and its owner, the detail's owner else its issuer. */
// canon:2kvt3h — A policy is always shown with its owner
function policyRead(norm: Norm): C.PolicyRead {
  const detail = detailOf(norm.detail);
  return { norm, detail, owner: detail.owner ?? norm.issuer };
}

export async function readPolicyRun(
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
): Answer<C.PolicyRead, ArgumentsMalformed | NormUnknown | C.NotAPolicy> {
  const args = parseReadPolicy(given);
  if (!args.ok) return args;
  const norm = normOf(state.norms, ctx, args.value.policy as NormId);
  if (!norm.ok) return norm;
  if (!isPolicyKind(norm.value.kind)) return refuse("not_a_policy");
  return accept(policyRead(norm.value));
}

/** The most policies one page of a family holds. */
const FAMILY_PAGE_MAX = 200;
/** The most norms the core answers to one listing call. */
const KINDS_PAGE_MAX = 500;

/** Reads the policies and commitments the call may see, in id order after a position, keeping those `keep` admits,
 *  until `limit` and one past it are found or none is left. */
function listed(
  state: PoliciesState,
  ctx: CallContext,
  after: NormId | null,
  limit: number,
  keep: (norm: Norm) => boolean,
): Outcome<{ readonly items: readonly Norm[]; readonly more: boolean }, PositionMalformed> {
  const items: Norm[] = [];
  let position = after;
  for (;;) {
    const page = normsOfKinds(state.norms, ctx, { kinds: POLICY_KINDS, after: position, limit: KINDS_PAGE_MAX });
    if (!page.ok) {
      // Both kinds are policies' own and registered before any call, so only the position can be refused.
      if (page.code === "position_malformed") return refuse("position_malformed");
      throw new TypeError(`policies: the core refused a listing (${page.code})`);
    }
    for (const norm of page.value.items) {
      if (!keep(norm)) continue;
      if (items.length === limit) return accept({ items, more: true });
      items.push(norm);
    }
    if (page.value.next === null) return accept({ items, more: false });
    position = page.value.next as NormId;
  }
}

/** A family's field as asked, in key segments; `null` where it is blank or too long. */
const segment = (value: string): string | null => {
  const text = memberText(value, FAMILY_FIELD_MAX);
  return text === null ? null : asSegment(text);
};

// canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
export async function policiesInFamilyRun(
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<C.PolicyRead>, ArgumentsMalformed | PositionMalformed> {
  const args = parsePoliciesInFamily(given);
  if (!args.ok) return args;
  const { limit } = args.value;
  const series = segment(args.value.series);
  const issuer = args.value.issuer === null ? null : segment(args.value.issuer);
  const number = args.value.number === null ? null : segment(args.value.number);
  if (
    series === null ||
    (args.value.issuer !== null && issuer === null) ||
    (args.value.number !== null && number === null)
  )
    return refuse("arguments_malformed");
  if (limit < 1 || limit > FAMILY_PAGE_MAX) return refuse("arguments_malformed");
  const found = listed(state, ctx, args.value.after as NormId | null, limit, (norm) => {
    const family = detailOf(norm.detail).family;
    return (
      family !== null &&
      family.series === series &&
      (issuer === null || family.issuer === issuer) &&
      (number === null || family.number === number)
    );
  });
  if (!found.ok) return found;
  const items = found.value.items;
  const last = items[items.length - 1];
  return accept({ items: items.map(policyRead), next: found.value.more && last !== undefined ? last.id : null });
}

/** The entity of an issuer or owner, or `null` for a name. */
const entityIn = (issuer: { readonly entity: EntityId } | { readonly name: string } | null): EntityId | null =>
  issuer !== null && "entity" in issuer ? issuer.entity : null;

// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
export function targetsOf(
  policies: C.Policies,
  ctx: CallContext,
  body: EntityId | null,
): Outcome<readonly C.HeldTarget[], EntityUnknown> {
  const state = PoliciesState.of(policies).serve();
  if (body !== null && !entityOf(state.entities, ctx, body).ok) return refuse("entity_unknown");
  const found = listed(state, ctx, null, Number.MAX_SAFE_INTEGER, (norm) => {
    const detail = detailOf(norm.detail);
    if (detail.target === null) return false;
    return body === null || entityIn(norm.issuer) === body || entityIn(detail.owner) === body;
  });
  // The listing starts at no position, so it cannot be refused.
  if (!found.ok) throw new TypeError(`policies: the core refused a listing (${found.code})`);
  const targets: C.HeldTarget[] = [];
  for (const norm of found.value.items) {
    const target = detailOf(norm.detail).target;
    if (target !== null) targets.push({ norm: norm.id, target, figure: target.threshold.figure });
  }
  return accept(targets);
}

export function policyDetail(
  policies: C.Policies,
  ctx: CallContext,
  norm: NormId,
): Outcome<C.PolicyDetail | null, NormUnknown> {
  const state = PoliciesState.of(policies).serve();
  const read = normOf(state.norms, ctx, norm);
  if (!read.ok) return read;
  return accept(isPolicyKind(read.value.kind) ? detailOf(read.value.detail) : null);
}

/** A provision's discretion, read from its standing confirmed force through the core's `readNorm`, the one read that
 *  answers a norm's forces; a call the core's read does not admit is answered as a norm it may not see. */
// canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
export async function discretionOf(
  policies: C.Policies,
  ctx: CallContext,
  norm: NormId,
  path: PortionPath,
): Promise<Outcome<C.DiscretionDetail | null, NormUnknown | PortionUnknown>> {
  const state = PoliciesState.of(policies).serve();
  const portion = portionOf(state.norms, ctx, norm, path);
  if (!portion.ok) return portion;
  const read = await call(state.ops, ctx, readNorm, { norm });
  if (!read.ok) return refuse("norm_unknown");
  if (!isPolicyKind(read.value.norm.kind)) return accept(null);
  const force = read.value.forces.find((one) => one.path === portion.value.path && one.withdrawn === null);
  if (force === undefined || force.force !== "discretionary") return accept(null);
  return accept(force.detail as unknown as C.DiscretionDetail);
}
