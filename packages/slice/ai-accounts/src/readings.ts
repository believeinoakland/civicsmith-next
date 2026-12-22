// What the package's exported rows name, for whoever sends an export and whoever receives one: no file and no text a
// check follows. Only the team's own settings, its own AIs and their tests travel, to administrators.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { OWN_AI, OWN_AI_TEST, TEAM_SETTING } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AI_ACCOUNTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries([TEAM_SETTING, OWN_AI, OWN_AI_TEST].map((table) => [table.name, SAYS_NOTHING])),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
