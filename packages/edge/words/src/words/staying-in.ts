// The words of the acts by which no site is asked and nothing is sent or shown outside, each of which has a counterpart by
// which it is: what they are refused by, and what a screen says of them and where the one that stays inside can't be taken.
// "No site is asked" is of the register's site; the rows kept are stamped as every document is, as no act that keeps one
// says.

import type { ActPair, RefusalPair } from "../bind.ts";
import type { ScreenWord } from "./outside/screens.ts";

export const STAYING_ACTS = {
  take_account_off: ["Take it off your public page", "Your public page no longer says it."],
  look_at_held_register: ["Look at this document", "The document is read here. No site is asked."],
  plan_held_register_import: ["Plan it", "It is worked out here, from the document. No site is asked."],
  import_held_register: [
    "Bring it in",
    "The rows become the whole team's. They are read here, from the document, and no site is asked.",
  ],
  read_held_register_again: ["Read it again", "The document is read here. No site is asked."],
  begin_held_copy: [
    "I captured this in my browser",
    "The site saw your own internet address and, if you were signed in there, who you are. The record will say that you captured this.",
  ],
  stop_sharing_ai_counts: ["Stop sharing counts", "No more counts are sent. What was sent before can't be taken back."],
  keep_ai_test_results: ["Don't send the results", "The results stay with your team."],
} as const satisfies Readonly<Record<string, ActPair>>;

export const STAYING_REFUSALS = {
  site_needed: [
    "This can't be done without asking the register's site. It may keep its headings there, apart from the rows.",
    "Go on only if its site may be asked, under your name in the record.",
  ],
} as const satisfies Readonly<Record<string, RefusalPair>>;

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const STAYING_SCREEN_WORDS = {
  "screen.registers.bytes-read-here": { en: "bytes read from the document" },
  "screen.registers.headings-apart": {
    en: "This register keeps its headings at its site, apart from the rows. Its site is asked for them, under your name in the record. The rows are read here, from the document your team holds.",
    protected: true,
  },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;
