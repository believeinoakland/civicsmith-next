// The senders: that each exists, and the secret by which one is known again. What is known of them is
// `intake/sources`'.
import type { Id } from "@civicsmith/kernel-grammar";
import { allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Inbox, Pseudonym, Sender, SourceId } from "../contract.ts";
import { sayOfSender } from "./feed.ts";
import { isKeyHeld, keysHeld } from "./keys.ts";
import { SOURCE_ID } from "./names.ts";
import { must } from "./outcome.ts";
import { digestOf } from "./secret.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { ITEM, OTHER_DIGEST, SOURCE } from "./tables.ts";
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
  const known = secret === null ? null : standing(tx, { digest: secret.digest, mark: state.keyMark });
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE} (source, digest, key_mark, pseudonym) VALUES (${source}, ${known?.digest ?? null}, ${known?.mark ?? null}, ${secret?.pseudonym ?? null})`,
  );
  return source;
}

/** The senders whose secret a digest stands for, the one held here longest first. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
const ofSecret = (state: InboxState, digest: string): readonly SourceId[] =>
  state
    .rows(sql`SELECT source FROM ${SOURCE} WHERE digest = ${digest} ORDER BY seq`)
    .map(({ source }) => idOf<"SRC">(source));

/** Whose a secret is, the one held here longest first, each as their row. It is digested under every key held, and the
 *  same is looked for whether or not anybody is known by it. */
// canon:e7sb3z — A source with no account consents by presenting their secret
export function presentersOf(state: InboxState, secret: string): readonly Row[] {
  const digests = JSON.stringify(keysHeld(state).map(({ key }) => digestOf(key, secret)));
  return state.rows(
    sql`WITH given AS (SELECT value AS digest FROM json_each(${digests})) SELECT * FROM ${SOURCE} WHERE digest IN (SELECT digest FROM given UNION SELECT stands FROM ${OTHER_DIGEST} WHERE digest IN (SELECT digest FROM given)) ORDER BY seq`,
  );
}

// canon:e7sb3z — A source with no account consents by presenting their secret
export const senderBySecret = (inbox: Inbox, secret: string): readonly SourceId[] =>
  presentersOf(InboxState.of(inbox), secret).map(({ source }) => idOf<"SRC">(source));

/** A digest of a secret, and the mark of the key it was made under. */
export type Digest = { readonly digest: string; readonly mark: string };

/** The digest that stands here for the secret that one was made of. */
export function standing(tx: Transaction, one: Digest): Digest {
  const [row] = runIn(tx, sql`SELECT stands, stands_mark FROM ${OTHER_DIGEST} WHERE digest = ${one.digest}`);
  return row === undefined ? one : { digest: String(row.stands), mark: String(row.stands_mark) };
}

/** Holds several digests to be of one secret from now on: the first one's stands for it, each other is kept beside it,
 *  and whoever is known by any of them is one, each with their own id and pseudonym. It comes to the same in whatever
 *  order it is learned. Where it makes senders one, it is said of every item of each. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export function ofOneSecret(tx: Transaction, digests: readonly Digest[]): void {
  const apart = new Map(digests.map((one) => standing(tx, one)).map((one) => [one.digest, one]));
  const [stays, ...others] = apart.values();
  if (stays === undefined || others.length === 0) return;
  const each = JSON.stringify([...apart.keys()]);
  const senders = runIn(
    tx,
    sql`SELECT source, digest FROM ${SOURCE} WHERE digest IN (SELECT value FROM json_each(${each})) ORDER BY seq`,
  );
  for (const { digest, mark } of others) {
    runIn(tx, sql`UPDATE ${SOURCE} SET digest = ${stays.digest}, key_mark = ${stays.mark} WHERE digest = ${digest}`);
    runIn(
      tx,
      sql`UPDATE ${OTHER_DIGEST} SET stands = ${stays.digest}, stands_mark = ${stays.mark} WHERE stands = ${digest}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${OTHER_DIGEST} (digest, key_mark, stands, stands_mark) VALUES (${digest}, ${mark}, ${stays.digest}, ${stays.mark})`,
    );
  }
  if (new Set(senders.map(({ digest }) => digest)).size > 1)
    for (const { source } of senders) sayOfSender(tx, String(source));
}

/** Has senders who presented one secret told as one from now on, also where it was digested under several keys. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export const joinAsOne = (tx: Transaction, sources: readonly string[]): void =>
  ofOneSecret(
    tx,
    runIn(
      tx,
      sql`SELECT digest, key_mark FROM ${SOURCE} WHERE source IN (SELECT value FROM json_each(${JSON.stringify(sources)})) AND digest IS NOT NULL ORDER BY seq`,
    ).map(({ digest, key_mark }) => ({ digest: String(digest), mark: String(key_mark) })),
  );

/** The others here who presented the same secret as a sender. */
const sameAs = (state: InboxState, { source, digest }: Row): readonly SourceId[] =>
  digest === null ? [] : ofSecret(state, String(digest)).filter((other) => other !== source);

/** Whether a sender's secret would be known here: whether the key of any digest of it is held. */
// canon:e7sb3z — A source with no account consents by presenting their secret
const isKnownBySecret = (state: InboxState, { digest, key_mark }: Row): boolean =>
  digest !== null &&
  (isKeyHeld(state, String(key_mark)) ||
    state
      .rows(sql`SELECT key_mark FROM ${OTHER_DIGEST} WHERE stands = ${digest ?? null}`)
      .some((other) => isKeyHeld(state, String(other.key_mark))));

// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
export function senderOf(inbox: Inbox, source: Id<string>): Sender | null {
  const state = InboxState.of(inbox);
  const row = sourceRow(state, source);
  if (row === null) return null;
  return {
    source: idOf<"SRC">(row.source),
    pseudonym: textOrNull<Pseudonym>(row.pseudonym),
    answers: isKnownBySecret(state, row),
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
