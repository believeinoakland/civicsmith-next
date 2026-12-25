// What the packages that prepare and sign a case take: how a draft stood, the publisher's naming of it, and that a case
// was published from it.

import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Draft, isSession, placeOf, reach, readDraft } from "./drafts.ts";
import { keep } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { PARTS, partsOf } from "./parts.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING } from "./tables.ts";
import { keyOf } from "./values.ts";

/** How a draft's words stand: the stamps of all its parts, and which edition it would be. */
// canon:343836 — A write over a stale base is never silently applied
export const seenAs = (draft: Draft, parts: C.DraftParts): C.DraftSeen =>
  sha256(keyOf([draft.id, draft.stands, PARTS.map((part) => parts[part].stamp)])) as string as C.DraftSeen;

/** Whether an edition is the one a draft stands for: the next of the case it names, or the first of a case that has
 *  none. */
// canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
function isItsEdition(state: DraftsState, { stands }: Draft, as: EditionRef): boolean {
  if (stands.as === "next_edition") return stands.case === as.case && stands.edition === as.edition;
  return as.edition === 1 && editionsOf(state.given.publication, as.case).length === 0;
}

// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
export const nameDraft: typeof C.nameDraft = (drafts, tx, ctx, project, draft, seen, as) => {
  const state = DraftsState.of(drafts);
  // A call that is no member's own session names nothing: it owns no project.
  const reached = reach(state, ctx, project, draft, []);
  if (!reached.ok) return refuse(reached.code);
  const { shelf, draft: held, isOwner } = reached.value;
  if (!isOwner || !isSession(ctx)) return refuse("not_an_owner");
  if (held.stands.as === "published") return refuse("draft_published");
  if (held.isAside) return refuse("draft_aside");
  if (seenAs(held, partsOf(shelf, held.id)) !== seen) return refuse("draft_moved");
  if (!isItsEdition(state, held, as)) return refuse("draft_stands_elsewhere");
  const joined = shelf.join(tx);
  const at = state.instant();
  // A draft that loses its name to this one has no other tie to the case that a hold may be on.
  for (const { draft: other } of runIn(
    joined,
    sql`SELECT draft FROM ${NAMING} WHERE project = ${project} AND (draft = ${held.id} OR (case_id = ${as.case} AND edition = ${as.edition}))`,
  ))
    if (namingOf(shelf, String(other), as) === null || other !== held.id)
      keep(joined, shelf, String(other), ctx.caller);
  runIn(
    joined,
    sql`DELETE FROM ${NAMING} WHERE project = ${project} AND (draft = ${held.id} OR (case_id = ${as.case} AND edition = ${as.edition}))`,
  );
  runIn(
    joined,
    sql`INSERT INTO ${NAMING} (project, draft, case_id, edition, named_by, named_at) VALUES (${project}, ${held.id}, ${as.case}, ${as.edition}, ${ctx.caller}, ${at})`,
  );
  return accept({ by: ctx.caller, at });
};

/** The naming that stands of a draft for an edition, or `null`. */
const namingOf = (shelf: Shelf, draft: string, as: EditionRef): Row | null =>
  shelf.row(
    sql`SELECT * FROM ${NAMING} WHERE project = ${shelf.project} AND draft = ${draft} AND case_id = ${as.case} AND edition = ${as.edition}`,
  );

// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
export const draftNaming: typeof C.draftNaming = (drafts, project, draft) => {
  // The one statement is run for no draft too: a door does the same work for a link that opens nothing.
  const row = DraftsState.of(drafts)
    .shelf(project)
    .row(sql`SELECT * FROM ${NAMING} WHERE project = ${project} AND draft = ${draft}`);
  if (row === null) return null;
  return {
    as: { case: String(row.case_id) as Id<"CASE">, edition: Number(row.edition) },
    by: String(row.named_by) as Actor,
    at: String(row.named_at) as Instant,
  };
};

// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const draftWasPublished: typeof C.draftWasPublished = (drafts, project, draft, as) => {
  const state = DraftsState.of(drafts);
  const shelf = state.shelf(project);
  const held = readDraft(shelf, draft);
  if (held === null) return refuse("draft_unknown");
  const edition = editionsOf(state.given.publication, as.case).find((one) => one.edition === as.edition);
  if (edition === undefined) return refuse("edition_unknown");
  if (namingOf(shelf, draft, as) === null) return refuse("draft_named_elsewhere");
  const row = shelf.row(sql`SELECT published_case FROM ${DRAFT} WHERE project = ${project} AND draft = ${draft}`);
  if (row?.published_case !== null) return accept(true);
  shelf.write(null, (tx) => {
    state.keeper.endLinks(tx, placeOf(shelf, held), { how: "edition_published", at: edition.publishedAt });
    runIn(
      tx,
      sql`UPDATE ${DRAFT} SET published_case = ${as.case}, published_edition = ${as.edition} WHERE project = ${project} AND draft = ${draft}`,
    );
  });
  return accept(true);
};
