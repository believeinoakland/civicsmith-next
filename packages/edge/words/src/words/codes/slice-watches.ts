// The words of `slice/watches`'s codes.

import type * as Watches from "@civicsmith/slice-watches";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Watches.MeetingsNamed, "next.from">
  | Watches.MeetingUntold
  | At<Watches.WatchRef, "of">
  | At<Watches.WatchLink, "asked.because">
  | At<Watches.WatchAnswer, "answer">
  | Watches.LooksSaid
>;

/** What nobody meets, each with why (`UnmetWhy`): of a document nobody named a body for, the answer is that nobody did. */
const UNMET = { body_unnamed: "shape" } as const satisfies Unworded<Met>;

export const watches = vocabulary<Met, typeof UNMET>()({
  held: "from a meeting in the record",
  expected: "from when it usually meets",
  no_meeting: "because no meeting is known",
  notice_unread: "because the rule about notice before a meeting can't be read",
  notice_undetermined: "because the rule about notice before a meeting can't be worked out",
  follow: "Something followed",
  address: "An address watched",
  duty: "A duty",
  question: "A question that is asked again",
  plan_closed: "because its plan was closed",
  promises_met: "because every promise in its plan was kept",
  stop: "Stop",
  on: "An AI may look by itself through what you hold in confidence, for what bears on another project's question",
  off: "No AI looks by itself through what you hold in confidence. The names in it decide",
  off_since_put_back:
    "No AI looks by itself through what you hold in confidence, since your team's copy was put back and doesn't hold what you had chosen. You can switch it on again",
});

export const watchesUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
