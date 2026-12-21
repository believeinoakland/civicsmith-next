// Policies' reads: a policy with its detail and its owner, the policies of a family, the targets held on policies and
// commitments, a norm's policy detail, and a provision's discretion. Each reads through the core, so a norm the call
// may not see is answered as the core answers it: absent, and counted nowhere.
import type { PortionPath } from "@civicsmith/found-passages";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import type { PositionMalformed } from "@civicsmith/substrate-entities";
import { type CitedPassage, type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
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

/** The most items one page of a family, or of targets, holds. */
const PAGE_MAX = 200;
/** The most norms the core answers to one listing call. */
const KINDS_PAGE_MAX = 500;
/** The most policies and commitments one call reads. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const SCAN_MAX = 1000 as const;

/** Reads the policies and commitments the call may see, in id order after a position, keeping those `keep` admits,
 *  until `limit` and one past it are found, none is left, or `SCAN_MAX` are read; `next` is the position to go on
 *  from, or `null` at the end. */
function listed(
  state: PoliciesState,
  ctx: CallContext,
  after: NormId | null,
  limit: number,
  keep: (norm: Norm) => boolean,
): Outcome<{ readonly items: readonly Norm[]; readonly next: NormId | null }, PositionMalformed> {
  const items: Norm[] = [];
  let position = after;
  let read = 0;
  for (;;) {
    const page = normsOfKinds(state.norms, ctx, {
      kinds: POLICY_KINDS,
      after: position,
      limit: Math.min(KINDS_PAGE_MAX, SCAN_MAX - read),
    });
    if (!page.ok) {
      // Both kinds are policies' own and registered before any call, so only the position can be refused.
      if (page.code === "position_malformed") return refuse("position_malformed");
      throw new TypeError(`policies: the core refused a listing (${page.code})`);
    }
    for (const norm of page.value.items) {
      if (keep(norm)) {
        if (items.length === limit) return accept({ items, next: position });
        items.push(norm);
      }
      read += 1;
      position = norm.id;
    }
    if (page.value.next === null) return accept({ items, next: null });
    if (read >= SCAN_MAX) return accept({ items, next: position });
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
  if (limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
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
  return accept({ items: found.value.items.map(policyRead), next: found.value.next });
}

/** The entity of an issuer or owner, or `null` for a name. */
const entityIn = (issuer: { readonly entity: EntityId } | { readonly name: string } | null): EntityId | null =>
  issuer !== null && "entity" in issuer ? issuer.entity : null;

// canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
export function targetsOf(
  policies: C.Policies,
  ctx: CallContext,
  body: EntityId | null,
  after: string | null,
  limit: number,
): Outcome<Page<C.HeldTarget>, EntityUnknown | ArgumentsMalformed | PositionMalformed> {
  const state = PoliciesState.of(policies).serve();
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
  if (body !== null && !entityOf(state.entities, ctx, body).ok) return refuse("entity_unknown");
  const found = listed(state, ctx, after as NormId | null, limit, (norm) => {
    const detail = detailOf(norm.detail);
    if (detail.target === null) return false;
    return body === null || entityIn(norm.issuer) === body || entityIn(detail.owner) === body;
  });
  if (!found.ok) return found;
  const targets: C.HeldTarget[] = [];
  for (const norm of found.value.items) {
    const target = detailOf(norm.detail).target;
    if (target !== null) targets.push({ norm: norm.id, target, figure: target.threshold.figure });
  }
  return accept({ items: targets, next: found.value.next });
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
  const held = force.detail as unknown as C.DiscretionDetail;
  // A criterion in a document the context may not see is left out, as the core leaves out such passages.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  if (Array.isArray(held.criteria)) {
    const criteria = (held.criteria as readonly CitedPassage[]).filter((one) => state.sight(ctx, one.document));
    return accept({ holder: held.holder, criteria });
  }
  return accept(held);
}
