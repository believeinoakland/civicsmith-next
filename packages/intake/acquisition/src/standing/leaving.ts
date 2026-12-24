// What leaves these tables: rows that no longer stand, a batch at a time; the text of a register's kept file; and all that
// is held of a document expunged.
import type { Id } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import { type Actor, expunge, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { clearSome } from "../body.ts";
import { documentRow, writeComplete, writeStands } from "../documents.ts";
import { putEnded } from "../endings.ts";
import { clearNames, contentRow, runsHeld } from "../names.ts";
import {
  disown,
  finish,
  goOn,
  type Held,
  isOurs,
  owe,
  putOff,
  type TaskKind,
  type Worker,
  type Workers,
} from "../queue.ts";
import { dropRequest, ladderRow } from "../requests.ts";
import { isRegister } from "../standing.ts";
import { runIn, State } from "../state.ts";
import {
  BESIDE,
  CONTENT,
  FOUND_BY,
  FOUND_WORD,
  GIVEN,
  GIVEN_BY,
  LADDER,
  LADDER_PART,
  LINE,
  LONG,
  NAME,
  PAGE,
  PART,
  PART_KIND,
  PART_REASON,
  PICTURE,
  PICTURE_TRY,
  READING,
  RESTS_ON,
  TABLES,
  TOLD,
  UNIT,
  UNREAD,
  WORK,
} from "../tables.ts";
import { type BodyOf, dropUnits, indexOf, searched } from "../units.ts";
import { accept, BATCH_UNITS, DAY, must, refuse } from "../values.ts";

/** Takes away a batch a transaction until none is left or the turn's time is over. `take` answers whether more is left,
 *  and `last` is done in the transaction that took the last of it. */
function inBatches(
  state: State,
  held: Held,
  until: number,
  take: (tx: Transaction) => boolean,
  last: (tx: Transaction) => void = () => undefined,
): void {
  for (;;) {
    const isMore = must(
      state.transact(null, (tx) => {
        if (!isOurs(state, held)) return accept(false);
        const more = take(tx);
        if (more && state.now() < until) return accept(true);
        if (!more) last(tx);
        if (more) goOn(state, tx, held);
        else finish(state, tx, held);
        return accept(false);
      }),
      "clearing",
    );
    if (!isMore) return;
  }
}
/** Nobody is told that rows could not be removed, and they may not stay: it is tried again after a day. */
const end: Worker["end"] = async (state, _ctx, held, code) => {
  state.transact(null, (tx) => {
    if (isOurs(state, held)) putOff(state, tx, held, instantAt(state.now() + DAY, "millisecond"), code);
    return accept(true);
  });
};

/** Removes a batch of what `about` names, and answers whether more is left. What stands, or is being landed, stays. */
function clearBatch(state: State, tx: Transaction, { document, about }: Held): boolean {
  const [what, body, run] = about.split(":");
  const of = { document, body: Number(body) } as BodyOf;
  if (what === "names") {
    const stands = contentRow(state, of)?.run === Number(run);
    return !stands && clearNames(state, tx, of, Number(run), BATCH_UNITS);
  }
  if (documentRow(state, document)?.body === of.body || ladderRow(state, document)?.body === of.body) return false;
  const [held] = runsHeld(state, of);
  if (held !== undefined) {
    clearNames(state, tx, of, held, BATCH_UNITS);
    return true;
  }
  return clearSome(state, tx, of, BATCH_UNITS);
}

const HELD_OF_TEXT = [
  ...[READING, PAGE, UNREAD, BESIDE, LINE, PICTURE, PICTURE_TRY, CONTENT, NAME, RESTS_ON],
  ...[LADDER, LADDER_PART, PART, PART_KIND, PART_REASON, TOLD],
];
/** Has nothing go on with a register's kept file, and its text searched and read no more: from here it stands as one of
 *  which nothing was read. What members stated of it is theirs, and stays. */
function giveUp(state: State, tx: Transaction, document: Id<string>): void {
  const row = documentRow(state, document);
  if (row === null) return;
  searched(state, tx, document, null);
  if (row.reading !== null) {
    putEnded(state, tx, { document, reading: null, before: row.reading, at: state.instant() });
    // Once: whoever tells the holders may itself find a register's file, and owe this again.
    if (state.row(sql`SELECT 1 FROM ${GIVEN} WHERE document = ${document} AND state <> 'gone' LIMIT 1`) !== null)
      owe(state, tx, { document, kind: "stale" });
  }
  writeStands(tx, document, { state: "waiting", reading: null, body: null });
  writeComplete(tx, document, null);
  dropRequest(tx, document);
  const owed = state.rows(sql`SELECT kind, about FROM ${WORK} WHERE document = ${document}`);
  for (const { kind, about } of owed)
    if (kind !== "leaving" && kind !== "stated" && kind !== "stale")
      disown(state, tx, document, String(kind) as TaskKind, String(about));
  runIn(tx, sql`DELETE FROM ${GIVEN_BY} WHERE document = ${document} AND substr(giver, 1, 5) = 'part:'`);
}
function takeText(state: State, tx: Transaction, document: Id<string>): boolean {
  const units = state.rows(sql`SELECT unit FROM ${UNIT} WHERE document = ${document} LIMIT ${BATCH_UNITS}`);
  dropUnits(
    state,
    tx,
    document,
    units.map(({ unit }) => Number(unit) as C.UnitNumber),
  );
  if (units.length === BATCH_UNITS) return true;
  runIn(
    tx,
    sql`DELETE FROM ${FOUND_WORD} WHERE document = ${document} AND n IN (SELECT n FROM ${FOUND_BY} WHERE document = ${document} AND source = 'read')`,
  );
  runIn(tx, sql`DELETE FROM ${FOUND_BY} WHERE document = ${document} AND source = 'read'`);
  runIn(tx, sql`DELETE FROM ${LONG} WHERE document = ${document} AND substr(owner, 1, 7) <> 'stated:'`);
  for (const table of HELD_OF_TEXT) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
  return false;
}

/** `clearing`: rows of a body or of names that no longer stand, a batch a turn. `leaving`: the text of a register's kept
 *  file leaves the index and these tables, with its request and its ladder. Neither lands anything, so neither asks for
 *  use. */
export const standingWorkers: Pick<Workers, "clearing" | "leaving"> = {
  clearing: {
    turn: async (state, _ctx, held, until) => inBatches(state, held, until, (tx) => clearBatch(state, tx, held)),
    end,
  },
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  leaving: {
    turn: async (state, _ctx, held, until) => {
      const { document } = held;
      const row = documentRow(state, document);
      // Once begun it ends, whatever the document has proved to be since: a text half gone is no text.
      const goes = isRegister(state, document) || row?.state === "waiting";
      inBatches(
        state,
        held,
        until,
        (tx) => {
          if (!goes) return false;
          giveUp(state, tx, document);
          return takeText(state, tx, document);
        },
        (tx) => {
          if (row?.state === "waiting" && !isRegister(state, document)) owe(state, tx, { document, kind: "first" });
        },
      );
    },
    end,
  },
};

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const forgetText: typeof C.forgetText = (acquiring, open, document, ground, by: Actor, hold) => {
  const state = State.of(acquiring);
  const tx = joinTransaction(open, state.given.store);
  const units = state
    .rows(sql`SELECT unit FROM ${UNIT} WHERE document = ${document}`)
    .map(({ unit }) => Number(unit) as C.UnitNumber);
  for (let from = 0; from < units.length; from += BATCH_UNITS)
    indexOf(state).drop(tx, document, units.slice(from, from + BATCH_UNITS));
  state.index?.current(tx, document, null);
  for (const table of TABLES) {
    if (table.bundleColumn !== "document") continue;
    const done = expunge(tx, table, { document }, ground, by, hold);
    if (done.ok || done.code === "nothing_to_expunge") continue;
    if (done.code === "ground_incomplete") return refuse(done.code);
    must(done, `expunging of ${table.name}`);
  }
  return accept(true);
};
