// How long this copy took over what it read, by which it is told what a reading again would take.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn, type State } from "./state.ts";
import { PACE } from "./tables.ts";

export type Paced = "page" | "byte" | "ocr_page" | "picture";

export function notePace(tx: Transaction, of: Paced, n: number, took: number): void {
  if (n > 0)
    runIn(
      tx,
      sql`INSERT INTO ${PACE} (of, n, took) VALUES (${of}, ${n}, ${took}) ON CONFLICT (of) DO UPDATE SET n = n + excluded.n, took = took + excluded.took`,
    );
}
/** Takes how many of each are to be read, and gives about how many milliseconds that takes; `null` where one of them was
 *  never measured, or nothing says how much there is. */
export function paceOf(state: State): (counts: Readonly<Partial<Record<Paced, number>>>) => number | null {
  const each = new Map(
    state.rows(sql`SELECT of, n, took FROM ${PACE}`).map(({ of, n, took }) => [String(of), Number(took) / Number(n)]),
  );
  return (counts) => {
    const wanted = Object.entries(counts).filter(([, n]) => n > 0);
    let all = 0;
    for (const [of, n] of wanted) {
      const one = each.get(of);
      if (one === undefined) return null;
      all += n * one;
    }
    return wanted.length === 0 ? null : all;
  };
}
