// The words of `slice/standing`'s codes.

import type * as Standing from "@civicsmith/slice-standing";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Standing.StandingCadence
  | At<Standing.StandingState, "state">
  | At<Standing.StandingState, "by">
  | At<Standing.ReadingAllowed, "reads">
  | Standing.ReaderAbsent
  | Standing.ReaderFailed
  | At<Standing.NewsRead, "read">
>;

export const standing = vocabulary<Met>()({
  daily: "Every day",
  weekly: "Every week",
  monthly: "Every month",
  running: "Running",
  member_inactive: "Paused, because its member is not active",
  ended: "Ended",
  member: "You ended it.",
  last_day: "Its last day passed.",
  off: "The assistant doesn't read what turns up.",
  on: "The assistant reads what turns up.",
  unable: "The assistant can't read what turns up just now.",
  reader_absent: "Your team has no assistant to read what turns up.",
  reader_failed: "The assistant stopped before it had an answer.",
  not_asked: "The assistant was not asked to read this.",
  waiting: "The assistant has not read this yet.",
  yes: "The assistant read this.",
  no: "The assistant could not read this.",
});
