// What Civicsmith is, in short, for whoever follows the credit at the foot of a public page.

import { heading, layout, paragraph, type Screen, said, together } from "@civicsmith/ui-shell";
import { AT } from "./parts.ts";

// canon:vd97x0 — Civicsmith is software, never an organization, a firm or a person, and is credited quietly
export const about: Screen<Record<never, never>, Record<never, never>> = {
  id: "about",
  at: AT.about,
  frame: "public",
  title: "screen.about.title",
  landmark: "about",
  memory: {},
  asks: () => ({}),
  draw: () =>
    together(
      heading("screen.about.purpose", "screen.about.title", said("screen.about.what")),
      paragraph(said("screen.about.who")),
      layout("note", said("screen.about.not")),
    ),
};
