// What keeps this package's rows from telling of a document once that is expunged: no digest stands in them as it is.
// Each is kept so that only the secret of its prepared case reads it, and is read back by the same.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { VEIL } from "./tables.ts";

/** Where a value stands, so that one digest reads otherwise in each place. */
type Place = "text" | "pinned" | "withheld";
/** A value with every digest in it covered; the same again uncovers it. A digest stays as long as it was and stays
 *  where it was, so the rest of the value reads as before. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function veiled(secret: string, place: Place, value: string): string {
  let nth = 0;
  return value.replace(/[0-9a-f]{64}/g, (digest) => {
    const veil = sha256(`${secret}\n${place}\n${nth++}`);
    return (BigInt(`0x${digest}`) ^ BigInt(`0x${veil}`)).toString(16).padStart(64, "0");
  });
}

/** Draws the secret of a case that is being recorded, and keeps it in the same commit. Each case has its own and none
 *  is ever drawn again: a case whose secret is gone reads as one of which that can't be told, and never as another. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function drawSecret(state: State, tx: Transaction, project: string, preparation: string): Sha256Hex {
  const bytes = new Uint8Array(32);
  state.given.randomness.fill(bytes);
  const secret = sha256(bytes);
  runIn(tx, sql`INSERT INTO ${VEIL} (project, preparation, secret) VALUES (${project}, ${preparation}, ${secret})`);
  return secret;
}
export function secretOf(state: State, project: string, preparation: string): string | null {
  const [row] = state.rows(
    project,
    sql`SELECT secret FROM ${VEIL} WHERE project = ${project} AND preparation = ${preparation}`,
  );
  return row === undefined ? null : String(row.secret);
}
