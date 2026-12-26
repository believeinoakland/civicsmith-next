// The marks of the acts that files come by. A file is put before any row names it, so a mark keeps it from removal: for a
// while as it is put, and then until its act lets it go. By what a kept file carries, the expunging of a document finds
// each file that holds a copy or a text of it.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { FileWanted } from "../contract.ts";
import { isNamed, mayDrop } from "./files.ts";
import { bearing, goneAfter, lastGone } from "./gone.ts";
import { CLAIM_MS } from "./limits.ts";
import { type HeldState, runIn } from "./state.ts";
import { CARRIED, MARK } from "./tables.ts";
import { numberOrNull, textOrNull, written } from "./values.ts";

// ---- as a file is put ----

/** Marks a file as being put for an act. One taken up again was begun when its mark says; and where that mark is over,
 *  before anything that is known to have been expunged. One kept, of which nobody said what it holds, may hold what was
 *  expunged since it first came. */
export function beginMark(state: HeldState, tx: Transaction, act: string, sha: string, isResumed: boolean): void {
  const after = lastGone(state);
  runIn(
    tx,
    sql`INSERT INTO ${MARK} (act, sha, after, until, held, bytes, crc, holds, gone) VALUES (${act}, ${sha}, ${isResumed ? 0 : after}, ${state.now() + CLAIM_MS}, 0, 0, 0, NULL, 0)
      ON CONFLICT (act, sha) DO UPDATE SET gone = 0,
        after = CASE WHEN gone = 0 AND (${isResumed ? 1 : 0} = 1 OR until IS NULL) THEN after ELSE excluded.after END,
        until = CASE WHEN gone = 0 AND until IS NULL THEN NULL ELSE excluded.until END`,
  );
}
/** Keeps how much of a file is put, and so for how long yet its mark stands without being kept. */
export function putSoFar(
  state: HeldState,
  act: string,
  sha: string,
  { bytes, crc, isWhole }: { readonly bytes: number; readonly crc: number | null; readonly isWhole: boolean },
): void {
  const held = isWhole ? 1 : 0;
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`UPDATE ${MARK} SET bytes = ${bytes}, crc = ${crc}, held = ${held}, until = CASE WHEN until IS NULL THEN NULL ELSE ${state.now() + CLAIM_MS} END WHERE act = ${act} AND sha = ${sha} AND held <= ${held}`,
    ),
  );
}
/** The checksum of so much of a file being put, `null` where it was not kept. */
export const crcSoFar = (state: HeldState, act: string, sha: string, bytes: number): number | null =>
  numberOrNull(
    state.row(sql`SELECT crc FROM ${MARK} WHERE act = ${act} AND sha = ${sha} AND held = 0 AND bytes = ${bytes}`)?.crc,
  );

/** Whether a mark keeps a file from removal now. */
export const isStanding = (state: HeldState, sha: string): boolean =>
  state.has(
    sql`SELECT 1 AS stands FROM ${MARK} WHERE sha = ${sha} AND gone = 0 AND (until IS NULL OR until > ${state.now()})`,
  );

// ---- until it is let go ----

type Carries = readonly Pick<FileWanted, "path" | "sha256">[];
type ToKeep = { readonly sha256: Sha256Hex } & (
  | { readonly path: string }
  | { readonly path: null; readonly carries: Carries | null }
);
/** What a file is known to carry, by the digests of the documents in it: `null` while nobody looked. */
const digestsIn = (file: ToKeep): readonly string[] | null =>
  file.path !== null
    ? bearing(file.path, file.sha256)
    : file.carries === null
      ? null
      : file.carries.flatMap(({ path, sha256: digest }) => bearing(path, digest));

