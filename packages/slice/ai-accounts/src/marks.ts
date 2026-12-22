// What was last done, or done once: one text by its name.
import { sql } from "@civicsmith/kernel-store";
import { type AiState, MACHINE, type Put } from "./state.ts";
import { MARK } from "./tables.ts";

export type MarkName =
  /** When each consumer last began, in milliseconds. */
  | "list_ran"
  | "upkeep_ran"
  /** When the keyholder was last asked how its connections stand, in milliseconds. */
  | "keyholder_asked"
  /** The digest of the shipped list already judged, with the keys it was judged by. */
  | "shipped_judged"
  /** The team was given the built-in AI's account, or had one of its own when it would have been. */
  | "built_in_given"
  /** The last UTC day whose counts the service received. */
  | "counts_through";

export const mark = (state: AiState, name: MarkName): string | null => {
  const row = state.row(sql`SELECT value FROM ${MARK} WHERE name = ${name}`);
  return row === null ? null : String(row.value);
};

export const putMark = (put: Put, name: MarkName, value: string): void =>
  put(
    sql`INSERT INTO ${MARK} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

export const setMark = (state: AiState, name: MarkName, value: string): void =>
  state.write(MACHINE, (put) => putMark(put, name, value));
