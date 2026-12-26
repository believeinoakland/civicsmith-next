// The ops by which a member asks for a run, and those by which they answer it, attend it and lend it a sign-in.

import { attendRun, attends, directRunLogin, directs, openRunLogin, opensLogin } from "./attending.ts";
import { ofRequest, runOfRequest } from "./handed.ts";
import { parseAnswer, parseAsked, parseLogin, parseOpening, parseRequest, parseRun, parseStart } from "./parsing.ts";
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
/** While it works. */
export const ATTENDING = {
  ops: [
    provides(attendRun, parseRun, attends),
    provides(directRunLogin, parseLogin, directs),
    provides(openRunLogin, parseOpening, opensLogin),
  ],
  consumers: [],
} as const;
