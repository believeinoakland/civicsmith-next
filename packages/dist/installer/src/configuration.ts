// How the installer itself is deployed.
import type { InstallerConfiguration } from "../contract.ts";

// canon:6y1stn — The installer holds nothing of any team's; its configuration has an empty list of bindings, and a test asserts it
export const configuration: InstallerConfiguration = Object.freeze({
  bindings: Object.freeze([] as const),
  requestLogs: false,
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze([]),
});
