// The ops by which runs are read and what a member does with what one said, the consumer that forgets, and the items.

import { answersJudged, answerTaken, judgeAnswer, judges, takes, tellsJudged } from "./answers.ts";
import { proposedAndCited, tellsCited } from "./cited.ts";
import { expungeFromAssistant, expunges } from "./expunging.ts";
import { forgettingConsumer } from "./forgetting.ts";
import { producer } from "./items.ts";
import {
  parseCited,
  parseExpunge,
  parseJudged,
  parseLog,
  parseMarked,
  parsePart,
  parseRun,
  parseRuns,
} from "./parsing.ts";
import { listsRuns, progresses, readRun, readsLog, readsRun, runLog, runProgress, runs } from "./progress.ts";
import { provides } from "./provides.ts";

export const TELLING = {
  ops: [
    provides(readRun, parseRun, readsRun),
    provides(runLog, parseLog, readsLog),
    provides(runs, parseRuns, listsRuns),
    provides(runProgress, parseRun, progresses),
    provides(answerTaken, parseMarked, takes),
    provides(judgeAnswer, parseJudged, judges),
    provides(answersJudged, parsePart, tellsJudged),
    provides(proposedAndCited, parseCited, tellsCited),
    provides(expungeFromAssistant, parseExpunge, expunges),
  ],
  consumers: [forgettingConsumer],
  producer,
} as const;
