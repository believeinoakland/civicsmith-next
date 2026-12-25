// What leaves the team locked, of captures: the words strangers sent with the documents a member may see; and what a
// part that was opened puts back.
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type LockedRow,
  type OwnerLocked,
  purgesSoFar,
  type Row,
  sql,
  type Transaction,
  tombstones,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { putNote } from "./arrivals.ts";
import { ARRIVAL_ID, INFORMATION_ID, PACKAGE_NAME } from "./declare.ts";
import { arrivalsSeen } from "./grade.ts";
import { runIn, State, seesDocument } from "./state.ts";
import { ARRIVAL, NOTE, NOTED } from "./tables.ts";
import { accept } from "./values.ts";

/** A note as a part holds it: the arrival it came with, that one's document, and its words. */
type Held = Readonly<Record<"arrival" | "document" | "words", string>>;
const COLUMNS = ["arrival", "document", "words"] as const;

/** The notes that the documents the call may see show it, each document's read as it is reached. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function* notesSeen(state: State, ctx: CallContext): Generator<Held> {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return;
  for (const { document: held } of state.rows(sql`SELECT DISTINCT document FROM ${NOTE} ORDER BY document`)) {
    const document = String(held);
    if (!seesDocument(state, ctx, document)) continue;
    const told = new Set<string>(arrivalsSeen(state, ctx, document).map(({ arrival }) => arrival));
    const notes = state.rows(
      sql`SELECT d.arrival, n.words FROM ${NOTED} AS d JOIN ${NOTE} AS n ON n.arrival = d.arrival WHERE d.document = ${document} ORDER BY d.arrival`,
    );
    for (const { arrival, words } of notes)
      if (told.has(String(arrival))) yield { arrival: String(arrival), document, words: String(words) };
  }
}

/** How many times notes were ever expunged, and how many purges changed the corpus: a purge of one document clears its
 *  notes, and leaves nothing that says so. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:0c6kn6 — Purge
function goneSoFar({ given: { store } }: State): number {
  let count = purgesSoFar(store);
  let page = tombstones(store, 0, 1000);
  while (page.tombstones.length > 0) {
    count += page.tombstones.filter(({ owner, table }) => owner === PACKAGE_NAME && table === NOTE.name).length;
    page = tombstones(store, page.next, 1000);
  }
  return count;
}

/** A row of a part, or `null` where it can't be read as one. */
function noteFrom({ table, row }: LockedRow): Held | null {
  const isRead =
    table === NOTE.name &&
    Object.keys(row).length === COLUMNS.length &&
    COLUMNS.every((column) => typeof row[column] === "string") &&
    parseId(ARRIVAL_ID, row.arrival).ok &&
    parseId(INFORMATION_ID, row.document).ok;
  return isRead ? (row as Row & Held) : null;
}

/** Whether that arrival of that document is here and has no words of a note. */
const isWithoutWords = (tx: Transaction, { arrival, document }: Held): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS found FROM ${ARRIVAL} AS a WHERE a.arrival = ${arrival} AND a.document = ${document} AND NOT EXISTS (SELECT 1 FROM ${NOTE} AS n WHERE n.arrival = a.arrival)`,
  ).length > 0;

/** Writes what a part holds beside the arrivals here, and answers how many of its rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function putBack(state: State, held: readonly LockedRow[]): number {
  const read = held.map(noteFrom).filter((note) => note !== null);
  state.transact(null, (tx) => {
    for (const note of read) if (isWithoutWords(tx, note)) putNote(tx, note.arrival, note.document, note.words);
    return accept(true);
  });
  return held.length - read.length;
}

export function captureLocked(capturing: C.Capturing): OwnerLocked<CallContext> {
  const state = State.of(capturing);
  return {
    owner: PACKAGE_NAME,
    seen: (call) => [...notesSeen(state, call)].map((row) => ({ table: NOTE.name, key: row.arrival, row })),
    seesAny: (call) => notesSeen(state, call).next().done !== true,
    expungings: () => goneSoFar(state),
    putBack: (held) => putBack(state, held),
  };
}
