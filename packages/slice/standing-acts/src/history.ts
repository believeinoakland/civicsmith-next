// An act's history: each thing done to it, added and never changed; and how it is read.
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ActEntry, ActKind, ActUnknown, OperationsPage, PositionMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { actRow, readable, seesAct, seesDocument, seesProject } from "./sight.ts";
import { type ActsState, add, runIn } from "./state.ts";
import { ENTRY } from "./tables.ts";
import { json, pageOf, textOrNull } from "./values.ts";

/** One entry of an act's history short of who and when. */
type Told<E> = E extends ActEntry ? Omit<E, "at" | "by"> : never;
export type Did = Told<ActEntry>;

export function note(state: ActsState, tx: Transaction, act: string, by: string | null, entry: Did): void {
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

/** More entries than one act's history comes to. An entry's place counts its act's in front, so that no two acts share
 *  one: the place of an entry met in one act would else tell its number, and so what was passed over, in another. */
// canon:m3nb22 — A count is a disclosure
const ENTRIES = 2 ** 24;

/** The row of an act whose history the call may read: one it may see; or one expunged whole, by the project and the
 *  document kept of it, of which one that is held no more keeps nobody from it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function historyOf(state: ActsState, ctx: CallContext, act: string): Row | null {
  const row = actRow(state, act);
  if (row === null || !state.kinds.has(String(row.kind) as ActKind)) return null;
  if (row.state !== "expunged") {
    const held = readable(state, row);
    return held !== null && seesAct(state, ctx, held) ? row : null;
  }
  if (row.project !== null && !seesProject(ctx, String(row.project))) return null;
  const over = textOrNull<Id<string>>(row.over);
  if (over === null || documentFacts(state.given.capturing, [over])[0] === null) return row;
  return seesDocument(state, ctx, over) ? row : null;
}

export async function actHistory(
  state: ActsState,
  ctx: CallContext,
  { act, after, limit }: { readonly act: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<ActEntry>, ActUnknown | PositionMalformed>> {
  const seen = historyOf(state, ctx, act);
  if (seen === null) return refuse("act_unknown");
  const start = Number(seen.seq) * ENTRIES;
  const place = after === null ? start + ENTRIES : state.orderOf(after);
  if (place === null || place <= start || place > start + ENTRIES) return refuse("position_malformed");
  const rows = state.rows(sql`SELECT * FROM ${ENTRY} WHERE act = ${act} AND n < ${place - start} ORDER BY n DESC`);
  const page = pageOf(
    rows,
    limit,
    (row) => {
      const entry = entryOf(row);
      // canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
      return entry.did === "version_taken" && !seesDocument(state, ctx, entry.document) ? null : entry;
    },
    // An entry keeps its number when its reason is expunged, so a position given before that still holds.
    (row) => state.shown(start + Number(row.n)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}
