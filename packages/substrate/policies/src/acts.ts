// Policies' acts, each written through the core as the caller's act: a policy's `implements` relation, an override of
// another policy's portion, and the release of a policy captured from confidential material.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ProjectsUnreadable, ReleaseNotOwner, ReleaseUnrestricted } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import {
  type NormId,
  normOf,
  type Override,
  type Relation,
  releaseNorm,
  writeOverride,
  writeRelation,
} from "@civicsmith/substrate-norms";
import type { NotAPolicy, SamePolicy } from "../contract.ts";
import { parseRecordImplements, parseRecordOverride, parseReleasePolicy } from "./declare.ts";
import { isPolicyKind } from "./detail.ts";
import { accept, refuse, whyOf } from "./outcome.ts";
import { implementsKindOf } from "./reads.ts";
import { isObject, keysAre, passage } from "./shapes.ts";
import type { PoliciesState } from "./state.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** An end from outside: a norm and a portion's path (`null` for the whole where allowed), or `null`. */
function end(
  value: unknown,
  wholeAllowed: boolean,
): { readonly norm: NormId; readonly path: PortionPath | null } | null {
  if (!isObject(value) || !keysAre(value, ["norm", "path"]) || typeof value.norm !== "string") return null;
  if (value.path === null) return wholeAllowed ? { norm: value.norm as NormId, path: null } : null;
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm as NormId, path: path.path } : null;
}

/** Records that a policy or commitment implements a norm, as the core's `law_implements`, through the core. */
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export async function recordImplementsRun(
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Relation,
  | N.ArgumentsMalformed
  | N.TextMalformed
  | N.NotAMember
  | N.NormUnknown
  | N.PortionUnknown
  | N.RelationEndsRefused
  | N.RelationSelf
  | N.RelationUncited
  | N.CitationRefused
> {
  const args = parseRecordImplements(given);
  if (!args.ok) return args;
  const from = end(args.value.policy, true);
  const to = end(args.value.implemented, true);
  const cites = passage(args.value.cites);
  if (from === null || to === null || cites === null) return refuse("arguments_malformed");
  const written = await writeRelation(state.layer(), ctx, {
    kind: implementsKindOf(state),
    from,
    to,
    cites,
    effective: null,
    detail: null,
    reason: args.value.reason,
    proposal: null,
  });
  if (written.ok) return accept(written.value);
  switch (written.code) {
    case "not_a_member":
    case "norm_unknown":
    case "portion_unknown":
    case "relation_ends_refused":
    case "relation_self":
    case "relation_uncited":
    case "document_not_in_use":
    case "passage_outside_document":
    case "passages_unreadable":
    case "text_malformed":
      return refuse(written.code, whyOf(written));
    default:
      // The kind is policies' own, referential and detail-free, so nothing else can be refused.
      throw new TypeError(`policies: the core refused an implements relation (${written.code})`);
  }
}

/** How long an override lasts, in the core's shape. */
type Until = Parameters<typeof writeOverride>[2]["until"];

/** `until` from outside: an event, or a later revision of the overriding policy's own key. */
function until(value: unknown): Until | null {
  if (isObject(value) && keysAre(value, ["event"]) && typeof value.event === "string")
    return { event: value.event } as Until;
  if (isObject(value) && keysAre(value, ["revision"]) && value.revision === true) return { revision: true };
  return null;
}

/** Whether two norms are one policy: the same norm, or versions of one instrument. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
function samePolicy(one: N.Norm, other: N.Norm): boolean {
  if (one.id === other.id) return true;
  return "key" in one.instrument && "key" in other.instrument && one.instrument.key === other.instrument.key;
}

/** Records an override of another policy's portion, through the core. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
export async function recordOverrideRun(
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Override,
  | N.ArgumentsMalformed
  | N.TextMalformed
  | N.NotAMember
  | N.NormUnknown
  | NotAPolicy
  | SamePolicy
  | N.PortionUnknown
  | N.RelationSelf
  | N.RelationUncited
  | N.CitationRefused
  | N.EventUnknown
> {
  const args = parseRecordOverride(given);
  if (!args.ok) return args;
  const by = end(args.value.by, false);
  const target = end(args.value.target, false);
  const lasts = until(args.value.until);
  const cites = passage(args.value.cites);
  if (by === null || target === null || by.path === null || target.path === null || lasts === null || cites === null)
    return refuse("arguments_malformed");
  // The overridden portion is another policy's; the core checks only the overriding norm's kind, and only that the two
  // ends are not one portion (`relation_self`). A norm the call may not see is left to the core, which answers it unknown.
  const overridden = normOf(state.norms, ctx, target.norm);
  if (overridden.ok && !isPolicyKind(overridden.value.kind)) return refuse("not_a_policy");
  const overriding = normOf(state.norms, ctx, by.norm);
  const onePortion = by.norm === target.norm && by.path === target.path;
  if (overridden.ok && overriding.ok && !onePortion && samePolicy(overriding.value, overridden.value))
    return refuse("same_policy");
  const written = await writeOverride(state.layer(), ctx, {
    by: { norm: by.norm, path: by.path },
    target: { norm: target.norm, path: target.path },
    until: lasts,
    cites: cites as CitedPassage,
    reason: args.value.reason,
  });
  if (written.ok) return accept(written.value);
  return refuse(written.code === "kind_not_the_layers" ? "not_a_policy" : written.code, whyOf(written));
}

/** Releases a restricted policy to the team, through the core, as an owner of one of its projects. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export async function releasePolicyRun(
  state: PoliciesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly norm: NormId; readonly by: Actor; readonly at: Instant },
  | N.ArgumentsMalformed
  | N.TextMalformed
  | N.NotAMember
  | N.NormUnknown
  | NotAPolicy
  | ReleaseUnrestricted
  | ReleaseNotOwner
  | ProjectsUnreadable
> {
  const args = parseReleasePolicy(given);
  if (!args.ok) return args;
  const released = releaseNorm(state.layer(), ctx, {
    norm: args.value.policy as NormId,
    reason: args.value.reason,
  });
  if (released.ok) return accept(released.value);
  return refuse(released.code === "kind_not_the_layers" ? "not_a_policy" : released.code, whyOf(released));
}
