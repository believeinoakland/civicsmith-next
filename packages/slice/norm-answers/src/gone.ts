// The documents that were removed from the team's record for good. One that nobody had set beside the rule before it went is
// not known to have mattered, so whoever lays answers is told how many went since the act, of those they could see.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Eyes, isGone, toldOf } from "./counts.ts";
import { runIn, type State } from "./state.ts";
import { GONE } from "./tables.ts";
import { dayOfInstant } from "./values.ts";

/** Keeps one that the record's feed tells of, unless it is held yet. */
export function keepGone(state: State, tx: Transaction, document: string, at: string): boolean {
  if (!isGone(state, document)) return false;
  runIn(tx, sql`INSERT INTO ${GONE} (document, at) VALUES (${document}, ${at}) ON CONFLICT (document) DO NOTHING`);
  return true;
}
/** When a document went for good, `null` for one of which that isn't told yet. */
export const wentAt = (state: State, document: string): string | null => {
  const row = state.row(sql`SELECT at FROM ${GONE} WHERE document = ${document}`);
  return row === null ? null : String(row.at);
};
/** How many went since a day began in the zone of the list's place, of those that the call could see as they went. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
export const goneSince = (state: State, eyes: Eyes, day: string, zone: string): number => {
  // East of Greenwich a day begins within the one before it there.
  const before = new Date(Date.parse(`${day}T00:00:00Z`) - 24 * 60 * 60 * 1000).toISOString();
  return toldOf(
    state,
    eyes,
    state
      .rows(sql`SELECT document, at FROM ${GONE} WHERE at >= ${before} ORDER BY at`)
      .filter((row) => (dayOfInstant(String(row.at), zone) ?? "") >= day)
      .map((row) => String(row.document)),
  ).size;
};
