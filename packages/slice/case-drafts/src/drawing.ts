// The evidence in a draft's copy: composed by the slot's composer for a member, kept only while the draft stands as it
// was composed, taken away in the commit of every act that changes the draft, and asked at every read whether it may
// still be shown.

import { attributionsChanged } from "@civicsmith/intake-sources";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type Draft, editionKey, readDraft, saidBy, touch } from "./drafts.ts";
import { FEED_PAGE, FEED_PAGES } from "./limits.ts";
import { machineDrafts, partsOf } from "./parts.ts";
import { type DraftsState, getText, putText, runIn, type Shelf } from "./state.ts";
import { COMMENT, DRAFT, DRAWN, DRAWN_FINDING, DRAWN_WORDS } from "./tables.ts";
import { idOf, json, keyOf, textOrNull, utf8 } from "./values.ts";

// ---- the three feeds ----

export type FeedName = "gone" | "told" | "asked";
type Change = { readonly question: string; readonly what: string; readonly at: Instant };
type Page = { readonly count: number; readonly changes: readonly Change[]; readonly next: number | null };

/** One page of a feed after a position: documents removed, what may be told of who gave one, or questions. */
export function feedPage(state: DraftsState, feed: FeedName, after: number | null, limit: number): Page {
  const { withholding, sources, inquiries } = state.given;
  const from = after as never;
  if (feed === "gone") {
    const { gone, next } = documentsGone(withholding, from, limit);
    return { count: gone.length, changes: [], next };
  }
  if (feed === "told") {
    const { changed, next } = attributionsChanged(sources, from, limit);
    return { count: changed.length, changes: [], next };
  }
  const { changes, next } = questionsChangedAfter(inquiries, from, limit);
  return { count: changes.length, changes, next };
}

/** What a feed holds after a position, read to its end or to the most one call reads, and how far that went. */
export function readOn(state: DraftsState, feed: FeedName, after: number | null) {
  const changes: Change[] = [];
  let at = after;
  let count = 0;
  for (let page = 0; page < FEED_PAGES; page += 1) {
    const read = feedPage(state, feed, at, FEED_PAGE);
    changes.push(...read.changes);
    count += read.count;
    at = read.next ?? at;
    if (read.count < FEED_PAGE) break;
  }
  return { count, changes, at };
}

type Positions = Readonly<Record<FeedName, number | null>>;
export const positionsIn = (row: Row): Positions => {
  const at = (value: unknown) => (value === null || value === undefined ? null : Number(value));
  return { gone: at(row.gone), told: at(row.told), asked: at(row.asked) };
};

/** How far the feeds go now, read on from where this draft's evidence had them, or else from the furthest any other's
 *  has: all of that had happened before now. */
function positionsNow(shelf: Shelf, had: Row | null): Positions {
  const { state } = shelf;
  let from = had;
  if (from === null)
    for (const project of [shelf.project, ...state.given.projects()]) {
      const other = state.shelf(idOf(project));
      from = other.row(
        sql`SELECT gone, told, asked FROM ${DRAWN} WHERE project = ${other.project} ORDER BY coalesce(asked, 0) DESC LIMIT 1`,
      );
      if (from !== null) break;
    }
  const start = positionsIn(from ?? {});
  const on = (feed: FeedName) => readOn(state, feed, start[feed]).at;
  return { gone: on("gone"), told: on("told"), asked: on("asked") };
}

// ---- drawing ----

/** What is kept of what the composer made. */
type Kept = Omit<C.Composed, "rests"> & { readonly rests: JsonValue };

const drawnRow = (shelf: Shelf, draft: string): Row | null =>
  shelf.row(sql`SELECT * FROM ${DRAWN} WHERE project = ${shelf.project} AND draft = ${draft}`);

/** Takes the evidence of a draft's copy away, in the commit of the act that changes what it was held to. */
// canon:fef1ad — The outside reviewer
export function takeAway(tx: Transaction, shelf: Shelf, draft: string, why: "none" | "gone" = "none"): void {
  putText(tx, shelf, DRAWN_WORDS, draft, null);
  runIn(tx, sql`DELETE FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${draft}`);
  runIn(
    tx,
    sql`UPDATE ${DRAWN} SET state = ${why}, at = ${shelf.state.instant()} WHERE project = ${shelf.project} AND draft = ${draft}`,
  );
}

