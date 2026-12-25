// What the upkeep last did: one text by its name.
import { sql } from "@civicsmith/kernel-store";
import { MACHINE, type Running } from "./running.ts";
import { MARK } from "./tables.ts";

type MarkName =
  /** When it last began, in milliseconds. */
  | "upkeep_ran"
  /** The last UTC day whose counts the service received. */
  | "counts_through";

export const mark = (state: Running, name: MarkName): string | null => {
  const row = state.row(sql`SELECT value FROM ${MARK} WHERE name = ${name}`);
  return row === null ? null : String(row.value);
};

export const setMark = (state: Running, name: MarkName, value: string): void =>
  state.write(MACHINE, (put) =>
    put(
      sql`INSERT INTO ${MARK} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
    ),
  );
