// Help: how a spot-check works, in words that hold for every one.

import { heading, paragraph, type Screen, said, section, together } from "@civicsmith/ui-shell";
import { AT } from "./parts.ts";

type Nothing = Record<never, never>;

const PARTS = [
  ["screen.help-spot-checks.does", "screen.calculation.how-does"],
  ["screen.help-spot-checks.random", "screen.calculation.how-random"],
  ["screen.help-spot-checks.result", "screen.calculation.how-result"],
  ["screen.help-spot-checks.not", "screen.calculation.how-not"],
  ["screen.help-spot-checks.visit", "screen.calculation.how-visit"],
] as const;

// canon:qpzh0r — Help: How spot-checks work
export const spotChecks: Screen<Nothing, Nothing> = {
  id: "help-spot-checks",
  at: AT.spotChecks,
  frame: "working",
  title: "screen.calculation.how",
  place: "projects",
  memory: {},
  asks: () => ({}),
  draw: () =>
    together(
      heading("screen.help-spot-checks.purpose", "screen.calculation.how", said("screen.help-spot-checks.says")),
      ...PARTS.map(([title, words]) => section(title, paragraph(said(words)))),
    ),
};
