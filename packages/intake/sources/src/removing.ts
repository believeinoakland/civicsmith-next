// Removing for good what an item or a detail holds, and what is told of it while something else still holds the bytes.
import { holdersOf } from "@civicsmith/intake-capture";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  EntryId,
  EntryUnknown,
  InboxId,
  ItemStanding,
  ItemUnknown,
  SourceExpunged,
  SourceFeedPosition,
  Sources,
  SourceUnknown,
} from "../contract.ts";
import { History, removedOf } from "./history.ts";
import { stopWaiting } from "./inbox.ts";
import { accept, refuse } from "./outcome.ts";
import { idOf, runIn, SourcesState } from "./state.ts";
import { CONSENT, CONSENT_EVIDENCE, CONTENT, DETAIL, ITEM, REMOVED } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { feedLimit, json, textOrNull, written } from "./values.ts";
import { contentOf, itemRow, seesHeld, View } from "./view.ts";

type Refusals = GroundIncomplete | HoldInPlace | HoldUnknown;

/** Removes one row for good, leaving its tombstone; the row is there, and the table is one of sources' own. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function remove(
  tx: Transaction,
  table: TableDeclaration,
  key: { readonly [column: string]: string },
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, Refusals> {
  const done = expunge(tx, table, key, ground, by, hold);
  if (done.ok) return accept(true);
  if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown")
    return refuse(done.code);
  throw new TypeError(`sources: an expunging was refused (${done.code})`);
}

const stoodOver = (hold: HoldAnswer): "none" | "in_place" | "unknown" =>
  hold.stands === false ? "none" : hold.stands === true ? "in_place" : "unknown";

/** Writes a removal down, for those who may act on what still holds the bytes and for whoever placed a hold. */
export function writeRemoval(
  state: SourcesState,
  tx: Transaction,
  removal: {
    readonly was: "item" | "detail" | "document";
    readonly item?: string;
    readonly entry?: string;
    readonly document?: string;
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "none" | "in_place" | "unknown";
    readonly reason: string | null;
    readonly capture: string | null;
  },
): void {
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (removal, was, item, entry, document, ground, by_member, at, hold, reason, capture) VALUES (${state.drawn()}, ${removal.was}, ${removal.item ?? null}, ${removal.entry ?? null}, ${removal.document ?? null}, ${written(removal.ground)}, ${removal.by}, ${removal.at}, ${removal.hold}, ${removal.reason}, ${removal.capture})`,
  );
}

/** Has an item say what was removed of it, by whom and when. */
export const markRemoved = (
  tx: Transaction,
  item: string,
  removed: { readonly ground: ExpungeGround; readonly by: Actor; readonly at: Instant },
): void =>
  void runIn(tx, sql`UPDATE ${ITEM} SET expunged = ${written(removed)}, clears_ms = NULL WHERE item = ${item}`);

/** The items whose file is still held for them and is of the bytes given. */
export const itemsHolding = (state: SourcesState, capture: string): readonly string[] =>
  state
    .rows(sql`SELECT item FROM ${CONTENT} WHERE capture = ${capture} AND waits = 1 ORDER BY item`)
    .map(({ item }) => String(item));

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeItem(
  state: SourcesState,
  ctx: CallContext,
  item: string,
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<SourceExpunged, ItemUnknown | ItemStanding | Refusals>> {
  let stood = false;
  let capture: string | null = null;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) => {
    stood = hold.stands !== false;
    // The hold took a while to ask, so the item is read only now.
    const row = itemRow(state, item);
    if (row === null || !new View(state, ctx).item(row)) return refuse("item_unknown");
    const content = contentOf(state, item);
    if (row.kind === "answer" || row.expunged !== null || content === null) return refuse("item_standing");
    capture = textOrNull(content.capture);
    return state.commit(ctx.caller, (tx): Outcome<true, Refusals> => {
      stopWaiting(state, tx, content);
      const removed = remove(tx, CONTENT, { item }, ground, ctx.caller, hold);
      if (!removed.ok) return removed;
      const at = state.instant();
      markRemoved(tx, item, { ground, by: ctx.caller, at });
      writeRemoval(state, tx, {
        was: "item",
        item,
        ground,
        by: ctx.caller,
        at,
        hold: stoodOver(hold),
        reason,
        capture,
      });
      return removed;
    });
  });
  if (!done.ok) return done;
  const view = new View(state, ctx);
  const items = capture === null ? [] : itemsHolding(state, capture);
  const documents = capture === null ? [] : holdersOf(state.given.capturing, capture as Sha256Hex);
  return accept({
    expunged: { item: idOf<"INBX">(item) },
    ground,
    underHold: stood,
    stillHeld: {
      items: items
        .filter((other) => {
          const row = itemRow(state, other);
          return row !== null && view.item(row);
        })
        .map((other): InboxId => idOf<"INBX">(other)),
      documents: documents.map(({ document }) => document).filter((document) => seesHeld(state, ctx, document)),
    },
  });
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:97pwfh — The team may record that a detail is known without storing it
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeDetail(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  entry: string,
  ground: ExpungeGround,
  reason: string,
): Promise<Outcome<SourceExpunged, SourceUnknown | EntryUnknown | Refusals>> {
  let stood = false;
  const done = await askHold(state.given.store, { form: "whole" }, (hold) => {
    stood = hold.stands !== false;
    const view = new View(state, ctx);
    if (!view.source(source)) return refuse("source_unknown");
    if (new History(view, source).find(entry) === null) return refuse("entry_unknown");
    const held = [
      ...state
        .rows(sql`SELECT entry FROM ${DETAIL} WHERE entry = ${entry}`)
        .map(() => ({ table: DETAIL, key: { entry } })),
      ...state
        .rows(
          sql`SELECT e.consent FROM ${CONSENT_EVIDENCE} e JOIN ${CONSENT} c ON c.consent = e.consent WHERE c.entry = ${entry}`,
        )
        .map((row) => ({ table: CONSENT_EVIDENCE, key: { consent: String(row.consent) } })),
    ];
    if (held.length === 0) return refuse("entry_unknown");
    return state.commit(ctx.caller, (tx): Outcome<true, Refusals> => {
      for (const { table, key } of held) {
        const removed = remove(tx, table, key, ground, ctx.caller, hold);
        if (!removed.ok) return removed;
      }
      writeRemoval(state, tx, {
        was: "detail",
        entry,
        ground,
        by: ctx.caller,
        at: state.instant(),
        hold: stoodOver(hold),
        reason,
        capture: null,
      });
      tell(tx, documentsOf(state, source), false);
      return accept(true);
    });
  });
  if (!done.ok) return done;
  return accept({
    expunged: { source: idOf<"SRC">(source), entry: entry as EntryId },
    ground,
    underHold: stood,
    stillHeld: { items: [], documents: [] },
  });
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungedUnderHold(sources: Sources, after: SourceFeedPosition | null, limit: number) {
  const expunged = SourcesState.of(sources)
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE hold <> 'none' AND was <> 'document' AND position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
    )
    .map((row) => ({
      position: Number(row.position) as SourceFeedPosition,
      was: String(row.was) as "item" | "detail",
      ground: json<ExpungeGround>(row.ground).ground,
      by: removedOf(row).by,
      at: removedOf(row).at,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
