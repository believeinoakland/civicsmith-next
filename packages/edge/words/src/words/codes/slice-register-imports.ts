// The words of `slice/register-imports`' codes: bringing rows in from a public register, watching it, and the alerts of
// an outside service; and of what its refusals tell.

import type * as RegisterImports from "@civicsmith/slice-register-imports";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of a filter, or of what was said of a file, it is about, that a
 *  register's headings gave nothing, and why a source could not be read to its end; and why an import or an alert was
 *  changed, in its history. The contract has no type of the first or the last. */
type Told =
  | "amount"
  | "covers"
  | "date"
  | "days"
  | "entry_kinds"
  | "identifiers"
  | "names"
  | "organizations"
  | "places"
  | "standing"
  | "headings_address"
  | "asked_again"
  | "last_day"
  | "set_going"
  | "taken_over";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | At<RegisterImports.ImportFrom, "at">
  | RegisterImports.ImportFor
  | RegisterImports.NotWatched
  | At<RegisterImports.ImportPlan, "watched.every">
  | At<RegisterImports.ImportReading, "because">
  | At<RegisterImports.ImportReading, "doing">
  | Exclude<Codes<At<RegisterImports.ReadingCut, "why">>, "source">
  | RegisterImports.AlertServiceName
  | Extract<RegisterImports.AlertNotRunning, "not_connected" | "key_refused" | "keys_unready">
  | At<RegisterImports.RegisterWork, "want">
  | At<RegisterImports.RegisterProposal, "propose">
  | At<AnswerOf<typeof RegisterImports.acceptForRegisters>, "took">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "follow-readings": ["act_required", "member_asked"],
  "register-list": ["no_longer_listed", "headings_address"],
  registers: [
    "amount",
    "covers",
    "date",
    "days",
    "entry_kinds",
    "identifiers",
    "names",
    "organizations",
    "places",
    "standing",
  ],
  "register-imports.alert-not-running": ["not_connected", "key_refused", "keys_unready"],
  "register-imports.reading-cut": [
    "file_changed",
    "headings_changed",
    "register_changed",
    "period_unconfirmed",
    "held_from_use",
    "stopped",
  ],
} as const satisfies Elsewhere<Met>;

export const registerImports = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    asked_again: "It was asked for again.",
    last_day: "Its last day was set.",
    set_going: "A member set it going.",
    taken_over: "Taken over by another member",
    source: "From the register's own site",
    document: "From a document in the record",
    team: "For the whole team",
    no_project: "It was brought in for the whole team, and no project has said that it is interested.",
    asks_by_name: "It asks by a name that may be a person's, and only a member makes such a search.",
    source_whole: "Its site gives the file only as a whole, and it is too large to be read that way.",
    ended: "Its last day has passed.",
    member_chose: "A member chose not to watch it.",
    weekly: "Every week",
    watched: "It is watched, and its turn came.",
    waiting: "Waiting",
    reading: "Reading",
    awaiting_verdict: "Waiting until its files are checked",
    taking_rows: "Taking in the rows",
    done: "Done",
    cut: "Ended before all of it was read",
    courtlistener: "CourtListener",
    search: "A search of the rows held",
    matches: "Whom the numbers in the rows belong to",
    watches: "Numbers worth watching",
    match: "Whose a number is",
    watch: "A number to watch",
  },
  ELSEWHERE,
);

export const registerImportsPlanCount = vocabulary<Codes<At<RegisterImports.PlanCount, "count">>>()({
  not_asked: "Not counted",
  going_on: "Being counted",
  done: "Counted",
  ended: "Ended before every row was counted",
});

export const registerImportsReadingCut = vocabulary<
  Codes<At<RegisterImports.ReadingCut, "why"> | At<RegisterImports.PlanCount, "cut.why">>,
  Record<never, never>,
  { operations: readonly ["member_gone"] }
>()(
  {
    source: "Its site refused, failed or could not be reached.",
    file_changed: "The file changed while it was being read.",
    headings_changed: "The headings of the file are not the ones this register had.",
    register_changed: "What is said of the register has changed since.",
    source_whole: "Its site gives the file only as a whole, and it is too large to be read that way.",
    // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
    period_unconfirmed: "The file says that it covers another period than a member confirmed. No row of it came in.",
    held_from_use: "What came is being held back.",
    stopped: "A member stopped it.",
  },
  { operations: ["member_gone"] },
);

export const registerImportsAlertNotRunning = vocabulary<
  Codes<RegisterImports.AlertNotRunning>,
  Record<never, never>,
  {
    operations: readonly ["fetching_paused", "pause_unread", "member_gone", "stopped", "ended", "project_deactivated"];
  }
>()(
  {
    not_connected: "Its service is not connected.",
    key_refused: "Its service refuses your team's key.",
    keys_unready: "Your team's key to its service can't be opened: a part of your team's Civicsmith is not set up.",
  },
  {
    operations: ["fetching_paused", "pause_unread", "member_gone", "stopped", "ended", "project_deactivated"],
  },
);
