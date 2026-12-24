// What the frame asks on every screen, by the names of its owners' ops. Their types alone are imported: a value would
// bring the main program to the browser.

import type { teamZone } from "@civicsmith/kernel-instance";
import type { readTeamPage } from "@civicsmith/slice-public-read";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

export const OPS: {
  readonly readTeamPage: RefOf<typeof readTeamPage>;
  readonly teamZone: RefOf<typeof teamZone>;
} = {
  readTeamPage: opRef<typeof readTeamPage>("read_team_page"),
  teamZone: opRef<typeof teamZone>("team_zone"),
};
