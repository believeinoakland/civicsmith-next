// What the package's exported rows name, for whoever sends an export and whoever receives one: no file and no text a
// check follows. Only the team's and its projects' settings, the checks the team wrote, its own AIs and their tests
// travel, to administrators.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  OWN_AI,
  OWN_AI_TEST,
  PROJECT_SETTING,
  TEAM_CHECK,
  TEAM_CHECK_ANSWER,
  TEAM_SETTING,
  TEST_TEXT,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const AI_ACCOUNTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      [TEAM_SETTING, PROJECT_SETTING, TEAM_CHECK, TEAM_CHECK_ANSWER, OWN_AI, OWN_AI_TEST, TEST_TEXT].map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});
