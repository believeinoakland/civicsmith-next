// What readers say: a member's comment and acknowledgment, and a member's recording of what a reader outside sent. What a
// reader sends stands in `intake/inbox`, and joins a draft only here, by that member's act.

import { type InboxItem, inboxItem, itemRecorded, itemsWaiting } from "@civicsmith/intake-inbox";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type CaseDraftId,
  type CommentId,
  copyJoined,
  DRAFTS_PAGE_MAX,
  type DraftPart,
  draftHeld,
} from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { type About, aboutOf, beginningOf } from "./about.ts";
import { saidBy } from "./links.ts";
import { accept, refuse } from "./outcome.ts";
import { afterIn, positionIn } from "./positions.ts";
import { entered, isSession, reach } from "./reach.ts";
import type { RunOf } from "./runs.ts";
import { commentShown } from "./said.ts";
import { type CopiesState, runIn, type Shelf } from "./state.ts";
import { COMMENT, READING, SAID } from "./tables.ts";
import { kept } from "./told.ts";
import { limitOf } from "./values.ts";

/** Who said something, and how it came: a member here, or a reader through a grant, recorded from an inbox item. */
type Said =
  | { readonly member: Actor }
  | { readonly grant: string; readonly recordedBy: Actor; readonly item: string; readonly at: Instant };

const keep = (tx: Transaction, shelf: Shelf, id: string, words: string) =>
  runIn(tx, sql`INSERT INTO ${SAID} (project, said, words) VALUES (${shelf.project}, ${id}, ${words})`);
/** The columns that say who said it and how it came, and the member whose act it is. */
const placed = (by: Said) =>
  "member" in by
    ? { actor: by.member, member: by.member, grant: null, recordedBy: null, item: null, at: null }
    : { actor: by.recordedBy, member: null, ...by };
const after = (row: Row | undefined): number => Number(row?.n ?? 0) + 1;

function addComment(
  tx: Transaction,
  shelf: Shelf,
  draft: CaseDraftId,
  on: DraftPart | null,
  text: string,
  by: Said,
): CommentId {
  const id = `comment-${shelf.state.draw(16)}` as CommentId;
  const { actor, member, grant, recordedBy, item, at } = placed(by);
  const now = shelf.state.instant();
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${COMMENT} WHERE project = ${shelf.project}`);
  runIn(
    tx,
    sql`INSERT INTO ${COMMENT} (project, comment, draft, n, on_part, member, grant_id, recorded_by, at, joined, item) VALUES (${shelf.project}, ${id}, ${draft}, ${after(last)}, ${on}, ${member}, ${grant}, ${recordedBy}, ${at ?? now}, ${now}, ${item})`,
  );
  keep(tx, shelf, id, text);
  copyJoined(shelf.state.given.drafts, tx, shelf.project, draft, { what: "comment", by: actor, through: grant });
  return id;
}

function addReading(
  tx: Transaction,
  shelf: Shelf,
  draft: CaseDraftId,
  stamp: string,
  counts: boolean,
  words: string,
  by: Said,
): Instant {
  const id = `reading-${shelf.state.draw(16)}`;
  const { actor, member, grant, recordedBy, item, at } = placed(by);
  const when = at ?? shelf.state.instant();
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${READING} WHERE project = ${shelf.project}`);
  runIn(
    tx,
    sql`INSERT INTO ${READING} (project, reading, draft, n, stamp, counted, member, grant_id, recorded_by, at, item) VALUES (${shelf.project}, ${id}, ${draft}, ${after(last)}, ${stamp}, ${counts ? 1 : 0}, ${member}, ${grant}, ${recordedBy}, ${when}, ${item})`,
  );
  keep(tx, shelf, id, words);
  // One that is of an earlier statement joins nothing, so it moves no date, though whoever recorded it worked on this.
  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  const joined = counts ? ({ what: "acknowledgment", by: actor, through: grant } as const) : null;
  copyJoined(shelf.state.given.drafts, tx, shelf.project, draft, joined ?? { what: "nothing", by: actor });
  return when;
}

// ---- members ----

export const SAYS = ["session", "unpublished", "afoot"] as const;
export const ACKNOWLEDGES = [...SAYS, "statement", "anothers"] as const;

