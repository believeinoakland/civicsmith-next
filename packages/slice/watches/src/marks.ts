// A member's own watch marks, told to nobody else; and the reader by which a browse of the record is filtered and
// marked.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { flagsOpen, openFlagOf } from "./flags.ts";
import { flagsAreSeen, itemSeen } from "./marked.ts";
import { firstOf, orderAfter, pageOf, runIn, State, sessionRefused } from "./state.ts";
import { MARK } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** One mark as it is kept. */
export type MarkRow = { readonly n: number; readonly item: C.MarkedItem; readonly since: Instant };
const rowOf = (row: Row): MarkRow => ({
  n: Number(row.n),
  item: { kind: String(row.kind), id: String(row.item) },
  since: String(row.since) as Instant,
});
/** The marks that a member set, the first first. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export const marksOfMember = (state: State, member: Actor): readonly MarkRow[] =>
  state.rows(sql`SELECT * FROM ${MARK} WHERE member = ${member} ORDER BY n`).map(rowOf);
/** The mark that a member set on a thing, `null` for none. */
function markOf(state: State, member: Actor, item: string): MarkRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${MARK} WHERE member = ${member} AND item = ${item}`);
  return row === undefined ? null : rowOf(row);
}

export async function markRun(
  state: State,
  ctx: CallContext,
  { item, on }: { readonly item: C.MarkedItem; readonly on: boolean },
) {
  return state.transact(ctx, (tx) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    if (!itemSeen(state, ctx, item)) return refuse("item_unknown");
    const stood = (markOf(state, ctx.caller, item.id) !== null) === on;
    if (!stood && on)
      runIn(
        tx,
        sql`INSERT INTO ${MARK} (member, kind, item, since) VALUES (${ctx.caller}, ${item.kind}, ${item.id}, ${state.instant()})`,
      );
    if (!stood && !on) runIn(tx, sql`DELETE FROM ${MARK} WHERE member = ${ctx.caller} AND item = ${item.id}`);
    return accept({ item, on, stood });
  });
}

/** The marks of the caller that a page holds, and one more where there is one, the latest first. */
const marksSeen = (state: State, ctx: CallContext, before: number, most: number): readonly MarkRow[] =>
  firstOf(
    marksOfMember(state, ctx.caller).toReversed(),
    most + 1,
    ({ n, item }) => n < before && itemSeen(state, ctx, item),
  );

export async function marksRun(
  state: State,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
) {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const list = `marks of ${ctx.caller}`;
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const most = limitOf(limit, OPERATIONS_PAGE_MAX);
  const found = marksSeen(state, ctx, from.value, most);
  return accept(pageOf(state, list, found, most, ({ item, since }) => ({ item, since })));
}

/** The most things whose marks are asked for at once. */
const ASKED_AT_ONCE = 200;
export const marksReader: typeof C.marksReader = (watches) => {
  const state = State.of(watches);
  const isMember = (ctx: CallContext): boolean => sessionRefused(ctx) === null;
  return {
    marked: (ctx, which, after, limit) => {
      const list = which === "watched" ? `watched by ${ctx.caller}` : "flagged";
      const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
      if (!from.ok) return null;
      const most = limitOf(limit, OPERATIONS_PAGE_MAX);
      const watched = isMember(ctx) ? marksSeen : () => [];
      const found: readonly { readonly n: number; readonly item: C.MarkedItem }[] =
        which === "watched" ? watched(state, ctx, from.value, most) : flagsOpen(state, ctx, from.value, most);
      const { items, next } = pageOf(state, list, found, most, ({ item }) => item.id as Id<string>);
      return { ids: items, next };
    },
    marksOf: (ctx, ids) => {
      if (ids.length > ASKED_AT_ONCE) throw new TypeError("watches: the marks of more than 200 things were asked for");
      return ids.map((id) => {
        const mark = isMember(ctx) ? markOf(state, ctx.caller, id) : null;
        const watched = mark !== null && itemSeen(state, ctx, mark.item);
        const flag = openFlagOf(state, id);
        if (flag === null || !flagsAreSeen(state, ctx, flag.item)) return { watched, flagged: null };
        const { by, at, note, expunged } = flag.look;
        return { watched, flagged: { by, at, note, expunged } };
      });
    },
  };
};
