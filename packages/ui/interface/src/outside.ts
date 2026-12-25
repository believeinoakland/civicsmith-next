// What somebody who isn't signed in is brought: the screens they can open, and the frame around them. A package named here
// is brought to every reader of a public page, so one of a member's screens goes to `screens.ts`.

import { about, chooseNewPassword, doorbell, forgot, front, give, join, setup, tour } from "@civicsmith/ui-entry";
import { publicDocket, publishedCase, publishedEdition, reviewCopy } from "@civicsmith/ui-published";
import type { AnyScreen, InterfaceParts } from "@civicsmith/ui-shell";
import { FRAME } from "./frame.ts";

export const OUTSIDE_SCREENS: readonly AnyScreen[] = [
  // `ui/entry`
  front,
  tour,
  join,
  setup,
  forgot,
  chooseNewPassword,
  doorbell,
  give,
  about,
  // `ui/published`
  publishedCase,
  publishedEdition,
  publicDocket,
  reviewCopy,
];

export const OUTSIDE: InterfaceParts = { ...FRAME, screens: OUTSIDE_SCREENS };
