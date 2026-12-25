// Removing for good what an item holds, and what is told of it while something else still holds the bytes.
import { holdersOf } from "@civicsmith/intake-capture";
import { type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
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
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  Inbox,
  InboxId,
  ItemStanding,
  ItemUnknown,
  Removed,
  SourceExpunged,
  SourceFeedPosition,
} from "../contract.ts";
import { sayChanged } from "./feed.ts";
import { stopWaiting } from "./inbox.ts";
import { accept, refuse } from "./outcome.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { CONTENT, GONE, ITEM, REMOVED } from "./tables.ts";
import { feedLimit, json, textOrNull, written } from "./values.ts";
import { contentOf, itemRow, seesHeld, View } from "./view.ts";

type Refusals = GroundIncomplete | HoldInPlace | HoldUnknown;

export const removedOf = (row: Row): Removed => ({
  ground: json<ExpungeGround>(row.ground),
  by: String(row.by_member) as Actor,
  at: String(row.at) as Instant,
});

/** Removes what an item holds, leaving its tombstone; the row is there. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function remove(
  tx: Transaction,
  item: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
): Outcome<true, Refusals> {
  const done = expunge(tx, CONTENT, { item }, ground, by, hold);
  if (done.ok) return accept(true);
  if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown")
    return refuse(done.code);
  throw new TypeError(`inbox: an expunging was refused (${done.code})`);
}

const stoodOver = (hold: HoldAnswer): "none" | "in_place" | "unknown" =>
  hold.stands === false ? "none" : hold.stands === true ? "in_place" : "unknown";

/** Writes a removal down, for those who may act on what still holds the bytes and for whoever placed a hold. */
export function writeRemoval(
  state: InboxState,
  tx: Transaction,
  removal: {
    readonly was: { readonly item: string } | { readonly document: string };
    readonly ground: ExpungeGround;
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "none" | "in_place" | "unknown";
    readonly reason: string | null;
    readonly capture: string | null;
  },
): void {
  const { was } = removal;
  const [is, item, document] = "item" in was ? ["item", was.item, null] : ["document", null, was.document];
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (removal, was, item, document, ground, by_member, at, hold, reason, capture) VALUES (${state.drawn()}, ${is}, ${item}, ${document}, ${written(removal.ground)}, ${removal.by}, ${removal.at}, ${removal.hold}, ${removal.reason}, ${removal.capture})`,
  );
}

/** Has an item say what was removed of it, by whom and when, and no longer that it was addresses alone. */
export const markRemoved = (tx: Transaction, item: string, removed: Removed): void =>
  void runIn(
    tx,
    sql`UPDATE ${ITEM} SET expunged = ${written(removed)}, links_only = 0, clears_ms = NULL WHERE item = ${item}`,
  );

/** The items whose file is still held for them and is of the bytes given. */
export const itemsHolding = (state: InboxState, capture: string): readonly string[] =>
  state
    .rows(sql`SELECT item FROM ${CONTENT} WHERE capture = ${capture} AND waits = 1 ORDER BY item`)
    .map(({ item }) => String(item));

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function expungeItem(
  state: InboxState,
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
      const removed = remove(tx, item, ground, ctx.caller, hold);
      if (!removed.ok) return removed;
      const of = { ground, by: ctx.caller, at: state.instant() };
      markRemoved(tx, item, of);
      writeRemoval(state, tx, { ...of, was: { item }, hold: stoodOver(hold), reason, capture });
      runIn(tx, sql`INSERT INTO ${GONE} (mark, own) VALUES (${sha256(item)}, 1) ON CONFLICT (mark) DO NOTHING`);
      sayChanged(tx, item);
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

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungedUnderHold(inbox: Inbox, after: SourceFeedPosition | null, limit: number) {
  const expunged = InboxState.of(inbox)
    .rows(
      sql`SELECT * FROM ${REMOVED} WHERE was = 'item' AND hold <> 'none' AND position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`,
    )
    .map((row) => ({
      position: Number(row.position) as SourceFeedPosition,
      was: "item" as const,
      ground: removedOf(row).ground.ground,
      by: removedOf(row).by,
      at: removedOf(row).at,
      hold: String(row.hold) as "in_place" | "unknown",
    }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
}
