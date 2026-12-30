// What stands behind what is kept here, noted with it by name as it is made, since the rows beneath can't be asked once a
// document is deleted.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type TableKey, tableStandIn } from "@civicsmith/substrate-datasets";
import { shaKey, text } from "./shapes.ts";
import { type ProposalsState, runIn } from "./state.ts";
import { BEHIND } from "./tables.ts";

/** By what a thing is noted here, so that it is found again: a table by its stand-in, since its key is a digest of its
 *  cells and may not stay once it is expunged; anything else by its own id. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const notedBy = (state: ProposalsState, ref: string): string =>
  shaKey(ref) === null ? ref : (tableStandIn(state.datasets, ref as TableKey) ?? ref);

/** Notes what stands behind a holder, by name, beside what is noted already. */
export function keepNames(tx: Transaction, holder: string, names: readonly string[]): void {
  for (const ref of names)
    runIn(tx, sql`INSERT INTO ${BEHIND} (holder, ref) VALUES (${holder}, ${ref}) ON CONFLICT DO NOTHING`);
}

/** What is noted behind a holder. */
export const namesOf = (state: ProposalsState, holder: string): readonly string[] =>
  state.rows(sql`SELECT ref FROM ${BEHIND} WHERE holder = ${holder}`).map(({ ref }) => text(ref));
