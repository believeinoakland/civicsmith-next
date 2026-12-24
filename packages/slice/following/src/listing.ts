// What is followed, listed in the order of its next turn: what is due first, then by when it is next due, and last what
// has no turn to come. The page is filled with what the call may see, and its position tells nothing of what it passed
// over.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import type { FollowRunning, ProjectUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { projectsSeen, seesFollowed, seesHeldProject } from "./sight.ts";
import type { FollowingState } from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { pageOf, written } from "./values.ts";

export type Which = "all" | "running" | "due" | "not_running" | "changed";

export type Listing = {
  readonly kinds: readonly string[];
  readonly project: string | null;
  readonly about: string | null;
  readonly after: string | null;
  readonly limit: number;
};

/** Whether what stands so is among those asked for. */
export const wants = (which: Which, { runs, due }: FollowRunning, hasChanged: () => boolean): boolean =>
  which === "all" ||
  (which === "running" && runs) ||
  (which === "not_running" && !runs) ||
  (which === "due" && due) ||
  (which === "changed" && hasChanged());

/** A due time past every one there is, for what has no turn to come. */
const NEVER = Number.MAX_SAFE_INTEGER;
const BATCH = 100;

type Place = { readonly due: number; readonly seq: number };

const placeOf = (state: FollowingState, { due, seq }: Place): string => `${due}.${state.shown(seq)}`;

function placeIn(state: FollowingState, after: string): Place | null {
  const [, due, shown] = /^(\d{1,16})\.(\d{1,16})$/.exec(after) ?? [];
  if (due === undefined || shown === undefined) return null;
  const seq = state.orderOf(shown);
  return seq === null ? null : { due: Number(due), seq };
}

/** What of some kinds the call may see, in order, from after a place. */
function* followedFrom(state: FollowingState, ctx: CallContext, listing: Listing, from: Place): Generator<Row> {
  const { all, list } = projectsSeen(ctx);
  const { project, about } = listing;
  const now = state.now();
  let { due, seq } = from;
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM (SELECT *, CASE WHEN due IS NULL OR (ended_ms IS NOT NULL AND ended_ms <= ${now}) THEN ${NEVER} ELSE due END AS turn FROM ${FOLLOWED} WHERE kind IN (SELECT value FROM json_each(${written(listing.kinds)})) AND (${project} IS NULL OR project = ${project}) AND (${about} IS NULL OR about = ${about}) AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${list})))) WHERE turn > ${due} OR (turn = ${due} AND seq > ${seq}) ORDER BY turn, seq LIMIT ${BATCH}`,
    );
    for (const row of rows) if (seesFollowed(state, ctx, row)) yield row;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    due = Number(last.turn);
    seq = Number(last.seq);
  }
}

/** A page of what is followed, each read by `read`, which answers `null` for one that was not asked for. */
// canon:m3nb22 — A count is a disclosure
export function listFollowed<T>(
  state: FollowingState,
  ctx: CallContext,
  listing: Listing,
  read: (row: Row) => T | null,
): Outcome<{ readonly items: readonly T[]; readonly next: string | null }, ProjectUnknown | PositionMalformed> {
  if (listing.project !== null && !seesHeldProject(state, ctx, listing.project)) return refuse("project_unknown");
  const from = listing.after === null ? { due: -1, seq: 0 } : placeIn(state, listing.after);
  if (from === null) return refuse("position_malformed");
  return accept(
    pageOf(followedFrom(state, ctx, listing, from), listing.limit, read, (row) =>
      placeOf(state, { due: Number(row.turn), seq: Number(row.seq) }),
    ),
  );
}
