// The words of `slice/follow-readings`'s codes.

import type * as FollowReadings from "@civicsmith/slice-follow-readings";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<FollowReadings.FollowSubject, "of">
  | At<FollowReadings.RegisterAbout, "of">
  | FollowReadings.IdentifierIs
  | FollowReadings.FollowAccess
  | FollowReadings.NotRead
  | At<FollowReadings.FollowReading, "because">
  | At<FollowReadings.BodyProgress, "at">
  | FollowReadings.LeftOut
  | FollowReadings.FollowJudged
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  operations: ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"],
} as const satisfies Elsewhere<Met>;

export const followReadings = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    body: "A public body",
    register: "A register",
    register_query: "A register's answer about one identifier",
    dataset: "A dataset",
    policy_portal: "A page that lists policies",
    proceeding: "A proceeding",
    standard: "A standard",
    entity: "A person, body or thing",
    filer: "Filer number",
    license: "License number",
    docket: "Docket number",
    registration: "Registration number",
    other: "Another number",
    open: "Anyone can read it.",
    account: "Only somebody with an account there can read it.",
    fee: "It costs money to read.",
    stopped: "Stopped",
    ended: "Ended",
    act_required: "It stands behind an account or a fee, so a member has to capture it.",
    body_unread: "Civicsmith can't read this body's records yet.",
    address_closed: "A document at this address was removed from the record.",
    policy_over: "The policy was replaced or withdrawn.",
    due: "It was due.",
    member_asked: "A member asked for it.",
    member_gave: "A member brought it in.",
    meetings: "Reading its meetings",
    matters: "Reading its matters",
    seats: "Reading who sits on it",
    done: "Done",
    no_identifier: "It names nobody by an identifier.",
    nobody_registered: "Nobody in the record has that identifier.",
    name_alone: "It gives only a name, and nobody is entered by a name alone.",
    word_unread: "It uses a word Civicsmith doesn't recognize there.",
    refused: "It could not be entered.",
    document_unread: "Its document could not be read.",
    changed: "Changed",
    routine: "Changed in the usual way",
    undetermined: "Undetermined",
  },
  ELSEWHERE,
);

export const followReadingsFollowWrote = vocabulary<Codes<FollowReadings.FollowWrote>>()({
  unchanged: "Unchanged",
  modified: "Changed at its source",
  removed: "Gone from its source",
});

/** Said of the last reading, after how many in a row brought nothing. `leads_elsewhere` is told with the address. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const followReadingsWhyNothingRead = vocabulary<Codes<FollowReadings.WhyNothingRead>>()({
  unreachable: "Its site could not be reached.",
  refused: "Its site refused.",
  leads_elsewhere: "Its address now leads somewhere else.",
  shell_only: "Only the frame of the page came, without its text.",
  held_from_use: "What came is being held back.",
  not_taken: "What came was not a document that can be read.",
  held_by_our_pacing: "Your team is leaving this site alone for a while.",
  stopped_here: "Civicsmith stopped as it worked on this, or sent nothing.",
});
