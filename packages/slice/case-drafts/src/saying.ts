// What readers say: a member's comment and acknowledgment, and a member's recording of what a reader outside sent. What a
// reader sends stands in the inbox of `intake/sources`, and joins a draft only here, by that member's act.

import { type InboxItem, inboxItem, itemRecorded } from "@civicsmith/intake-sources";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type About, aboutOf } from "./about.ts";
import { entered, isSession, reach, readDraft, touch } from "./drafts.ts";
import { commentShown } from "./drawing.ts";
import { DRAFT_LIMITS, DRAFTS_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { partsOf } from "./parts.ts";
import { afterIn, positionIn } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { type DraftsState, runIn, type Shelf } from "./state.ts";
import { COMMENT, READING, SAID } from "./tables.ts";
import { limitOf, wordsOf } from "./values.ts";

/** Who said something, and how it came: a member here, or a reader through a grant, recorded from an inbox item. */
type Said =
  | { readonly member: Actor }
  | { readonly grant: string; readonly recordedBy: Actor; readonly item: string; readonly at: Instant };

const keep = (tx: Transaction, shelf: Shelf, id: string, words: string) =>
  runIn(tx, sql`INSERT INTO ${SAID} (project, said, words) VALUES (${shelf.project}, ${id}, ${words})`);
const placed = (by: Said) =>
  "member" in by ? { member: by.member, grant: null, recordedBy: null, item: null, at: null } : { member: null, ...by };
const after = (row: Row | undefined): number => Number(row?.n ?? 0) + 1;

function addComment(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  on: C.DraftPart | null,
  text: string,
  by: Said,
): C.CommentId {
  const id = `comment-${shelf.state.draw(16)}` as C.CommentId;
  const { member, grant, recordedBy, item, at } = placed(by);
  const now = shelf.state.instant();
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${COMMENT} WHERE project = ${shelf.project}`);
  runIn(
    tx,
    sql`INSERT INTO ${COMMENT} (project, comment, draft, n, on_part, member, grant_id, recorded_by, at, joined, item) VALUES (${shelf.project}, ${id}, ${draft}, ${after(last)}, ${on}, ${member}, ${grant}, ${recordedBy}, ${at ?? now}, ${now}, ${item})`,
  );
  keep(tx, shelf, id, text);
  touch(tx, shelf, draft, "comment", member ?? recordedBy ?? shelfless(), grant);
  return id;
}

function addReading(
  tx: Transaction,
  shelf: Shelf,
  draft: string,
  stamp: string,
  counts: boolean,
  words: string,
  by: Said,
): Instant {
  const id = `reading-${shelf.state.draw(16)}`;
  const { member, grant, recordedBy, item, at } = placed(by);
  const when = at ?? shelf.state.instant();
  const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${READING} WHERE project = ${shelf.project}`);
  runIn(
    tx,
    sql`INSERT INTO ${READING} (project, reading, draft, n, stamp, counted, member, grant_id, recorded_by, at, item) VALUES (${shelf.project}, ${id}, ${draft}, ${after(last)}, ${stamp}, ${counts ? 1 : 0}, ${member}, ${grant}, ${recordedBy}, ${when}, ${item})`,
  );
  keep(tx, shelf, id, words);
  // One that is of an earlier statement joins nothing, so it moves no date.
  // canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
  if (counts) touch(tx, shelf, draft, "acknowledgment", member ?? recordedBy ?? shelfless(), grant);
  return when;
}
function shelfless(): never {
  throw new TypeError("case-drafts: something was said by nobody");
}

// ---- members ----

export const SAYS = ["session", "unpublished", "afoot"] as const;

