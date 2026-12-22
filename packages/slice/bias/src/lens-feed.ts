// What may have moved a declared bias in force, read from the sets' own histories.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Bias, BiasSetId, LensFeedPosition, LensMoved, RevisionNumber } from "../contract.ts";
import { numberAt, positionAt } from "./positions.ts";
import { projectOf, text } from "./shapes.ts";
import { BiasState } from "./state.ts";
import { ENTRY } from "./tables.ts";

const LENS_FEED = "lens";
const DID = {
  adopted: "adopted",
  adoption_withdrawn: "withdrawn",
  revised: "revised",
  moved: "moved",
} as const;

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function lensMovedAfter(
  bias: Bias,
  after: LensFeedPosition | null,
  limit: number,
): { readonly moved: readonly LensMoved[]; readonly next: LensFeedPosition | null } {
  const state = BiasState.serving(bias);
  // A position no longer known, as after a purge, is read as the start: nothing that moved is passed over.
  const from = after === null ? 0 : (numberAt(state, LENS_FEED, after) ?? 0);
  const rows = state.rows(
    sql`SELECT write_order, set_id, entry, project, revision, made_at FROM ${ENTRY} WHERE write_order > ${from} AND entry IN ('adopted', 'adoption_withdrawn', 'revised', 'moved') ORDER BY write_order LIMIT ${Math.max(0, Math.floor(limit))}`,
  );
  const end = rows.at(-1);
  return {
    moved: rows.map((row): LensMoved => {
      const of = {
        set: text(row.set_id) as BiasSetId,
        revision: Number(row.revision) as RevisionNumber,
        at: text(row.made_at) as Instant,
      };
      const did = DID[text(row.entry) as keyof typeof DID];
      return did === "adopted" || did === "withdrawn"
        ? { ...of, did, project: projectOf(row.project) as Id<string> | null }
        : { ...of, did };
    }),
    next: end === undefined ? after : (positionAt(state, LENS_FEED, Number(end.write_order)) as LensFeedPosition),
  };
}
