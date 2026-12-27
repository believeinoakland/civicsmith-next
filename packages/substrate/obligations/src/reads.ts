// The reads of obligations: one as read on a date, an entity's by its place in them, what short names are made of, and
// two for the packages above: one obligation, and what it is seen by.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import { entityOf, type Page } from "@civicsmith/substrate-entities";
import { MODALITIES } from "@civicsmith/substrate-obligation-forms";
import type { Modality, Obligation, ObligationFields, ObligationName } from "../contract.ts";
import { oneOf, PLACES, parseNames, parseObligationsOf, parseRead } from "./declare.ts";
import { fieldsOf, obligationRead, seenBy, seenHeld, withdrawalOf } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { listRemoved } from "./removed.ts";
import { idText, isCalendarDateText, LIST_MAX, pageLimit, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { OBLIGATION } from "./tables.ts";
import { field, tells } from "./told.ts";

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
  return accept(obligationRead(state, ctx, held, args.value.at));
}

/** Takes an entity, its place, modalities, a date, whether withdrawn obligations are listed, a position and a limit,
 *  and answers a page of obligations as read on that date, in id order. */
export async function obligationsOfRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<Obligation> & { readonly removed: readonly RemovedNote[] },
  "arguments_malformed" | "vocabulary_unknown" | "date_malformed" | "entity_unknown" | "position_malformed"
> {
  const args = parseObligationsOf(given);
  if (!args.ok) return args;
  const a = args.value;
  const limit = pageLimit(a.limit);
  if (limit === null) return refuse("arguments_malformed");
  if (!oneOf(PLACES, a.as)) return refuse("vocabulary_unknown", tells(field("place")));
  const modalities = a.modalities ?? MODALITIES;
  if (!modalities.every((one) => oneOf(MODALITIES, one))) return refuse("vocabulary_unknown", tells(field("modality")));
  if (!isCalendarDateText(a.at)) return refuse("date_malformed");
  if (a.after !== null && idText(a.after) === null) return refuse("position_malformed");
  const entity = entityOf(state.entities, ctx, a.entity);
  if (!entity.ok) return refuse("entity_unknown");
  const at = entity.value.id;
  const rows =
    a.as === "obligor"
      ? state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE obligor = ${at} ORDER BY id`)
      : a.as === "obligee"
        ? state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE obligee = ${at} ORDER BY id`)
        : state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE enforcer = ${at} ORDER BY id`);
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
    items.push(obligationRead(state, ctx, held, a.at));
  }
  const last = items.at(-1);
  const removed = listRemoved(state, ctx, a.as, at, rows);
  return accept({ items, next: more && last !== undefined ? last.id : null, removed });
}

/** Takes ids of any kind, and answers for each in turn what a short name of the obligation is made of, or `null` where
 *  it names none the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function namesRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly { readonly id: string; readonly name: ObligationName | null }[], "arguments_malformed"> {
  const args = parseNames(given);
  if (!args.ok) return args;
  const { ids } = args.value;
  if (ids.length > LIST_MAX || !ids.every((id) => typeof id === "string")) return refuse("arguments_malformed");
  return accept(
    ids.map((id) => {
      const held = seenHeld(state, ctx, id);
      if (held === null) return { id, name: null };
      const { modality, obligor, performance, source } = fieldsOf(held);
      const withdrawn = withdrawalOf(held.row) !== null;
      return { id, name: { modality, obligor, act: performance.act, source: source.kind, withdrawn } };
    }),
  );
}

/** An obligation as read on a date, for the packages above, with a contract's period beside a clause's obligation. */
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
  return accept(obligationRead(state, ctx, held, at));
}

const onWordAlone = (source: ObligationFields["source"]): boolean =>
  source.kind === "dependency" || (source.kind === "practice" && source.cites.length === 0);

/** What an obligation is seen by, over all its versions, and whether that is all it rests on. A dependency, and
 *  practice that cites no passage, are a member's word, which nothing the record holds stands behind. */
export function obligationRestsRead(
  state: ObligationsState,
  ctx: CallContext,
  id: unknown,
): Outcome<
  { readonly on: readonly Id<string>[]; readonly all: boolean },
  "arguments_malformed" | "obligation_unknown"
> {
  if (idText(id) === null) return refuse("arguments_malformed");
  const held = seenHeld(state, ctx, id);
  if (held === null) return refuse("obligation_unknown");
  const on = held.versions.flatMap(({ fields, at }) => {
    const gone = held.gone(at);
    const seen = seenBy(state, () => ctx, fields, gone);
    // What went with a text it was adopted from hides the obligation only from who doesn't see that text, where it is
    // held still, or from whom it was limited to be kept from.
    return [...seen.held, ...seen.facts].flatMap((one) => {
      const text = one === null ? undefined : gone.get(one);
      if (text === undefined) return [one];
      if (text.limitedTo === null) return [text.document];
      return text.limitedTo.length === 0 ? [] : [one];
    });
  });
  return accept({
    // Whoever sees the obligation finds its clause, so none here is `null`.
    on: [...new Set(on.filter((one) => one !== null))].sort(),
    all: held.versions.every(({ fields }) => !onWordAlone(fields.source)),
  });
}
