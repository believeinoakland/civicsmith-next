// What entities' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ALIAS,
  CHANGE,
  DISPUTE,
  ENTITY,
  EXPUNGED,
  GONE,
  IDENTIFIER,
  LAST_POSITION,
  NAMED,
  NUMBER_KEY,
  NUMBER_MARK,
  REFERENCE,
  RELATION,
  RESOLUTION,
  STALE,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const ENTITIES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [ENTITY.name]: SAYS_NOTHING,
    [ALIAS.name]: SAYS_NOTHING,
    [RELATION.name]: SAYS_NOTHING,
    [IDENTIFIER.name]: SAYS_NOTHING,
    [REFERENCE.name]: SAYS_NOTHING,
    [STALE.name]: SAYS_NOTHING,
    [RESOLUTION.name]: SAYS_NOTHING,
    [DISPUTE.name]: SAYS_NOTHING,
    [CHANGE.name]: SAYS_NOTHING,
    [LAST_POSITION.name]: SAYS_NOTHING,
    [NAMED.name]: SAYS_NOTHING,
    [NUMBER_MARK.name]: SAYS_NOTHING,
    [NUMBER_KEY.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
