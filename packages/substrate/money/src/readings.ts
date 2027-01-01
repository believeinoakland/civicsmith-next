// What money's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ATTESTATION,
  CONCERN,
  EVENT_TIE,
  EXPUNGED,
  FACT,
  FUND_TYPE,
  GONE,
  MONEY_SET,
  PROPOSAL,
  SAME_FACT,
  SAME_SAID,
  SET_ACT,
  STANDING_SAID,
  WITHDRAWAL,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const MONEY_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [FACT.name]: SAYS_NOTHING,
    [CONCERN.name]: SAYS_NOTHING,
    [EVENT_TIE.name]: SAYS_NOTHING,
    [WITHDRAWAL.name]: SAYS_NOTHING,
    [ATTESTATION.name]: SAYS_NOTHING,
    [STANDING_SAID.name]: SAYS_NOTHING,
    [SAME_SAID.name]: SAYS_NOTHING,
    [SAME_FACT.name]: SAYS_NOTHING,
    [MONEY_SET.name]: SAYS_NOTHING,
    [SET_ACT.name]: SAYS_NOTHING,
    [FUND_TYPE.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
