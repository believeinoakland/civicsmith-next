// What contracts' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { BOUND_REPLACED, CONTRACT, EXPUNGED, REWRITING, SUBCONTRACT, VERSION } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const CONTRACTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [CONTRACT.name]: SAYS_NOTHING,
    [VERSION.name]: versionsReading("contract", "entity", "version"),
    [SUBCONTRACT.name]: SAYS_NOTHING,
    [BOUND_REPLACED.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
    [REWRITING.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
