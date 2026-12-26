// The stand-in of a table: the name by which whoever keeps something said of the table names it, from the time it is
// first held, and which takes its key's place here once it is expunged, since the key is a digest of its cells. It is a
// digest under a secret of the team's copy, so that nobody who tries what the cells may have been can tell by it.
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Column, Datasets, TableKey } from "../contract.ts";
import { text } from "./shapes.ts";
import { DatasetsState, runIn } from "./state.ts";
import { DATA_TABLE, STAND_IN_KEY } from "./tables.ts";

const secretHeld = (state: DatasetsState): string | null => {
  const [row] = state.rows(sql`SELECT secret FROM ${STAND_IN_KEY}`);
  return row === undefined ? null : text(row.secret);
};

/** The secret, drawn in the transaction where none is held. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function secretIn(state: DatasetsState, tx: Transaction): string {
  const held = secretHeld(state);
  if (held !== null) return held;
  const bytes = new Uint8Array(32);
  state.randomness.fill(bytes);
  const secret = sha256(bytes);
  runIn(tx, sql`INSERT INTO ${STAND_IN_KEY} (one, secret) VALUES (1, ${secret})`);
  return secret;
}

/** The secret, drawn in a transaction of its own where none is held. */
export const secretOf = (state: DatasetsState, ctx: CallContext): string =>
  secretHeld(state) ?? state.write(ctx, (tx) => secretIn(state, tx));

/** A digest of what is given under the secret; `of` says of what kind it is, so that none is taken for another's. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const keyedDigest = (secret: string, of: "table" | "binding" | "ingest", what: JsonValue): Sha256Hex =>
  sha256(canonicalJson([secret, of, what]));

/** The stand-in of the table held under a key, or `null` where none is. The number of its first declaration is part of
 *  it, so a table that comes in again once it was expunged has another. */
export function standInOf(state: DatasetsState, key: string): TableKey | null {
  const [first] = state.rows(sql`SELECT seq, stand_in FROM ${DATA_TABLE} WHERE key = ${key} ORDER BY seq LIMIT 1`);
  if (first === undefined) return null;
  if (first.stand_in !== null) return text(first.stand_in) as TableKey;
  const secret = secretHeld(state);
  return secret === null ? null : keyedDigest(secret, "table", [key, Number(first.seq)]);
}

/** Keeps the stand-in of a table with every declaration of it that has none, in the transaction that declares it or lets
 *  go of it, and answers it. */
export function holdStandIn(state: DatasetsState, tx: Transaction, key: string): TableKey {
  secretIn(state, tx);
  const standIn = standInOf(state, key);
  if (standIn === null) throw new TypeError("datasets: a table that is let go of is not held");
  runIn(tx, sql`UPDATE ${DATA_TABLE} SET stand_in = ${standIn} WHERE key = ${key} AND stand_in IS NULL`);
  return standIn;
}

/** The columns as a table's canonical bytes have them: each crosswalk's table by its stand-in, since the key of the table
 *  read through it stays once that crosswalk is expunged. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const throughStandIns = (state: DatasetsState, cols: readonly Column[]): readonly Column[] =>
  cols.map((column) => {
    const { resolves } = column;
    if (resolves === null || !("crosswalk" in resolves)) return column;
    return { ...column, resolves: { crosswalk: standInOf(state, resolves.crosswalk) ?? resolves.crosswalk } };
  });

export const tableStandIn = (datasets: Datasets, table: TableKey): TableKey | null =>
  standInOf(DatasetsState.of(datasets).serve(), table);
