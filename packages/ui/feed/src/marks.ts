// The marks by which a to-do that names no act of its own was marked done, as rows, and whether one stands.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { ItemId, ItemKindName, ReadItem } from "@civicsmith/kernel-notice";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { State } from "./state.ts";
import { DONE, DONE_OVER } from "./tables.ts";

export type Mark = {
  readonly mark: string;
  readonly item: ItemId;
  readonly kind: ItemKindName;
  readonly subject: { readonly kind: string; readonly id: Id<string> };
  readonly by: Actor;
  readonly at: Instant;
};
const markOf = (row: Row): Mark => ({
  mark: String(row.mark),
  item: String(row.item) as ItemId,
  kind: String(row.kind) as ItemKindName,
  subject: { kind: String(row.subject_kind), id: String(row.subject) as Id<string> },
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});

/** The mark by which a to-do is done now, `null` for one that is still to do, of those since it was last brought back and
 *  since it was raised. What it holds may have been marked by several members, each of whom saw a part: it is done by the
 *  first by which all that the caller sees in it was marked. A later one is over what they may not see, and is told to
 *  them by nothing. One that holds an instance nobody marked is to do again. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:pzk1wd — Resolution is attributed and visible, never a deletion
export function doneBy(state: State, item: ReadItem): Mark | null {
  if (item.door !== "general_resolve") return null;
  const raised = item.raised.at;
  const marks = state
    .rows(
      sql`SELECT * FROM ${DONE} WHERE item = ${item.id} AND write_order > coalesce((SELECT max(write_order) FROM ${DONE} WHERE item = ${item.id} AND did = 'taken_back'), 0) ORDER BY write_order`,
    )
    .map(markOf)
    .filter(({ at }) => raised === null || compareInstants(at, raised) >= 0);
  if (marks.length === 0) return null;
  const held = JSON.stringify(marks.map(({ mark }) => mark));
  const over = state.rows(
    sql`SELECT mark, kind, id FROM ${DONE_OVER} WHERE mark IN (SELECT value FROM json_each(${held}))`,
  );
  const left = new Set(item.instances.map(({ kind, id }) => `${kind} ${id}`));
  for (const one of marks) {
    for (const { mark, kind, id } of over) if (mark === one.mark) left.delete(`${String(kind)} ${String(id)}`);
    if (left.size === 0) return one;
  }
  return null;
}

/** The latest mark of each to-do marked done since an instant and not brought back. */
export const markedSince = (state: State, since: Instant): readonly Mark[] =>
  state
    .rows(
      sql`SELECT * FROM ${DONE} AS d WHERE did = 'done' AND at >= ${since} AND NOT EXISTS (SELECT 1 FROM ${DONE} WHERE item = d.item AND write_order > d.write_order) ORDER BY write_order DESC`,
    )
    .map(markOf);
/** A member's own marks that were not taken back since. */
export const markedBy = (state: State, member: Actor): readonly Mark[] =>
  state
    .rows(
      sql`SELECT * FROM ${DONE} AS d WHERE did = 'done' AND by_actor = ${member} AND NOT EXISTS (SELECT 1 FROM ${DONE} WHERE item = d.item AND did = 'taken_back' AND write_order > d.write_order)`,
    )
    .map(markOf);
