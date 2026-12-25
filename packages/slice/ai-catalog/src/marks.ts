// What was last done, or done once: one text by its name.
import { sql } from "@civicsmith/kernel-store";
import { type AiState, MACHINE, type Put } from "./state.ts";
import { MARK } from "./tables.ts";

export type MarkName =
  /** When each consumer last began, in milliseconds. */
  | "list_ran"
  | "upkeep_ran"
  /** The digest of the shipped list already judged, with the keys it was judged by. */
  | "shipped_judged";

export const mark = (state: AiState, name: MarkName): string | null => {
  const row = state.row(sql`SELECT value FROM ${MARK} WHERE name = ${name}`);
  return row === null ? null : String(row.value);
};

const putMark = (put: Put, name: MarkName, value: string): void =>
  put(
    sql`INSERT INTO ${MARK} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

export const setMark = (state: AiState, name: MarkName, value: string): void =>
  state.write(MACHINE, (put) => putMark(put, name, value));
