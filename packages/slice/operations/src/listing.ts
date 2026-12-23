// Acts listed in the order of their next turn: those due first, then by when they are next due, and last those with no
// turn to come. The page is filled with what the call may see, and its position tells nothing of what it passed over.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { PositionMalformed, ProjectUnknown } from "../contract.ts";
import type { ActKind } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import { projectsSeen, seesAct, seesHeldProject } from "./sight.ts";
import type { OperationsState } from "./state.ts";
import { ACT, ADDRESS } from "./tables.ts";
import { pageOf, written } from "./values.ts";

export type Listing = {
  readonly kinds: readonly ActKind[];
  readonly project: string | null;
  /** The addresses an act must ask, each by its key; none for any. */
  readonly keys: readonly string[];
  readonly after: string | null;
  readonly limit: number;
};

/** A due time past every one there is, for an act with no turn to come. */
const NEVER = Number.MAX_SAFE_INTEGER;
const BATCH = 100;

type Place = { readonly due: number; readonly seq: number };

const placeOf = (state: OperationsState, { due, seq }: Place): string => `${due}.${state.shown(seq)}`;

function placeIn(state: OperationsState, after: string): Place | null {
  const [, due, shown] = /^(\d{1,16})\.(\d{1,16})$/.exec(after) ?? [];
  if (due === undefined || shown === undefined) return null;
  const seq = state.orderOf(shown);
  return seq === null ? null : { due: Number(due), seq };
}

/** The acts of some kinds that the call may see, in order, from after a place. */
function* actsFrom(state: OperationsState, ctx: CallContext, listing: Listing, from: Place): Generator<Row> {
  const { all, list } = projectsSeen(ctx);
  const { project } = listing;
  const now = state.now();
  let { due, seq } = from;
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM (SELECT *, CASE WHEN due IS NULL OR (ended_ms IS NOT NULL AND ended_ms <= ${now}) THEN ${NEVER} ELSE due END AS turn FROM ${ACT} WHERE kind IN (SELECT value FROM json_each(${written(listing.kinds)})) AND (${project} IS NULL OR project = ${project}) AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${list}))) AND NOT EXISTS (SELECT 1 FROM json_each(${written(listing.keys)}) k WHERE k.value NOT IN (SELECT address_key FROM ${ADDRESS} d WHERE d.act = ${ACT}.act))) WHERE turn > ${due} OR (turn = ${due} AND seq > ${seq}) ORDER BY turn, seq LIMIT ${BATCH}`,
    );
    for (const row of rows) if (seesAct(state, ctx, row)) yield row;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    due = Number(last.turn);
    seq = Number(last.seq);
  }
}

/** A page of acts, each read by `read`, which answers `null` for one that was not asked for. */
// canon:m3nb22 — A count is a disclosure
export function listActs<T>(
  state: OperationsState,
  ctx: CallContext,
  listing: Listing,
  read: (row: Row) => T | null,
): Outcome<{ readonly items: readonly T[]; readonly next: string | null }, ProjectUnknown | PositionMalformed> {
  if (listing.project !== null && !seesHeldProject(state, ctx, listing.project)) return refuse("project_unknown");
  const from = listing.after === null ? { due: -1, seq: 0 } : placeIn(state, listing.after);
  if (from === null) return refuse("position_malformed");
  return accept(
    pageOf(actsFrom(state, ctx, listing, from), listing.limit, read, (row) =>
      placeOf(state, { due: Number(row.turn), seq: Number(row.seq) }),
    ),
  );
}
