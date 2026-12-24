// The parts the shell is started with: each is here once, so that a package that comes to offer one is added in one place.

import type { TeamPage } from "@civicsmith/slice-public-read";
import { type InterfaceParts, look, type TeamShown, taken } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { SCREENS } from "./screens.ts";

/** Where the public door answers the team's logo. `publicPath`, which makes the address, would bring its package's whole
 *  program to the browser; the test holds the two together. */
const LOGO_AT = "/public/logo";

/** Takes the team's public page, and returns what the frame says of the team. The short name is left to the places that
 *  show an address or a signature. */
// canon:4za2hj — The team's display name leads where people read, its short name where an address or a signature is shown
// canon:nasjdn — A team may add its own logo; it is optional, and the team's name is always in words too
export const teamShown = ({ identity: { team, logo } }: Pick<TeamPage, "identity">): TeamShown => ({
  name: typeof team === "string" ? null : team.displayName,
  logo: logo === null ? null : LOGO_AT,
});

export const interfaceParts: InterfaceParts = {
  screens: SCREENS,
  assistant: null,
  guide: null,
  team: taken(look(OPS.readTeamPage, {}), teamShown),
  zone: taken(look(OPS.teamZone, {}), ({ zone }) => zone),
  openItems: null,
  test: null,
  language: null,
};
