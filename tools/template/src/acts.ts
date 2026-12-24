// The ops' work. An act judges, waits for whatever only waiting answers, and judges again inside its transaction, since
// anything may have changed meanwhile; then it writes, and arms the alarm where it made work for a consumer.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  allocateId,
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { openFor } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { NOTE_ID } from "./declare.ts";
import {
  actRefused,
  type Held,
  noteSeen,
  orderAfter,
  positionAt,
  projectRefused,
  runIn,
  type State,
  seen,
  seesDocument,
  shown,
} from "./state.ts";
import { NOTE, OPEN_ON, UNDER_HOLD, WORDS } from "./tables.ts";
import { accept, limitOf, lineOf, must, refuse } from "./values.ts";

const TEXT_MAX = 500;
const PAGE_MAX = 50;

// ---- reads ----

export async function noteRun(state: State, ctx: CallContext, args: { readonly note: string }) {
  const one = noteSeen(state, ctx, args.note);
  return one === null ? refuse("note_unknown") : accept(shown(one));
}

/** A page is filled past what the call may not see, so that its length tells nothing of that. One document has few
 *  notes; a list that may be long is read in batches until its page is full. */
export async function notesRun(
  state: State,
  ctx: CallContext,
  { document, ...page }: { readonly document: string; readonly after: string | null; readonly limit: number },
) {
  if (!seesDocument(state, ctx, document)) return refuse("document_unknown");
  const from = orderAfter(state, document, page.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const limit = limitOf(page.limit, PAGE_MAX);
  const found = state
    .rows(
      sql`SELECT a.*, w.words FROM ${NOTE} a LEFT JOIN ${WORDS} w ON w.note = a.note WHERE a.document = ${document} AND a.n < ${from.value} ORDER BY a.n DESC`,
    )
    .flatMap((row) => seen(state, ctx, row) ?? []);
  const items = found.slice(0, limit);
  const last = items.at(-1);
  const next = found.length > limit && last !== undefined ? positionAt(state, document, last.n) : null;
  return accept({ items: items.map(shown), next });
}

// ---- acts ----

/** Counts the open notes of a document anew, in the commit that changes one. */
const recount = (tx: Transaction, document: string): void => {
  runIn(tx, sql`DELETE FROM ${OPEN_ON} WHERE document = ${document}`);
  runIn(
    tx,
    sql`INSERT INTO ${OPEN_ON} (document, open) SELECT document, count(*) FROM ${NOTE} WHERE document = ${document} AND state = 'open' GROUP BY document`,
  );
};

export async function writeRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly project: string | null; readonly words: string },
) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx) ?? projectRefused(state, ctx, args.project);
    if (refused !== null) return refuse(refused);
    if (!seesDocument(state, ctx, args.document)) return refuse("document_unknown");
    const words = lineOf(args.words, TEXT_MAX);
    if (words === null) return refuse("text_malformed");
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const note: C.NoteId = must(allocateId(tx, NOTE_ID, year, null), "a note's id");
    runIn(
      tx,
      sql`INSERT INTO ${NOTE} (note, document, project, by_actor, at, state) VALUES (${note}, ${args.document}, ${args.project}, ${ctx.caller}, ${state.instant()}, 'open')`,
    );
    runIn(tx, sql`INSERT INTO ${WORDS} (note, document, words) VALUES (${note}, ${args.document}, ${words})`);
    recount(tx, args.document);
    return accept({ note });
  });
}

/** The note a member's act is on, still open, or why it can't be. What the caller may not see is told of first. */
function openNote(state: State, ctx: CallContext, note: string) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const one = noteSeen(state, ctx, note);
  if (one === null) return refuse("note_unknown");
  return one.state === "open" ? accept(one) : refuse("note_closed");
}
const close = (tx: Transaction, one: Held, as: "settled" | "asked", question: string | null): void => {
  runIn(tx, sql`UPDATE ${NOTE} SET state = ${as}, question = ${question} WHERE note = ${one.note}`);
  recount(tx, one.document);
};

export async function settleRun(
  state: State,
  ctx: CallContext,
  args: { readonly note: string; readonly reason: string },
) {
  return state.transact(ctx, (tx) => {
    const one = openNote(state, ctx, args.note);
    if (!one.ok) return one;
    if (state.use?.(one.value.note) === true) return refuse("note_stood_on");
    const reason = lineOf(args.reason, TEXT_MAX);
    if (reason === null) return refuse("text_malformed");
    runIn(tx, sql`UPDATE ${WORDS} SET reason = ${reason} WHERE note = ${one.value.note}`);
    close(tx, one.value, "settled", null);
    return accept({ note: one.value.note });
  });
}

/** A provider's write inside this package's transaction: its item takes the open `tx` and joins it, so that both land or
 *  neither does. Its refusal is returned as one of this package's own codes, which undoes everything. The provider must
 *  live in the same scope. Whatever of it has to be waited for (inquiry's `readyLegs`) is asked before the
 *  transaction, whose work awaits nothing. */
export async function askRun(state: State, ctx: CallContext, args: { readonly note: string; readonly words: string }) {
  return state.transact(ctx, (tx) => {
    const one = openNote(state, ctx, args.note);
    if (!one.ok) return one;
    const opened = openFor(state.given.opener, tx, ctx, {
      words: args.words,
      drafted: null,
      project: one.value.project as Id<string> | null,
      about: [],
      acknowledged: [],
      of: one.value.note,
      surfaced: null,
      legs: null,
      concludesItself: false,
    });
    if (!opened.ok) return refuse("question_refused");
    const { question } = opened.value;
    close(tx, one.value, "asked", question);
    return accept({ note: one.value.note, question });
  });
}

// ---- removing for good ----

/** Expunges a note's words, a tombstone in their place, and keeps that a hold stood or couldn't be told. */
export function removeWords(
  state: State,
  tx: Transaction,
  note: string,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) {
  const left = expunge(tx, WORDS, { note }, ground, by, hold);
  if (!left.ok) {
    const { code } = left;
    if (code === "nothing_to_expunge") return accept(true);
    if (code === "hold_in_place" || code === "hold_unknown" || code === "ground_incomplete") return refuse(code);
    throw new TypeError(`notes: an expunging was refused (${code})`);
  }
  if (hold.stands !== false)
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (note, by_actor, at, hold) VALUES (${note}, ${by}, ${state.instant()}, ${hold.stands === null ? "unknown" : "in_place"})`,
    );
  return accept(true);
}

export async function expungeRun(
  state: State,
  ctx: CallContext,
  args: { readonly note: string; readonly ground: ExpungeGround },
) {
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = noteSeen(state, ctx, args.note);
    return one === null ? refuse("note_unknown") : accept(one);
  };
  const first = judge();
  if (!first.ok) return first;
  // The hold is asked of the bundle the rows go with, or, for rows of none, of the whole store.
  const over = { form: "bundle", bundle: first.value.document as Id<string> } as const;
  return askHold(state.given.store, over, (hold) =>
    state.transact(ctx, (tx) => {
      const one = judge();
      if (!one.ok) return one;
      const removed = removeWords(state, tx, one.value.note, args.ground, ctx.caller, hold);
      return removed.ok ? accept({ note: one.value.note }) : removed;
    }),
  );
}
