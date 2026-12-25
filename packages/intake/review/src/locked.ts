// What leaves the team locked, of what is said of documents: the words of the signed accounts of those a member may see;
// and what a part that was opened puts back.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { parseId, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  type LockedRow,
  type OwnerLocked,
  parseActor,
  purgesSoFar,
  type Row,
  type SqlValue,
  sql,
  type Transaction,
  tombstones,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { isSeen, runIn, State } from "./state.ts";
import { ACCOUNT, ACCOUNT_WORDS } from "./tables.ts";
import { accept, must } from "./values.ts";

/** An account's words as a part holds them: which account it is, and its words with the signature over them. Its number
 *  alone may be another account's where the copy is put back, so who gave it and when stand beside it. */
type Held = Readonly<Record<"document" | "by_actor" | "at" | "words" | "signature", string>> & { readonly n: number };

const text = (value: SqlValue | undefined): boolean => typeof value === "string";
const CHECKS: Readonly<Record<keyof Held, (value: SqlValue | undefined) => boolean>> = {
  document: (value) => parseId(INFORMATION_ID, value).ok,
  n: (value) => typeof value === "number" && Number.isSafeInteger(value) && value > 0,
  by_actor: (value) => typeof value === "string" && parseActor(value).ok,
  at: (value) => parseInstant(value).ok,
  words: text,
  signature: text,
};

/** The accounts' words that the call may see, each document's read as it is reached. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function* wordsSeen(state: State, ctx: CallContext): Generator<Held> {
  if (ctx.class !== "interface" || (ctx.session === null && !ctx.away)) return;
  for (const { document } of state.rows(sql`SELECT DISTINCT document FROM ${ACCOUNT_WORDS} ORDER BY document`)) {
    if (!isSeen(state, ctx, String(document))) continue;
    yield* state.rows(
      sql`SELECT a.document, a.n, a.by_actor, a.at, w.words, w.signature FROM ${ACCOUNT} a JOIN ${ACCOUNT_WORDS} w ON w.document = a.document AND w.n = a.n WHERE a.document = ${document ?? null} ORDER BY a.n`,
    ) as readonly (Row & Held)[];
  }
}

/** How many times accounts' words were ever expunged, and how many purges changed the corpus: a purge of one document
 *  clears its accounts, and leaves nothing that says so. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:0c6kn6 — Purge
function goneSoFar({ given: { store } }: State): number {
  let count = purgesSoFar(store);
  let page = tombstones(store, 0, 1000);
  while (page.tombstones.length > 0) {
    count += page.tombstones.filter(
      ({ owner, table }) => owner === PACKAGE_NAME && table === ACCOUNT_WORDS.name,
    ).length;
    page = tombstones(store, page.next, 1000);
  }
  return count;
}

/** A row of a part, or `null` where it can't be read as one. */
function wordsFrom({ table, row }: LockedRow): Held | null {
  const isRead =
    table === ACCOUNT_WORDS.name &&
    Object.keys(row).every((column) => Object.hasOwn(CHECKS, column)) &&
    Object.entries(CHECKS).every(([column, check]) => check(row[column]));
  return isRead ? (row as Row & Held) : null;
}

/** Whether that account, of that member and instant, is here and has no words. */
const isWithoutWords = (tx: Transaction, { document, n, by_actor, at }: Held): boolean =>
  runIn(
    tx,
    sql`SELECT 1 AS found FROM ${ACCOUNT} a WHERE a.document = ${document} AND a.n = ${n} AND a.by_actor = ${by_actor} AND a.at = ${at} AND NOT EXISTS (SELECT 1 FROM ${ACCOUNT_WORDS} w WHERE w.document = a.document AND w.n = a.n)`,
  ).length > 0;

/** Writes what a part holds beside the accounts here, and answers how many of its rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function putBack(state: State, held: readonly LockedRow[]): number {
  const read = held.map(wordsFrom).filter((one) => one !== null);
  state.transact(null, (tx) => {
    for (const one of read) {
      const { document, n, words, signature } = one;
      if (isWithoutWords(tx, one))
        must(append(tx, ACCOUNT_WORDS, { document, n, words, signature }), "an account's words, put back");
    }
    return accept(true);
  });
  return held.length - read.length;
}

export function reviewLocked(reviewing: C.Reviewing): OwnerLocked<CallContext> {
  const state = State.of(reviewing);
  return {
    owner: PACKAGE_NAME,
    seen: (call) =>
      [...wordsSeen(state, call)].map((row) => ({ table: ACCOUNT_WORDS.name, key: `${row.document} ${row.n}`, row })),
    seesAny: (call) => wordsSeen(state, call).next().done !== true,
    expungings: () => goneSoFar(state),
    putBack: (held) => putBack(state, held),
  };
}
