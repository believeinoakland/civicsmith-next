// What is made again once a team's copy is put back: the words that names are found by, the rows that the same
// data is found by, and what is owed of the names that members stated.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { thingsHeld } from "./found.ts";
import { writeData } from "./measured.ts";
import { writeWords } from "./names.ts";
import { State } from "./state.ts";
import { holdsOf, owe } from "./stated.ts";
import { DATA_SAID, FOUND, NAME_WORDS, STATED, STATED_OWED } from "./tables.ts";
import { accept } from "./values.ts";

/** How many documents, or stated readings, one call takes, and after how many things named it takes no more. */
const TAKES = 200;
const THINGS = 20_000;

const change = (state: State, work: (tx: Transaction) => void): void =>
  void state.transact(null, (tx) => {
    work(tx);
    return accept(true);
  });

/** The words of what documents' readers found, from the document after one on. */
function rebuildFound(state: State, after: string): string | null {
  const rows = state.rows(
    sql`SELECT document, entered FROM ${FOUND} WHERE document > ${after} ORDER BY document LIMIT ${TAKES}`,
  );
  let things = 0;
  for (const row of rows) {
    const document = String(row.document);
    const named = [...thingsHeld(state, document, 0)].map(({ thing }) => ({ key: thing.key, label: thing.label }));
    change(state, (tx) => writeWords(tx, { document, entered: Number(row.entered), stated: "" }, named));
    things += named.length;
    if (things >= THINGS) return document;
  }
  return rows.length < TAKES ? null : String(rows.at(-1)?.document);
}
/** The words of the names that members stated, which are owed to `substrate/entities` anew, and the rows of the data they
 *  stated; of all but the readings withdrawn. */
function rebuildStated(state: State, after: number): number | null {
  const rows = state.rows(
    sql`SELECT n, stated, document, entered FROM ${STATED} WHERE n > ${after} AND of IN ('names', 'data') AND withdrawn_at IS NULL ORDER BY n LIMIT ${TAKES}`,
  );
  for (const row of rows) {
    const [stated, document] = [String(row.stated), String(row.document)];
    const content = holdsOf(state, stated);
    const of = { document, entered: Number(row.entered), stated };
    change(state, (tx) => {
      if (content.of === "data") writeData(tx, of, content.data);
      if (content.of !== "names") return;
      writeWords(tx, of, content.names);
      owe(state, tx, stated, document);
    });
  }
  return rows.length < TAKES ? null : Number(rows.at(-1)?.n);
}

export const interpretationRebuild: typeof C.interpretationRebuild = (interpreting) => {
  const state = State.of(interpreting);
  return {
    owner: PACKAGE_NAME,
    tables: [NAME_WORDS.name, DATA_SAID.name],
    inPart: [STATED_OWED.name],
    rebuild(after) {
      const [, of = "found", at = ""] = /^(found|stated) (.*)$/.exec(after ?? "") ?? [];
      if (of === "found") {
        const next = rebuildFound(state, at);
        return next === null ? "stated 0" : `found ${next}`;
      }
      const next = rebuildStated(state, Number(at));
      return next === null ? null : `stated ${next}`;
    },
  };
};
