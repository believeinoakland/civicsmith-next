// The files that are made of captured ones, in this package's own space of them (`state.ts`, table 4): each is noted
// before it is put there, and removed once no page's copy is it.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { deleteFile, putFile, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import { CLAIM, later } from "./making.ts";
import { runIn, type State } from "./state.ts";
import { COMPANION, DERIVED_FILE } from "./tables.ts";
import { accept, must } from "./values.ts";

/** How many files one run removes at most. */
const BATCH = 50;
/** More than any copy of a page takes: a range is cut at the file's end. */
const WHOLE = 2 ** 31;

/** Puts a file in the store, noted there first; `false` where that can't be done now. */
export async function putDerived(state: State, digest: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const now = state.instant();
  const noted = state.transact(null, (tx) => {
    const [row] = runIn(tx, sql`SELECT state, until FROM ${DERIVED_FILE} WHERE digest = ${digest}`);
    // Whoever removes it now would remove what is put there meanwhile.
    if (row?.state === "removing" && String(row.until) > now) return accept(false);
    runIn(
      tx,
      sql`INSERT INTO ${DERIVED_FILE} (digest, state, until) VALUES (${digest}, 'noted', ${later(now, CLAIM)}) ON CONFLICT (digest) DO UPDATE SET state = 'noted', until = excluded.until`,
    );
    return accept(true);
  });
  if (!noted.value) return false;
  const put = await putFile(state.given.derived, digest, bytes);
  if (!put.ok && put.code === "digest_mismatch") throw new TypeError("review: a file isn't its own digest's");
  return put.ok;
}
/** Once a page's copy is the file, no run is about to name it: from then on it goes as soon as nothing does. */
export const isNamed = (state: State, tx: Transaction, digest: string): void =>
  void runIn(tx, sql`UPDATE ${DERIVED_FILE} SET until = ${state.instant()} WHERE digest = ${digest}`);
export const readDerived = (state: State, digest: string) =>
  readFile(state.given.derived, digest as Sha256Hex, { offset: 0, length: WHOLE });

/** The instant from which a file that nothing names may go, `null` where there is none. */
export function filesWait(state: State): string | null {
  const [row] = state.rows(
    sql`SELECT min(until) AS until FROM ${DERIVED_FILE} WHERE digest NOT IN (SELECT digest FROM ${COMPANION})`,
  );
  return row?.until == null ? null : String(row.until);
}
/** Removes the files that no page's copy is, each under a claim, and its note last. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function clearFiles(state: State): Promise<boolean> {
  const now = state.instant();
  const until = later(now, CLAIM);
  const { value: digests } = state.transact(null, (tx) =>
    accept(
      runIn(
        tx,
        sql`UPDATE ${DERIVED_FILE} SET state = 'removing', until = ${until} WHERE digest IN (SELECT digest FROM ${DERIVED_FILE} WHERE digest NOT IN (SELECT digest FROM ${COMPANION}) AND until <= ${now} LIMIT ${BATCH}) RETURNING digest`,
      ).map((row) => String(row.digest)),
    ),
  );
  for (const digest of digests) {
    const gone = await deleteFile(state.given.derived, digest as Sha256Hex);
    if (!gone.ok && gone.code === "files_unavailable") continue;
    must(gone, "the removal of a derived file");
    state.transact(null, (tx) => {
      runIn(tx, sql`DELETE FROM ${DERIVED_FILE} WHERE digest = ${digest} AND state = 'removing' AND until = ${until}`);
      return accept(true);
    });
  }
  return digests.length > 0;
}
