// The numbers the rows of a table are given in the order they are made, by which it is read and by which others keep
// their place in it. The engine would give the number of a newest row that a purge cleared again in a copy put back,
// since only the rows held say there how far it had come; so the last number given of each is kept here.
import { type Statement, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { runIn } from "./state.ts";
import { ARRIVAL, CHANGED, DOCUMENT, FILE_GIVEN, GONE, LAST_NUMBER, REQUEST, REQUEST_ENDED } from "./tables.ts";

/** The greatest number each table's rows hold, for one of which no last number is kept yet: a copy put back
 *  that carries none goes on from it, where the table's rows travel; the others begin anew there. */
const GREATEST: ReadonlyMap<TableDeclaration, Statement> = new Map([
  [DOCUMENT, sql`SELECT max(seq) AS last FROM ${DOCUMENT}`],
  [ARRIVAL, sql`SELECT max(arrival) AS last FROM ${ARRIVAL}`],
  [CHANGED, sql`SELECT max(position) AS last FROM ${CHANGED}`],
  [FILE_GIVEN, sql`SELECT max(position) AS last FROM ${FILE_GIVEN}`],
  [REQUEST, sql`SELECT max(seq) AS last FROM ${REQUEST}`],
  [REQUEST_ENDED, sql`SELECT max(position) AS last FROM ${REQUEST_ENDED}`],
  [GONE, sql`SELECT max(position) AS last FROM ${GONE}`],
]);

/** Takes the number a table's next row is given, which no other row of it is ever given. */
export function nextNumber(tx: Transaction, table: TableDeclaration): number {
  const name = String(table.name);
  const [given] = runIn(tx, sql`UPDATE ${LAST_NUMBER} SET last = last + 1 WHERE numbered = ${name} RETURNING last`);
  if (given !== undefined) return Number(given.last);
  const greatest = GREATEST.get(table);
  if (greatest === undefined) throw new TypeError(`capture: the rows of ${name} are not numbered`);
  const first = Number(runIn(tx, greatest)[0]?.last ?? 0) + 1;
  runIn(tx, sql`INSERT INTO ${LAST_NUMBER} (numbered, last) VALUES (${name}, ${first})`);
  return first;
}

/** Tells the packages above that a document has changed in what a search tells of it, by no write to its bundle, or in who
 *  may see it. */
export function noteChanged(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${CHANGED} WHERE document = ${document}`);
  runIn(tx, sql`INSERT INTO ${CHANGED} (position, document) VALUES (${nextNumber(tx, CHANGED)}, ${document})`);
}
