// What the exported rows name, for an export: an option's versions and a scenario's layouts are histories, each entry
// written over the one before; nothing here names a file or a text by its digest.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { LAYOUT, OPTION_VERSION, TABLES } from "./tables.ts";

const HISTORIES = new Map([
  [OPTION_VERSION.name, versionsReading("plan-option", "option", "version")],
  [LAYOUT.name, versionsReading("plan-scenario", "scenario", "version")],
]);
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PLANS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        HISTORIES.get(table.name) ?? SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
