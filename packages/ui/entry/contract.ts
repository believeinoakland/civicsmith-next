// The contract of `ui/entry`: the screens somebody meets before they are at work in a team.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { about as aboutImpl } from "./src/about.ts";
import { doorbell as doorbellImpl } from "./src/doorbell.ts";
import { front as frontImpl } from "./src/front.ts";
import { give as giveImpl } from "./src/give.ts";
import { join as joinImpl } from "./src/join.ts";
import { chooseNewPassword as chooseNewPasswordImpl, forgot as forgotImpl } from "./src/passwords.ts";
import { setup as setupImpl } from "./src/setup.ts";
import { tour as tourImpl } from "./src/tour.ts";

export const front: AnyScreen = defineScreen(frontImpl);
export const tour: AnyScreen = defineScreen(tourImpl);
export const about: AnyScreen = defineScreen(aboutImpl);
export const forgot: AnyScreen = defineScreen(forgotImpl);
export const chooseNewPassword: AnyScreen = defineScreen(chooseNewPasswordImpl);
export const join: AnyScreen = defineScreen(joinImpl);
export const doorbell: AnyScreen = defineScreen(doorbellImpl);
export const give: AnyScreen = defineScreen(giveImpl);
export const setup: AnyScreen = defineScreen(setupImpl);
