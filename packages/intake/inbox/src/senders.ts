// The senders: that each exists, and the secret by which one is known again. What is known of them is
// `intake/sources`'.
import type { Id } from "@civicsmith/kernel-grammar";
import { allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Inbox, Pseudonym, Sender, SourceId } from "../contract.ts";
import { SOURCE_ID } from "./names.ts";
import { must } from "./outcome.ts";
import { digestOf } from "./secret.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { ITEM, SOURCE } from "./tables.ts";
import { isSet, textOrNull } from "./values.ts";

export const sourceRow = (state: InboxState, source: string): Row | null =>
  state.row(sql`SELECT * FROM ${SOURCE} WHERE source = ${source}`);

/** Makes a source, unnamed until something is known of them. */
// canon:dcw5xt — An id carries no count and is never issued again
export function newSender(
  state: InboxState,
  tx: Transaction,
  secret: { readonly digest: string; readonly pseudonym: string } | null,
): SourceId {
  const year = new Date(state.now()).getUTCFullYear();
  const source = must(allocateId(tx, SOURCE_ID, year, null), "a source's id");
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE} (source, digest, key_mark, pseudonym) VALUES (${source}, ${secret?.digest ?? null}, ${secret === null ? null : state.keyMark}, ${secret?.pseudonym ?? null})`,
  );
  return source;
}

/** The senders whose secret has a digest made under a key, the one held here longest first. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
const ofSecret = (state: InboxState, digest: string, keyMark: string): readonly SourceId[] =>
  state
    .rows(sql`SELECT source FROM ${SOURCE} WHERE digest = ${digest} AND key_mark = ${keyMark} ORDER BY seq`)
    .map(({ source }) => idOf<"SRC">(source));

/** The senders whose secret, as it is digested here, is the one given. */
export const ofDigest = (state: InboxState, digest: string): readonly SourceId[] =>
  ofSecret(state, digest, state.keyMark);

// canon:e7sb3z — A source with no account consents by presenting their secret
export function senderBySecret(inbox: Inbox, secret: string): readonly SourceId[] {
  const state = InboxState.of(inbox);
  return ofDigest(state, digestOf(state, secret));
}

/** The others here who presented the same secret as a sender. */
const sameAs = (state: InboxState, { source, digest, key_mark }: Row): readonly SourceId[] =>
  digest === null ? [] : ofSecret(state, String(digest), String(key_mark)).filter((other) => other !== source);

// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export function senderOf(inbox: Inbox, source: Id<string>): Sender | null {
  const state = InboxState.of(inbox);
  const row = sourceRow(state, source);
  if (row === null) return null;
  return {
    source: idOf<"SRC">(row.source),
    pseudonym: textOrNull<Pseudonym>(row.pseudonym),
    answers: row.digest !== null && row.key_mark === state.keyMark,
    same: sameAs(state, row),
    openly: isSet(row.gave_openly),
  };
}

/** A sender and the others who presented the same secret; the sender alone where none is held. */
export function withSame(state: InboxState, source: string): readonly string[] {
  const row = sourceRow(state, source);
  return row === null ? [source] : [source, ...sameAs(state, row)];
}

// canon:d5fzkw — Source and disclosure
export function makeSender(inbox: Inbox, tx: Transaction): SourceId {
  const state = InboxState.of(inbox);
  return newSender(state, state.joined(tx), null);
}

// canon:m3nb22 — A count is a disclosure
export function releaseSender(inbox: Inbox, tx: Transaction, source: SourceId, left: "nothing" | "unseen"): void {
  const own = InboxState.of(inbox).joined(tx);
  const [held] = runIn(
    own,
    sql`SELECT s.digest, EXISTS (SELECT 1 FROM ${ITEM} i WHERE i.source = s.source) AS sent FROM ${SOURCE} s WHERE s.source = ${source}`,
  );
  if (held === undefined) return;
  if (held.digest !== null || isSet(held.sent)) throw new TypeError("inbox: a sender with a secret or an item is held");
  if (left === "nothing") runIn(own, sql`DELETE FROM ${SOURCE} WHERE source = ${source}`);
  else runIn(own, sql`UPDATE ${SOURCE} SET gave_openly = 0 WHERE source = ${source}`);
}

/** Keeps a sender whose knock was cleared in the sight of every member, since each could see it, until
 *  `intake/sources` says what is left of them (`releaseSender`); answers whether that is new. */
// canon:m3nb22 — A count is a disclosure
export const gaveOpenly = (tx: Transaction, source: string): boolean =>
  runIn(tx, sql`UPDATE ${SOURCE} SET gave_openly = 1 WHERE source = ${source} AND gave_openly = 0 RETURNING source`)
    .length > 0;
