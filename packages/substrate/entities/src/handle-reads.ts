// The reads the packages above make through entities' handle.

import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  ConcernedDocument,
  DocumentId,
  Entities,
  Entity,
  EntityId,
  EntityUnknown,
  Page,
  PositionMalformed,
  Reference,
  RelationId,
  RelationKind,
  Resolution,
  ResolutionFeedPosition,
  SchemeIdentifier,
} from "../contract.ts";
import { statedIn } from "./identifiers.ts";
import { keptIn, resolutionsApart } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { mentionsIn, strongestAfter } from "./reads.ts";
import { entitiesByFolds, entitiesOf, entityIdOf, heldEntity, stated } from "./registry.ts";
import { reachOf } from "./relations.ts";
import { keyIn } from "./resolve.ts";
import { EntitiesState, text, textOrNull } from "./state.ts";
import { CHANGE, ENTITY, IDENTIFIER, NAMED, RELATION, RESOLUTION } from "./tables.ts";

type SpaceAndValue = Pick<SchemeIdentifier, "space" | "value">;

/** The most entities one page of the listing holds. */
const LISTED_MAX = 1000;
/** The most mentions one read of them answers. */
const MENTIONS_MAX = 500;
/** How many feed rows are read from storage at a time. */
const FEED_BATCH = 500;

export function entityOf(
  entities: Entities,
  ctx: CallContext,
  id: unknown,
): Outcome<Entity, ArgumentsMalformed | EntityUnknown> {
  const state = EntitiesState.of(entities);
  if (typeof id !== "string") return refuse("arguments_malformed");
  const [entity] = entityIdOf(id) === null ? [] : entitiesOf(state, ctx, [id]);
  return entity === undefined ? refuse("entity_unknown") : accept(entity);
}

export function identifiersHeld(entities: Entities, id: unknown): readonly SpaceAndValue[] | null {
  const state = EntitiesState.of(entities);
  const entity = heldEntity(state, id);
  if (entity === null) return null;
  const rows = state.rows(
    sql`SELECT * FROM ${IDENTIFIER} WHERE entity = ${entity} AND withdrawn_at IS NULL ORDER BY seq`,
  );
  const held = new Map<string, SpaceAndValue>();
  for (const { space, normal } of stated(state, rows)) {
    const key = canonicalJson([text(space), text(normal)]);
    if (!held.has(key)) held.set(key, { space: text(space) as SchemeIdentifier["space"], value: text(normal) });
  }
  return [...held.values()];
}

export function identifierStatedIn(
  entities: Entities,
  id: unknown,
  identifier: SpaceAndValue,
): readonly (DocumentId | null)[] {
  const state = EntitiesState.of(entities);
  const entity = heldEntity(state, id);
  return entity === null ? [] : statedIn(state, entity, identifier);
}

// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function entitySeen(entities: Entities, ctx: CallContext, id: unknown): boolean {
  const state = EntitiesState.of(entities);
  const entity = heldEntity(state, id);
  if (entity === null) return false;
  const behind = state.rows(
    sql`SELECT document, max(made_at) AS stated_at FROM (SELECT DISTINCT document, NULL AS made_at FROM ${RESOLUTION} WHERE entity = ${entity} UNION ALL SELECT document, made_at FROM ${IDENTIFIER} WHERE entity = ${entity} AND document IS NOT NULL UNION ALL SELECT json_extract(cites, '$.document'), made_at FROM ${RELATION} WHERE (from_entity = ${entity} OR to_entity = ${entity}) AND cites IS NOT NULL) GROUP BY document`,
  );
  const stands = state.standing();
  const keptOf = keptIn(state, ctx);
  /** Whether a document that the call sees is one the entity could have come from, by what still stands and isn't kept
   *  from the call. */
  const isTold = (document: DocumentId, statedAt: string | null): boolean => {
    if (!state.sees(ctx, document)) return false;
    // A passage that a member cites is what the member states, wherever it lies.
    if (statedAt !== null && stands(document, statedAt as Instant)) return true;
    return resolutionsApart(state, keptOf(document), document, entity).given.length > 0;
  };
  if (behind.some(({ document, stated_at: at }) => isTold(text(document) as DocumentId, textOrNull(at)))) return true;
  return behind.length === 0 && state.rows(sql`SELECT 1 AS held FROM ${NAMED} WHERE entity = ${entity}`).length === 0;
}

/** The most texts one read of names takes. */
const NAMES_MAX = 1000;

export function entitiesNamed(entities: Entities, ctx: CallContext, aliases: readonly string[]): readonly Entity[] {
  if (aliases.length > NAMES_MAX) throw new RangeError("entities: more names are asked than one read takes");
  return entitiesByFolds(EntitiesState.of(entities), ctx, aliases);
}

// canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
export function reachedFrom(
  entities: Entities,
  ctx: CallContext,
  id: unknown,
): Outcome<
  {
    readonly entity: EntityId;
    readonly reaches: readonly { readonly entity: EntityId; readonly through: RelationId }[];
  },
  ArgumentsMalformed | EntityUnknown
> {
  const state = EntitiesState.of(entities);
  if (typeof id !== "string") return refuse("arguments_malformed");
  const entity = heldEntity(state, id);
  return entity === null ? refuse("entity_unknown") : accept({ entity, reaches: reachOf(state, ctx, entity) });
}

/** The strongest resolution of each document the call sees, strongest first and then by document id. */
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
export function strongestByDocument(
  entities: Entities,
  ctx: CallContext,
  entity: EntityId,
  limit: number,
): Outcome<
  { readonly documents: readonly ConcernedDocument[]; readonly more: boolean },
  ArgumentsMalformed | EntityUnknown
> {
  const state = EntitiesState.of(entities);
  if (!Number.isInteger(limit) || limit < 1) return refuse("arguments_malformed");
  if (entityIdOf(entity) === null || entitiesOf(state, ctx, [entity]).length === 0) return refuse("entity_unknown");
  return accept(strongestAfter(state, ctx, entity, { rank: 5, document: "" }, limit));
}

// canon:zgzxbd — A connection points at the specific mention in each document that established it
export function mentionsOf(
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  limit: number,
  given?: "now",
): Outcome<{ readonly mentions: readonly Resolution[]; readonly more: boolean }, ArgumentsMalformed | EntityUnknown> {
  const state = EntitiesState.of(entities);
  if (!Number.isInteger(limit) || limit < 1 || limit > MENTIONS_MAX) return refuse("arguments_malformed");
  const held = heldEntity(state, entity);
  return held === null ? refuse("entity_unknown") : accept(mentionsIn(state, ctx, document, held, null, limit, given));
}

export function mentionAt(
  entities: Entities,
  ctx: CallContext,
  document: DocumentId,
  entity: EntityId,
  reference: Reference,
): Resolution | null {
  const state = EntitiesState.of(entities);
  return mentionsIn(state, ctx, document, entity, keyIn(state, document, reference), 1).mentions[0] ?? null;
}

/** The entities whose resolutions changed after the position, each once, oldest change first: an entity changed
 *  again within the page is passed over, and the page ends before the first entity past the limit. A limit that is
 *  not a positive whole number is a defect and throws. */
export function resolutionsChangedAfter(
  entities: Entities,
  after: ResolutionFeedPosition | null,
  limit: number,
): { readonly entities: readonly EntityId[]; readonly next: ResolutionFeedPosition | null } {
  const state = EntitiesState.of(entities);
  if (!Number.isInteger(limit) || limit < 1) throw new TypeError("entities: a feed's limit is a positive whole number");
  const seen = new Set<EntityId>();
  let position = after === null ? 0 : Number(after);
  let consumed: number | null = after === null ? null : position;
  for (;;) {
    const rows = state.rows(
      sql`SELECT position, entity FROM ${CHANGE} WHERE position > ${position} ORDER BY position LIMIT ${FEED_BATCH}`,
    );
    for (const row of rows) {
      const entity = text(row.entity) as EntityId;
      if (!seen.has(entity) && seen.size === limit)
        return { entities: [...seen], next: consumed as ResolutionFeedPosition };
      seen.add(entity);
      consumed = Number(row.position);
    }
    const last = rows[rows.length - 1];
    if (rows.length < FEED_BATCH || last === undefined) break;
    position = Number(last.position);
  }
  return { entities: [...seen], next: consumed === null ? null : (consumed as ResolutionFeedPosition) };
}

/** Every entity in the order of its id's text, a page after the entity named: an entity is seen by every call. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export function entitiesListed(
  entities: Entities,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<Entity>, ArgumentsMalformed | PositionMalformed> {
  const state = EntitiesState.of(entities);
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && entityIdOf(after) === null) return refuse("position_malformed");
  const ids = state
    .rows(sql`SELECT id FROM ${ENTITY} WHERE id > ${after ?? ""} ORDER BY id LIMIT ${limit + 1}`)
    .map((row) => text(row.id));
  const page = ids.slice(0, limit);
  return accept({
    items: entitiesOf(state, ctx, page),
    next: ids.length > limit ? (page[page.length - 1] ?? null) : null,
  });
}

export function entityKinds(entities: Entities): {
  readonly declared: Readonly<Record<RelationKind, RelationshipKindName>>;
  readonly resolvesTo: RelationshipKindName;
} {
  const kinds = EntitiesState.of(entities).kinds;
  if (kinds === null) throw new TypeError("entities: its kinds were not registered");
  return kinds;
}
