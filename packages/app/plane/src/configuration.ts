// What an installation sets for the main program.
import type { MainConfiguration } from "../contract.ts";

export const configuration: MainConfiguration = Object.freeze({
  store: "STORE",
  storeClass: "Store",
  watchdog: "*/5 * * * *",
  cpuMilliseconds: 300_000,
  subrequests: 50_000,
  invocationLogs: false,
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
});
