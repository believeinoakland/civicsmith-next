// Settings: every setting in one list, as the ways to the screens that hold them.

import { heading, type Screen, type ScreenView, said, section, together, type View } from "@civicsmith/ui-shell";
import { AT, toNotes, waysTo } from "./parts.ts";

type Nothing = Record<never, never>;

const yours = ({ offers }: ScreenView<Nothing, Nothing>): View =>
  section(
    "screen.settings.yours",
    waysTo(["account", "screen.account.title", "subject"], ["ties", "screen.ties.title", "group"], ...toNotes(offers), [
      "recoveryCodes",
      "screen.recovery.title",
      "signed",
    ]),
  );
const theTeams: View = section(
  "screen.settings.team",
  waysTo(
    ["team", "screen.team.title", "group"],
    ["identity", "screen.identity.title", "group"],
    ["members", "screen.members.title", "subject"],
    ["places", "screen.places.title", "group"],
    ["security", "screen.security.title", "status"],
    ["updates", "screen.updates.title", "changed"],
    ["translations", "screen.translations.title", "wizard"],
  ),
);

// canon:nsavhn — Settings
export const settings: Screen<Nothing, Nothing> = {
  id: "settings",
  at: AT.settings,
  frame: "working",
  title: "screen.settings.title",
  place: "settings",
  opensPlace: true,
  memory: {},
  asks: () => ({}),
  draw: (view) => {
    const { me } = view;
    return together(
      heading(
        "screen.settings.purpose",
        "screen.settings.title",
        said(me?.administrator === true ? "screen.settings.says-both" : "screen.settings.says"),
      ),
      yours(view),
      // canon:ey2qg5 — An act the member may not perform is absent, never grayed, and no act is drawn before the member is known
      me?.administrator === true ? theTeams : null,
      section("screen.settings.everyone", waysTo(["bias", "screen.bias.title", "flagged"])),
    );
  },
};
