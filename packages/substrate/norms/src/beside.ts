// What the core promises the package that says whom a norm binds: the one slot it fills, and the hold it gets, by which
// alone a proposal is taken up here; an act that cites run as the core's own are; what a layer registered of a kind;
// and a layer's judgment of the detail of a relation proposed and of an adoption.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { acted } from "./cited.ts";
import { declareNormRun } from "./declare-norm.ts";
import { judgedDetail, recordForceRun } from "./facts.ts";
import { namedPassages } from "./named.ts";
import { kindOf, normDetail } from "./norms.ts";
import { accept, refuse } from "./outcome.ts";
import { relationDetailJudged, writeRelationAs } from "./relations.ts";
import { NormsState } from "./state.ts";

/** The hold of the package beside norms. */
class BesideHoldOf {
  readonly state: NormsState;
  constructor(state: NormsState) {
    this.state = state;
  }
}

export function registerBesideNorms(norms: C.Norms, beside: C.BesideNorms): Outcome<C.BesideHold, C.SlotClosed> {
  const state = NormsState.of(norms);
  if (state.beside !== null || state.served) return refuse("slot_closed");
  state.beside = beside;
  const hold: object = new BesideHoldOf(state);
  return accept(hold as C.BesideHold);
}

/** What a refusal names, without what only a layer is told of it: which end, and its layer's code, each of which `facts` tells too. */
function named(refusal: OffendingItems & { readonly end?: unknown; readonly layerCode?: unknown }): OffendingItems {
  const { items, heldFor, outside, facts } = refusal;
  return {
    ...(items === undefined ? {} : { items }),
    ...(heldFor === undefined ? {} : { heldFor }),
    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
  };
}

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
// canon:fxd85v — Another package's handle may join a transaction open in the same scope
export async function takeUpInNorms<K extends string>(
  hold: C.BesideHold,
  ctx: CallContext,
  taking: C.NormTaking<K>,
): ReturnType<typeof C.takeUpInNorms<K>> {
  const held: unknown = hold;
  if (!(held instanceof BesideHoldOf)) throw new TypeError("norms: the hold was not made by registerBesideNorms");
  const state = held.state.serve();
  const { makes, proposal } = taking;
  const made =
    "norm" in makes
      ? await declareNormRun(state, ctx, makes.norm, taking)
      : "force" in makes
        ? await recordForceRun(state, ctx, makes.force, taking)
        : await writeRelationAs(state, null, ctx, { ...makes.relation, proposal }, taking);
  return made.ok ? accept({ made: made.value.id }) : refuse(made.code, named(made));
}

export function actCiting<T, K extends string>(
  norms: C.Norms,
  ctx: CallContext,
  act: C.CitingAct<T, K>,
): Promise<Outcome<T, K | C.CitationRefused, OffendingItems>> {
  return acted<T, K, OffendingItems>(NormsState.of(norms).serve(), ctx, null, act);
}

export function kindHeld(norms: C.Norms, kind: string): Pick<C.KindRegistration, "unbound" | "imposes"> | null {
  const held = NormsState.of(norms).kinds.get(kind as C.NormKind);
  return held === undefined ? null : { unbound: held.registration.unbound, imposes: held.registration.imposes };
}

// canon:p80hn5 — A fact from a public document follows that document's visibility
export function relationToPropose(
  norms: C.Norms,
  ctx: CallContext,
  relation: Pick<C.RelationWrite, "kind" | "from" | "to" | "cites" | "detail">,
): Outcome<
  readonly C.DetailPart[],
  C.RelationKindUnregistered | C.NormUnknown | C.PassageUnknown | C.DetailRefused | C.DetailNotTaken,
  OffendingItems
> {
  const state = NormsState.of(norms).serve();
  const info = state.kindInfo.get(relation.kind);
  if (info === undefined) return refuse("relation_kind_unregistered");
  const from = state.normRow(ctx, relation.from.norm);
  const to = state.normRow(ctx, relation.to.norm);
  if (from === null || to === null) return refuse("norm_unknown");
  if (!state.sees(ctx, relation.cites.document)) return refuse("passage_unknown");
  const judged = relationDetailJudged(state, info.layer, ctx, relation.kind, from, to, relation.detail);
  if (!judged.ok) return refuse(judged.code, named(judged));
  const { names } = judged.value;
  return namedPassages(names).every((one) => state.sees(ctx, one.document)) ? accept(names) : refuse("passage_unknown");
}

export function judgeAdoptionDetail(
  norms: C.Norms,
  ctx: CallContext,
  adoption: Pick<C.AdoptionJudged, "act" | "detail"> & { readonly norm: C.NormId },
): Outcome<JsonValue, C.NormUnknown | C.DetailRefused | C.DetailNotTaken, OffendingItems> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, adoption.norm);
  if (row === null) return refuse("norm_unknown");
  const { act, detail } = adoption;
  const layer = state.kinds.get(kindOf(row))?.layer;
  const judged = judgedDetail(
    layer,
    layer?.registration.detail.adoption,
    ctx,
    { adopted: { kind: kindOf(row), detail: normDetail(state, ctx, row) }, act, detail },
    detail,
  );
  return judged.ok ? accept(judged.value) : refuse(judged.code, named(judged));
}
