// What norms' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  CHANGE,
  DETAIL_NAMES,
  EXPUNGED,
  FACT,
  FORCE,
  KNOWN,
  LIMIT_READ,
  NORM,
  OVERRIDE,
  PLACE_UNDETERMINED,
  PORTION,
  RELATION,
  REWRITING,
  TEXT_KEY,
  TEXT_MARK,
  WITHDRAWAL,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORMS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [NORM.name]: SAYS_NOTHING,
    [FACT.name]: SAYS_NOTHING,
    [PORTION.name]: SAYS_NOTHING,
    [FORCE.name]: SAYS_NOTHING,
    [RELATION.name]: SAYS_NOTHING,
    [OVERRIDE.name]: SAYS_NOTHING,
    [KNOWN.name]: SAYS_NOTHING,
    [LIMIT_READ.name]: SAYS_NOTHING,
    [WITHDRAWAL.name]: SAYS_NOTHING,
    [DETAIL_NAMES.name]: SAYS_NOTHING,
    [PLACE_UNDETERMINED.name]: SAYS_NOTHING,
    [CHANGE.name]: SAYS_NOTHING,
    [TEXT_MARK.name]: SAYS_NOTHING,
    [TEXT_KEY.name]: SAYS_NOTHING,
    [EXPUNGED.gone.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
    [REWRITING.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
