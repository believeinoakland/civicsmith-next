// What organisations' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  EXPUNGED,
  GONE,
  LINE,
  LINE_GIVEN,
  LINE_REMOVED,
  LINE_REMOVED_DOCUMENT,
  LINE_WITHDRAWAL,
  LINES_WENT,
  OFFICE_ACT,
  PROPOSAL,
  SECTOR,
  SEEDED_OFFICE,
  SOURCE_KEY,
  TIE_ATTESTATION,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const ORGANISATIONS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [LINE.name]: SAYS_NOTHING,
    [LINE_GIVEN.name]: SAYS_NOTHING,
    [LINE_WITHDRAWAL.name]: SAYS_NOTHING,
    [LINE_REMOVED.name]: SAYS_NOTHING,
    [LINES_WENT.name]: SAYS_NOTHING,
    [SOURCE_KEY.name]: SAYS_NOTHING,
    [LINE_REMOVED_DOCUMENT.name]: SAYS_NOTHING,
    [SECTOR.name]: SAYS_NOTHING,
    [SEEDED_OFFICE.name]: SAYS_NOTHING,
    [OFFICE_ACT.name]: SAYS_NOTHING,
    [TIE_ATTESTATION.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
