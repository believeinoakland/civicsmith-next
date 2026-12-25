// Every screen there is, by the package it comes from.

import { contradiction, document } from "@civicsmith/ui-document";
import { about, chooseNewPassword, doorbell, forgot, front, give, join, setup, tour } from "@civicsmith/ui-entry";
import { ask, explore, find, findIn, registers } from "@civicsmith/ui-find";
import { add, archive, file, held, inbox, leads, source, watched } from "@civicsmith/ui-intake";
import { publicDocket, publishedCase, publishedEdition, reviewCopy } from "@civicsmith/ui-published";
import {
  account,
  bias,
  identity,
  members,
  notes,
  places,
  recoveryCodes,
  security,
  settings,
  team,
  ties,
  translations,
  updates,
} from "@civicsmith/ui-settings";
import type { AnyScreen } from "@civicsmith/ui-shell";
import { people, person } from "@civicsmith/ui-subjects";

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
  // `ui/find`
  find,
  findIn,
  ask,
  explore,
  registers,
  // `ui/subjects`
  people,
  person,
  // `ui/published`
  publishedCase,
  publishedEdition,
  publicDocket,
  reviewCopy,
  // `ui/settings`
  settings,
  account,
  recoveryCodes,
  ties,
  notes,
  identity,
  members,
  team,
  places,
  security,
  updates,
  translations,
  bias,
];
