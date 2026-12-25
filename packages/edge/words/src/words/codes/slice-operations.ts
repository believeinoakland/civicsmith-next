// The words of `slice/operations`'s codes.

import type * as Operations from "@civicsmith/slice-operations";
import type * as StandingActs from "@civicsmith/slice-standing-acts";
import type * as Sweeps from "@civicsmith/slice-sweeps";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | StandingActs.Frequency
  | At<Sweeps.StandingProposal, "of">
  | At<Operations.RequestFields, "cadence">
  | At<Sweeps.SweepFields, "cadence">
  | StandingActs.NotRunning
  | StandingActs.PauseNow
  | At<Operations.FoundFirst, "found">
  | At<Operations.FoundUnchanged, "found">
  | At<Operations.FoundUnchanged, "by">
  | At<Operations.FoundChanged, "found">
  | At<Operations.FoundChanged, "judged">
  | At<Operations.FoundWaiting, "found">
  | At<Operations.FoundWaiting, "for">
  | At<Operations.FoundIndeterminate, "found">
  | Operations.CannotTell
  | At<Operations.FoundRemoved, "found">
  | At<Operations.FoundNotFollowed, "found">
  | At<Operations.FoundNotFollowed, "why">
  | At<Operations.FoundHeldBack, "found">
  | At<Operations.FoundNotTaken, "found">
  | At<Operations.FoundNotTaken, "why">
  | At<Operations.FoundNotSent, "found">
  | Operations.WatchBasis
  | At<Operations.Schedule, "governs">
  | At<Operations.Schedule, "watching">
  | At<StandingActs.FrequencyReason, "reason">
  | StandingActs.FieldFault
  | Sweeps.SweepState
  | At<Sweeps.SweepCondition, "condition">
  | At<Sweeps.RunEnded, "cut">
  | At<Sweeps.ListingRead, "read">
  | Sweeps.LinkSkipped
  | At<Sweeps.DueAct, "of">
  | At<Sweeps.StandingWork, "of">
  | Operations.RestsOn
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["browser_stopped", "capture_stopped"],
  gathering: ["format_not_taken"],
  refusal: [
    "address_not_covered",
    "own_host",
    "address_malformed",
    "address_not_https",
    "address_not_public",
    "over_limit_text",
    "over_limit_archive",
    "over_limit_pdf",
    "over_limit_image",
    "over_limit_sheet",
    "over_limit_other",
    "files_unavailable",
    "address_closed",
  ],
} as const satisfies Elsewhere<Met>;

export const operations = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    hourly: "Every hour",
    daily: "Every day",
    weekly: "Every week",
    monthly: "Every month",
    per_meeting: "Before each meeting",
    watch: "A watch",
    request: "A request",
    sweep: "A regular search of a site",
    once: "Once",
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
    first: "Seen for the first time",
    unchanged: "Unchanged",
    same_bytes: "because the file is the same, byte for byte",
    only_machinery: "because only the page's inner workings changed",
    only_surroundings: "because only what stands around the text changed",
    changed: "Changed",
    routine: "Changed in the usual way",
    undetermined: "Undetermined",
    waiting: "Waiting",
    capture: "for the page to be captured",
    safety_check: "for its safety check",
    reading: "for it to be read",
    indeterminate: "It can't be told.",
    shell: "Only the frame of the page came, without its text.",
    not_rendered: "The page did not open in the browser.",
    held_from_use: "What came is being held back.",
    version_removed: "The version to compare with was removed.",
    other_address: "The address led to another one.",
    removed: "Gone from its source",
    not_followed: "Not followed any further",
    too_many: "because the address changed too often",
    held_back: "Left alone for a while",
    not_taken: "Not taken",
    drive_not_a_document: "because it is a folder on Google Drive, or no document",
    drive_shell: "because Google Drive showed its own page in place of the document",
    not_sent: "Not asked for",
    asked: "A member asked for it.",
    proposed: "It was proposed, and a member took it up.",
    investigation: "It belongs to a plan.",
    own: "as a member set it",
    contract: "as its kind of document changes",
    unread: "It can't be told how often just now.",
    nothing: "Nothing says how often.",
    membership: "for what is added and taken off",
    substance: "for what it says",
    unmonitorable: "It can't be watched.",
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
    unratified: "Not in force: an owner has not agreed to it",
    in_force: "In force",
    out_of_force: "No longer in force",
    held_at_ceiling: "It found as much as it may take, so there may be more.",
    yield_anomaly: "It found far more or far less than usual.",
    pages_unreachable: "Some of its pages could not be reached.",
    redirected_out: "Its pages lead somewhere else.",
    silent: "It has found nothing for a long time.",
    sweep_changed: "because it was changed meanwhile",
    next_turn_came: "because its next turn came",
    read: "Read",
    not_reached: "Not reached",
    no_links_readable: "No links could be read on it.",
    too_large: "Too large",
    already_filed: "It is in the record already.",
    already_held: "Your team already holds it.",
    budget_spent: "It had taken as much as it may.",
    format_not_taken_before: "It was of another kind of file before.",
    objective: "Something the project aims at",
    finding: "A finding the project published",
  },
  ELSEWHERE,
);

export const operationsLookBecause = vocabulary<Codes<At<Operations.Look, "because">>>()({
  due: "It was due.",
  member_asked: "A member asked for it.",
  archive_due: "A web archive was to be asked.",
});

export const operationsActEntryDid = vocabulary<Codes<At<StandingActs.ActEntry, "did">>>()({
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

export const operationsFoundUnreachableFound = vocabulary<Codes<At<Operations.FoundUnreachable, "found">>>()({
  refused: "The source refused.",
  unreachable: "The source could not be reached.",
});
