// A member's private notes. Every statement here names the author, who is the caller, so that a note is another's to
// nobody. No act is written of one, no feed tells of one, and what is deleted leaves nothing.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { askHoldOf, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type ArgsOf, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./declare.ts";
import { runIn, State, sessionRefused } from "./state.ts";
import { BECAME, NOTE } from "./tables.ts";
import { accept, limitOf, refuse, textJudged } from "./values.ts";

/** One of the caller's own notes, or `null`: the only way to one. */
// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
function noteFor(state: State, ctx: CallContext, asked: unknown): C.Note | null {
  if (typeof asked !== "string" || sessionRefused(ctx) !== null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${NOTE} WHERE note = ${asked} AND member = ${ctx.caller}`);
  return row === undefined ? null : noteIn(state, ctx, row);
}
/** What became of it is told as far as its author may still see that. */
const noteIn = (state: State, ctx: CallContext, row: Row): C.Note => ({
  note: String(row.note) as C.NoteId,
  text: String(row.words),
  at: String(row.at) as Instant,
  changedAt: String(row.changed_at) as Instant,
  became: state
    .rows(sql`SELECT made, at FROM ${BECAME} WHERE note = ${String(row.note)} ORDER BY at, made`)
    .map((one) => ({ made: String(one.made) as Id<string>, at: String(one.at) as Instant }))
    .filter(({ made }) => heldAndVisible(state.given.record, ctx, made).ok),
});
/** A note just written, as its author reads it. */
const rereadNote = (state: State, ctx: CallContext, note: string) => {
  const held = noteFor(state, ctx, note);
  if (held === null) throw new TypeError("understanding: a note just written is not its author's");
  return accept({ note: held });
};

export async function writeNoteRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.writeNote>) {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const text = textJudged(args.text, TEXT_MAX.note, "note");
  if (!text.ok) return text;
  const [note, at] = [state.drawn(), state.instant()];
  return state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${NOTE} (note, member, words, at, changed_at) VALUES (${note}, ${ctx.caller}, ${text.value}, ${at}, ${at})`,
    );
    return rereadNote(state, ctx, note);
  });
}

export async function reviseNoteRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.reviseNote>) {
  return state.transact(ctx, (tx) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const held = noteFor(state, ctx, args.note);
    if (held === null) return refuse("note_unknown");
    // canon:343836 — A write over a stale base is never silently applied
    if (held.changedAt !== args.was) return refuse("moved");
    const text = textJudged(args.text, TEXT_MAX.note, "note");
    if (!text.ok) return text;
    // The instant is what a later revision is judged by, so no two changes ever have the same.
    const at = instantAt(Math.max(state.given.clock.now(), Date.parse(held.changedAt) + 1), "millisecond");
    runIn(tx, sql`UPDATE ${NOTE} SET words = ${text.value}, changed_at = ${at} WHERE note = ${held.note}`);
    return rereadNote(state, ctx, held.note);
  });
}

/** Deletes a note, in the asking of it as its author's alone: where its author was told of a dispute, they say first
 *  whether it bears on that. Where no judge of locks is registered no hold is asked of a note, whatever is answered. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function deleteNoteRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.deleteNote>) {
  const judge = () => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const held = noteFor(state, ctx, args.note);
    return held === null ? refuse("note_unknown") : accept(held);
  };
  const first = judge();
  if (!first.ok) return first;
  const own = { member: ctx.caller, thing: first.value.note };
  return askHoldOf(state.given.store, { over: { form: "whole" }, own }, (hold, isJudged) =>
    state.transact(ctx, (tx) => {
      const held = judge();
      if (!held.ok) return held;
      if (isJudged && hold.stands !== false) return refuse("hold_unknown");
      const { note } = held.value;
      runIn(tx, sql`DELETE FROM ${BECAME} WHERE note = ${note}`);
      runIn(tx, sql`DELETE FROM ${NOTE} WHERE note = ${note}`);
      return accept({ deleted: true as const });
    }),
  );
}

export async function noteBecameRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.noteBecame>) {
  return state.transact(ctx, (tx) => {
    const refused = sessionRefused(ctx);
    if (refused !== null) return refuse(refused);
    const held = noteFor(state, ctx, args.note);
    if (held === null) return refuse("note_unknown");
    if (!heldAndVisible(state.given.record, ctx, args.made as Id<string>).ok) return refuse("made_unknown");
    runIn(
      tx,
      sql`INSERT INTO ${BECAME} (note, made, at) VALUES (${held.note}, ${args.made}, ${state.instant()}) ON CONFLICT (note, made) DO NOTHING`,
    );
    return rereadNote(state, ctx, held.note);
  });
}

export async function notesRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.notes>) {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const list = `notes/${ctx.caller}`;
  const after = state.placeAfter(list, args.after);
  if (!after.ok) return after;
  const limit = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  const from = after.value === null ? null : (JSON.parse(after.value) as [at: string, note: string]);
  const own = sql`SELECT * FROM ${NOTE} WHERE member = ${ctx.caller} ORDER BY at DESC, note DESC LIMIT ${limit + 1}`;
  const rows = state.rows(
    from === null
      ? own
      : sql`SELECT * FROM ${NOTE} WHERE member = ${ctx.caller} AND (at, note) < (${from[0]}, ${from[1]}) ORDER BY at DESC, note DESC LIMIT ${limit + 1}`,
  );
  const items = rows.slice(0, limit).map((row) => noteIn(state, ctx, row));
  const last = items.at(-1);
  const next =
    rows.length > limit && last !== undefined ? state.positionAt(list, JSON.stringify([last.at, last.note])) : null;
  return accept({ items, next });
}

/** A note's text, for the package that copies one into a project at its author's act. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
export const noteToShare: typeof C.noteToShare = (handle, ctx, note) => {
  const held = noteFor(State.of(handle), ctx, note);
  return held === null ? refuse("note_unknown") : accept({ text: held.text });
};
