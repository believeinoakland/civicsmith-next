// The registry: entities with their aliases and scheme identifiers, read back as the contract's `Entity`, and the acts
// that register an entity and give or withdraw an alias.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Instant, type JsonValue, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, append, type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type {
  AliasAbsent,
  AliasHeld,
  ArgumentsMalformed,
  ContactInText,
  DocumentId,
  Entity,
  EntityId,
  EntityKind,
  EntityUnknown,
  KindUnknown,
  SchemeIdentifier,
  TextMalformed,
} from "../contract.ts";
import { ENTITY_ID, ENTITY_KINDS, PRODUCED_BY, parseAlias, parseCreateEntity, parseWithdrawAlias } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { toldOf } from "./removed.ts";
import { ALIASES_MAX, citedIfSeen, fold, memberReason, memberText, NAME_MAX, plainForm } from "./shapes.ts";
import { type EntitiesState, runIn, text, textOrNull, uncheckedOf } from "./state.ts";
import { ALIAS, ENTITY, IDENTIFIER, NAMED } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The entity's id parsed from outside, or `null` when it is not an entity's id. */
export function entityIdOf(value: unknown): EntityId | null {
  const parsed = parseId(ENTITY_ID, value);
  return parsed.ok ? parsed.value : null;
}

/** Whether the registry holds an entity of that id, read through the transaction when one is open. */
export function holds(state: EntitiesState, id: EntityId, tx: Transaction | null = null): boolean {
  const statement = sql`SELECT 1 AS held FROM ${ENTITY} WHERE id = ${id}`;
  return (tx === null ? state.rows(statement) : runIn(tx, statement)).length > 0;
}

/** The entity named from outside, if the registry holds it. */
export function heldEntity(state: EntitiesState, value: unknown, tx: Transaction | null = null): EntityId | null {
  const id = entityIdOf(value);
  return id !== null && holds(state, id, tx) ? id : null;
}

/** Holds that a document named the entities. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function holdNamed(tx: Transaction, entities: readonly EntityId[]): void {
  for (const entity of entities)
    runIn(tx, sql`INSERT INTO ${NAMED} (entity) VALUES (${entity}) ON CONFLICT DO NOTHING`);
}

const parsed = (value: unknown): JsonValue => JSON.parse(text(value)) as JsonValue;

/** The entities of the ids given, as the registry holds them, in the order given; an id it does not hold is left out.
 *  Each carries its standing aliases and its standing identifiers, each in the order given, when it was registered, and
 *  what the call is told went from its identifiers. */
