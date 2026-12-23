// An act's history: each thing done to it, added and never changed; and how it is read.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActEntry, ActUnknown, OperationsPage, PositionMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { seenAct, seesDocument } from "./sight.ts";
import { add, type OperationsState, runIn } from "./state.ts";
import { ENTRY } from "./tables.ts";
import { json, pageOf } from "./values.ts";

/** One entry of an act's history short of who and when. */
type Told<E> = E extends ActEntry ? Omit<E, "at" | "by"> : never;
export type Did = Told<ActEntry>;

export function note(state: OperationsState, tx: Transaction, act: string, by: string | null, entry: Did): void {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${ENTRY} WHERE act = ${act}`);
  const { did, ...detail } = entry;
  add(tx, ENTRY, { act, n: Number(last?.n) + 1, at: state.instant(), by, did, detail: JSON.stringify(detail) });
}

const entryOf = (row: Row): ActEntry =>
  ({
    at: String(row.at) as Instant,
    by: row.by === null ? null : String(row.by),
    did: String(row.did),
    ...json<object>(row.detail),
  }) as unknown as ActEntry;

export async function actHistory(
  state: OperationsState,
  ctx: CallContext,
  { act, after, limit }: { readonly act: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<ActEntry>, ActUnknown | PositionMalformed>> {
  if (seenAct(state, ctx, act) === null) return refuse("act_unknown");
  // A place names the entry last read. One whose reason was expunged since stands at another.
  const order = after === null ? null : state.orderOf(after);
  const last = state.row(sql`SELECT n FROM ${ENTRY} WHERE act = ${act} AND write_order = ${order}`);
  if (after !== null && last === null) return refuse("position_malformed");
  const from = last === null ? Number.MAX_SAFE_INTEGER : Number(last.n);
  const rows = state.rows(sql`SELECT * FROM ${ENTRY} WHERE act = ${act} AND n < ${from} ORDER BY n DESC`);
  const page = pageOf(
    rows,
    limit,
    (row) => {
      const entry = entryOf(row);
      // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
      return entry.did === "version_taken" && !seesDocument(state, ctx, entry.document) ? null : entry;
    },
    (row) => state.shown(Number(row.write_order)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
