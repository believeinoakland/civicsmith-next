// Where the program answers.
import type { InstallerPaths } from "../contract.ts";

export const INSTALLER_PATHS: InstallerPaths = Object.freeze({
  install: "/",
  update: "/update",
  callback: "/callback",
  offers: "/api/offers",
  begin: "/api/begin",
  look: "/api/look",
  check: "/api/check",
  nameAddress: "/api/name-address",
  carryOn: "/api/carry-on",
  removal: "/api/removal",
  remove: "/api/remove",
  end: "/api/end",
});
