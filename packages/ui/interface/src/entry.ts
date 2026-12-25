// The screens of `ui/entry`: the team's page and those around it. Whoever opens one of them, signed in or not, is brought
// this file, so a member's screen of another package goes to `screens.ts`.

import { about, chooseNewPassword, doorbell, forgot, front, give, join, setup, tour } from "@civicsmith/ui-entry";
import type { AnyScreen } from "@civicsmith/ui-shell";

export const ENTRY_SCREENS: readonly AnyScreen[] = [
  front,
  tour,
  join,
  setup,
  forgot,
  chooseNewPassword,
  doorbell,
  give,
  about,
];
