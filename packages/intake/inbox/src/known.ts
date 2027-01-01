// The items as `intake/sources` asks after them: whoever may see each, by what it is one of, and whether a call may.
import type { ArrivalId } from "@civicsmith/intake-capture";
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { isCutBack, isSameAddress } from "@civicsmith/kernel-provenance";
import { type Actor, type Row, type SqlValue, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Inbox, InboxKindName, ItemKnown, SourceId } from "../contract.ts";
import { withSame } from "./senders.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { CLEARED, CUT, GONE, ITEM, REMOVED } from "./tables.ts";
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

// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function itemLetGo(inbox: Inbox, item: Id<string>): "cleared" | "expunged" | null {
  const state = InboxState.of(inbox);
  if (itemRow(state, item) !== null) return null;
  if (state.rows(sql`SELECT 1 AS cleared FROM ${CLEARED} WHERE item = ${item}`).length > 0) return "cleared";
  const marked = state.rows(sql`SELECT 1 AS marked FROM ${GONE} WHERE mark = ${sha256(item)}`);
  return marked.length > 0 ? "expunged" : null;
}

// ---- addresses cut back ----

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutInReasons(inbox: Inbox, tx: Transaction, address: string, kept: string): void {
  if (address === kept) return;
  const own = InboxState.of(inbox).joined(tx);
  const isIt = (reason: SqlValue | undefined): boolean => typeof reason === "string" && isSameAddress(reason, address);
  let times = 0;
  for (const row of runIn(own, sql`SELECT item, act_reason FROM ${ITEM} WHERE act_reason IS NOT NULL`)) {
    if (!isIt(row.act_reason)) continue;
    runIn(own, sql`UPDATE ${ITEM} SET act_reason = ${kept} WHERE item = ${String(row.item)}`);
    times += 1;
  }
  for (const row of runIn(own, sql`SELECT removal, reason FROM ${REMOVED} WHERE reason IS NOT NULL`)) {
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
  if (!isAddressAlone(address)) return reason;
  const cut = runIn(tx, sql`SELECT kept FROM ${CUT} ORDER BY length(kept)`).find(({ kept }) =>
    isCutBack(address, String(kept)),
  );
  return cut === undefined || cut.kept === address ? reason : String(cut.kept);
}

/** Whether a text may be an address and nothing more. */
const isAddressAlone = (text: string): boolean => text !== "" && !/\s/.test(text);

/** A reason as two parts say it together: the one there is, or that of which an address was cut back in either. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function reasonOf(here: string | null, other: string | null): string | null {
  if (here === null || other === null) return here ?? other;
  const [one, two] = [here.trim(), other.trim()];
  return one !== two && isAddressAlone(one) && isAddressAlone(two) && isCutBack(one, two) ? other : here;
}
