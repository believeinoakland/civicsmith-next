// The numbers attempts and askings are given in the order they are made. The engine alone would give the number of a
// newest row that a purge cleared again in a copy put back, so the last given of each is kept.
import { type Statement, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { runIn } from "./state.ts";
import { ATTEMPT, ATTESTATION, LAST_NUMBER } from "./tables.ts";

/** The greatest number each table's rows hold, for one of which no last number is kept yet: a copy put back
 *  that carries none goes on from it, where the table's rows travel; the others begin anew there. */
const GREATEST: ReadonlyMap<TableDeclaration, Statement> = new Map([
  [ATTEMPT, sql`SELECT max(position) AS last FROM ${ATTEMPT}`],
  [ATTESTATION, sql`SELECT max(attestation) AS last FROM ${ATTESTATION}`],
]);

/** Takes the number a table's next row is given, which no other row of it is ever given. */
export function nextNumber(tx: Transaction, table: TableDeclaration): number {
  const name = String(table.name);
  const [given] = runIn(tx, sql`UPDATE ${LAST_NUMBER} SET last = last + 1 WHERE numbered = ${name} RETURNING last`);
  if (given !== undefined) return Number(given.last);
  const greatest = GREATEST.get(table);
  if (greatest === undefined) throw new TypeError(`fetch: the rows of ${name} are not numbered`);
  const first = Number(runIn(tx, greatest)[0]?.last ?? 0) + 1;
  runIn(tx, sql`INSERT INTO ${LAST_NUMBER} (numbered, last) VALUES (${name}, ${first})`);
  return first;
}
