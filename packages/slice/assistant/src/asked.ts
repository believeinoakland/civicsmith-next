// What this part of the package provides: asking for a run, and what its member does with it while it waits.

import { ofRequest, runOfRequest } from "./handed.ts";
import { parseAnswer, parseAsked, parseRequest, parseRun, parseStart } from "./parsing.ts";
import { provides } from "./provides.ts";
import { quoted, quoteRun } from "./quote.ts";
import { started, startRun } from "./starting.ts";
import { answered, answerRunWait, stopped, stopRun } from "./waiting.ts";

export const ASKING = {
  ops: [
    provides(quoteRun, parseAsked, quoted),
    provides(startRun, parseStart, started),
    provides(stopRun, parseRun, stopped),
    provides(answerRunWait, parseAnswer, answered),
    provides(runOfRequest, parseRequest, ofRequest),
  ],
  consumers: [],
} as const;