/** Begins another drawing: what stood is taken away, and every one under way is overtaken. */
export function beginDrawing(tx: Transaction, shelf: Shelf, draft: string): void {
  takeAway(tx, shelf, draft);
  runIn(tx, sql`UPDATE ${DRAFT} SET epoch = epoch + 1 WHERE project = ${shelf.project} AND draft = ${draft}`);
}

/** The draft whole, as whoever composes or prepares a case is given it. */
export function wholeOf(shelf: Shelf, draft: Draft): C.DraftWhole {
  const parts = partsOf(shelf, draft.id);
  return {
    project: shelf.project,
    draft: draft.id,
    stands: draft.stands,
    parts,
    comments: carriedComments(shelf, draft.id, parts),
    began: machineDrafts(parts),
  };
}

/** A comment as members see it; `carried` are those the case is to carry. */
// canon:nehpw2 — A grant is scoped to one case and edition, revocable, read-and-comment only, and attributed
export function commentShown(shelf: Shelf, row: Row, carried: ReadonlySet<string>): C.CommentShown {
  const id = String(row.comment) as C.CommentId;
  return {
    comment: id,
    text: saidBy(shelf, id),
    removed: row.removed === null ? null : json(row.removed),
    on: textOrNull<C.DraftPart>(row.on_part),
    by: byOf(shelf, row),
    at: String(row.at) as Instant,
    joined: String(row.joined) as Instant,
    included: carried.has(id),
  };
}
/** Who made a comment or an acknowledgment: a member, or a reader through the grant it came by. */
export const byOf = (shelf: Shelf, row: Row): C.CommentShown["by"] =>
  row.member !== null
    ? { member: String(row.member) as Actor }
    : {
        recipient: saidBy(shelf, String(row.grant_id)),
        grant: String(row.grant_id) as C.GrantId,
        recordedBy: String(row.recorded_by) as Actor,
      };

