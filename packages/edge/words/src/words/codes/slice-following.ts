// The words of `slice/following`'s codes.

import type * as FollowReadings from "@civicsmith/slice-follow-readings";
import type * as Following from "@civicsmith/slice-following";
import type * as Watches from "@civicsmith/slice-watches";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<FollowReadings.FollowSubject, "of">
  | At<FollowReadings.RegisterAbout, "of">
  | FollowReadings.IdentifierIs
  | FollowReadings.FollowAccess
  | FollowReadings.NotRead
  | At<FollowReadings.FollowReading, "because">
  | At<FollowReadings.BodyProgress, "at">
  | At<Following.FollowEntry, "did">
  | At<FollowReadings.RowChanged, "why">
  | FollowReadings.LeftOut
  | FollowReadings.FollowJudged
  | At<Watches.MeetingsNamed, "next.from">
  | Watches.MeetingUntold
  | At<Watches.WatchRef, "of">
  | At<Watches.WatchLink, "asked.because">
  | At<Watches.WatchAnswer, "answer">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  operations: ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"],
} as const satisfies Elsewhere<Met>;

export const following = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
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
    made: "Followed",
    changed: "Changed",
    set_going: "Set going again",
    taken_over: "Taken over by another member",
    taken_up: "Taken up from a proposal",
    stopped: "Stopped",
    words_expunged: "Words were removed for good.",
    end_set: "Its last day was set.",
    ended: "Ended",
    not_read: "Not read",
    undetermined: "Undetermined",
    key_missing: "because a row has nothing to tell it by",
    key_repeated: "because two rows can't be told apart",
    no_identifier: "It names nobody by an identifier.",
    nobody_registered: "Nobody in the record has that identifier.",
    name_alone: "It gives only a name, and nobody is entered by a name alone.",
    word_unread: "It uses a word Civicsmith doesn't recognize there.",
    refused: "It could not be entered.",
    document_unread: "Its document could not be read.",
    routine: "Changed in the usual way",
    held: "from a meeting in the record",
    expected: "from when it usually meets",
    body_unnamed: "because it isn't said which body it belongs to",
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
  },
  ELSEWHERE,
);

export const followingRowChangedBecame = vocabulary<
  Codes<At<FollowReadings.RowChanged, "became">>,
  Record<never, never>,
  { following: readonly ["undetermined", "changed"] }
>()(
  {
    removed: "Taken off",
    added: "Added",
  },
  { following: ["undetermined", "changed"] },
);

export const followingFollowEntryWhy = vocabulary<
  Codes<At<Following.FollowEntry, "why">>,
  Record<never, never>,
  {
    following: readonly ["ended", "stopped", "act_required", "body_unread", "address_closed"];
    operations: readonly ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"];
  }
>()(
  {
    policy_over: "because the policy was replaced or withdrawn",
    last_day: "because its last day passed",
  },
  {
    following: ["ended", "stopped", "act_required", "body_unread", "address_closed"],
    operations: ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"],
  },
);

export const followingFollowWrote = vocabulary<Codes<FollowReadings.FollowWrote>>()({
  unchanged: "Unchanged",
  modified: "Changed at its source",
  removed: "Gone from its source",
});

export const followingPolicyWatchesNone = vocabulary<Codes<At<AnswerOf<typeof Following.policyWatches>, "none">>>()({
  no_public_address: "Its text came from no public address, so there is nothing to watch.",
  policy_over: "This policy was replaced or withdrawn, so it is watched no more.",
  not_yet_made: "The watch is still to be made, which takes a day at most.",
});
