// What the exported rows name: that a document was shown genuine, a paid mark, what a document was made from and since when
// a Civicsmith held the record say nothing of a file, a text or a history.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./names.ts";
import { BEGUN, GENUINE, MADE_FROM, PAID } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SOURCES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(Object.fromEntries([GENUINE, PAID, MADE_FROM, BEGUN].map(({ name }) => [name, SAYS_NOTHING]))),
  accounts: () => ({ items: [], texts: [] }),
});