/** The comments the case is to carry, in the order they were chosen. */
export function carriedComments(shelf: Shelf, draft: string, parts: C.DraftParts): readonly C.CommentShown[] {
  const chosen = parts.comments.words ?? [];
  if (chosen.length === 0) return [];
  const rows = new Map(
    shelf
      .rows(sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft}`)
      .map((row) => [String(row.comment), row] as const),
  );
  const all = new Set<string>(chosen);
  return chosen.flatMap((id) => {
    const row = rows.get(id);
    return row === undefined ? [] : [commentShown(shelf, row, all)];
  });
}

/** Composes the evidence of a draft for a member and keeps it, unless another act on the draft was committed meanwhile;
 *  answers whether it stands. It is called once the act's own commit is made. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function draw(shelf: Shelf, ctx: CallContext, id: string): Promise<boolean> {
  const { composer } = shelf.state;
  const draft = readDraft(shelf, id);
  if (composer === null || draft === null) return false;
  const began = positionsNow(shelf, drawnRow(shelf, id));
  const stood = editionKey(draft.stands);
  const made = await composed(composer, ctx, wholeOf(shelf, draft));
  const text = made === null || made === "too_large" ? null : keyOf(made);
  const isTooLarge = made === "too_large" || (text !== null && isPast(made));
  return shelf.write(ctx.caller, (tx) => {
    const now = readDraft(shelf, id);
    if (now === null || now.epoch !== draft.epoch) return false;
    const state = isTooLarge ? "too_large" : text === null ? "none" : "drawn";
    runIn(
      tx,
      sql`INSERT INTO ${DRAWN} (project, draft, state, epoch, stood, sight, at, gone, told, asked) VALUES (${shelf.project}, ${id}, ${state}, ${draft.epoch}, ${stood}, ${ctx.caller}, ${shelf.state.instant()}, ${began.gone}, ${began.told}, ${began.asked}) ON CONFLICT (project, draft) DO UPDATE SET state = excluded.state, epoch = excluded.epoch, stood = excluded.stood, sight = excluded.sight, at = excluded.at, gone = excluded.gone, told = excluded.told, asked = excluded.asked, again = NULL`,
    );
    putText(tx, shelf, DRAWN_WORDS, id, state === "drawn" ? text : null);
    runIn(tx, sql`DELETE FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${id}`);
    if (state !== "drawn" || made === null || made === "too_large") return false;
    for (const { key, inquiry } of made.evidence.facts.chain ?? [])
      runIn(
        tx,
        sql`INSERT INTO ${DRAWN_FINDING} (project, draft, finding, question) VALUES (${shelf.project}, ${id}, ${key}, ${String(inquiry)}) ON CONFLICT DO NOTHING`,
      );
    noteDrawn(tx, shelf, draft, now, ctx.caller);
    return true;
  });
}

async function composed(
  composer: C.DraftComposer,
  ctx: CallContext,
  whole: C.DraftWhole,
): Promise<Kept | "too_large" | null> {
  try {
    const made = await composer.compose(ctx, whole);
    if (made.ok) return made.value;
    return made.code === "composed_too_large" ? "too_large" : null;
  } catch {
    // The member's words are kept by now, so the act is answered, and says that nothing was drawn.
    return null;
  }
}

/** Whether evidence is larger than a case document may be. */
const isPast = (made: Kept | "too_large" | null): boolean =>
  made !== null && made !== "too_large" && utf8(keyOf(made.evidence)).length > CASE_LIMITS.documentBytes;

/** Dates the copy by the evidence that now stands in it. Where the act that drew it is still the last change, that
 *  change is what is told; where something else came since, the evidence is. */
// canon:vsvryq — A review copy's date is the date of its last change of any kind
function noteDrawn(tx: Transaction, shelf: Shelf, before: Draft, now: Draft, by: Actor): void {
  touch(tx, shelf, now.id, now.changed === before.changed ? before.lastChange.what : "evidence", by);
}

// ---- reading what was drawn ----

/** The evidence as it stands in a copy, with what was kept of it, or why there is none. */
export type Standing =
  | { readonly drawn: C.Drawn & { readonly drawn: true }; readonly kept: Kept; readonly sight: Actor }
  | {
      readonly drawn: C.Drawn & { readonly drawn: false };
      readonly kept: null;
      readonly sight: Actor | null;
      /** When the consumer cleared what may no longer be shown, `null` where it has not yet. */
      readonly clearedAt: Instant | null;
    };

/** Whether what a copy rests on may still be shown so; `false` where that can't be told. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:8ghvb1 — Undetermined is a first-class answer
export function stillStands(state: DraftsState, rests: JsonValue): boolean | null {
  if (state.composer === null) return null;
  try {
    return state.composer.stands(rests) === true;
  } catch {
    return null;
  }
}

export function standingEvidence(shelf: Shelf, draft: Draft): Standing {
  const row = drawnRow(shelf, draft.id);
  const none = (why: "not_drawn" | "no_longer_shown" | "too_large", clearedAt: Instant | null = null): Standing => ({
    drawn: { drawn: false, why },
    kept: null,
    sight: row === null ? null : (String(row.sight) as Actor),
    clearedAt,
  });
  if (row === null || row.state === "none" || shelf.state.composer === null) return none("not_drawn");
  if (Number(row.epoch) !== draft.epoch || row.stood !== editionKey(draft.stands)) return none("not_drawn");
  if (row.state === "too_large") return none("too_large");
  if (row.state === "gone") return none("no_longer_shown", String(row.at) as Instant);
  const kept = keptOf(shelf, draft.id);
  if (kept === null) return none("not_drawn");
  if (stillStands(shelf.state, kept.rests) !== true) return none("no_longer_shown");
  const moved = shelf
    .rows(
      sql`SELECT finding FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${draft.id} AND moved_at IS NOT NULL ORDER BY finding`,
    )
    .map(({ finding }) => String(finding));
  return { drawn: { drawn: true, at: String(row.at) as Instant, moved }, kept, sight: String(row.sight) as Actor };
}
export function keptOf(shelf: Shelf, draft: string): Kept | null {
  const text = getText(shelf, DRAWN_WORDS, draft);
  return text === null ? null : json<Kept>(text);
}
