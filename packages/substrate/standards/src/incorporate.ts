// A law's incorporation of a standard's edition, written through the core as the caller's act: a referential relation
// of the role standards claims, its detail the edition, which standards' validator judges against the standard's own.
import { type PortionPath, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { partTaken } from "@civicsmith/substrate-norm-binding";
import type * as N from "@civicsmith/substrate-norms";
import { type NormId, type Relation, writeRelation } from "@civicsmith/substrate-norms";
import { parseIncorporate } from "./declare.ts";
import { refuse, whyOf } from "./outcome.ts";
import { isObject, keysAre, passage } from "./shapes.ts";
import type { StandardsState } from "./state.ts";

type Codes =
  | N.ArgumentsMalformed
  | N.TextMalformed
  | N.NotAMember
  | N.NormUnknown
  | N.PortionUnknown
  | N.RelationEndsRefused
  | N.RelationSelf
  | N.RelationUncited
  | N.CitationRefused
  | N.DetailRefused;

/** The incorporating law and its portion from outside, or `null`. */
function lawOf(value: unknown): { readonly norm: NormId; readonly path: PortionPath | null } | null {
  if (!isObject(value) || !keysAre(value, ["norm", "path"]) || typeof value.norm !== "string") return null;
  if (value.path === null) return { norm: value.norm as NormId, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { norm: value.norm as NormId, path: path.path } : null;
}

/** Records `law_incorporates` from the law (or its portion) to the standard, or the part of it that the law takes in,
 *  carrying the edition and whether that is the whole. The core checks the caller, both ends and their kinds, the citation
 *  within the law's text and the reason; standards' validator
 *  refuses a blank edition and another edition than the standard's own. */
// canon:7b2ck1 — Incorporation, of a standard
// canon:qbpx3e — Incorporation is a referential relation from a law to a standard carrying the edition, and one with no edition is refused
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
export async function incorporateRun(
  state: StandardsState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<Relation, Codes, OffendingItems>> {
  const args = parseIncorporate(given);
  if (!args.ok) return args;
  const law = lawOf(args.value.law);
  const cites = passage(args.value.cites);
  const takes = partTaken(args.value.takes);
  if (law === null || cites === null || takes === null) return refuse("arguments_malformed");
  const written = await writeRelation(state.layer(), ctx, {
    kind: state.incorporates(),
    from: law,
    to: { norm: args.value.standard as NormId, path: takes.whole ? null : takes.path },
    cites,
    effective: null,
    detail: { edition: args.value.edition, whole: takes.whole },
    reason: args.value.reason,
    proposal: null,
  });
  if (written.ok) return written;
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
    case "detail_refused":
      // What is wrong with the edition, a code of standards' own, is among the facts the core tells.
      return refuse(written.code, whyOf(written));
    default:
      // A claimed referential kind takes no effective date or event, and standards' validator takes every detail.
      throw new TypeError(`standards: the core refused an incorporation as it cannot (${written.code})`);
  }
}
