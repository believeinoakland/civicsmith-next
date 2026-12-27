// What people's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes a row
// and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { EXPUNGED, GONE, IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED, PERSON_REMOVED_DOCUMENT } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const PEOPLE_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [IDENTITY_CLAIM.name]: SAYS_NOTHING,
    [PERSON_FACT.name]: SAYS_NOTHING,
    [PERSON_REMOVED.name]: SAYS_NOTHING,
    [PERSON_REMOVED_DOCUMENT.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
