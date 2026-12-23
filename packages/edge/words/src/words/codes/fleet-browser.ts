// The words of `fleet/browser`'s codes.

import type * as Browser from "@civicsmith/fleet-browser";
import { type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<Browser.BrowserNotice>;

export const browser = vocabulary<Met>()({
  "written-by-civicsmith":
    "The part of your team's Civicsmith that keeps your sign-in was written by Civicsmith's makers.",
  "replaceable-by-hosting-account":
    "Whoever controls the account your team's Civicsmith runs in could replace that part with one that reads sign-ins.",
  "readable-by-changed-civicsmith":
    "The page you sign in through is Civicsmith's own. A Civicsmith changed to do so could read your sign-in as you make it.",
});
