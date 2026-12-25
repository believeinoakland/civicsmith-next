// What the checks' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes a
// row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { CHECK_COUNT, CHECK_CUT, CHECK_GATE, CHECK_RESULT, CHECK_SWITCH, CHECK_VERSION } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const INTEREST_CHECKS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [CHECK_VERSION.name]: versionsReading("interest_check", "check_id", "version"),
    [CHECK_SWITCH.name]: SAYS_NOTHING,
    [CHECK_GATE.name]: SAYS_NOTHING,
    [CHECK_RESULT.name]: SAYS_NOTHING,
    [CHECK_COUNT.name]: SAYS_NOTHING,
    [CHECK_CUT.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
