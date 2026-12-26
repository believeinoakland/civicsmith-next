// What still holds the bytes of a document that was removed, and what is kept beside the removal while anything does.
import type { InformationId } from "@civicsmith/intake-capture";
import { namingOf, waitsOutside } from "@civicsmith/intake-captured-files";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type RemovalNumber, removalHolders } from "@civicsmith/kernel-provenance";
import { type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { factsOf, runIn, type State } from "./state.ts";
import { HELD, HELD_CONFIDED, REDACTION, REMAINS, REMOVED } from "./tables.ts";

/** Keeps what holds a removed document's bytes, once the document itself is gone: by the numbers provenance gave for
 *  those that are homes of them, and by name for the rest, and for the homes too where a document is registered as one
 *  whose file gave way; and beside that whom the document was limited to, where
 *  anything holds them at all. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function keepBeside(
  state: State,
  tx: Transaction,
  removal: number,
  removed: {
    readonly document: string;
    readonly capture: Sha256Hex;
    readonly limitedTo: readonly string[] | null;
    readonly ground: ExpungeGround;
    readonly numbers: readonly RemovalNumber[];
  },
): void {
  const { document, capture, limitedTo } = removed;
  const named = namingOf(state.given.fileHold, capture);
  const { numbers } = removed;
  // The register goes on naming a document as a home of bytes that gave way in it to others.
  const registered = numbers.flatMap((number) => removalHolders(state.given.provenance, number));
  const naming = new Set(named.filter(({ as }) => as === "document").map((one) => one.document));
  const homes = new Set<string>(registered.filter((home) => naming.has(home)));
  const table = removed.ground.ground === "confidential" ? HELD_CONFIDED : HELD;
  if (homes.size === new Set(registered).size)
    for (const number of numbers) runIn(tx, sql`INSERT INTO ${table} (removal, number) VALUES (${removal}, ${number})`);
  else for (const home of homes) runIn(tx, sql`INSERT INTO ${table} (removal, document) VALUES (${removal}, ${home})`);
  const others = named.filter((one) => !homes.has(one.document));
  for (const holder of new Set(others.filter(({ as }) => as !== "waiting_copy").map((one) => one.document)))
    runIn(tx, sql`INSERT INTO ${table} (removal, document) VALUES (${removal}, ${holder})`);
  for (const holder of new Set(others.filter(({ as }) => as === "waiting_copy").map((one) => one.document)))
    runIn(
      tx,
      sql`INSERT INTO ${table} (removal, document, copy) SELECT ${removal}, document, redaction FROM ${REDACTION} WHERE document = ${holder} AND copy = ${capture} AND state = 'waiting'`,
    );
  const isWaiting = waitsOutside(state.given.fileHold, capture);
  if (named.length === 0 && !isWaiting) return;
  // A document of the same bytes says itself which they are; an archive and a file that waits don't.
  const digest = isWaiting || others.some(({ as }) => as === "entry") ? capture : null;
  runIn(
    tx,
    sql`INSERT INTO ${REMAINS} (removal, document, limited_to, digest) VALUES (${removal}, ${document}, ${limitedTo === null ? null : JSON.stringify(limitedTo)}, ${digest})`,
  );
}

/** The documents that held the bytes as they were removed and hold them yet, each once. */
export function holdersYet(state: State, removal: number): readonly InformationId[] {
  const rows = state.rows(
    sql`SELECT number, document FROM ${HELD} WHERE removal = ${removal} UNION ALL SELECT number, document FROM ${HELD_CONFIDED} WHERE removal = ${removal}`,
  );
  const homes = rows
    .filter((row) => row.number !== null)
    .flatMap((row) => removalHolders(state.given.provenance, Number(row.number) as RemovalNumber));
  const others = rows.filter((row) => row.document !== null).map((row) => String(row.document));
  const held = factsOf(state, others);
  return [...new Set<string>([...homes, ...others.filter((_, at) => held[at] !== null)])] as InformationId[];
}

/** The digest of a removed document, where a file of the same bytes waits outside the record now. */
const waitingYet = (state: State, digest: unknown): Sha256Hex | null =>
  typeof digest === "string" && waitsOutside(state.given.fileHold, digest as Sha256Hex) ? (digest as Sha256Hex) : null;

/** What is kept beside a removal, `null` once nothing holds the bytes, whether or not it was cleared yet. */
export function remainsOf(
  state: State,
  removal: number,
): { readonly limitedTo: readonly Id<string>[] | null; readonly waits: Sha256Hex | null } | null {
  const [row] = state.rows(sql`SELECT limited_to, digest FROM ${REMAINS} WHERE removal = ${removal}`);
  if (row === undefined) return null;
  const waits = waitingYet(state, row.digest);
  if (waits === null && holdersYet(state, removal).length === 0) return null;
  return { limitedTo: row.limited_to === null ? null : JSON.parse(String(row.limited_to)), waits };
}

/** The removals after one beside which something is kept, in order. */
export const keptAfter = (state: State, removal: number, most: number): readonly number[] =>
  state
    .rows(
      sql`SELECT removal FROM ${REMAINS} WHERE removal > ${removal} UNION SELECT removal FROM ${HELD} WHERE removal > ${removal} UNION SELECT removal FROM ${HELD_CONFIDED} WHERE removal > ${removal} ORDER BY removal LIMIT ${most}`,
    )
    .map((row) => Number(row.removal));

/** Clears what is kept beside a removal, where nothing holds the bytes any longer, or where a purge took the removal
 *  itself; and answers whether it did. */
export function clearIfDone(state: State, tx: Transaction, removal: number): boolean {
  const isTold = state.rows(sql`SELECT n FROM ${REMOVED} WHERE n = ${removal}`).length > 0;
  const [row] = state.rows(sql`SELECT digest FROM ${REMAINS} WHERE removal = ${removal}`);
  if (isTold && (waitingYet(state, row?.digest) !== null || holdersYet(state, removal).length > 0)) return false;
  for (const table of [REMAINS, HELD, HELD_CONFIDED]) runIn(tx, sql`DELETE FROM ${table} WHERE removal = ${removal}`);
  return true;
}

/** Drops a document that goes itself from those that hold a removed one's bytes. */
export const holderGone = (tx: Transaction, document: string): void => {
  for (const table of [HELD, HELD_CONFIDED]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
};

/** Drops a document whose file gave way from those that hold a removed one's bytes. The register names it as their home
 *  still, so the homes left are kept by their documents from then on. */
export function fileLetGo(state: State, tx: Transaction, document: string): void {
  for (const table of [HELD, HELD_CONFIDED])
    for (const { removal, number } of state.rows(sql`SELECT removal, number FROM ${table} WHERE number IS NOT NULL`)) {
      const homes = removalHolders(state.given.provenance, Number(number) as RemovalNumber);
      if (!homes.some((home) => home === document)) continue;
      runIn(tx, sql`DELETE FROM ${table} WHERE removal = ${removal ?? null} AND number = ${number ?? null}`);
      for (const home of homes)
        runIn(tx, sql`INSERT INTO ${table} (removal, document) VALUES (${removal ?? null}, ${home})`);
    }
  holderGone(tx, document);
}

/** A waiting copy that holds the bytes of a removed document was filed: it is told of from now on by the document it
 *  became, and no more by its original. */
export const copyFiled = (tx: Transaction, redaction: string, document: string): void => {
  for (const table of [HELD, HELD_CONFIDED])
    runIn(tx, sql`UPDATE ${table} SET document = ${document}, copy = NULL WHERE copy = ${redaction}`);
};
