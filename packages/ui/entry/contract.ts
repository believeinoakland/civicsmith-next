// The contract of `ui/entry`: the screens somebody meets before they are at work in a team. Each is given to the shell
// as it is (`InterfaceParts.screens` of `ui/shell`), and is met at its address; the addresses of the links that carry a
// secret are `ui/shell`'s (`HANDED`). None keeps anything once its reader has left it.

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

/** The team's page, at `/`: who the team is as far as it says, what it published, the ways to hand it material and to see
 *  how it works, and its members' sign-in, with how the last session here ended. The shell leads to it whoever has to
 *  sign in first. */
// canon:cagrsg — Your team's page
export const front: AnyScreen = defineScreen(frontImpl);

/** How the team works, at `/how-we-work`, each step an address of its own (`/how-we-work/2`), the last by whether its
 *  reader is a member. It asks and records nothing. */
// canon:0yperj — How this team works, step by step
export const tour: AnyScreen = defineScreen(tourImpl);

/** An invitation opened, at `/join`, or the team's join link, at `/join/team`, each with its secret: the language, the
 *  handle, told as it is typed whether it can be used, and the password; one press joins and signs in. For somebody who
 *  has just joined it is the page that says so, with their recovery codes and what a browser add-on can do. */
// canon:cvq9k8 — Your invitation
export const join: AnyScreen = defineScreen(joinImpl);

/** Setting up the team's Civicsmith, at `/setup`: for somebody with no account the claim alone, its one-time password
 *  taken from the link where it carries one; for an administrator every part of setup; for another member that there is
 *  nothing to do. */
// canon:f02fb3 — Set up your team's Civicsmith
export const setup: AnyScreen = defineScreen(setupImpl);

/** Getting back in, at `/forgot-password`: with a recovery code there and then, and what to do without one. */
// canon:4bdaaa — Forgot your password
export const forgot: AnyScreen = defineScreen(forgotImpl);

/** Choosing a new password by a one-time link, at `/new-password` with its secret. It says that a link one administrator
 *  made for another opens only in a browser where that one signed in before, and, where it was refused for that, what
 *  else they can do. */
// canon:91cyry — Choose a new password
export const chooseNewPassword: AnyScreen = defineScreen(chooseNewPasswordImpl);

/** Handing material to the team with no account, at `/hand-over`: what happens to it, the bounds that hold, and the
 *  receipt, shown once; and a source's answer to what the team asked them. */
// canon:hd7czd — Hand material to the team
export const doorbell: AnyScreen = defineScreen(doorbellImpl);

/** The page that receives a copy from Civicsmith's browser tool, at `/give` (`GIVE_PATH` of `tool/browser-capture`). It
 *  hears the window that opened it, so it is served, as every page signing in passes through is, with a
 *  `Cross-Origin-Opener-Policy` of `unsafe-none`. */
// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const give: AnyScreen = defineScreen(giveImpl);

/** What Civicsmith is, at `/about`: where the credit at the foot of a public page leads. */
// canon:vd97x0 — Civicsmith is software, never an organization, a firm or a person, and is credited quietly
export const about: AnyScreen = defineScreen(aboutImpl);
