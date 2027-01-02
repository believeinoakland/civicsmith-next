// Each time a determination read undetermined, as the consumer noted it, and what ended that.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import type { Cause } from "./forms.ts";
import { causesTold } from "./standing.ts";
import { runIn, type State } from "./state.ts";
import { FELL } from "./tables.ts";
import { readAs, written } from "./values.ts";

/** A cause as it is kept, with the finding it is about, by which it is told who may hear of it. */
export type CauseNoted = Pick<Cause, "because" | "finding">;
type Instant = ReturnType<State["instant"]>;
export type Fall = {
  readonly n: number;
  readonly act: string;
  readonly from: Instant;
  readonly until: Instant | null;
  readonly causes: readonly CauseNoted[];
};
const fallIn = (row: ReturnType<State["rows"]>[number]): Fall => ({
  n: Number(row.n),
  act: String(row.act),
  from: String(row.from_at) as Instant,
  until: row.until_at === null ? null : (String(row.until_at) as Instant),
  causes: readAs(row.causes),
});
/** The one that goes on, or `null`. */
export function fallNow(state: State, determination: string): Fall | null {
  const row = state.row(sql`SELECT * FROM ${FELL} WHERE determination = ${determination} AND until_at IS NULL`);
  return row === null ? null : fallIn(row);
}
export const beginFall = (state: State, tx: Transaction, determination: string, act: string, of: readonly Cause[]) =>
  void runIn(
    tx,
    sql`INSERT INTO ${FELL} (determination, act, from_at, causes) VALUES (${determination}, ${act}, ${state.instant()}, ${written(of)})`,
  );
/** Adds what it fell by since, each once. */
export function addToFall(tx: Transaction, { n, causes }: Fall, more: readonly Cause[]): void {
  const all = new Map([...causes, ...more].map((one) => [written(one), one]));
  if (all.size > causes.length)
    runIn(tx, sql`UPDATE ${FELL} SET causes = ${written([...all.values()])} WHERE n = ${n}`);
}
export const endFall = (state: State, tx: Transaction, determination: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${FELL} SET until_at = ${state.instant()} WHERE determination = ${determination} AND until_at IS NULL`,
  );
/** All of them, the oldest first, as a call is told each; `ended`, when one took its place that the call is told of, by which
 *  the last is over. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export const fallsShown = (eyes: Eyes, determination: string, ended: Instant | null): C.DeterminationHeld["fell"] =>
  eyes.state
    .rows(sql`SELECT * FROM ${FELL} WHERE determination = ${determination} ORDER BY n`)
    .map(fallIn)
    .map(({ from, until, causes }) => ({ from, until: until ?? ended, because: causesTold(eyes, causes) }));
