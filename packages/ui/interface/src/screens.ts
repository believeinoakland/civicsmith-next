// Every screen there is, by the package it comes from.

import { contradiction, document } from "@civicsmith/ui-document";
import { about, chooseNewPassword, doorbell, forgot, front, give, join, setup, tour } from "@civicsmith/ui-entry";
import { add, archive, file, held, inbox, leads, source, watched } from "@civicsmith/ui-intake";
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
  // `ui/intake`
  add,
  held,
  archive,
  file,
  inbox,
  source,
  leads,
  watched,
  // `ui/document`
  document,
  contradiction,
];
