// The evidence in a draft's copy: composed by the slot's composer for a member, kept only while the draft stands as it
// was composed, taken away in the commit of every act that changes the draft, and asked at every read whether it may
// still be shown.

import { attributionsChanged } from "@civicsmith/intake-sources";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import { copyJoined, type DraftHeld, type DraftStands, draftHeld } from "@civicsmith/slice-case-drafts";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { FEED_PAGE, FEED_PAGES } from "./limits.ts";
import type { Standing } from "./links.ts";
import { accept } from "./outcome.ts";
import { CHANGES, reach } from "./reach.ts";
import type { RunOf } from "./runs.ts";
import { carriedComments } from "./said.ts";
import { type CopiesState, getText, putText, runIn, type Shelf } from "./state.ts";
import { DRAWN, DRAWN_FINDING, DRAWN_WORDS } from "./tables.ts";
import { idOf, json, keyOf, textOrNull, utf8 } from "./values.ts";

// ---- the three feeds ----

export type FeedName = "gone" | "told" | "asked";
type Page = { readonly count: number; readonly changes: readonly C.QuestionMoved[]; readonly next: number | null };

/** One page of a feed after a position: documents removed, what may be told of who gave one, or questions. */
export function feedPage(state: CopiesState, feed: FeedName, after: number | null, limit: number): Page {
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
export function readOn(state: CopiesState, feed: FeedName, after: number | null) {
  const changes: C.QuestionMoved[] = [];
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
function positionsNow(shelf: Shelf, had: Row): Positions {
  const { state } = shelf;
  // A row is made before anything is drawn, and has no positions until then.
  let from = had.sight === null ? null : had;
  if (from === null)
    for (const project of [shelf.project, ...state.given.projects()]) {
      const other = state.shelf(idOf(project));
      from = other.row(
        sql`SELECT gone, told, asked FROM ${DRAWN} WHERE project = ${other.project} AND sight IS NOT NULL ORDER BY coalesce(asked, 0) DESC LIMIT 1`,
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
/** How often the evidence of a draft's copy was taken away. */
export const takenAway = (shelf: Shelf, draft: string): number => Number(drawnRow(shelf, draft)?.epoch ?? 0);

/** The name of the words of a draft's evidence by how often it was taken away before: 0 for one drawn before its words had
 *  a name of their own. */
export const wordsName = (draft: string, epoch: number): string => `${draft} ${epoch}`;
const namesOf = (shelf: Shelf, draft: string): readonly string[] =>
  [takenAway(shelf, draft), 0].map((epoch) => wordsName(draft, epoch));
/** Removes what evidence a draft's copy holds: its words, and the findings it states. */
function clear(tx: Transaction, shelf: Shelf, draft: string): void {
  for (const name of namesOf(shelf, draft)) putText(tx, shelf, DRAWN_WORDS, name, null);
  runIn(tx, sql`DELETE FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${draft}`);
}

/** Takes the evidence of a draft's copy away, in the commit of the act that changes what it was held to, and overtakes
 *  every drawing under way. The row by which that is told is made with the first act on the draft. Answers how often
 *  that was done, by which the act's own drawing is told from another's. */
// canon:fef1ad — The outside reviewer
export function takeAway(tx: Transaction, shelf: Shelf, draft: string): number {
  clear(tx, shelf, draft);
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${DRAWN} (project, draft, state, epoch, at) VALUES (${shelf.project}, ${draft}, 'none', 1, ${shelf.state.instant()}) ON CONFLICT (project, draft) DO UPDATE SET state = excluded.state, epoch = epoch + 1, at = excluded.at, again = NULL RETURNING epoch`,
  );
  return Number(row?.epoch);
}

/** Clears evidence that may no longer be shown, which the copy then says. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function clearGone(tx: Transaction, shelf: Shelf, draft: string): void {
  clear(tx, shelf, draft);
  runIn(
    tx,
    sql`UPDATE ${DRAWN} SET state = 'gone', at = ${shelf.state.instant()}, again = NULL WHERE project = ${shelf.project} AND draft = ${draft}`,
  );
}

/** The draft whole, as whoever composes or prepares a case is given it. */
export const wholeOf = (shelf: Shelf, held: DraftHeld): C.DraftWhole => ({
  project: held.project,
  draft: held.draft,
  stands: held.stands,
  parts: held.parts,
  comments: carriedComments(shelf, held),
  began: held.began,
});

/** The edition a draft is of, by which its evidence is held to it: a case that has none yet is its first, before it is
 *  published and after. */
const editionKey = (stands: DraftStands): string =>
  stands.as === "new_case" || stands.edition === 1 ? "first" : `${stands.case} ${stands.edition}`;

/** Composes the evidence of a draft for a member and keeps it, unless the evidence was taken away meanwhile; answers
 *  whether it stands. It is called once the act's own commit, which took away what stood, is made; `count` is what that
 *  commit left (`takeAway`), so that an act committed between the two has overtaken this one too. `checked` is told the
 *  case checked from the same composition, unless it was overtaken. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function draw(
  shelf: Shelf,
  ctx: CallContext,
  id: C.DraftWhole["draft"],
  count: number,
  checked?: (answer: JsonValue) => void,
): Promise<boolean> {
  const { composer, given } = shelf.state;
  const held = draftHeld(given.drafts, shelf.project, id);
  const had = drawnRow(shelf, id);
  if (composer === null || held === null || had?.epoch !== count) return false;
  const beganAt = shelf.state.instant();
  const began = positionsNow(shelf, had);
  const told: JsonValue[] = [];
  const made = await composed(composer, ctx, wholeOf(shelf, held), checked && ((answer) => void told.push(answer)));
  const [check] = told;
  if (check !== undefined && drawnRow(shelf, id)?.epoch === count) checked?.(check);
  const text = made === null || made === "too_large" ? null : keyOf(made);
  const isTooLarge = made === "too_large" || (text !== null && isPast(made));
  return shelf.write(ctx.caller, (tx) => {
    if (drawnRow(shelf, id)?.epoch !== count) return false;
    const state = isTooLarge ? "too_large" : text === null ? "none" : "drawn";
    clear(tx, shelf, id);
    runIn(
      tx,
      sql`UPDATE ${DRAWN} SET state = ${state}, stood = ${editionKey(held.stands)}, sight = ${ctx.caller}, at = ${shelf.state.instant()}, began = ${beganAt}, gone = ${began.gone}, told = ${began.told}, asked = ${began.asked}, again = NULL WHERE project = ${shelf.project} AND draft = ${id}`,
    );
    if (state !== "drawn" || made === null || made === "too_large") return false;
    putText(tx, shelf, DRAWN_WORDS, wordsName(id, count), text);
    for (const { key, inquiry } of made.evidence.facts.chain ?? [])
      runIn(
        tx,
        sql`INSERT INTO ${DRAWN_FINDING} (project, draft, finding, question) VALUES (${shelf.project}, ${id}, ${key}, ${String(inquiry)}) ON CONFLICT DO NOTHING`,
      );
    copyJoined(given.drafts, tx, shelf.project, id, { what: "evidence", by: ctx.caller, over: held.change });
    return true;
  });
}

async function composed(
  composer: C.DraftComposer,
  ctx: CallContext,
  whole: C.DraftWhole,
  checked: ((answer: JsonValue) => void) | undefined,
): Promise<Kept | "too_large" | null> {
  try {
    const made = await composer.compose(ctx, whole, checked);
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

// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export const drawRun: RunOf<typeof C.drawCopy> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, CHANGES);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const { draft: id } = draft;
  const count = shelf.write(ctx.caller, (tx) => {
    copyJoined(state.given.drafts, tx, shelf.project, id, { what: "evidence", by: ctx.caller, over: null });
    return takeAway(tx, shelf, id);
  });
  return accept({ draft: id, drawn: await draw(shelf, ctx, id, count) });
};

// ---- reading what was drawn ----

/** The evidence as it stands in a copy, with what was kept of it, or why there is none; `epoch` tells one drawing from
 *  the next. */
export type Evidence = { readonly epoch: number } & (
  | { readonly drawn: C.Drawn & { readonly drawn: true }; readonly kept: Kept; readonly sight: Actor }
  | {
      readonly drawn: C.Drawn & { readonly drawn: false };
      readonly kept: null;
      readonly sight: Actor | null;
      /** When the consumer cleared what may no longer be shown, `null` where it has not yet. */
      readonly clearedAt: Instant | null;
    }
);

/** Whether what a copy rests on may still be shown so; `false` where that can't be told. */
// canon:877fx6 — Consent is obtained for any source identity a case would reveal
// canon:8ghvb1 — Undetermined is a first-class answer
export function stillStands(state: CopiesState, rests: JsonValue): boolean | null {
  if (state.composer === null) return null;
  try {
    return state.composer.stands(rests) === true;
  } catch {
    return null;
  }
}

/** Whether all who read a copy that began to be composed at an instant may be told that a finding of it moved; `false` where that can't be
 *  told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function moveTold({ state, project }: Shelf, beganAt: Instant, change: C.QuestionMoved): boolean {
  try {
    return state.composer?.moved(project, beganAt, change) === true;
  } catch {
    return false;
  }
}

export function standingEvidence(shelf: Shelf, { draft, stands }: Standing): Evidence {
  const row = drawnRow(shelf, draft);
  const epoch = Number(row?.epoch ?? 0);
  const none = (why: "not_drawn" | "no_longer_shown" | "too_large", clearedAt: Instant | null = null): Evidence => ({
    epoch,
    drawn: { drawn: false, why },
    kept: null,
    sight: textOrNull<Actor>(row?.sight),
    clearedAt,
  });
  if (row === null || row.state === "none" || shelf.state.composer === null) return none("not_drawn");
  if (row.stood !== editionKey(stands)) return none("not_drawn");
  if (row.state === "too_large") return none("too_large");
  if (row.state === "gone") return none("no_longer_shown", String(row.at) as Instant);
  const kept = keptOf(shelf, draft);
  if (kept === null) return none("not_drawn");
  if (stillStands(shelf.state, kept.rests) !== true) return none("no_longer_shown");
  const moved = shelf
    .rows(
      sql`SELECT finding FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${draft} AND moved_at IS NOT NULL ORDER BY finding`,
    )
    .map(({ finding }) => String(finding));
  return {
    epoch,
    drawn: { drawn: true, at: String(row.at) as Instant, moved },
    kept,
    sight: String(row.sight) as Actor,
  };
}
export function keptOf(shelf: Shelf, draft: string): Kept | null {
  return drawingHeld(shelf, draft)?.kept ?? null;
}
/** The same with the name of its words. */
export function drawingHeld(shelf: Shelf, draft: string): { readonly name: string; readonly kept: Kept } | null {
  for (const name of namesOf(shelf, draft)) {
    const text = getText(shelf, DRAWN_WORDS, name);
    if (text !== null) return { name, kept: json<Kept>(text) };
  }
  return null;
}
