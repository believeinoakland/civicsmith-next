// What the exported rows name.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { FILING_TEMPLATES_PACKAGE } from "./declare.ts";
import { TABLES } from "./tables.ts";

/** No row names a file, a text the record holds or an entry of a history: a template is a bundle, whose history the
 *  record exports. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const FILING_TEMPLATES_READINGS: OwnerReadings = Object.freeze({
  owner: FILING_TEMPLATES_PACKAGE.name,
  tables: Object.freeze(
    Object.fromEntries(TABLES.filter((one) => one.exportClass !== "never").map((one) => [one.name, SAYS_NOTHING])),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
