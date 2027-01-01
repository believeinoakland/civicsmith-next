// Reading a project's drafts: the list, and one draft as it is written.
import { sql } from "@civicsmith/kernel-store";
import { editionsOf, removedFrom } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { changeOf, type Draft, draftOf, entered, reach } from "./drafts.ts";
import { keepsVersions } from "./keeping.ts";
import { DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { AnswerOf, RunOf } from "./runs.ts";
import { Eyes, shownTo } from "./sight.ts";
import type { Shelf } from "./state.ts";
import { DRAFT } from "./tables.ts";
import { limitOf } from "./values.ts";

function listed(shelf: Shelf, draft: Draft, title: string | null): C.DraftListed {
  const { lastChange, readers } = changeOf(shelf, draft);
  return {
    draft: draft.id,
    stands: draft.stands,
    title,
    startedBy: draft.startedBy,
    startedAt: draft.startedAt,
    author: draft.author,
    lastChange,
    aside: draft.isAside,
    readers,
    ...(isWithdrawn(shelf, draft) && { withdrawn: true }),
  };
}
/** Whether the edition that a draft became was withdrawn since. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
const isWithdrawn = ({ state }: Shelf, { stands }: Draft): boolean =>
  stands.as === "published" &&
  editionsOf(state.given.publication, stands.case).some(
    ({ edition, standing }) => edition === stands.edition && standing.withdrawn,
  );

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
  return accept({
    ...listed(shelf, draft, parts.title.words),
    parts,
    keepsVersions: keepsVersions(shelf, draft.id),
    before: takenBefore(shelf, draft),
  });
};

/** What was taken since from the edition a draft would follow; `null` where nothing was, and for a draft that follows
 *  none. */
// canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
function takenBefore(shelf: Shelf, { stands }: Draft): AnswerOf<typeof C.readDraft>["before"] {
  if (stands.as !== "next_edition" || stands.edition === 1) return null;
  const before = { case: stands.case, edition: stands.edition - 1 };
  return must(removedFrom(shelf.state.given.publication, before), "asking of the edition before");
}
