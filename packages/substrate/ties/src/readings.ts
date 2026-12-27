// What ties' exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING, versionsReading } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  AWAITING_USE,
  CHOICE,
  CONNECTION,
  DERIVATION,
  DERIVATION_MADE,
  EXPUNGED,
  FEED,
  FILE_JUDGMENT,
  GONE,
  LAST_POSITION,
  PLACEMENT,
  RULE,
  SHARED,
  THEME,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const TIES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [CONNECTION.name]: SAYS_NOTHING,
    [CHOICE.name]: SAYS_NOTHING,
    [RULE.name]: versionsReading("rule", "rule", "version", 2),
    [SHARED.name]: SAYS_NOTHING,
    [FILE_JUDGMENT.name]: SAYS_NOTHING,
    [THEME.name]: SAYS_NOTHING,
    [PLACEMENT.name]: SAYS_NOTHING,
    [DERIVATION.name]: SAYS_NOTHING,
    [DERIVATION_MADE.name]: SAYS_NOTHING,
    [AWAITING_USE.name]: SAYS_NOTHING,
    [FEED.name]: SAYS_NOTHING,
    [LAST_POSITION.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
