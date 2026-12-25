// The words of `slice/standing-acts`'s codes.

import type * as StandingActs from "@civicsmith/slice-standing-acts";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | StandingActs.Frequency
  | StandingActs.NotRunning
  | StandingActs.PauseNow
  | At<StandingActs.FrequencyReason, "reason">
  | StandingActs.FieldFault
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  refusal: ["address_malformed", "address_not_https", "address_not_public"],
} as const satisfies Elsewhere<Met>;

export const standingActs = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    hourly: "Every hour",
    daily: "Every day",
    weekly: "Every week",
    monthly: "Every month",
    per_meeting: "Before each meeting",
    fetching_paused: "Fetching on its own is paused for your team.",
    pause_unread: "It can't be told just now whether fetching is paused.",
    member_gone: "The member behind it is no longer active.",
    browser_unread: "Civicsmith hasn't yet seen which browser the member behind it uses.",
    stopped: "It was stopped.",
    ended: "Its last day has passed.",
    unwatchable: "It can't be watched.",
    meetings_unread: "When the body meets can't be told.",
    done: "It is done.",
    not_in_force: "Nobody has put it in force yet.",
    project_closed: "Its project is closed.",
    project_deactivated: "Its project has been stood down.",
    project_unread: "Its project can't be read just now.",
    backlog_full: "Too many documents are waiting to be reviewed.",
    backlog_unread: "How many documents wait to be reviewed can't be told just now.",
    changes_rarely: "because it changes rarely",
    changes_often: "because it changes often",
    deadline_approaching: "because a deadline is near",
    unreliable: "because the source often fails",
    own_words: "for a reason in the member's own words",
    malformed: "This can't be read.",
    blank_or_lines: "This is empty, or has more than one line.",
    out_of_bounds: "This is outside the range allowed.",
    repeated: "This is given twice.",
    prefix_has_query: "Leave out everything from the question mark on.",
    out_of_scope: "This address lies outside the part of the site to be searched.",
    term_unreadable: "This search can't be read.",
    term_construct: "This way of searching can't be used here.",
    term_too_large: "This search has too many parts.",
    format_unknown: "Civicsmith does not recognize this kind of file.",
    budget_below_pages: "This is fewer than the pages it has to read.",
  },
  ELSEWHERE,
);

export const standingActsActEntryDid = vocabulary<Codes<At<StandingActs.ActEntry, "did">>>()({
  changed: "Changed",
  stopped: "Stopped",
  made: "Made",
  not_run: "Not run",
  set_going: "Set going again",
  taken_over: "Taken over by another member",
  words_expunged: "Words were removed for good.",
  end_set: "Its last day was set.",
  ratified: "Put in force",
  frequency_set: "How often it is looked at was set.",
  version_taken: "A new version was taken as the one to compare with.",
});

/** What of an act was removed for good. */
export const standingActsWordsExpunged = vocabulary<
  Codes<Extract<StandingActs.ActEntry, { readonly did: "words_expunged" }>["what"]>
>()({
  earlier: "What it said before, and every reason written on it",
  whole: "All that it said",
});
