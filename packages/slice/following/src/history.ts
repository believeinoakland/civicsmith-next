// The history of a follow or a policy's watch: each thing done to it, added and never changed; and how it is read.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import type { FollowEntry, FollowingPage, FollowUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { seenFollowed } from "./sight.ts";
import { add, type FollowingState, runIn } from "./state.ts";
import { ENTRY } from "./tables.ts";
import { json, pageOf } from "./values.ts";

/** One entry of a history short of who and when. */
type Told<E> = E extends FollowEntry ? Omit<E, "at" | "by"> : never;
export type Did = Told<FollowEntry>;

export function note(state: FollowingState, tx: Transaction, followed: string, by: string | null, entry: Did): void {
  const [last] = runIn(tx, sql`SELECT COALESCE(MAX(n), 0) AS n FROM ${ENTRY} WHERE followed = ${followed}`);
  const { did, ...detail } = entry;
  add(tx, ENTRY, { followed, n: Number(last?.n) + 1, at: state.instant(), by, did, detail: JSON.stringify(detail) });
}

const entryOf = (row: Row): FollowEntry =>
  ({
    at: String(row.at) as Instant,
    by: row.by === null ? null : String(row.by),
    did: String(row.did),
    ...json<object>(row.detail),
  }) as unknown as FollowEntry;

export async function followHistory(
  state: FollowingState,
  ctx: CallContext,
  { followed, after, limit }: { readonly followed: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<FollowingPage<FollowEntry>, FollowUnknown | PositionMalformed>> {
  if (seenFollowed(state, ctx, followed) === null) return refuse("follow_unknown");
  // A place names the entry last read. One whose reason was expunged since stands at another.
  const order = after === null ? null : state.orderOf(after);
  const last = state.row(sql`SELECT n FROM ${ENTRY} WHERE followed = ${followed} AND write_order = ${order}`);
  if (after !== null && last === null) return refuse("position_malformed");
  const from = last === null ? Number.MAX_SAFE_INTEGER : Number(last.n);
  const rows = state.rows(sql`SELECT * FROM ${ENTRY} WHERE followed = ${followed} AND n < ${from} ORDER BY n DESC`);
  const page = pageOf(rows, limit, entryOf, (row) => state.shown(Number(row.write_order)));
  return accept({ ...page, paused: pauseNow(state) });
}