export function entitiesOf(state: EntitiesState, ctx: CallContext, ids: readonly string[]): readonly Entity[] {
  if (ids.length === 0) return [];
  const list = canonicalJson([...new Set(ids)]);
  const rows = state.rows(
    sql`SELECT id, kind, label, made_at FROM ${ENTITY} WHERE id IN (SELECT value FROM json_each(${list}))`,
  );
  const aliases = new Map<string, string[]>();
  for (const row of state.rows(
    sql`SELECT entity, alias FROM ${ALIAS} WHERE withdrawn_at IS NULL AND entity IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
  )) {
    const held = aliases.get(text(row.entity)) ?? [];
    held.push(text(row.alias));
    aliases.set(text(row.entity), held);
  }
  const identifiers = new Map<string, SchemeIdentifier[]>();
  const given = state.rows(
    sql`SELECT * FROM ${IDENTIFIER} WHERE withdrawn_at IS NULL AND entity IN (SELECT value FROM json_each(${list})) ORDER BY seq`,
  );
  const once = new Set<string>();
  /** The rows of each entity's identifiers that a document states, whether or not they still stand. */
  const read = new Map<string, Row[]>();
  for (const row of given) {
    if (row.document === null) continue;
    const held = read.get(text(row.entity)) ?? [];
    held.push({ document: text(row.document), at: text(row.made_at) });
    read.set(text(row.entity), held);
  }
  for (const row of stated(state, given)) {
    // Each is answered by the first that states it.
    const key = canonicalJson([row.entity, row.space, row.normal, row.form].map(text));
    if (once.has(key)) continue;
    once.add(key);
    const held = identifiers.get(text(row.entity)) ?? [];
    held.push(identifierOf(row, (document) => state.sees(ctx, document)));
    identifiers.set(text(row.entity), held);
  }
  const byId = new Map(
    rows.map((row) => {
      const id = text(row.id);
      const entity: Entity = {
        id: id as EntityId,
        kind: text(row.kind) as EntityKind,
        label: text(row.label),
        aliases: aliases.get(id) ?? [],
        identifiers: identifiers.get(id) ?? [],
        registered: text(row.made_at) as Instant,
        removed: toldOf(state, ctx, id, "identifiers", read.get(id) ?? []),
      };
      return [id, entity] as const;
    }),
  );
  return ids.flatMap((id) => {
    const entity = byId.get(id);
    return entity === undefined ? [] : [entity];
  });
}

/** Of rows of identifiers, those whose value a member's word or what is read of a document now states (`standing` of
 *  `EntitiesState`): what another stated may be kept here a while by a hold, and is answered to nobody. */
export function stated(state: EntitiesState, rows: readonly Row[], stands = state.standing()): readonly Row[] {
  return rows.filter((row) => stands(textOrNull(row.document), text(row.made_at) as Instant));
}

/** One identifier row as the contract's `SchemeIdentifier`, its basis left out where the call may not see its
 *  document. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function identifierOf(
  row: { readonly [column: string]: unknown },
  sees: (document: DocumentId) => boolean,
): SchemeIdentifier {
  const basis = citedIfSeen(row.basis, sees);
  return {
    space: text(row.space) as SchemeIdentifier["space"],
    value: text(row.normal),
    valid: row.valid === null ? null : (parsed(row.valid) as unknown as SchemeIdentifier["valid"]),
    basis,
    ...(basis === null ? {} : uncheckedOf(row)),
  };
}

/** The standing alias of the entity that folds as the text does, if any, read through the transaction. */
function standingAlias(tx: Transaction, entity: EntityId, folded: string): { seq: number; alias: string } | null {
  const [row] = runIn(
    tx,
    sql`SELECT seq, alias FROM ${ALIAS} WHERE entity = ${entity} AND fold = ${folded} AND withdrawn_at IS NULL ORDER BY seq LIMIT 1`,
  );
  return row === undefined ? null : { seq: Number(row.seq), alias: text(row.alias) };
}

/** Adds an alias of the entity; `labelOf` is the entity's kind where the alias is its label. */
function addAliasRow(
  state: EntitiesState,
  tx: Transaction,
  ctx: CallContext,
  entity: EntityId,
  alias: string,
  labelOf: string | null,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${ALIAS} (entity, alias, fold, author, made_at, label_kind, label_plain) VALUES (${entity}, ${alias}, ${fold(alias)}, ${ctx.caller}, ${state.now()}, ${labelOf}, ${labelOf === null ? null : plainForm(alias)})`,
  );
}

/** Why a person's name is refused for a telephone number or a street address in it, or `null` where it holds neither. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function contactIn(state: EntitiesState, kind: string, names: readonly string[]): ContactInText | null {
  if (kind !== "person") return null;
  const finder = contactFinder(state.jurisdiction().view);
  const [found] = names.flatMap((name) => finder.in(name));
  return found === undefined ? null : `${found.is}_in_text`;
}

/** Registers an entity: its kind, its label, and its label and first aliases as its aliases, one per fold, the label
 *  first, so the entity is never without a name a document could be matched by. */
// canon:dsh6w2 — An entity has an identity, references that resolve to it, and a grade on each resolution
// canon:dnkf6v — Every kind the registry carries is a legal subject
export async function createEntityRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly entity: EntityId }, ArgumentsMalformed | KindUnknown | TextMalformed | ContactInText> {
  const args = parseCreateEntity(given);
  if (!args.ok) return args;
  const { kind, label, aliases } = args.value;
  if (aliases.length > ALIASES_MAX) return refuse("arguments_malformed");
  if (!(ENTITY_KINDS as readonly string[]).includes(kind)) return refuse("kind_unknown");
  const names: string[] = [];
  for (const name of [label, ...aliases]) {
    const kept = memberText(name, NAME_MAX, true);
    if (kept === null) return refuse("text_malformed");
    names.push(kept);
  }
  const contact = contactIn(state, kind, names);
  if (contact !== null) return refuse(contact);
  const [labelText = ""] = names;
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const id = must(allocateId(tx, ENTITY_ID, state.year(), null), "an entity's id");
    must(
      append(tx, ENTITY, {
        id,
        kind,
        label: labelText,
        label_fold: fold(labelText),
        author: ctx.caller,
        made_at: state.now(),
      }),
      "an entity's row",
    );
    const folds = new Set<string>();
    for (const name of names) {
      if (folds.has(fold(name))) continue;
      addAliasRow(state, tx, ctx, id, name, folds.size === 0 ? kind : null);
      folds.add(fold(name));
    }
    return accept({ entity: id });
  });
}

