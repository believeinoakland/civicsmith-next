// What looks' exported rows name, for whoever sends an export and whoever receives one. No row names a file or a text a
// check follows: the captures a look names are the register's to answer for, and may have been removed since the look.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { ANSWERED, FEED_PLACE, LOOK, LOOK_WORDS, MESSAGE, OPENING, RUN_END, SEEN } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const LOOKS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      [LOOK, SEEN, LOOK_WORDS, MESSAGE, RUN_END, OPENING, ANSWERED, FEED_PLACE].map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