// canon:bf2v5e — Read and comment on a review copy
export const commentRun: RunOf<typeof C.commentOnDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, SAYS);
  if (!reached.ok) return reached;
  const text = wordsOf(args.text, DRAFT_LIMITS.comment);
  if (text === null) return refuse("text_malformed");
  const { shelf, draft } = reached.value;
  const id = shelf.write(ctx.caller, (tx) => addComment(tx, shelf, draft.id, args.on, text, { member: ctx.caller }));
  const row = shelf.row(sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND comment = ${id}`);
  if (row === null) throw new TypeError("case-drafts: a comment made is not held");
  return accept(commentShown(shelf, row, new Set()));
};

export const commentsRun: RunOf<typeof C.commentsOnDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ["session"]);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const list = ["comments", shelf.project, draft.id];
  const from = afterIn(list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, DRAFTS_PAGE_MAX);
  const rows = shelf.rows(
    sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft.id} AND n > ${from.value ?? 0} ORDER BY n LIMIT ${most + 1}`,
  );
  const page = rows.slice(0, most);
  const last = rows.length > most ? page.at(-1) : undefined;
  const carried = new Set<string>(partsOf(shelf, draft.id).comments.words ?? []);
  return accept({
    items: page.map((row) => commentShown(shelf, row, carried)),
    next: last === undefined ? null : positionIn(list, Number(last.n)),
  });
};

// canon:h5yvqb — Acknowledge the exclusion statement as a second person
// canon:n55d14 — Who may acknowledge the statement
export const acknowledgeRun: RunOf<typeof C.acknowledgeStatement> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, SAYS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const { left_out: statement } = partsOf(shelf, draft.id);
  if (statement.words === null) return refuse("statement_missing");
  if (statement.stamp !== args.statement) return refuse("draft_moved");
  if (statement.by === ctx.caller) return refuse("own_statement");
  const words = wordsOf(args.words, DRAFT_LIMITS.comment);
  if (words === null) return refuse("text_malformed");
  const had = shelf.row(
    sql`SELECT at FROM ${READING} WHERE project = ${shelf.project} AND draft = ${draft.id} AND stamp = ${statement.stamp} AND member = ${ctx.caller} ORDER BY n LIMIT 1`,
  );
  if (had !== null) return accept({ draft: draft.id, at: String(had.at) as Instant });
  const at = shelf.write(ctx.caller, (tx) =>
    addReading(tx, shelf, draft.id, statement.stamp, true, words, { member: ctx.caller }),
  );
  return accept({ draft: draft.id, at });
};

// ---- recording what a reader sent ----

type Recorded = {
  readonly draft: C.CaseDraftId;
  readonly comment: C.CommentId | null;
  readonly counts: boolean | null;
};

/** What an inbox item was recorded as already, or `null`. */
function recordedAs(shelf: Shelf, item: string): Recorded | null {
  const comment = shelf.row(
    sql`SELECT draft, comment FROM ${COMMENT} WHERE project = ${shelf.project} AND item = ${item}`,
  );
  if (comment !== null)
    return {
      draft: String(comment.draft) as C.CaseDraftId,
      comment: String(comment.comment) as C.CommentId,
      counts: null,
    };
  const reading = shelf.row(
    sql`SELECT draft, counted FROM ${READING} WHERE project = ${shelf.project} AND item = ${item}`,
  );
  if (reading === null) return null;
  return { draft: String(reading.draft) as C.CaseDraftId, comment: null, counts: Number(reading.counted) === 1 };
}

/** An inbox item a reader sent, as this call may see it, with what it is about; or `null` for any other. */
export async function readingItem(
  state: DraftsState,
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
  const draft = readDraft(shelf, about.draft);
  if (item.status !== "new" || words === null || draft === null) return refuse("reading_gone");
  const said: Said = { grant: about.grant, recordedBy: by, item: item.item, at: item.received };
  return shelf.transact(by, (tx) => {
    if (about.is === "comment") {
      const comment = addComment(tx, shelf, draft.id, about.on, words, said);
      return accept<Recorded>({ draft: draft.id, comment, counts: null });
    }
    // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
    const { left_out: statement } = partsOf(shelf, draft.id);
    const counts = statement.words !== null && statement.stamp === about.statement;
    addReading(tx, shelf, draft.id, about.statement, counts, words, said);
    return accept<Recorded>({ draft: draft.id, comment: null, counts });
  });
}
