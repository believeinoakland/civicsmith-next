// What may be too long for one value of a row, which the store refuses past about 2 MB: each is held as JSON in runs, and
// read back whole.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type AnalysisState, runIn } from "./state.ts";
import { HELD_JSON } from "./tables.ts";

/** Whose part of what is held: a calculation's inputs, recipe, results, grade facts, passages not placed, and what its
 *  evaluation read; a workbook's envelope and lint, by its calculation, and each recompute of it by its number; and a
 *  proposal's content and how it was taken up. */
export const heldAs = {
  inputs: (calculation: string) => `${calculation} inputs`,
  recipe: (calculation: string) => `${calculation} recipe`,
  results: (calculation: string) => `${calculation} results`,
  grade: (calculation: string) => `${calculation} grade`,
  passages: (calculation: string) => `${calculation} passages`,
  read: (calculation: string) => `${calculation} read`,
  envelope: (calculation: string) => `${calculation} envelope`,
  lint: (calculation: string) => `${calculation} lint`,
  recompute: (calculation: string, seq: number) => `${calculation} recompute ${seq}`,
  proposal: (proposal: string) => `${proposal} proposal`,
  uptake: (proposal: string) => `${proposal} uptake`,
} as const;

/** The most characters one run holds, well under the store's bound whatever they are. */
const RUN_MAX = 100_000;

/** Holds a value under a name, in the transaction, in place of what was held there. */
export function hold(tx: Transaction, holder: string, value: unknown): void {
  runIn(tx, sql`DELETE FROM ${HELD_JSON} WHERE holder = ${holder}`);
  const text = JSON.stringify(value);
  for (let from = 0, seq = 0; from < text.length; seq++) {
    const most = from + RUN_MAX;
    // A character written in two halves is never parted: the store holds no half of one.
    const end = /[\uDC00-\uDFFF]/.test(text.charAt(most)) ? most - 1 : most;
    runIn(tx, sql`INSERT INTO ${HELD_JSON} (holder, seq, run) VALUES (${holder}, ${seq}, ${text.slice(from, end)})`);
    from = end;
  }
}

/** What is held under a name, or `null` where nothing is. */
export function heldOrNone<T>(state: AnalysisState, holder: string): T | null {
  const runs = state.rows(sql`SELECT run FROM ${HELD_JSON} WHERE holder = ${holder} ORDER BY seq`);
  return runs.length === 0 ? null : (JSON.parse(runs.map(({ run }) => String(run)).join("")) as T);
}

/** What is held under a name; nothing there is a defect. */
export function heldOf<T>(state: AnalysisState, holder: string): T {
  const value = heldOrNone<T>(state, holder);
  if (value === null) throw new TypeError(`analysis: nothing is held as ${holder}`);
  return value;
}
