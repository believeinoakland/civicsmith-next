// What money's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ATTESTATION,
  CHECK_PARAMETER,
  CONCERN,
  DETECTOR_GATE,
  DETECTOR_RESULT,
  DETECTOR_SWITCH,
  DETECTOR_VERSION,
  DETECTORS_DUE,
  FACT,
  FUND_TYPE,
  MONEY_SET,
  PROPOSAL,
  SET_ACT,
  WITHDRAWAL,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const MONEY_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [FACT.name]: SAYS_NOTHING,
    [CONCERN.name]: SAYS_NOTHING,
    [WITHDRAWAL.name]: SAYS_NOTHING,
    [ATTESTATION.name]: SAYS_NOTHING,
    [MONEY_SET.name]: SAYS_NOTHING,
    [SET_ACT.name]: SAYS_NOTHING,
    [FUND_TYPE.name]: SAYS_NOTHING,
    [CHECK_PARAMETER.name]: SAYS_NOTHING,
    [DETECTOR_VERSION.name]: versionsReading("detector", "detector", "version"),
    [DETECTOR_SWITCH.name]: SAYS_NOTHING,
    [DETECTOR_GATE.name]: SAYS_NOTHING,
    [DETECTOR_RESULT.name]: SAYS_NOTHING,
    [DETECTORS_DUE.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