// canon:bf2v5e — Read and comment on a review copy
export const commentRun: RunOf<typeof C.commentOnDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, SAYS);
  if (!reached.ok) return reached;
  const text = kept(state, args.text, "words");
  if (!text.ok) return text;
  const { shelf, draft } = reached.value;
  const id = shelf.write(ctx.caller, (tx) =>
    addComment(tx, shelf, draft.draft, args.on, text.value, { member: ctx.caller }),
  );
  const row = shelf.row(sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND comment = ${id}`);
  if (row === null) throw new TypeError("review-copies: a comment made is not held");
  return accept(commentShown(shelf, row, new Set()));
};

export const commentsRun: RunOf<typeof C.commentsOnDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const list = ["comments", shelf.project, draft.draft];
  const from = afterIn(list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  const rows = shelf.rows(
    sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND n > ${from.value ?? 0} ORDER BY n LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most);
  const last = rows.length > most ? page.at(-1) : undefined;
  const carried = new Set<string>(draft.parts.comments.words ?? []);
  return accept({
    items: page.map((row) => commentShown(shelf, row, carried)),
    next: last === undefined ? null : positionIn(list, Number(last.n)),
  });
};

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export const waitingRun: RunOf<typeof C.readingsWaiting> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  const page = itemsWaiting(state.inbox, ctx, beginningOf(draft.draft), args.after, most);
  if (!page.ok) return page;
  return accept({ items: page.value.items.map((item) => waitingShown(shelf, item)), next: page.value.next });
};

function waitingShown(shelf: Shelf, item: InboxItem): C.ReadingWaiting {
  const about = aboutOf(item);
  if (about === null || item.words === null) throw new TypeError("review-copies: what waits says nothing");
  return {
    item: item.item,
    ...(about.is === "comment" ? { is: about.is, on: about.on } : { is: about.is }),
    by: { recipient: saidBy(shelf, about.grant), grant: about.grant },
    words: item.words,
    at: item.received,
  };
}

// canon:h5yvqb — Acknowledge the exclusion statement as a second person
// canon:n55d14 — Who may acknowledge the statement
export const acknowledgeRun: RunOf<typeof C.acknowledgeStatement> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ACKNOWLEDGES);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const { left_out: statement } = draft.parts;
  if (statement.stamp !== args.statement) return refuse("draft_moved");
  const words = kept(state, args.words, "words");
  if (!words.ok) return words;
  const had = shelf.row(
    sql`SELECT at FROM ${READING} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND stamp = ${statement.stamp} AND member = ${ctx.caller} ORDER BY n LIMIT 1`,
  );
  if (had !== null) return accept({ draft: draft.draft, at: String(had.at) as Instant });
  const at = shelf.write(ctx.caller, (tx) =>
    addReading(tx, shelf, draft.draft, statement.stamp, true, words.value, { member: ctx.caller }),
  );
  return accept({ draft: draft.draft, at });
};

// ---- recording what a reader sent ----

type Recorded = {
  readonly draft: CaseDraftId;
  readonly comment: CommentId | null;
  readonly counts: boolean | null;
};

/** What an inbox item was recorded as already, or `null`. */
function recordedAs(shelf: Shelf, item: string): Recorded | null {
  const comment = shelf.row(
    sql`SELECT draft, comment FROM ${COMMENT} WHERE project = ${shelf.project} AND item = ${item}`,
  );
  if (comment !== null)
    return {
      draft: String(comment.draft) as CaseDraftId,
      comment: String(comment.comment) as CommentId,
      counts: null,
    };
  const reading = shelf.row(
    sql`SELECT draft, counted FROM ${READING} WHERE project = ${shelf.project} AND item = ${item}`,
  );
  if (reading === null) return null;
  return { draft: String(reading.draft) as CaseDraftId, comment: null, counts: Number(reading.counted) === 1 };
}

/** An inbox item a reader sent, as this call may see it, with what it is about; or `null` for any other. */
export async function readingItem(
  state: CopiesState,
  ctx: CallContext,
  item: string,
): Promise<{ readonly item: InboxItem; readonly about: About } | null> {
  const read = await call(state.given.ops, ctx, inboxItem, { item });
  if (!read.ok) return null;
  const about = aboutOf(read.value);
  return about === null ? null : { item: read.value, about };
}

export const recordRun: RunOf<typeof C.recordReading> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  const found = place === null ? null : await readingItem(state, ctx, args.item);
  if (place === null || found === null || found.about.project !== place.shelf.project) return refuse("reading_unknown");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { shelf } = place;
  const had = recordedAs(shelf, args.item);
  const done = had === null ? recordIn(shelf, ctx.caller, found.item, found.about) : accept(had);
  // The item is marked once this is committed, and again where an earlier call was stopped between the two.
  // canon:rmtktn — The consequences of a change are written before the record of the change
  if (done.ok) itemRecorded(state.inbox, ctx, found.item.item as Id<string>);
  return done;
};

function recordIn(shelf: Shelf, by: Actor, item: InboxItem, about: About): Outcome<Recorded, C.ReadingGone> {
  const { words } = item;
  const draft = draftHeld(shelf.state.given.drafts, shelf.project, about.draft);
  if (item.status !== "new" || words === null || draft === null) return refuse("reading_gone");
  const said: Said = { grant: about.grant, recordedBy: by, item: item.item, at: item.received };
  return shelf.transact(by, (tx) => {
    if (about.is === "comment") {
      const comment = addComment(tx, shelf, draft.draft, about.on, words, said);
      return accept<Recorded>({ draft: draft.draft, comment, counts: null });
    }
    // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
    const { left_out: statement } = draft.parts;
    const counts = statement.words !== null && statement.stamp === about.statement;
    addReading(tx, shelf, draft.draft, about.statement, counts, words, said);
    return accept<Recorded>({ draft: draft.draft, comment: null, counts });
  });
}
