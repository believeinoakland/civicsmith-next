// What judgments' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { EXPUNGED, FACET, PACKAGE_NAME, WITHDRAWAL } from "./declare.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const JUDGMENTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [FACET.name]: versionsReading("proceeding", "proceeding", "version"),
    [WITHDRAWAL.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
