// What is done over the package's own tables once a team's copy is put back: what is derived is emptied and marked due,
// the counts go on from the highest number that travelled, and every file held is told of again. It reads no file,
// judges none and arms no alarm: the consumers do the rest.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { markDue } from "./derive.ts";
import { giveFile } from "./feed.ts";
import { enterHeld } from "./keep.ts";
import { PACKAGE_NAME } from "./names.ts";
import { partName, partSince } from "./plan.ts";
import { rowOf, runIn } from "./rows.ts";
import { arrivalRows } from "./sight.ts";
import { State } from "./state.ts";
import {
  ACCOUNT,
  ACT,
  ARRIVAL,
  CANDIDATE,
  CHANGED,
  DOCUMENT,
  type DocRow,
  FILE,
  FILE_GIVEN,
  FOLDER,
  GONE,
  LAST_NUMBER,
  type Numbered,
  PART,
  REDACTION,
  SWEEP,
  TABLES,
  VERDICT,
} from "./tables.ts";
import { accept } from "./values.ts";

const DERIVED = TABLES.filter((table) => table.derivedFrom.length > 0);
/** The most documents one call takes, each with its page's parts. */
const BATCH = 20;

/** Sets each count to at least the highest number that a row in the copy holds: the pages of an export are read at
 *  different moments, so the count that travelled may stand behind them. */
function countOn(tx: Transaction): void {
  const highest: readonly (readonly [Numbered, ReturnType<typeof sql>])[] = [
    ["document", sql`SELECT MAX(n) AS n FROM ${DOCUMENT}`],
    ["arrival", sql`SELECT MAX(n) AS n FROM ${ARRIVAL}`],
    ["act", sql`SELECT MAX(n) AS n FROM ${ACT}`],
    ["account", sql`SELECT MAX(n) AS n FROM ${ACCOUNT}`],
    ["verdict", sql`SELECT MAX(n) AS n FROM ${VERDICT}`],
    ["folder", sql`SELECT MAX(folder) AS n FROM ${FOLDER}`],
    ["candidate", sql`SELECT MAX(n) AS n FROM ${CANDIDATE}`],
    ["redaction", sql`SELECT MAX(n) AS n FROM ${REDACTION}`],
    ["gone", sql`SELECT MAX(position) AS n FROM ${GONE}`],
    ["changed", sql`SELECT MAX(position) AS n FROM ${CHANGED}`],
  ];
  for (const [name, statement] of highest) {
    const n = Number(runIn(tx, statement)[0]?.n ?? 0);
    // A count is made by the first row that needs it.
    if (n > 0)
      runIn(
        tx,
        sql`INSERT INTO ${LAST_NUMBER} (name, n) VALUES (${name}, ${n}) ON CONFLICT (name) DO UPDATE SET n = MAX(n, excluded.n)`,
      );
  }
}
/** Tells of each file of a document again, as it was told of when it came; one the feed has already stays as it is. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
function giveAgain(tx: Transaction, state: State, row: DocRow): void {
  const { document } = row;
  const give = (given: Omit<Parameters<typeof giveFile>[2], "document">) => {
    enterHeld(tx, state, given.capture, given.bytes);
    giveFile(tx, state, { document, ...given });
  };
  if (row.capture !== null) {
    const came = arrivalRows(state, document)[0]?.came;
    give({
      is: "document",
      capture: row.capture,
      bytes: row.bytes ?? 0,
      name: row.name,
      mediaType: row.media_type,
      fetched: came === "fetched" || came === "with_page",
      at: row.entered,
    });
  }
  const parts = state.rows(
    sql`SELECT * FROM ${PART} WHERE document = ${document} AND capture IS NOT NULL ORDER BY seq`,
  );
  for (const part of parts.map((one) => rowOf(PART, one)))
    give({
      is: "part",
      capture: part.capture as Sha256Hex,
      bytes: part.bytes ?? 0,
      name: partName(part),
      mediaType: part.media_type,
      fetched: true,
      at: partSince(part) ?? row.entered,
    });
  const copies = state.rows(
    sql`SELECT * FROM ${REDACTION} WHERE document = ${document} AND copy IS NOT NULL ORDER BY n`,
  );
  for (const one of copies.map((copy) => rowOf(REDACTION, copy)))
    give({
      is: "waiting_copy",
      capture: one.copy as Sha256Hex,
      bytes: one.bytes ?? 0,
      name: null,
      mediaType: one.media_type,
      fetched: false,
      at: one.at,
    });
}

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const captureRebuild: typeof C.captureRebuild = (capturing) => {
  const state = State.of(capturing);
  return {
    owner: PACKAGE_NAME,
    tables: DERIVED.map((table) => table.name),
    inPart: [FILE_GIVEN, SWEEP, FILE].map((table) => table.name),
    /** A position is the number of the last document done; the start comes first by itself. */
    rebuild(after) {
      const last = after === null ? 0 : Number(after);
      if (!Number.isSafeInteger(last) || last < 0) throw new RangeError("capture: the rebuild gave no such position");
      if (after === null) {
        state.transact(null, (tx) => {
          for (const table of DERIVED) runIn(tx, sql`DELETE FROM ${table}`);
          countOn(tx);
          return accept(true);
        });
        return "0";
      }
      const rows = state
        .rows(sql`SELECT * FROM ${DOCUMENT} WHERE n > ${last} ORDER BY n LIMIT ${BATCH}`)
        .map((row) => rowOf(DOCUMENT, row));
      state.transact(null, (tx) => {
        for (const row of rows) {
          giveAgain(tx, state, row);
          markDue(tx, state, row.document);
        }
        return accept(true);
      });
      return rows.length < BATCH ? null : String(rows.at(-1)?.n);
    },
  };
};
