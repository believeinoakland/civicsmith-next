// What the packages that prepare and sign a case take: a draft whole with how it stood, the publisher's naming of it,
// that a case was published from it, and who wrote and who read its statement of what was left out.

import type { Instant } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Draft, endGrants, isSession, reach, readDraft, saidBy } from "./drafts.ts";
import { wholeOf } from "./drawing.ts";
import { keep } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { leftOutWords, PARTS, partsOf } from "./parts.ts";
import { standingReadings } from "./reads.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING, PART } from "./tables.ts";
import { keyOf } from "./values.ts";

/** How a draft's words stand: the stamps of all its parts, and which edition it would be. */
// canon:343836 — A write over a stale base is never silently applied
const seenAs = (draft: Draft, parts: C.DraftParts): C.DraftSeen =>
  sha256(keyOf([draft.id, draft.stands, PARTS.map((part) => parts[part].stamp)])) as string as C.DraftSeen;

export const draftFor: typeof C.draftFor = (drafts, ctx, project, draft) => {
  const state = DraftsState.of(drafts);
  if (typeof draft !== "string") return refuse("draft_unknown");
  const reached = reach(state, ctx, project, draft, []);
  if (!reached.ok) return reached;
  const whole = wholeOf(reached.value.shelf, reached.value.draft);
  return accept({ draft: whole, seen: seenAs(reached.value.draft, whole.parts) });
};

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
  if (!reached.ok) return reached;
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
    endGrants(tx, shelf, held, { how: "edition_published", at: edition.publishedAt });
    runIn(
      tx,
      sql`UPDATE ${DRAFT} SET published_case = ${as.case}, published_edition = ${as.edition} WHERE project = ${project} AND draft = ${draft}`,
    );
  });
  return accept(true);
};

// ---- who wrote and who read the statement ----

/** The project's drafts whose statement of what was left out has the words asked of, each with who wrote them. */
function draftsSaying(shelf: Shelf, words: string) {
  const { project } = shelf;
  const ids = shelf.rows(
    sql`SELECT draft FROM ${PART} WHERE project = ${project} AND part = 'left_out' AND written_by IS NOT NULL ORDER BY draft`,
  );
  return ids.flatMap(({ draft }) => {
    const id = String(draft);
    const { left_out: leftOut } = partsOf(shelf, id);
    return leftOut.words !== null && leftOut.by !== null && leftOutWords(leftOut.words) === words
      ? [{ id, leftOut, writer: leftOut.by }]
      : [];
  });
}

/** Who wrote the words: who did in the named draft; else whoever did in the others, where they agree; else the
 *  publisher, whose act of publishing they came in. */
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
function writerOf(named: Actor | null, others: readonly Actor[], publisher: Actor): C.StatementFacts["writer"] {
  if (named !== null) return { by: named, from: "draft" };
  const [first, ...more] = new Set(others);
  if (first === undefined) return { by: publisher, from: "publishing" };
  return more.length === 0 ? { by: first, from: "draft" } : { undetermined: true };
}

// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
export const statementFacts: typeof C.statementFacts = (drafts, { project, statement, named, publisher }) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const naming = named === null ? null : namingOf(shelf, named.draft, named.as);
  const saying = draftsSaying(shelf, leftOutWords(statement));
  const its = naming === null ? undefined : saying.find(({ id }) => id === naming.draft);
  const writer = writerOf(
    its?.writer ?? null,
    saying.map((one) => one.writer),
    publisher,
  );
  const tied =
    naming === null ? null : { by: String(naming.named_by) as Actor, at: String(naming.named_at) as Instant };
  if (its === undefined) {
    // No draft the publisher named holds these words, so no reading of them can be bound to this case.
    const undetermined = saying.flatMap(({ id, leftOut }) => standingReadings(shelf, id, leftOut)).length;
    return { writer, read: [], leftOut: { writer: 0, publisher: 0, undetermined }, draft: tied };
  }
  const leftOut = { writer: 0, publisher: 0, undetermined: 0 };
  const read: C.StatementFacts["read"][number][] = [];
  for (const row of standingReadings(shelf, its.id, its.leftOut)) {
    const at = String(row.at) as Instant;
    if (row.member !== null) {
      const member = String(row.member) as Actor;
      if (member === its.writer) leftOut.writer += 1;
      else if (member === publisher) leftOut.publisher += 1;
      else read.push({ by: { member }, at });
      continue;
    }
    const recipient = saidBy(shelf, String(row.grant_id));
    if (recipient === null) leftOut.undetermined += 1;
    else read.push({ by: { recipient }, at });
  }
  return { writer, read, leftOut, draft: tied };
};
