// What network's exported rows name, for whoever sends an export and whoever receives one.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import {
  LINES,
  MARKS,
  OPENINGS,
  PACKAGE_NAME,
  PROJECTS,
  ROW_LINES,
  ROWS_GATHERED,
  STAMPS,
  WAITS,
  WEEKS,
} from "./tables.ts";

export const NETWORK_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      [LINES, ROWS_GATHERED, ROW_LINES, PROJECTS, WEEKS, STAMPS, MARKS, WAITS, OPENINGS].map(({ name }) => [
        name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
