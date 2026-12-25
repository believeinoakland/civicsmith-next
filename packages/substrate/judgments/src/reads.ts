// Judgments' reads: a judgment's detail, a judgment as read with its proceeding, links and treatments, the judgments
// of a kind, proceeding or issuer, and the names of its relationship kinds. Each reads through the core, so a norm
// the call may not see is answered as the core answers it: absent, and counted nowhere.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Page, PositionMalformed } from "@civicsmith/substrate-entities";
import type * as N from "@civicsmith/substrate-norms";
import { type NormId, normOf, relationsAt } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import {
  kindName,
  LINK_KINDS,
  LINK_SET,
  PAGE_MAX,
  parseJudgmentsIn,
  parseReadJudgment,
  TREATMENT_SET,
  TREATMENTS,
} from "./declare.ts";
import { detailOf, isJudgmentKind } from "./detail.ts";
import { accept, refuse } from "./outcome.ts";
import { facetOf } from "./proceedings.ts";
import { judgmentsPage } from "./scan.ts";
import { JudgmentsState } from "./state.ts";
import { field, tells } from "./told.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

export function judgmentDetail(
  judgments: C.Judgments,
  ctx: CallContext,
  norm: NormId,
): Outcome<C.JudgmentDetail, N.NormUnknown | C.NotAJudgment> {
  const state = JudgmentsState.of(judgments);
  const read = normOf(state.given.norms, ctx, norm);
  if (!read.ok) return read;
  if (!isJudgmentKind(read.value.kind)) return refuse("not_a_judgment", tells(field("decision")));
  return accept(detailOf(read.value.detail));
}

export function judgmentKinds(judgments: C.Judgments): {
  readonly links: Readonly<Record<C.LinkKind, RelationshipKindName>>;
  readonly treatments: Readonly<Record<C.Treatment, RelationshipKindName>>;
} {
  JudgmentsState.of(judgments);
  return {
    links: Object.fromEntries(LINK_KINDS.map((one) => [one, kindName(one)])) as Record<
      C.LinkKind,
      RelationshipKindName
    >,
    treatments: Object.fromEntries(TREATMENTS.map((one) => [one, kindName(one)])) as Record<
      C.Treatment,
      RelationshipKindName
    >,
  };
}

/** A judgment as read: its norm, detail and proceeding, its links, and the treatments given to it and by it, each
 *  standing relation the call may see both ends of. */
// canon:ftvw91 — A judgment is held as a norm, with its text, its period, and passages cited to the paragraph
// canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
export async function readJudgmentRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.JudgmentRead, N.ArgumentsMalformed | N.NormUnknown | C.NotAJudgment> {
  const args = parseReadJudgment(given);
  if (!args.ok) return args;
  const id = args.value.norm as NormId;
  const norm = normOf(state.given.norms, ctx, id);
  if (!norm.ok) return norm;
  if (!isJudgmentKind(norm.value.kind)) return refuse("not_a_judgment", tells(field("decision")));
  const detail = detailOf(norm.value.detail);
  const made = detail.madeIn;
  const proceeding = made !== null && "proceeding" in made ? facetOf(state, ctx, made.proceeding) : null;
  const set = (name: string) => {
    const held = relationsAt(state.given.norms, ctx, id, name);
    if (!held.ok) throw new TypeError(`judgments: the core refused a judgment's relations (${held.code})`);
    return held.value;
  };
  const treatments = set(TREATMENT_SET);
  return accept({
    norm: norm.value,
    detail,
    proceeding,
    links: set(LINK_SET).filter((one) => one.from.norm === id),
    treatedBy: treatments.filter((one) => one.to.norm === id),
    treats: treatments.filter((one) => one.from.norm === id),
  });
}

/** A page of the judgments the call may see, of a kind, made in a proceeding and issued by an entity, each where
 *  asked, in the order they were declared. */
export async function judgmentsInRun(
  state: JudgmentsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<{
    readonly norm: NormId;
    readonly kind: N.NormKind;
    readonly form: C.JudgmentForm;
    readonly citation: string;
    readonly proceeding: C.ProceedingFacet["proceeding"] | null;
  }>,
  N.ArgumentsMalformed | C.KindNotJudgments | PositionMalformed
> {
  const args = parseJudgmentsIn(given);
  if (!args.ok) return args;
  const { kind, proceeding, issuer, after, limit } = args.value;
  if (limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
  if (kind !== null && !isJudgmentKind(kind)) return refuse("kind_not_judgments");
  const found = judgmentsPage(
    state,
    ctx,
    kind === null ? ["court", "agency"] : [kind],
    after as NormId | null,
    limit,
    (norm, detail) => {
      const made = detail.madeIn;
      if (proceeding !== null && !(made !== null && "proceeding" in made && made.proceeding === proceeding))
        return false;
      return issuer === null || ("entity" in norm.issuer && norm.issuer.entity === issuer);
    },
  );
  if (!found.ok) return found;
  return accept({
    items: found.value.items.map((norm) => {
      const detail = detailOf(norm.detail);
      const made = detail.madeIn;
      return {
        norm: norm.id,
        kind: norm.kind,
        form: detail.form,
        citation: norm.citation,
        proceeding: made !== null && "proceeding" in made ? made.proceeding : null,
      };
    }),
    next: found.value.next,
  });
}
