// What stands in the stages and what was taken out of them again: the act that takes an item out, and the reads of an
// instance's placings and of the stages one item stands in.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import { eventIdsSeen, eventListed } from "@civicsmith/substrate-time";
import type { Instance, ProgressionKey, StagePlacing } from "../contract.ts";
import { entityHeld, inTransaction, isMember, limitOk } from "./acts.ts";
import { parsePlacingsIn, parsePlacingsOf, parseTakeOut } from "./declare.ts";
import { tell } from "./feed.ts";
import { accept, must, refuse } from "./outcome.ts";
import { placedAs, standsAs } from "./placed.ts";
import { definition, eventByAct, instanceOf } from "./progressions.ts";
import { placedRemoved } from "./removed.ts";
import { endCounted } from "./scan.ts";
import { idText, json, memberReason, text, textOrNull } from "./shapes.ts";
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

/** Takes an item out of a stage as the member's act, whoever placed it: every placing of it there that the caller is told
 *  of, since an event may have been placed as one since merged into it. One that they aren't told of stands on, for whoever
 *  is. Which stages are settled is then judged afresh, and what was raised counted from what was taken out ends, all in one
 *  transaction. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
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
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed");
  const def = definition(state, args.value.progression, null);
  if (def === null) return refuse("progression_unknown");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const named = idText(args.value.item);
  if (named === null) return refuse("arguments_malformed");
  const byAct = await eventByAct(state, ctx, named);
  const item = byAct ?? standsAs(state, ctx, named);
  if (item === null) return refuse("not_placed");
  const placings = state
    .rows(
      sql`SELECT seq, progression, entity, stage, item, author, made_at, reason FROM ${PLACEMENT} WHERE progression = ${def.key} AND entity = ${entity}`,
    )
    .filter((row) => standsAs(state, ctx, text(row.item)) === item);
  const out = placings.filter((row) => row.stage === args.value.stage && placedAs(state, ctx, row) !== null);
  if (out.length === 0) return refuse("not_placed");
  const left = placings.filter((row) => !out.includes(row));
  const end = endCounted(state, ctx, def, entity, item, left);
  const at = state.now();
  const done = inTransaction(state, ctx, (tx) => {
    moveOut(tx, out, ctx.caller, at, reason);
    runIn(tx, sql`DELETE FROM ${SETTLED} WHERE progression = ${def.key} AND entity = ${entity}`);
    end(tx);
    tell(tx, at, def.key, { did: "taken_out", entity, stage: args.value.stage });
    return accept(true);
  });
  if (!done.ok) return done;
  await arm(state.scheduler);
  return accept(instanceOf(state, ctx, def, entity).instance);
}

/** A row of either table as the contract's `StagePlacing`, by the id its item stands under for the call. */
function placingOf(row: Row, item: Id<string>): StagePlacing {
  const reason = textOrNull(row.taken_reason);
  return {
    progression: text(row.progression) as ProgressionKey,
    entity: text(row.entity) as EntityId,
    stage: text(row.stage),
    item,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    reason: textOrNull(row.reason),
    takenOut: reason === null ? null : { by: text(row.taken_by) as Actor, at: text(row.taken_at) as Instant, reason },
  };
}

/** A page of every placing made in an instance that the call is told of, in the order placed. A position is what the last
 *  placing answered shows (when, where and what), and which of those alike it is among these alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:m3nb22 — A count is a disclosure
export async function placingsInRun(
  state: CalendarState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<StagePlacing> & { readonly removed: readonly RemovedNote[] },
  "arguments_malformed" | "progression_unknown" | "entity_unknown" | "position_malformed"
> {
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
    .flatMap((row) => {
      const item = placedAs(state, ctx, row);
      if (item === null) return [];
      const shown = [text(row.made_at), text(row.stage), item];
      const nth = alike.get(canonicalJson(shown)) ?? 0;
      alike.set(canonicalJson(shown), nth + 1);
      return [{ placing: placingOf(row, item), position: canonicalJson([...shown, nth]) }];
    });
  const last = after === null ? -1 : made.findIndex((one) => one.position === after);
  if (after !== null && last < 0) return refuse("position_malformed");
  const removed = after === null ? placedRemoved(state, ctx, { entity, progression: def.key }) : [];
  const page = made.slice(last + 1, last + 1 + limit);
  const next = made.length > last + 1 + limit ? (page.at(-1)?.position ?? null) : null;
  return accept({ items: page.map(({ placing }) => placing), next, removed });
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

/** A page of the stages an item stands in, by entity, progression and stage: each once, by its first placing there that
 *  the call is told of, though an event was placed there as others since merged into it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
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
  const byAct = await eventByAct(state, ctx, named);
  const event = eventListed(state.time, ctx, byAct ?? (named as Id<string>));
  const item = event?.id ?? standsAs(state, ctx, named);
  if (item === null) return refuse(eventIdOf(named) === null ? "passage_unknown" : "event_unknown");
  const position = afterOf(args.value.after);
  if (position === undefined) return refuse("position_malformed");
  const [entity, progression, stage] = position ?? ["", "", ""];
  // Of an event that the call sees no more, every id it had, since each row is judged by the one it was placed by.
  const aliases = event?.aliases ?? eventIdsSeen(state.time, ctx, named as Id<string>).map(({ id }) => id);
  const rows = state.rows(
    sql`SELECT progression, entity, stage, item, author, made_at, reason FROM ${PLACEMENT} WHERE item IN (SELECT value FROM json_each(${canonicalJson([item, ...aliases])})) AND (entity, progression, stage) > (${entity}, ${progression}, ${stage}) ORDER BY entity, progression, stage, seq`,
  );
  const first = new Map<string, StagePlacing>();
  for (const row of rows) {
    const key = canonicalJson([row.entity, row.progression, row.stage] as JsonValue);
    if (first.has(key) || placedAs(state, ctx, row) !== item) continue;
    first.set(key, placingOf(row, item));
    if (first.size > limit) break;
  }
  const items = [...first.values()].slice(0, limit);
  const last = items.at(-1);
  const next = first.size > limit && last !== undefined ? [last.entity, last.progression, last.stage] : null;
  return accept({ items, next: next === null ? null : canonicalJson(next) });
}
