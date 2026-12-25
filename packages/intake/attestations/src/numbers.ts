// The numbers askings are given in the order they are made. The engine alone would give the number of a newest row that a
// purge cleared again in a copy put back, so the last given is kept.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn } from "./state.ts";
import { ATTESTATION, LAST_NUMBER } from "./tables.ts";

const NUMBERED = String(ATTESTATION.name);

/** Takes the number the next asking is given, which no other is ever given. */
export function nextAsking(tx: Transaction): number {
  const [given] = runIn(tx, sql`UPDATE ${LAST_NUMBER} SET last = last + 1 WHERE numbered = ${NUMBERED} RETURNING last`);
  if (given !== undefined) return Number(given.last);
  // A copy put back that carries no last number goes on after the greatest its rows hold.
  const [greatest] = runIn(tx, sql`SELECT max(attestation) AS last FROM ${ATTESTATION}`);
  const first = Number(greatest?.last ?? 0) + 1;
  runIn(tx, sql`INSERT INTO ${LAST_NUMBER} (numbered, last) VALUES (${NUMBERED}, ${first})`);
  return first;
}
