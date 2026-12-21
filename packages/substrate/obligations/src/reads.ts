// The reads of obligations: one as read on a date, an entity's by its place in them, and one for the packages above.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { entityOf, type Page } from "@civicsmith/substrate-entities";
import type { Modality, Obligation } from "../contract.ts";
import { MODALITIES, oneOf, PLACES, parseObligationsOf, parseRead } from "./declare.ts";
import { obligationRead, obligationView, seenHeld, withdrawalOf } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { idText, isCalendarDateText, pageLimit, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Takes an obligation and a calendar date, and answers it as read on that date, as the call's sight allows. */
// canon:kv68j0 — Obligation
export async function readRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<Obligation, "arguments_malformed" | "date_malformed" | "obligation_unknown"> {
  const args = parseRead(given);
  if (!args.ok) return args;
  if (!isCalendarDateText(args.value.at)) return refuse("date_malformed");
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  return accept(await obligationRead(state, ctx, held, args.value.at));
}

/** Takes an entity, its place, modalities, a date, whether withdrawn obligations are listed, a position and a limit,
 *  and answers a page of obligations as read on that date, in id order. */
export async function obligationsOfRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<Obligation>,
  "arguments_malformed" | "vocabulary_unknown" | "date_malformed" | "entity_unknown" | "position_malformed"
> {
  const args = parseObligationsOf(given);
  if (!args.ok) return args;
  const a = args.value;
  const limit = pageLimit(a.limit);
  if (limit === null) return refuse("arguments_malformed");
  if (!oneOf(PLACES, a.as)) return refuse("vocabulary_unknown");
  const modalities = a.modalities ?? MODALITIES;
  if (!modalities.every((one) => oneOf(MODALITIES, one))) return refuse("vocabulary_unknown");
  if (!isCalendarDateText(a.at)) return refuse("date_malformed");
  if (a.after !== null && idText(a.after) === null) return refuse("position_malformed");
  const entity = entityOf(state.entities, ctx, a.entity);
  if (!entity.ok) return refuse("entity_unknown");
  const at = entity.value.id;
  const rows =
    a.as === "obligor"
      ? state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE obligor = ${at} ORDER BY id`)
      : a.as === "obligee"
        ? state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE obligee = ${at} ORDER BY id`)
        : state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE enforcer = ${at} ORDER BY id`);
  const items: Obligation[] = [];
  let more = false;
  for (const row of rows) {
    if (a.after !== null && text(row.id) <= a.after) continue;
    const held = seenHeld(state, ctx, row.id);
    if (held === null) continue;
    if (!(modalities as readonly string[]).includes(text(held.row.modality) as Modality)) continue;
    if (!a.withdrawn && withdrawalOf(held.row) !== null) continue;
    if (items.length === limit) {
      more = true;
      break;
    }
    items.push(await obligationRead(state, ctx, held, a.at));
  }
  const last = items.at(-1);
  return accept({ items, next: more && last !== undefined ? last.id : null });
}

/** An obligation as read on a date, for the packages above; a contract's period, which no read open to every caller
 *  gives, is answered as unread. */
export function obligationOfRead(
  state: ObligationsState,
  ctx: CallContext,
  id: unknown,
  at: string,
): Outcome<Obligation, "arguments_malformed" | "date_malformed" | "obligation_unknown"> {
  if (idText(id) === null) return refuse("arguments_malformed");
  if (!isCalendarDateText(at)) return refuse("date_malformed");
  const held = seenHeld(state, ctx, id);
  if (held === null) return refuse("obligation_unknown");
  return accept(obligationView(state, ctx, held, at, null));
}
