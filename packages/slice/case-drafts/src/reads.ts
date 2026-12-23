// Reading a project's drafts: the list, one draft as it is written, and who read its statement of what was left out.

import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Draft, draftOf, entered, liveGrants, reach, saidBy } from "./drafts.ts";
import { byOf } from "./drawing.ts";
import { keepsVersions } from "./keeping.ts";
import { DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { Eyes, shownTo } from "./sight.ts";
import type { Shelf } from "./state.ts";
import { DRAFT, READING } from "./tables.ts";
import { json, limitOf } from "./values.ts";

function listed(shelf: Shelf, draft: Draft, title: string | null): C.DraftListed {
  return {
    draft: draft.id,
    stands: draft.stands,
    title,
    startedBy: draft.startedBy,
    startedAt: draft.startedAt,
    author: draft.author,
    lastChange: draft.lastChange,
    aside: draft.isAside,
    readers: liveGrants(shelf, draft).length,
  };
}

// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
export const listRun: RunOf<typeof C.drafts> = async (state, ctx, args) => {
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  const { shelf } = place;
  const after = afterIn(["drafts", shelf.project], args.after);
  if (!after.ok) return after;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  const rows = shelf.rows(
    sql`SELECT * FROM ${DRAFT} WHERE project = ${shelf.project} AND (${after.value} IS NULL OR changed < ${after.value}) ORDER BY changed DESC LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most).map((row) => draftOf(shelf, row));
  const last = rows.length > most ? page.at(-1) : undefined;
  return accept({
    items: page.map((draft) => listed(shelf, draft, partsOf(shelf, draft.id).title.words)),
    next: last === undefined ? null : positionIn(["drafts", shelf.project], last.changed),
  });
};

export const readRun: RunOf<typeof C.readDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, []);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const parts = shownTo(new Eyes(shelf, ctx), partsOf(shelf, draft.id));
  return accept({ ...listed(shelf, draft, parts.title.words), parts, keepsVersions: keepsVersions(shelf, draft.id) });
};

/** The acknowledgments that stand: each of the statement at the stamp it has now, one for each member or reader. */
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
export function standingReadings(shelf: Shelf, draft: string, leftOut: C.DraftParts["left_out"]): readonly Row[] {
  if (leftOut.words === null) return [];
  const rows = shelf.rows(
    sql`SELECT * FROM ${READING} WHERE project = ${shelf.project} AND draft = ${draft} AND stamp = ${leftOut.stamp} ORDER BY n`,
  );
  const whose = (row: Row): string => String(row.member ?? row.grant_id);
  return rows.filter((row, at) => rows.findIndex((other) => whose(other) === whose(row)) === at);
}

// canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
export const readingsOf = (shelf: Shelf, draft: string, leftOut: C.DraftParts["left_out"]): C.StatementReadings => ({
  writer: leftOut.by,
  read: standingReadings(shelf, draft, leftOut).map((row) => ({
    by: byOf(shelf, row),
    words: saidBy(shelf, String(row.reading)),
    removed: row.removed === null ? null : json(row.removed),
    at: String(row.at) as Instant,
  })),
});
