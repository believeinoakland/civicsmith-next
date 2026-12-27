// What calendar's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  DECISION,
  DEFINITION,
  DISCHARGE,
  EXPUNGED,
  FACT_ACT,
  PLACEMENT,
  RAISED,
  RECURRENCE,
  SCANNED,
  STAGE_CHANGE,
  TAKEN_OUT,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const CALENDAR_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [DEFINITION.name]: versionsReading("progression", "progression", "version"),
    [PLACEMENT.name]: SAYS_NOTHING,
    [TAKEN_OUT.name]: SAYS_NOTHING,
    [DISCHARGE.name]: SAYS_NOTHING,
    [STAGE_CHANGE.name]: SAYS_NOTHING,
    [DECISION.name]: SAYS_NOTHING,
    [FACT_ACT.name]: SAYS_NOTHING,
    [RECURRENCE.name]: SAYS_NOTHING,
    [RAISED.name]: SAYS_NOTHING,
    [SCANNED.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
