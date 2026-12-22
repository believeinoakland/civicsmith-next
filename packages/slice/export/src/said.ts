// What a row says of files, texts and history, read by its owner's reading alike by the sender and by whoever checks.
import type { OwnerReadings, Row, RowNames, RowSays, Scope, TableReading } from "@civicsmith/kernel-store";

const LISTS: readonly RowSays[] = ["names", "texts", "wholes", "history", "standsAt"];

/** What a row says, or `null` where its owner cannot read it: its reader answers so or fails, or the row fills a list
 *  its owner says no row of the table does. */
export function namesOf(reading: TableReading, row: Row, scope: Scope): RowNames | null {
  try {
    const said = reading.read(row, scope);
    if (said === null) return null;
    return LISTS.every((list) => said[list].length === 0 || reading.says.includes(list)) ? said : null;
  } catch {
    return null;
  }
}

/** The reading an owner states for a table of that name, or `null`. */
export const readingOf = (readings: OwnerReadings | undefined, table: string): TableReading | null =>
  readings !== undefined && Object.hasOwn(readings.tables, table) ? (readings.tables[table] ?? null) : null;
