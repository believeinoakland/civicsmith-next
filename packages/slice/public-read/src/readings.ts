// What this package's exported rows name, for whoever sends an export and whoever receives one.
import { parseSha256 } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, type Row, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { CHECKS, LOGOS, MATTER_STAKES, OPENINGS, PACKAGE_NAME, SETTINGS, SETTINGS_CONTINUED } from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_READ_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [SETTINGS.name]: SAYS_NOTHING,
    [SETTINGS_CONTINUED.name]: SAYS_NOTHING,
    [LOGOS.name]: SAYS_NOTHING,
    [CHECKS.name]: SAYS_NOTHING,
    [MATTER_STAKES.name]: SAYS_NOTHING,
    [OPENINGS.name]: Object.freeze({
      says: Object.freeze(["texts"] as const),
      read: ({ sha256, text }: Row) => {
        const digest = parseSha256(sha256);
        if (!digest.ok || typeof text !== "string") return null;
        return { names: [], texts: [{ sha256: digest.value, text }], wholes: [], history: [], standsAt: [] };
      },
    }),
  }),
  accounts: () => ({ items: [], texts: [] }),
});
