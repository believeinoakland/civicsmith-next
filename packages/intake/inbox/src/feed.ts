// The feed of items of which something changed that may change what is known or told of a source.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Inbox, SourceFeedPosition, SourceId } from "../contract.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { CHANGED, ITEM } from "./tables.ts";
import { feedLimit, textOrNull } from "./values.ts";

/** Says in the commit of a change that an item changed, with its sender and its document as they are; of one about to be
 *  cleared, before it goes. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const sayChanged = (tx: Transaction, item: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (item, source, document) SELECT item, source, document FROM ${ITEM} WHERE item = ${item}`,
  );

/** Says it of every item of a sender, of whom something changed. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export const sayOfSender = (tx: Transaction, source: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (item, source, document) SELECT item, source, document FROM ${ITEM} WHERE source = ${source} ORDER BY seq`,
  );

/** Says it of an item that is held no longer, whose sender may be. */
export const sayGone = (tx: Transaction, item: string, source: string): void =>
  void runIn(tx, sql`INSERT INTO ${CHANGED} (item, source, document) VALUES (${item}, ${source}, NULL)`);

export function itemsChanged(inbox: Inbox, after: SourceFeedPosition | null, limit: number) {
  const changed = InboxState.of(inbox)
    .rows(sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${feedLimit(limit)}`)
    .map((row) => ({
      position: Number(row.position) as SourceFeedPosition,
      item: idOf<"INBX">(row.item),
      source: textOrNull<SourceId>(row.source),
      document: row.document === null ? null : idOf<"INFO">(row.document),
    }));
  return { changed, next: changed.at(-1)?.position ?? after };
}
