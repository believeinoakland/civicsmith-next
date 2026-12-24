// What a reading's end leaves for others: the feed of readings that ended, and what one member is told.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { numberOf, runIn, type State, textIn } from "./state.ts";
import { ENDED, TOLD } from "./tables.ts";

export type EndedRow = {
  readonly position: C.AcquisitionFeedPosition;
  readonly document: Id<string>;
  readonly reading: C.ReadingId | null;
  readonly before: C.ReadingId | null;
  readonly at: Instant;
};
/** Adds to the feed, in the commit that ends a reading or a request for pictures: the document's reading now, `null` where
 *  it was refused whole, and the one before. The count doesn't leave a copy, so in one put back it goes on from what the
 *  feed holds, whether or not that copy was rebuilt yet. */
export function putEnded(state: State, tx: Transaction, one: Omit<EndedRow, "position">): void {
  const last = state.row(sql`SELECT max(position) AS position FROM ${ENDED}`);
  const position = numberOf(state, tx, "ended", Number(last?.position ?? 0));
  runIn(
    tx,
    sql`INSERT INTO ${ENDED} (position, document, reading, before, at) VALUES (${position}, ${one.document}, ${one.reading}, ${one.before}, ${one.at})`,
  );
}
export const endedAfter = (state: State, after: number, most: number): readonly EndedRow[] =>
  state.rows(sql`SELECT * FROM ${ENDED} WHERE position > ${after} ORDER BY position LIMIT ${most}`).map((row) => ({
    position: Number(row.position) as C.AcquisitionFeedPosition,
    document: String(row.document) as Id<string>,
    reading: textIn(row.reading) as C.ReadingId | null,
    before: textIn(row.before) as C.ReadingId | null,
    at: String(row.at) as Instant,
  }));

/** What one member is told of a document's reading. `told` names the ending, and nothing of the bytes. */
export type ToldRow = {
  readonly n: number;
  readonly told: string;
  readonly member: Actor;
  readonly document: Id<string>;
  readonly at: Instant;
  readonly summary: C.ReadingItemCode;
  readonly detail: C.ReadingItemCode;
};
/** Tells a member, in place of what they were told of the document before. */
export function putTold(state: State, tx: Transaction, one: Omit<ToldRow, "n" | "told">): void {
  runIn(tx, sql`DELETE FROM ${TOLD} WHERE member = ${one.member} AND document = ${one.document}`);
  runIn(
    tx,
    sql`INSERT INTO ${TOLD} (told, member, document, at, summary, detail) VALUES (${state.opaque()}, ${one.member}, ${one.document}, ${one.at}, ${one.summary}, ${one.detail})`,
  );
}
export const toldAfter = (state: State, member: string, after: number, most: number): readonly ToldRow[] =>
  state
    .rows(sql`SELECT * FROM ${TOLD} WHERE member = ${member} AND n > ${after} ORDER BY n LIMIT ${most}`)
    .map((row) => ({
      n: Number(row.n),
      told: String(row.told),
      member: String(row.member) as Actor,
      document: String(row.document) as Id<string>,
      at: String(row.at) as Instant,
      summary: String(row.summary) as C.ReadingItemCode,
      detail: String(row.detail) as C.ReadingItemCode,
    }));
