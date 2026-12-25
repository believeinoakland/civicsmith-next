// What stands in the stages and what was taken out of them again: the act that takes an item out, and the reads of an
// instance's placings and of the stages one item stands in.
import { canonicalJson, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import { eventListed } from "@civicsmith/substrate-time";
import type { Definition, Instance, ProgressionKey, StagePlacing } from "../contract.ts";
import { entityHeld, inTransaction, isMember, limitOk } from "./acts.ts";
import { parsePlacingsIn, parsePlacingsOf, parseTakeOut } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { definition, instanceOf, standsAs } from "./progressions.ts";
import { endRaised, raisedStanding } from "./scan.ts";
import { idText, json, memberText, text, textOrNull } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { PLACEMENT, SETTLED, TAKEN_OUT } from "./tables.ts";
import { eventIdOf } from "./time.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The instance's rows, moved from what stands to what was taken out, each whole. */
function moveOut(tx: Transaction, rows: readonly Row[], by: Actor, at: Instant, reason: string): void {
  for (const row of rows) {
    must(append(tx, TAKEN_OUT, { ...row, taken_by: by, taken_at: at, taken_reason: reason }), "a placing taken out");
    runIn(tx, sql`DELETE FROM ${PLACEMENT} WHERE seq = ${Number(row.seq)}`);
  }
}

/** The numbers of what was raised for the instance counted from the item, where the item, once out of the stage, stands
 *  in none that the stage raised presupposes. */
function raisedFrom(
  state: CalendarState,
  ctx: CallContext,
  def: Definition,
  entity: EntityId,
  item: Id<string>,
  still: ReadonlySet<string>,
): readonly number[] {
  return raisedStanding(state, def.key, entity)
    .filter(({ stage, derivation }) => {
      const after = def.stages.find(({ key }) => key === stage)?.after ?? [];
      return !after.some((key) => still.has(key)) && standsAs(state, ctx, derivation.from) === item;
    })
    .map(({ position }) => position);
}

/** Takes an item out of a stage as the member's act, whoever placed it: every placing of it there, since an event may
 *  have been placed as one since merged into it. Which stages are settled is then judged afresh, and what was raised
 *  counted from it ends, all in one transaction. */
// canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
export async function takeOutOfStageRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Instance,
  "arguments_malformed" | "not_a_member" | "text_malformed" | "progression_unknown" | "entity_unknown" | "not_placed"
> {
  const args = parseTakeOut(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberText(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const named = idText(args.value.item);
  if (named === null) return refuse("arguments_malformed");
  const item = standsAs(state, ctx, named);
  if (item === null) return refuse("not_placed");
  const placings = state
    .rows(
      sql`SELECT seq, progression, entity, stage, item, author, made_at, reason FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity}`,
    )
    .filter((row) => standsAs(state, ctx, text(row.item)) === item);
  const out = placings.filter((row) => row.stage === args.value.stage);
  if (out.length === 0) return refuse("not_placed");
  const still = new Set(placings.filter((row) => !out.includes(row)).map((row) => text(row.stage)));
  const ends = raisedFrom(state, ctx, def, entity, item, still);
  const at = state.now();
  const done = inTransaction(state, ctx, (tx) => {
    moveOut(tx, out, ctx.caller, at, reason);
    runIn(tx, sql`DELETE FROM ${SETTLED} WHERE progression = ${def.key} AND entity = ${entity}`);
    for (const position of ends) endRaised(tx, position, at, null);
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.scheduler);
  return accept(instanceOf(state, ctx, def, entity).instance);
}

/** A row of either table as the contract's `StagePlacing`. */
function placingOf(row: Row): StagePlacing {
  const reason = textOrNull(row.taken_reason);
  return {
    progression: text(row.progression) as ProgressionKey,
    entity: text(row.entity) as EntityId,
    stage: text(row.stage),
    item: text(row.item) as Id<string>,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    reason: textOrNull(row.reason),
    takenOut: reason === null ? null : { by: text(row.taken_by) as Actor, at: text(row.taken_at) as Instant, reason },
  };
}

/** A page of every placing made in an instance, in the order placed. A position is what the last placing answered shows
 *  (when, where and what), and which of those alike it is, all of them placings of one item the call sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
export async function placingsInRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<StagePlacing>, "arguments_malformed" | "progression_unknown" | "entity_unknown" | "position_malformed"> {
  const args = parsePlacingsIn(given);
  if (!args.ok) return args;
  const { after, limit } = args.value;
  if (!limitOk(limit)) return refuse("arguments_malformed");
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const alike = new Map<string, number>();
  const made = state
    .rows(
      sql`SELECT seq, progression, entity, stage, item, author, made_at, reason, NULL AS taken_by, NULL AS taken_at, NULL AS taken_reason FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity} UNION ALL SELECT seq, progression, entity, stage, item, author, made_at, reason, taken_by, taken_at, taken_reason FROM ${TAKEN_OUT} WHERE progression = ${def.key} AND entity = ${entity} ORDER BY seq`,
    )
    .map((row) => {
      const shown = [text(row.made_at), text(row.stage), text(row.item)];
      const nth = alike.get(canonicalJson(shown)) ?? 0;
      alike.set(canonicalJson(shown), nth + 1);
      return { row, position: canonicalJson([...shown, nth]) };
    });
  const seen = ({ row }: { readonly row: Row }) => standsAs(state, ctx, text(row.item)) !== null;
  const last = after === null ? -1 : made.findIndex((one) => one.position === after && seen(one));
  if (after !== null && last < 0) return refuse("position_malformed");
  const page: typeof made = [];
  for (const one of made.slice(last + 1)) {
    if (!seen(one)) continue;
    if (page.length === limit)
      return accept({ items: page.map(({ row }) => placingOf(row)), next: page.at(-1)?.position ?? null });
    page.push(one);
  }
  return accept({ items: page.map(({ row }) => placingOf(row)), next: null });
}

/** The entity, progression and stage a position of `placingsOf` names, `null` for the start, or `undefined` where the
 *  read made no such position. */
function afterOf(position: string | null): readonly [string, string, string] | null | undefined {
  if (position === null) return null;
  try {
    const parts = json<unknown>(position);
    if (!Array.isArray(parts) || parts.length !== 3 || !parts.every((part) => typeof part === "string"))
      return undefined;
    return parts as unknown as readonly [string, string, string];
  } catch {
    return undefined;
  }
}

/** A page of the stages an item stands in, by entity, progression and stage: each once, by its first placing there,
 *  though an event was placed there as others since merged into it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function placingsOfRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<StagePlacing>, "arguments_malformed" | "event_unknown" | "passage_unknown" | "position_malformed"> {
  const args = parsePlacingsOf(given);
  if (!args.ok) return args;
  const { limit } = args.value;
  const named = idText(args.value.item);
  if (!limitOk(limit) || named === null) return refuse("arguments_malformed");
  const event = eventIdOf(named) === null ? null : eventListed(state.time, ctx, named as Id<string>);
  const item = event?.id ?? standsAs(state, ctx, named);
  if (item === null) return refuse(eventIdOf(named) === null ? "passage_unknown" : "event_unknown");
  const position = afterOf(args.value.after);
  if (position === undefined) return refuse("position_malformed");
  const [entity, progression, stage] = position ?? ["", "", ""];
  const placedAs = canonicalJson([item, ...(event?.aliases ?? [])]);
  const rows = state.rows(
    sql`SELECT min(seq) AS seq, progression, entity, stage, item, author, made_at, reason FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${placedAs})) AND (entity, progression, stage) > (${entity}, ${progression}, ${stage}) GROUP BY entity, progression, stage ORDER BY entity, progression, stage LIMIT ${limit + 1}`,
  );
  const items = rows.slice(0, limit).map(placingOf);
  const last = items.at(-1);
  const next = rows.length > limit && last !== undefined ? [last.entity, last.progression, last.stage] : null;
  return accept({ items, next: next === null ? null : canonicalJson(next) });
}
