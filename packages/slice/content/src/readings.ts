// What content's exported rows say to whoever checks an export, and what it does once a copy is put back.
import { type OwnerReadings, type OwnerRebuild, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type { Contents } from "../contract.ts";
import { PACKAGE_NAME } from "./names.ts";
import { ContentState, runIn, setReached } from "./state.ts";
import { EXPUNGED, REACHED, STALE, TABLES } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const CONTENT_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter(({ exportClass }) => exportClass !== "never").map((table) => [table.name, SAYS_NOTHING]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

/** Starts the feeds again past the last position a row carries. What came into use there is told from the start, so
 *  that the consumer makes every copy again. */
export function contentRebuild(contents: Contents): OwnerRebuild {
  const state = ContentState.of(contents);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([REACHED.name]),
    rebuild: (): null => {
      state.write(null, (tx) => {
        for (const [feed, table] of [
          ["stale", STALE],
          ["expunged", EXPUNGED],
        ] as const) {
          const [last] = runIn(tx, sql`SELECT MAX(position) AS position FROM ${table}`);
          const position = Math.max(Number(last?.position ?? 0), state.reached(feed));
          if (position > 0) setReached(tx, feed, position);
        }
      });
      return null;
    },
  });
}
