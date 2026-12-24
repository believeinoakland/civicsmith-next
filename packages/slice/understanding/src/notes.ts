// A member's private notes. Nothing here is told in a feed, counted, searched, exported or named in an item, and no
// read but their author's touches them.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { drawn } from "./ids.ts";
import { TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { isSession, runIn, UnderstandingState } from "./state.ts";
import { NOTE, NOTE_MADE } from "./tables.ts";
import { idOf, limitOf, verbatim } from "./values.ts";

type Refused = "arguments_malformed" | "not_a_session";

const noteOf = (state: UnderstandingState, row: Row): C.Note => ({
  note: String(row.note) as C.NoteId,
  text: String(row.text),
  at: String(row.at) as Instant,
  changedAt: String(row.changed_at) as Instant,
  became: state
    .rows(sql`SELECT made, at FROM ${NOTE_MADE} WHERE note = ${String(row.note)} ORDER BY n`)
    .map(({ made, at }) => ({ made: idOf(made), at: String(at) as Instant })),
});
/** The caller's own note of that name. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const own = (state: UnderstandingState, ctx: CallContext, note: unknown): Row | null =>
  typeof note === "string" && isSession(ctx)
    ? state.row(sql`SELECT * FROM ${NOTE} WHERE note = ${note} AND author = ${ctx.caller}`)
    : null;

/** Runs an act on one of the caller's notes, and answers the note as it stands after. */
function onOwn<K extends string>(
  state: UnderstandingState,
  ctx: CallContext,
  note: string,
  work: (tx: Transaction, row: Row) => Judged<unknown, K>,
): Judged<{ readonly note: C.Note }, "not_a_session" | C.NoteUnknown | K> {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx): Judged<{ readonly note: C.Note }, C.NoteUnknown | K> => {
    const row = own(state, ctx, note);
    if (row === null) return refuse("note_unknown");
    const done = work(tx, row);
    if (!done.ok) return done;
    const [after] = runIn(tx, sql`SELECT * FROM ${NOTE} WHERE note = ${note}`);
    return accept({ note: noteOf(state, after ?? row) });
  });
}

export async function writeRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly text: string },
): Answer<{ readonly note: C.Note }, Refused | C.TextMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const text = verbatim(args.text, TEXT_MAX.note);
  if (text === null) return refuse("text_malformed");
  return state.transact(ctx, (tx) => {
    const [note, at] = [drawn(state.given.randomness), state.instant()];
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${NOTE} (note, author, text, at, changed_at) VALUES (${note}, ${ctx.caller}, ${text}, ${at}, ${at}) RETURNING *`,
    );
    if (row === undefined) throw new TypeError("understanding: a note just written is not held");
    return accept({ note: noteOf(state, row) });
  });
}

export async function reviseRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly note: string; readonly text: string; readonly was: string },
): Answer<{ readonly note: C.Note }, Refused | C.NoteUnknown | C.Moved | C.TextMalformed> {
  return onOwn<C.Moved | C.TextMalformed>(state, ctx, args.note, (tx, row) => {
    if (row.changed_at !== args.was) return refuse("moved");
    const text = verbatim(args.text, TEXT_MAX.note);
    if (text === null) return refuse("text_malformed");
    runIn(
      tx,
      sql`UPDATE ${NOTE} SET text = ${text}, changed_at = ${state.instantAfter(args.was)} WHERE note = ${args.note}`,
    );
    return accept(true);
  });
}

export async function deleteRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly note: string },
): Answer<{ readonly deleted: true }, Refused | C.NoteUnknown> {
  const done = onOwn<never>(state, ctx, args.note, (tx) => {
    for (const table of [NOTE_MADE, NOTE]) runIn(tx, sql`DELETE FROM ${table} WHERE note = ${args.note}`);
    return accept(true);
  });
  return done.ok ? accept({ deleted: true }) : done;
}

export async function becameRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly note: string; readonly made: string },
): Answer<{ readonly note: C.Note }, Refused | C.NoteUnknown | C.MadeUnknown> {
  return onOwn<C.MadeUnknown>(state, ctx, args.note, (tx) => {
    if (!new Eyes(state, ctx).held(args.made)) return refuse("made_unknown");
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${NOTE_MADE} (note, made, at) VALUES (${args.note}, ${args.made as Id<string>}, ${state.instant()})`,
    );
    return accept(true);
  });
}

export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly after: string | null; readonly limit: number },
): Answer<C.UnderstandingPage<C.Note>, "not_a_session" | C.PositionMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const list = ["notes", ctx.caller];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const rows = state.rows(
    sql`SELECT * FROM ${NOTE} WHERE author = ${ctx.caller} AND n < ${from.value ?? Number.MAX_SAFE_INTEGER} ORDER BY n DESC LIMIT ${most + 1}`,
  );
  const page = await pageOf(
    state,
    list,
    rows,
    most,
    ({ n }) => Number(n),
    (row) => noteOf(state, row),
  );
  return accept(page);
}

// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export function noteToShare(
  understanding: C.Understanding,
  ctx: CallContext,
  note: unknown,
): Judged<{ readonly text: string }, C.NoteUnknown> {
  const row = own(UnderstandingState.of(understanding), ctx, note);
  return row === null ? refuse("note_unknown") : accept({ text: String(row.text) });
}
