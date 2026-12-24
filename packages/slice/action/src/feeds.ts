// What the packages above read of actions by position: what happened to them, and the replies recorded.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { ActionChanged, ActionId, ActionPosition, EntryId, ResponseRecorded } from "../contract.ts";
import { FEED_MOST } from "./limits.ts";
import { ActionState } from "./state.ts";
import { ACTION, ARISEN, CHANGED, ENTRY } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const actionsChangedAfter: typeof C.actionsChangedAfter = (actions, after, limit) => {
  const changes = ActionState.of(actions)
    .rows(
      sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
    )
    .map(
      (row): ActionChanged => ({
        position: Number(row.position) as ActionPosition,
        action: String(row.action) as ActionId,
        project: textOrNull<Id<string>>(row.project),
        did: String(row.did) as ActionChanged["did"],
        entry: textOrNull<EntryId>(row.entry),
        at: String(row.at) as Instant,
      }),
    );
  return { changes, next: changes.at(-1)?.position ?? after };
};

/** The projects tied to one by a reply either arose from. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
function linkedTo(state: ActionState, project: string | null): readonly Id<string>[] {
  if (project === null) return [];
  const rows = state.rows(
    sql`SELECT r.target AS other FROM ${ARISEN} r JOIN ${ENTRY} e ON e.entry = r.came JOIN ${ACTION} a ON a.action = e.action WHERE r.kind = 'project' AND e.taken_at IS NULL AND a.project = ${project} UNION SELECT a.project AS other FROM ${ARISEN} r JOIN ${ENTRY} e ON e.entry = r.came JOIN ${ACTION} a ON a.action = e.action WHERE r.kind = 'project' AND e.taken_at IS NULL AND r.target = ${project} AND a.project IS NOT NULL`,
  );
  return rows.map((row) => String(row.other) as Id<string>).filter((other) => other !== project);
}

const responseIn = (state: ActionState, row: Row): ResponseRecorded => ({
  position: Number(row.position) as ActionPosition,
  entry: String(row.entry) as EntryId,
  action: String(row.action) as ActionId,
  project: textOrNull<Id<string>>(row.project),
  linked: linkedTo(state, textOrNull(row.project)),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});
const REPLIES = (after: number, limit: number, entry: string | null) =>
  sql`SELECT c.*, e.by_actor FROM ${CHANGED} c JOIN ${ENTRY} e ON e.entry = c.entry WHERE c.did = 'recorded' AND e.is_what = 'received' AND e.taken_at IS NULL AND c.position > ${after} AND (${entry} IS NULL OR c.entry = ${entry}) ORDER BY c.position LIMIT ${limit}`;

export const responsesAfter: typeof C.responsesAfter = (actions, after, limit) => {
  const state = ActionState.of(actions);
  const responses = state
    .rows(REPLIES(after ?? 0, limitOf(limit, FEED_MOST), null))
    .map((row) => responseIn(state, row));
  return { responses, next: responses.at(-1)?.position ?? after };
};
/** The reply just recorded, as the feed tells of it. */
export function responseOf(state: ActionState, entry: string): ResponseRecorded | null {
  const row = state.row(REPLIES(0, 1, entry));
  return row === null ? null : responseIn(state, row);
}
