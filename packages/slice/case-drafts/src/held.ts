// A draft as `slice/review-copies` needs it, which gives its copy: whole, for a member or within its own work; which
// drafts state what was left out in the same words; and that something joined a copy, which dates it.
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { changeOf, type Draft, entered, nextChange, noteWork, readDraft, touch, whereHeld } from "./drafts.ts";
import { seenAs } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import { leftOutWords, machineDrafts, partsOf } from "./parts.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, PART } from "./tables.ts";
import { idOf } from "./values.ts";

function heldOf(shelf: Shelf, draft: Draft): C.DraftHeld {
  const parts = partsOf(shelf, draft.id);
  return {
    project: shelf.project,
    draft: draft.id,
    stands: draft.stands,
    parts,
    began: machineDrafts(parts),
    author: draft.author,
    lastChange: changeOf(shelf, draft).lastChange,
    change: draft.changed,
    aside: draft.isAside,
    seen: seenAs(draft, parts),
  };
}

// canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const draftReached: typeof C.draftReached = (drafts, ctx, project, draft) => {
  const state = DraftsState.of(drafts);
  if (typeof draft !== "string") return refuse("draft_unknown");
  const place =
    project === null ? whereHeld(state, ctx, (shelf) => readDraft(shelf, draft)) : entered(state, ctx, project);
  const held = place === null ? null : readDraft(place.shelf, draft);
  if (place === null || held === null) return refuse("draft_unknown");
  return accept({ ...heldOf(place.shelf, held), owner: place.isOwner });
};

export const draftHeld: typeof C.draftHeld = (drafts, project, draft) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const held = readDraft(shelf, draft);
  return held === null ? null : heldOf(shelf, held);
};

// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
export const draftsStating: typeof C.draftsStating = (drafts, project, statement) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const words = leftOutWords(statement);
  const written = shelf.rows(
    sql`SELECT draft FROM ${PART} WHERE project = ${project} AND part = 'left_out' AND written_by IS NOT NULL ORDER BY draft`,
  );
  return written.flatMap((row) => {
    const draft = idOf(row.draft) as C.CaseDraftId;
    const { words: its, stamp, by } = partsOf(shelf, draft).left_out;
    return its !== null && by !== null && leftOutWords(its) === words ? [{ draft, stamp, writer: by }] : [];
  });
};

// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:8rgn3f — A review copy's author does not move with its date
export const copyJoined: typeof C.copyJoined = (drafts, tx, project, draft, joined) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const open = shelf.join(tx);
  const held = readDraft(shelf, draft);
  if (held === null) throw new TypeError("case-drafts: something joined the copy of a draft that is not held");
  const by: Actor = joined.by;
  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  if (joined.what === "nothing") return noteWork(open, shelf, draft);
  if (joined.what !== "evidence") return touch(open, shelf, draft, joined.what, by, joined.through);
  if (joined.over !== held.changed) return touch(open, shelf, draft, "evidence", by);
  noteWork(open, shelf, draft);
  runIn(
    open,
    sql`UPDATE ${DRAFT} SET changed = ${nextChange(open, shelf)}, changed_at = ${shelf.state.instant()} WHERE project = ${project} AND draft = ${draft}`,
  );
};
