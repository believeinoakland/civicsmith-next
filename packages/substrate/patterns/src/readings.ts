// What this package's exported rows name, for whoever sends an export and whoever receives one: no file, text or
// history, and no source.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PATTERNS_PACKAGE } from "./declare.ts";
import { PATTERN_GATE, PATTERN_RESULT, PATTERN_SWITCH } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PATTERNS_READINGS: OwnerReadings = Object.freeze({
  owner: PATTERNS_PACKAGE.name,
  tables: Object.freeze({
    [PATTERN_GATE.name]: SAYS_NOTHING,
    [PATTERN_SWITCH.name]: SAYS_NOTHING,
    [PATTERN_RESULT.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
