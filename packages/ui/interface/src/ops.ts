// What the frame asks on every screen, by the names of its owners' ops. Their types alone are imported: a value would
// bring the main program to the browser.

import type { teamZone } from "@civicsmith/kernel-instance";
import type { readTeamPage } from "@civicsmith/slice-public-read";
import type { openItems } from "@civicsmith/ui-feed";
import { opRef, type RefOf } from "@civicsmith/ui-shell";

export const OPS: {
  readonly readTeamPage: RefOf<typeof readTeamPage>;
  readonly teamZone: RefOf<typeof teamZone>;
  readonly openItems: RefOf<typeof openItems>;
} = {
  readTeamPage: opRef<typeof readTeamPage>("read_team_page"),
  teamZone: opRef<typeof teamZone>("team_zone"),
  openItems: opRef<typeof openItems>("open_items"),
};
