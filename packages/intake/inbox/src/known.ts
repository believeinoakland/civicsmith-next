// The items as `intake/sources` asks after them: whoever may see each, by what it is one of, and whether a call may.
import type { ArrivalId } from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type SqlValue, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Inbox, InboxKindName, ItemKnown, SourceId } from "../contract.ts";
import { withSame } from "./senders.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { CUT, ITEM, REMOVED } from "./tables.ts";
import { isSet, textOrNull } from "./values.ts";
import { itemRow, View } from "./view.ts";

const known = (row: Row): ItemKnown => ({
  item: idOf<"INBX">(row.item),
  kind: String(row.kind) as InboxKindName,
  received: String(row.received) as Instant,
  source: textOrNull<SourceId>(row.source),
  bySecret: isSet(row.secret),
  fingerprint: textOrNull<Sha256Hex>(row.fingerprint),
  gone: row.expunged !== null,
  filed:
    row.document === null
      ? null
      : {
          document: idOf<"INFO">(row.document),
          arrival: String(row.arrival) as ArrivalId,
          arrived: String(row.arrived) as Instant,
          by: String(row.filed_by) as Actor,
        },
});

// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
export function itemsKnown(
  inbox: Inbox,
  of:
    | { readonly item: Id<string> }
    | { readonly source: Id<string> }
    | { readonly document: Id<string> }
    | { readonly arrival: Id<string> },
): readonly ItemKnown[] {
  const state = InboxState.of(inbox);
  if ("item" in of) {
    const row = itemRow(state, of.item);
    return row === null ? [] : [known(row)];
  }
  if ("document" in of)
    return state.rows(sql`SELECT * FROM ${ITEM} WHERE document = ${of.document} ORDER BY received_ms, seq`).map(known);
  if ("arrival" in of) return state.rows(sql`SELECT * FROM ${ITEM} WHERE arrival = ${of.arrival}`).map(known);
  const senders = JSON.stringify(withSame(state, of.source));
  return state
    .rows(
      sql`SELECT * FROM ${ITEM} WHERE source IN (SELECT value FROM json_each(${senders})) ORDER BY received_ms, seq`,
    )
    .map(known);
}

// canon:zs2kg2 — Inbox
export function itemSeen(inbox: Inbox, ctx: CallContext, item: Id<string>): boolean {
  const state = InboxState.of(inbox);
  const row = itemRow(state, item);
  return row !== null && new View(state, ctx).item(row);
}

// ---- addresses cut back ----

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutInReasons(inbox: Inbox, tx: Transaction, address: string, kept: string): void {
  if (address === kept) return;
  const own = InboxState.of(inbox).joined(tx);
  // Rows that hold the address are found by the engine, and judged here, since its `trim` leaves a line break.
  const isIt = (reason: SqlValue | undefined): boolean => typeof reason === "string" && reason.trim() === address;
  let times = 0;
  for (const row of runIn(own, sql`SELECT item, act_reason FROM ${ITEM} WHERE instr(act_reason, ${address}) > 0`)) {
    if (!isIt(row.act_reason)) continue;
    runIn(own, sql`UPDATE ${ITEM} SET act_reason = ${kept} WHERE item = ${String(row.item)}`);
    times += 1;
  }
  for (const row of runIn(own, sql`SELECT removal, reason FROM ${REMOVED} WHERE instr(reason, ${address}) > 0`)) {
    if (!isIt(row.reason)) continue;
    runIn(own, sql`UPDATE ${REMOVED} SET reason = ${kept} WHERE removal = ${String(row.removal)}`);
    times += 1;
  }
  // One cut again was itself what an earlier cut left: it goes too, and what it counted is counted on.
  for (const row of runIn(own, sql`DELETE FROM ${CUT} WHERE kept = ${address} RETURNING times`))
    times += Number(row.times);
  runIn(
    own,
    sql`INSERT INTO ${CUT} (kept, times) VALUES (${kept}, ${times}) ON CONFLICT (kept) DO UPDATE SET times = times + excluded.times`,
  );
}

/** A reason from a part of a team's copy: one that is an address and nothing more, and begins with one that an address
 *  was cut back to here, is that one, the shortest where several are, since the longer was kept nowhere to be compared
 *  with. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutAsHere(tx: Transaction, reason: string | null): string | null {
  const address = reason?.trim() ?? "";
  if (!/^https?:\/\/\S+$/i.test(address)) return reason;
  const [cut] = runIn(
    tx,
    sql`SELECT kept FROM ${CUT} WHERE substr(${address}, 1, length(kept)) = kept ORDER BY length(kept) LIMIT 1`,
  );
  return cut === undefined || cut.kept === address ? reason : String(cut.kept);
}
