// What the package's exported rows name, for whoever sends an export and whoever receives one: no item, file or text.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import { TEAM_CHOICE } from "./tables.ts";

export const WEB_SEARCH_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [TEAM_CHOICE.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});
