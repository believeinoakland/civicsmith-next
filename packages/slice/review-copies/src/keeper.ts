// What `slice/case-drafts` asks of a draft's copy, by its one slot.
import { sql } from "@civicsmith/kernel-store";
import type { CopyKeeper } from "@civicsmith/slice-case-drafts";
import { draw, standingEvidence, takeAway, takenAway } from "./drawing.ts";
import { endLinks, liveLinks, saidBy } from "./links.ts";
import type { CopiesState } from "./state.ts";
import { COMMENT, SAID } from "./tables.ts";

// canon:fef1ad — The outside reviewer
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const keeperOf = (state: CopiesState): CopyKeeper => ({
  takeAway: (tx, { project, draft }) => {
    const shelf = state.shelf(project);
    takeAway(shelf.join(tx), shelf, draft);
  },
  evidence: async (ctx, of, what, checked) => {
    const shelf = state.shelf(of.project);
    // It is asked in the same turn as the act's commit, so the count is still the one that left.
    return what === "draw"
      ? draw(shelf, ctx, of.draft, takenAway(shelf, of.draft), checked)
      : standingEvidence(shelf, of).drawn.drawn;
  },
  links: (of, through) => {
    const shelf = state.shelf(of.project);
    return { live: liveLinks(shelf, of), named: through === null ? null : saidBy(shelf, through) };
  },
  endLinks: (tx, of, how) => {
    const shelf = state.shelf(of.project);
    return endLinks(shelf.join(tx), shelf, of, how);
  },
  comments: ({ project, draft }, asked) => {
    const shelf = state.shelf(project);
    return asked.map(
      (id) =>
        shelf.row(
          sql`SELECT c.comment FROM ${COMMENT} AS c JOIN ${SAID} AS s ON s.project = c.project AND s.said = c.comment WHERE c.project = ${project} AND c.draft = ${draft} AND c.comment = ${id}`,
        ) !== null,
    );
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:8ghvb1 — Undetermined is a first-class answer
  sees: (ctx, project, cites) => {
    const none = cites.map(() => false);
    try {
      return state.composer?.sees(ctx, project, cites) ?? none;
    } catch {
      return none;
    }
  },
  knownAs: (ctx, event) => {
    try {
      return state.composer?.knownAs?.(ctx, event) ?? event;
    } catch {
      return event;
    }
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  gone: (project, cites) => {
    const none = cites.map(() => false);
    try {
      return state.composer?.gone(project, cites) ?? none;
    } catch {
      return none;
    }
  },
});
