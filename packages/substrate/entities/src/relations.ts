// The relations members declare between two entities: authored, justified, citable, withdrawn beside what they
// withdraw, and never graded.
import {
  canonicalJson,
  type Id,
  type Instant,
  type JsonValue,
  type Outcome,
  parseId,
} from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, transact } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  CitationRefused,
  DeclaredRelation,
  DocumentId,
  DocumentUnknown,
  EntityId,
  EntityUnknown,
  RelationId,
  RelationKind,
  RelationKindUnknown,
  RelationSelf,
  RelationUnknown,
  TextMalformed,
} from "../contract.ts";
import { judgeCited } from "./citing.ts";
import { PRODUCED_BY, parseDeclareRelation, parseWithdrawRelation, RELATION_ID, RELATION_KINDS } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { heldEntity, holdNamed } from "./registry.ts";
import { toldOf } from "./removed.ts";
import { citedIfSeen, memberReason, passageOrNone } from "./shapes.ts";
import { type EntitiesState, heldBound, runIn, type Standing, text, uncheckedOf } from "./state.ts";
import { RELATION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** One relation row as the contract's `DeclaredRelation`, its citation left out where the call may not see its
 *  document or the passage no longer stands, and then with what the call is told went. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
function relationOf(state: EntitiesState, ctx: CallContext, stands: Standing, row: Row): DeclaredRelation {
  const cited = citedIfSeen(row.cites, () => true);
  const cites =
    cited !== null && stands(cited.document, text(row.made_at) as Instant) && state.sees(ctx, cited.document)
      ? cited
      : null;
  const rests = cited === null ? [] : [{ document: cited.document, at: text(row.made_at) }];
  return {
    id: text(row.id) as RelationId,
    from: text(row.from_entity) as EntityId,
    to: text(row.to_entity) as EntityId,
    kind: text(row.kind) as RelationKind,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    justification: text(row.justification),
    cites,
    ...(cites === null ? {} : uncheckedOf(row)),
    removed: toldOf(state, ctx, text(row.id), "cites", rests),
  };
}

/** Declares a relation between two entities, as the caller's act. It carries no grade: a citation does not make it
 *  evidence. */
// canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export async function declareRelationRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly relation: RelationId },
  | ArgumentsMalformed
  | CitationRefused
  | DocumentUnknown
  | EntityUnknown
  | RelationKindUnknown
  | RelationSelf
  | TextMalformed
> {
  const args = parseDeclareRelation(given);
  if (!args.ok) return args;
  const cites = passageOrNone(args.value.cites);
  if (cites === undefined) return refuse("arguments_malformed");
  if (cites !== null && !state.sees(ctx, cites.document as DocumentId)) return refuse("document_unknown");
  const judged = await judgeCited(state, ctx, [cites]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return declareRelationRun(state, ctx, given);
  const unchecked = heldBound(judged.value.bounds[0]);
  type Code = EntityUnknown | RelationKindUnknown | RelationSelf | TextMalformed;
  return transact(
    state.store,
    { producedBy: PRODUCED_BY, actor: ctx.caller },
    (tx): Outcome<{ readonly relation: RelationId }, Code> => {
      const from = heldEntity(state, args.value.from, tx);
      const to = heldEntity(state, args.value.to, tx);
      if (from === null || to === null) {
        const unknown = [from === null ? args.value.from : null, to === null ? args.value.to : null].flatMap((end) =>
          end === null ? [] : [end as Id<string>],
        );
        return refuse("entity_unknown", { items: unknown });
      }
      if (!(RELATION_KINDS as readonly string[]).includes(args.value.kind)) return refuse("relation_kind_unknown");
      if (from === to) return refuse("relation_self");
      const justification = memberReason(args.value.justification);
      if (justification === null) return refuse("text_malformed");
      const id = must(allocateId(tx, RELATION_ID, state.year(), null), "a relation's id");
      const cited = cites === null ? null : canonicalJson(cites as unknown as JsonValue);
      runIn(
        tx,
        sql`INSERT INTO ${RELATION} (id, from_entity, to_entity, kind, justification, cites, unchecked, author, made_at) VALUES (${id}, ${from}, ${to}, ${args.value.kind}, ${justification}, ${cited}, ${unchecked}, ${ctx.caller}, ${state.readAt(cites?.document ?? null)})`,
      );
      if (cites !== null) holdNamed(tx, [from, to]);
      return accept({ relation: id });
    },
  );
}

/** Withdraws a standing declared relation, keeping it with who withdrew it, when and why. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export async function withdrawRelationRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly relation: RelationId }, ArgumentsMalformed | RelationUnknown | TextMalformed> {
  const args = parseWithdrawRelation(given);
  if (!args.ok) return args;
  const id = parseId(RELATION_ID, args.value.relation);
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    if (!id.ok) return refuse("relation_unknown");
    const standing = runIn(tx, sql`SELECT id FROM ${RELATION} WHERE id = ${id.value} AND withdrawn_at IS NULL`);
    if (standing.length === 0) return refuse("relation_unknown");
    const reason = memberReason(args.value.reason);
    if (reason === null) return refuse("text_malformed");
    runIn(
      tx,
      sql`UPDATE ${RELATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id = ${id.value}`,
    );
    return accept({ relation: id.value });
  });
}

/** The entity's standing declared relations, both directions, in id order, as the call's sight allows. */
export function standingRelations(
  state: EntitiesState,
  ctx: CallContext,
  entity: EntityId,
): readonly DeclaredRelation[] {
  const stands = state.standing();
  return state
    .rows(
      sql`SELECT * FROM ${RELATION} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND withdrawn_at IS NULL ORDER BY id`,
    )
    .map((row) => relationOf(state, ctx, stands, row));
}

/** The entities a statement about the entity reaches: those its standing declared relations join to it, one step,
 *  and no further, each with the relation it is reached through. */
// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export function reachOf(
  state: EntitiesState,
  ctx: CallContext,
  entity: EntityId,
): readonly { readonly entity: EntityId; readonly through: RelationId }[] {
  return standingRelations(state, ctx, entity).map((relation) => ({
    entity: relation.from === entity ? relation.to : relation.from,
    through: relation.id,
  }));
}
