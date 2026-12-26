// A run as it is told of from above: that an answer began, that it ended, and what of it is to be forgotten. Each joins
// the caller's transaction, and waits for nothing.
import { expunge, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, State } from "./state.ts";
import { ANSWER, PLACE, SENT, SHOWN, TRIED, WORDS } from "./tables.ts";

/** Ends whatever a run has open. */
const end = (tx: Transaction, run: string): void => {
  runIn(tx, sql`DELETE FROM ${SHOWN} WHERE run = ${run}`);
  runIn(tx, sql`DELETE FROM ${SENT} WHERE run = ${run}`);
  runIn(tx, sql`UPDATE ${ANSWER} SET is_open = 0 WHERE run = ${run}`);
};
export const beginRunWeb: typeof C.beginRunWeb = (web, open, { run, answer, member }) => {
  const tx = State.of(web).join(open);
  const isKnown = runIn(tx, sql`SELECT 1 FROM ${ANSWER} WHERE run = ${run} AND answer = ${answer}`).length > 0;
  if (isKnown) return;
  end(tx, run);
  runIn(
    tx,
    sql`INSERT INTO ${ANSWER} (run, answer, member, is_open, varied) VALUES (${run}, ${answer}, ${member}, 1, 0)`,
  );
};
export const endRunWeb: typeof C.endRunWeb = (web, open, run) => end(State.of(web).join(open), run);

/** Expunges rows, a tombstone in their place. Whoever expunges judged the ground and asked the hold of its own rows
 *  first, so a refusal here is a defect of the act's, and undoes it. */
function remove(tx: Transaction, table: TableDeclaration, key: Row, { ground, by, hold }: C.ExpungingWith): void {
  const left = expunge(tx, table, key, ground, by, hold);
  if (!left.ok && left.code !== "nothing_to_expunge")
    throw new TypeError(`run-web: an expunging was refused (${left.code})`);
}

/** Has the words of whatever search of a run's, or of one answer of it, was made before now, and is told later, dropped. */
const stopWords = (state: State, tx: Transaction, run: string, answer: number | null): void =>
  void runIn(
    tx,
    sql`UPDATE ${ANSWER} SET words_gone = ${state.instant()} WHERE run = ${run} AND answer = ifnull(${answer}, answer)`,
  );

export const forgetRunWeb: typeof C.forgetRunWeb = (web, open, { run, answer }, expunging) => {
  const state = State.of(web);
  const tx = state.join(open);
  stopWords(state, tx, run, answer);
  if (expunging === null) {
    runIn(tx, sql`DELETE FROM ${WORDS} WHERE run = ${run} AND answer = ifnull(${answer}, answer)`);
    return;
  }
  for (const table of [WORDS, TRIED, PLACE]) remove(tx, table, answer === null ? { run } : { run, answer }, expunging);
};
export const forgetWebOf: typeof C.forgetWebOf = (web, open, document, expunging, runs) => {
  const state = State.of(web);
  const tx = state.join(open);
  for (const table of [SHOWN, TRIED, PLACE]) remove(tx, table, { document }, expunging);
  for (const run of new Set(runs)) {
    stopWords(state, tx, run, null);
    remove(tx, WORDS, { run }, expunging);
  }
};
