// What bias' exported rows name, for whoever sends an export and whoever receives one. Pure.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ADOPTION,
  DEBT,
  ENTRY,
  EVIDENCE,
  FELL,
  KEPT,
  PROPOSAL,
  PROPOSAL_WORDS,
  REMAKE,
  REVISION,
  SET,
  SETTLEMENT,
  STANDS,
  STATEMENT,
} from "./tables.ts";

/** What a revision is a version of, by which its history is told from every other table's. */
const OF = "bias_set";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const BIAS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [SET.name]: SAYS_NOTHING,
    [REVISION.name]: versionsReading(OF, "set_id", "revision"),
    [STATEMENT.name]: SAYS_NOTHING,
    [STANDS.name]: SAYS_NOTHING,
    [ENTRY.name]: SAYS_NOTHING,
    [ADOPTION.name]: SAYS_NOTHING,
    [DEBT.name]: SAYS_NOTHING,
    [SETTLEMENT.name]: SAYS_NOTHING,
    [REMAKE.name]: SAYS_NOTHING,
    [EVIDENCE.name]: SAYS_NOTHING,
    [KEPT.name]: SAYS_NOTHING,
    [FELL.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [PROPOSAL_WORDS.name]: SAYS_NOTHING,
  }),
  // A revision expunged leaves a gap in its set's history.
  accounts: ({ table, key }) => ({
    items: table === REVISION.name && typeof key.set_id === "string" ? [`${OF}:${key.set_id}`] : [],
    texts: [],
  }),
});
