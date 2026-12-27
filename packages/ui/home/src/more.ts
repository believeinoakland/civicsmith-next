// More: the places of the rail that a phone's tabs don't hold.

import { heading, placeRows, type Screen, said, together } from "@civicsmith/ui-shell";
import { AT } from "./parts.ts";

type Nothing = Record<never, never>;

// canon:y0z1yf — More
// canon:svzte0 — On a phone, the rail becomes five tabs and the dock a sheet
export const more: Screen<Nothing, Nothing> = {
  id: "more",
  at: AT.more,
  frame: "working",
  title: "screen.shell.place-more",
  landmark: "more",
  memory: {},
  asks: () => ({}),
  draw: () =>
    together(
      heading("screen.more.purpose", "screen.shell.place-more", said("screen.more.says")),
      placeRows([
        { place: "projects", to: "/app/projects" },
        { place: "people", to: "/app/people" },
        { place: "settings", to: "/app/settings" },
      ]),
    ),
};
