// A run as it is told of from above: that an answer began, that it ended, and what of it is to be forgotten. Each joins
// the caller's transaction, and waits for nothing.
import type { Id, Refused } from "@civicsmith/kernel-grammar";
import {
  expunge,
  type GroundIncomplete,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, State, textOrNull } from "./state.ts";
import { ANSWER, PLACE, SENT, SHOWN, TRIED, WORDS } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** Ends whatever a run has open. */
const end = (tx: Transaction, run: string): void => {
  runIn(tx, sql`DELETE FROM ${SHOWN} WHERE run = ${run}`);
  runIn(tx, sql`DELETE FROM ${SENT} WHERE run = ${run}`);
  runIn(tx, sql`UPDATE ${ANSWER} SET is_open = 0 WHERE run = ${run}`);
};
export const beginRunWeb: typeof C.beginRunWeb = (web, open, { run, answer, member, over }) => {
  const tx = State.of(web).join(open);
  const isKnown = runIn(tx, sql`SELECT 1 FROM ${ANSWER} WHERE run = ${run} AND answer = ${answer}`).length > 0;
  if (isKnown) return;
  end(tx, run);
  runIn(
    tx,
    sql`INSERT INTO ${ANSWER} (run, answer, member, over, is_open) VALUES (${run}, ${answer}, ${member}, ${over}, 1)`,
  );
};
export const endRunWeb: typeof C.endRunWeb = (web, open, run) => end(State.of(web).join(open), run);

type Kept = Refused<GroundIncomplete | HoldInPlace | HoldUnknown>;
/** Expunges, a tombstone in their place, those rows of a key that the hold's answer covers: all, where it was asked of
 *  the whole store, else those that belong to what it was asked of. Answers why they are kept, or `null`. Every table is
 *  asked with one ground and one answer, so the first refusal comes before anything went. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function remove(
  tx: Transaction,
  table: TableDeclaration,
  key: Row,
  { ground, by, hold }: C.ExpungingWith,
): Kept | null {
  const { over } = hold;
  const column = table.bundleColumn;
  if (column === null) throw new TypeError("run-web: a table whose rows are expunged says what they belong to");
  const covered = over.form === "whole" || key[column] === undefined || key[column] === over.bundle;
  if (!covered) return null;
  const gone = expunge(tx, table, over.form === "whole" ? key : { ...key, [column]: over.bundle }, ground, by, hold);
  if (gone.ok || gone.code === "nothing_to_expunge") return null;
  if (gone.code === "table_unreachable" || gone.code === "row_malformed")
    throw new TypeError(`run-web: an expunging was refused (${gone.code})`);
  return refuse(gone.code);
}
/** What the hold must still be asked of, by what the rows left belong to. */
const leftOf = (rows: readonly Row[]): C.WebForgotten => ({
  left: rows.map(({ belongs }) => {
    const bundle = textOrNull(belongs) as Id<string> | null;
    return bundle === null ? { form: "whole" } : { form: "bundle", bundle };
  }),
});

/** Has the words of whatever search of a run's, or of one answer of it, was made before now answered to nobody, and
 *  those told later dropped. */
function stopWords(state: State, tx: Transaction, run: string, answer: number | null): void {
  runIn(
    tx,
    sql`UPDATE ${ANSWER} SET words_gone = ${state.instant()} WHERE run = ${run} AND answer = ifnull(${answer}, answer)`,
  );
  runIn(tx, sql`UPDATE ${WORDS} SET is_withheld = 1 WHERE run = ${run} AND answer = ifnull(${answer}, answer)`);
}

export const forgetRunWeb: typeof C.forgetRunWeb = (web, open, { run, answer }, expunging) => {
  const state = State.of(web);
  const tx = state.join(open);
  if (expunging === null) {
    stopWords(state, tx, run, answer);
    runIn(tx, sql`DELETE FROM ${WORDS} WHERE run = ${run} AND answer = ifnull(${answer}, answer)`);
    return accept(leftOf([]));
  }
  for (const table of [WORDS, TRIED, PLACE]) {
    const kept = remove(tx, table, answer === null ? { run } : { run, answer }, expunging);
    if (kept !== null) return kept;
  }
  stopWords(state, tx, run, answer);
  return accept(
    leftOf(
      runIn(
        tx,
        sql`SELECT over AS belongs FROM ${WORDS} WHERE run = ${run} AND answer = ifnull(${answer}, answer) UNION SELECT belongs FROM ${TRIED} WHERE run = ${run} AND answer = ifnull(${answer}, answer) UNION SELECT document FROM ${PLACE} WHERE run = ${run} AND answer = ifnull(${answer}, answer)`,
      ),
    ),
  );
};
export const forgetWebOf: typeof C.forgetWebOf = (web, open, document, expunging, runs) => {
  const state = State.of(web);
  const tx = state.join(open);
  const each = [...new Set(runs)];
  const keys: readonly (readonly [TableDeclaration, Row])[] = [
    [SHOWN, { document }],
    [TRIED, { belongs: document }],
    [PLACE, { document }],
    ...each.map((run) => [WORDS, { run }] as const),
  ];
  for (const [table, key] of keys) {
    const kept = remove(tx, table, key, expunging);
    if (kept !== null) return kept;
  }
  for (const run of each) stopWords(state, tx, run, null);
  return accept(
    leftOf(
      runIn(
        tx,
        sql`SELECT document AS belongs FROM ${SHOWN} WHERE document = ${document} UNION SELECT belongs FROM ${TRIED} WHERE belongs = ${document} UNION SELECT document FROM ${PLACE} WHERE document = ${document} UNION SELECT over FROM ${WORDS} WHERE run IN (SELECT value FROM json_each(${JSON.stringify(each)}))`,
      ),
    ),
  );
};
