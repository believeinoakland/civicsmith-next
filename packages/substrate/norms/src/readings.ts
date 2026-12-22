// What norms' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ADOPTION,
  BENCHMARK,
  DETAIL_NAMES,
  FACT,
  FORCE,
  IMPOSITION,
  KNOWN,
  NORM,
  OVERRIDE,
  PLACE_UNDETERMINED,
  PORTION,
  PROPOSAL,
  RELATION,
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
    [ADOPTION.name]: SAYS_NOTHING,
    [IMPOSITION.name]: SAYS_NOTHING,
    [BENCHMARK.name]: SAYS_NOTHING,
    [KNOWN.name]: SAYS_NOTHING,
    [WITHDRAWAL.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [DETAIL_NAMES.name]: SAYS_NOTHING,
    [PLACE_UNDETERMINED.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