/** The sets of digests that files carry, each written once and named by what is in it. */
class Carried {
  readonly #tx: Transaction;
  readonly #names = new Map<string, readonly string[]>();
  constructor(tx: Transaction) {
    this.#tx = tx;
  }
  read(name: string): readonly string[] {
    const known = this.#names.get(name);
    if (known !== undefined) return known;
    const digests = runIn(this.#tx, sql`SELECT digest FROM ${CARRIED} WHERE holds = ${name}`).map((row) =>
      String(row.digest),
    );
    this.#names.set(name, digests);
    return digests;
  }
  name(given: Iterable<string>): string {
    const digests = [...new Set(given)].sort();
    const name = sha256(written(digests));
    if (this.#names.has(name)) return name;
    this.#names.set(name, digests);
    for (const digest of digests)
      runIn(this.#tx, sql`INSERT OR IGNORE INTO ${CARRIED} (holds, digest) VALUES (${name}, ${digest})`);
    return name;
  }
}

/** Keeps files until their act lets them go, answering those that hold what was expunged since they were put. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function keepMarks(
  state: HeldState,
  tx: Transaction,
  act: string,
  files: Iterable<ToKeep>,
): readonly Sha256Hex[] {
  const carried = new Carried(tx);
  const gone = new Map<number, ReadonlySet<string>>();
  const goneSince = (after: number): ReadonlySet<string> => {
    const known = gone.get(after) ?? goneAfter(state, after);
    gone.set(after, known);
    return known;
  };
  // The pieces of one archive are given with one list.
  const lists = new Map<unknown, { readonly digests: readonly string[]; readonly name: string }>();
  const listed = (file: ToKeep) => {
    const key = file.path === null ? file.carries : file;
    const known = lists.get(key);
    if (known !== undefined) return known;
    const digests = digestsIn(file);
    if (digests === null) return null;
    const made = { digests, name: carried.name(digests) };
    lists.set(key, made);
    return made;
  };
  const refused = new Set<Sha256Hex>();
  const replaced = new Set<string>();
  for (const file of files) {
    const { sha256: sha } = file;
    if (refused.has(sha)) continue;
    const [mark] = runIn(tx, sql`SELECT * FROM ${MARK} WHERE act = ${act} AND sha = ${sha}`);
    if (mark === undefined || Number(mark.held) !== 1)
      throw new TypeError("import-keeping: a file to keep was not put for its act");
    const now = listed(file);
    const before = textOrNull(mark.holds);
    const since = goneSince(Number(mark.after));
    if (Number(mark.gone) === 1 || [sha, ...(now?.digests ?? [])].some((digest) => since.has(digest))) {
      refused.add(sha);
      continue;
    }
    const holds =
      now === null || before === null || before === now.name
        ? (now?.name ?? before)
        : carried.name([...carried.read(before), ...now.digests]);
    if (before !== null && before !== holds) replaced.add(before);
    runIn(tx, sql`UPDATE ${MARK} SET until = NULL, holds = ${holds} WHERE act = ${act} AND sha = ${sha}`);
  }
  for (const holds of replaced) forgetSet(tx, holds);
  // It keeps the file no more, and stands until the act ends, which may have it for another file of the same bytes.
  for (const sha of refused)
    runIn(tx, sql`UPDATE ${MARK} SET gone = 1, until = NULL WHERE act = ${act} AND sha = ${sha}`);
  mayDrop(state, tx, refused);
  return [...refused];
}

/** Ends an act's marks, and has the files removed that nothing names any longer. */
export function letGo(state: HeldState, tx: Transaction, act: string, digests: Iterable<string> | "all"): void {
  const ended =
    digests === "all"
      ? runIn(tx, sql`DELETE FROM ${MARK} WHERE act = ${act} RETURNING sha, holds`)
      : runIn(
          tx,
          sql`DELETE FROM ${MARK} WHERE act = ${act} AND sha IN (SELECT value FROM json_each(${JSON.stringify([...digests])})) RETURNING sha, holds`,
        );
  mayDrop(
    state,
    tx,
    forgotten(tx, ended).filter((sha) => !isNamed(state, sha)),
  );
}
/** Ends the marks of files that were put and never kept, once their time is over, answering which. */
export function takeUnkept(state: HeldState, tx: Transaction): readonly string[] {
  return forgotten(tx, runIn(tx, sql`DELETE FROM ${MARK} WHERE until <= ${state.now()} RETURNING sha, holds`));
}
/** The digests of marks just removed, with what they alone said of what they carry removed too. */
function forgotten(tx: Transaction, rows: ReturnType<typeof runIn>): readonly string[] {
  for (const holds of new Set(rows.map((row) => textOrNull(row.holds)))) if (holds !== null) forgetSet(tx, holds);
  return rows.map((row) => String(row.sha));
}
const forgetSet = (tx: Transaction, holds: string): void => {
  runIn(
    tx,
    sql`DELETE FROM ${CARRIED} WHERE holds = ${holds} AND NOT EXISTS (SELECT 1 FROM ${MARK} WHERE holds = ${holds})`,
  );
};

/** Ends every act's mark on each file known to hold one of these digests, whatever else it holds. The mark stays to
 *  tell its act so. It answers whether there was any. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function endHolding(state: HeldState, tx: Transaction, digests: Iterable<string>): boolean {
  const which = JSON.stringify([...digests]);
  const ended = runIn(
    tx,
    sql`UPDATE ${MARK} SET gone = 1 WHERE gone = 0 AND (sha IN (SELECT value FROM json_each(${which})) OR holds IN (SELECT holds FROM ${CARRIED} WHERE digest IN (SELECT value FROM json_each(${which})))) RETURNING sha`,
  );
  mayDrop(
    state,
    tx,
    ended.map((row) => String(row.sha)),
  );
  return ended.length > 0;
}

/** Hands a file put for an act over to an edition: its size and checksum, or `null` where a document it holds was
 *  expunged since. */
export function handedOver(
  tx: Transaction,
  act: string,
  sha: string,
): { readonly bytes: number; readonly crc: number } | null {
  const [mark] = runIn(tx, sql`SELECT * FROM ${MARK} WHERE act = ${act} AND sha = ${sha}`);
  if (mark === undefined || Number(mark.held) !== 1)
    throw new TypeError("import-keeping: a file of an edition was not put for its act");
  return Number(mark.gone) === 1 ? null : { bytes: Number(mark.bytes), crc: Number(mark.crc) };
}
