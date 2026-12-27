// What still holds the bytes of a document that was removed, and what is kept beside the removal while anything does.
import { cameAs, type InformationId } from "@civicsmith/intake-capture";
import { namingOf, waitsOutside } from "@civicsmith/intake-captured-files";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type RemovalNumber, removalHolders } from "@civicsmith/kernel-provenance";
import { originalsOf } from "@civicsmith/kernel-record";
import { type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { factsOf, runIn, type State } from "./state.ts";
import { COPY_WENT, HELD, HELD_CONFIDED, REDACTION, REMAINS, REMOVED } from "./tables.ts";

/** Keeps what holds a removed document's bytes, once the document itself is gone: by the numbers provenance gave for
 *  those that are homes of them, and by name for the rest; and beside that whom the document was limited to, where
 *  anything holds them at all. So too for the bytes of a document that stays, once its file gave way;
 *  and in both for those of its files that went before, of which nobody was told (`untoldOf`). */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function keepBeside(
  state: State,
  tx: Transaction,
  removal: number,
  removed: {
    readonly document: string;
    readonly captures: readonly Sha256Hex[];
    readonly limitedTo: readonly string[] | null;
    readonly ground: ExpungeGround;
    readonly numbers: readonly RemovalNumber[];
  },
): void {
  const { document, captures, limitedTo } = removed;
  const named = captures.flatMap((capture) =>
    namingOf(state.given.fileHold, capture).map((one) => ({ ...one, capture })),
  );
  const { numbers } = removed;
  const homes = new Set<string>(numbers.flatMap((number) => removalHolders(state.given.provenance, number)));
  const table = removed.ground.ground === "confidential" ? HELD_CONFIDED : HELD;
  for (const number of numbers) runIn(tx, sql`INSERT INTO ${table} (removal, number) VALUES (${removal}, ${number})`);
  const others = named.filter((one) => !homes.has(one.document));
  for (const holder of new Set(others.filter(({ as }) => as !== "waiting_copy").map((one) => one.document)))
    runIn(tx, sql`INSERT INTO ${table} (removal, document) VALUES (${removal}, ${holder})`);
  for (const holder of new Set(others.filter(({ as }) => as === "waiting_copy").map((one) => one.document)))
    runIn(
      tx,
      sql`INSERT INTO ${table} (removal, document, copy) SELECT ${removal}, document, redaction FROM ${REDACTION} WHERE document = ${holder} AND copy IN (SELECT value FROM json_each(${JSON.stringify(captures)})) AND state = 'waiting'`,
    );
  const waiting = captures.filter((capture) => waitsOutside(state.given.fileHold, capture));
  if (named.length === 0 && waiting.length === 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${REMAINS} (removal, document, limited_to, digests) VALUES (${removal}, ${document}, ${limitedTo === null ? null : JSON.stringify(limitedTo)}, ${JSON.stringify(waiting)})`,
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

/** Of the digests kept beside a removal, those of which a file waits outside the record now. */
const waitingYet = (state: State, digests: unknown): readonly Sha256Hex[] =>
  (typeof digests === "string" ? (JSON.parse(digests) as readonly Sha256Hex[]) : []).filter((digest) =>
    waitsOutside(state.given.fileHold, digest),
  );

/** What is kept beside a removal, `null` once nothing holds the bytes, whether or not it was cleared yet. */
export function remainsOf(
  state: State,
  removal: number,
): { readonly limitedTo: readonly Id<string>[] | null; readonly waits: readonly Sha256Hex[] } | null {
  const [row] = state.rows(sql`SELECT limited_to, digests FROM ${REMAINS} WHERE removal = ${removal}`);
  if (row === undefined) return null;
  const waits = waitingYet(state, row.digests);
  if (waits.length === 0 && holdersYet(state, removal).length === 0) return null;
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
  const [row] = state.rows(sql`SELECT digests FROM ${REMAINS} WHERE removal = ${removal}`);
  if (isTold && (waitingYet(state, row?.digests).length > 0 || holdersYet(state, removal).length > 0)) return false;
  for (const table of [REMAINS, HELD, HELD_CONFIDED]) runIn(tx, sql`DELETE FROM ${table} WHERE removal = ${removal}`);
  return true;
}

/** Drops a document that goes itself, or whose file does, from those that hold a removed one's bytes. */
export const holderGone = (tx: Transaction, document: string): void => {
  for (const table of [HELD, HELD_CONFIDED]) runIn(tx, sql`DELETE FROM ${table} WHERE document = ${document}`);
};

/** A waiting copy that holds the bytes of a removed document was filed: it is told of from now on by the document it
 *  became, and no more by its original. */
export const copyFiled = (tx: Transaction, redaction: string, document: string): void => {
  for (const table of [HELD, HELD_CONFIDED])
    runIn(tx, sql`UPDATE ${table} SET document = ${document}, copy = NULL WHERE copy = ${redaction}`);
};

// ---- the copies that stood in the place of a letter's file ----

/** Whether anything holds a file now: a document, an archive, a copy that waits, or what waits outside the record. */
const isHeldYet = ({ given: { fileHold } }: State, capture: Sha256Hex): boolean =>
  namingOf(fileHold, capture).length > 0 || waitsOutside(fileHold, capture);

/** Notes a copy that has just given way in a document, where something else holds that very file: which of the document's
 *  files it was. Of one that nothing holds, nothing is kept. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function noteCopy(state: State, tx: Transaction, document: InformationId, capture: Sha256Hex): void {
  if (!isHeldYet(state, capture)) return;
  const n = originalsOf(state.given.record, document).gone.length - 1;
  runIn(tx, sql`INSERT INTO ${COPY_WENT} (document, n, capture) VALUES (${document}, ${n}, ${capture})`);
}
/** The same of the file that a letter came as, whose digest is kept here no more, though something else may hold it yet. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function noteCame(state: State, tx: Transaction, document: InformationId, capture: Sha256Hex): void {
  if (isHeldYet(state, capture))
    runIn(tx, sql`INSERT INTO ${COPY_WENT} (document, n, capture) VALUES (${document}, 0, ${capture})`);
}
const notedOf = (state: State, document: string) =>
  state
    .rows(sql`SELECT n, capture FROM ${COPY_WENT} WHERE document = ${document} ORDER BY n`)
    .map((row) => ({ n: Number(row.n), capture: String(row.capture) as Sha256Hex }))
    .filter(({ capture }) => isHeldYet(state, capture));
export const copiesNoted = (state: State, document: string): readonly Sha256Hex[] =>
  notedOf(state, document).map(({ capture }) => capture);

/** The files that went from a document on the confidential ground since the last that went on another, the first first: of
 *  these nobody who holds the same bytes was told. Whatever goes from the document later stood in them too, so once that
 *  goes on a ground that is told of, their holders are told with those of the file that goes then. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function untoldOf(state: State, document: Id<string>): readonly Sha256Hex[] {
  const { gone } = originalsOf(state.given.record, document);
  const told = gone.findLastIndex(({ ground }) => ground.ground !== "confidential");
  const came = cameAs(state.given.captureHold, document);
  const files = [
    ...(came === null || came.capture === null ? [] : [{ n: 0, capture: came.capture }]),
    ...notedOf(state, document),
  ];
  return files.filter(({ n }) => n > told).map(({ capture }) => capture);
}

/** Whether a copy that went is noted. */
export const isCopyNoted = (state: State): boolean => state.rows(sql`SELECT 1 FROM ${COPY_WENT} LIMIT 1`).length > 0;
/** Forgets each copy that nothing holds any longer. */
export function clearCopies(state: State, tx: Transaction): void {
  for (const row of state.rows(sql`SELECT DISTINCT capture FROM ${COPY_WENT}`)) {
    const capture = String(row.capture) as Sha256Hex;
    if (!isHeldYet(state, capture)) runIn(tx, sql`DELETE FROM ${COPY_WENT} WHERE capture = ${capture}`);
  }
}