/** Gives an entity one more alias. The same alias may be held by other entities: an ambiguous name is kept so. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export async function addAliasRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | ContactInText | AliasHeld
> {
  const args = parseAlias(given);
  if (!args.ok) return args;
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const entity = heldEntity(state, args.value.entity, tx);
    if (entity === null) return refuse("entity_unknown");
    const alias = memberText(args.value.alias, NAME_MAX, true);
    if (alias === null) return refuse("text_malformed");
    const [held] = runIn(tx, sql`SELECT kind FROM ${ENTITY} WHERE id = ${entity}`);
    const contact = contactIn(state, text(held?.kind), [alias]);
    if (contact !== null) return refuse(contact);
    if (standingAlias(tx, entity, fold(alias)) !== null) return refuse("alias_held");
    addAliasRow(state, tx, ctx, entity, alias, null);
    return accept({ entity, alias });
  });
}

/** Withdraws a standing alias of the entity, keeping it with who withdrew it, when and why; it matches nothing new. */
// canon:me5rsg — Registry entries carry aliases and authored, justified relations
export async function withdrawAliasRun(
  state: EntitiesState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly entity: EntityId; readonly alias: string },
  ArgumentsMalformed | EntityUnknown | TextMalformed | AliasAbsent
> {
  const args = parseWithdrawAlias(given);
  if (!args.ok) return args;
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
    const entity = heldEntity(state, args.value.entity, tx);
    if (entity === null) return refuse("entity_unknown");
    const alias = memberText(args.value.alias, NAME_MAX, true);
    const reason = memberReason(args.value.reason);
    if (alias === null || reason === null) return refuse("text_malformed");
    const held = standingAlias(tx, entity, fold(alias));
    if (held === null) return refuse("alias_absent");
    runIn(
      tx,
      sql`UPDATE ${ALIAS} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE seq = ${held.seq}`,
    );
    return accept({ entity, alias: held.alias });
  });
}

/** The entity, as the registry holds it. */
export async function readEntityRun(
  state: EntitiesState,
  ctx: CallContext,
  id: string,
): Answer<Entity, ArgumentsMalformed | EntityUnknown> {
  const [entity] = entitiesOf(state, ctx, entityIdOf(id) === null ? [] : [id]);
  return entity === undefined ? refuse("entity_unknown") : accept(entity);
}

/** Every entity holding a standing alias that folds as the text does, in id order; none for a text that folds to
 *  nothing. */
export const entitiesByFold = (state: EntitiesState, ctx: CallContext, alias: string): readonly Entity[] =>
  entitiesByFolds(state, ctx, [alias]);

/** Every entity holding a standing alias that folds as one of the texts does, each once, in id order. */
export function entitiesByFolds(state: EntitiesState, ctx: CallContext, aliases: readonly string[]): readonly Entity[] {
  const folds = [...new Set(aliases.map(fold))].filter((folded) => folded.length > 0);
  if (folds.length === 0) return [];
  const ids = state
    .rows(
      sql`SELECT DISTINCT entity FROM ${ALIAS} WHERE fold IN (SELECT value FROM json_each(${canonicalJson(folds)})) AND withdrawn_at IS NULL ORDER BY entity`,
    )
    .map((row) => text(row.entity));
  return entitiesOf(state, ctx, ids);
}

/** The label and kind of each id given, or `null` for both where the registry holds no entity of that id. */
export function labelsOfIds(
  state: EntitiesState,
  ids: readonly string[],
): readonly { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null }[] {
  const list = canonicalJson([...new Set(ids)]);
  const held = new Map(
    state
      .rows(sql`SELECT id, label, kind FROM ${ENTITY} WHERE id IN (SELECT value FROM json_each(${list}))`)
      .map((row) => [text(row.id), { label: text(row.label), kind: text(row.kind) as EntityKind }] as const),
  );
  return ids.map((id) => ({ id, label: held.get(id)?.label ?? null, kind: held.get(id)?.kind ?? null }));
}
