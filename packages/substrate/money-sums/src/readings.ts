// What this package's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { MONEY_SUMS_PACKAGE } from "./declare.ts";
import {
  CHECK_PARAMETER,
  DETECTOR_GATE,
  DETECTOR_RESULT,
  DETECTOR_SWITCH,
  DETECTOR_VERSION,
  EXPUNGED,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const MONEY_SUMS_READINGS: OwnerReadings = Object.freeze({
  owner: MONEY_SUMS_PACKAGE.name,
  tables: Object.freeze({
    [CHECK_PARAMETER.name]: SAYS_NOTHING,
    [DETECTOR_VERSION.name]: versionsReading("detector", "detector", "version"),
    [DETECTOR_SWITCH.name]: SAYS_NOTHING,
    [DETECTOR_GATE.name]: SAYS_NOTHING,
    [DETECTOR_RESULT.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
