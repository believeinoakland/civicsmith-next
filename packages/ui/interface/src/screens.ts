// Every screen there is, by the package it comes from.

import { about, chooseNewPassword, doorbell, forgot, front, give, join, setup, tour } from "@civicsmith/ui-entry";
import type { AnyScreen } from "@civicsmith/ui-shell";

export const SCREENS: readonly AnyScreen[] = [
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
];
