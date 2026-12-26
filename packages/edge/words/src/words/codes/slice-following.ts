// The words of `slice/following`'s codes.

import type * as FollowReadings from "@civicsmith/slice-follow-readings";
import type * as Following from "@civicsmith/slice-following";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which list of a portal it is about. The contract has no type of it. */
type Told = "listings" | "under";
/** The codes a person meets in this package's answers, and may choose among in what they ask: its own, and those by
 *  which a `Follow` or a `PolicyWatch` says what is followed and how its readings stand. */
type Met = Codes<
  | At<Following.FollowEntry, "did">
  | At<FollowReadings.FollowSubject, "of">
  | At<FollowReadings.RegisterAbout, "of">
  | FollowReadings.IdentifierIs
  | FollowReadings.FollowAccess
  | FollowReadings.NotRead
  | FollowReadings.WhyNothingRead
  | At<FollowReadings.FollowReading, "because">
  | At<FollowReadings.BodyProgress, "at">
  | FollowReadings.FollowJudged
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "follow-readings": [
    "body",
    "register",
    "register_query",
    "dataset",
    "policy_portal",
    "proceeding",
    "standard",
    "entity",
    "filer",
    "license",
    "docket",
    "registration",
    "other",
    "open",
    "account",
    "fee",
    "stopped",
    "ended",
    "act_required",
    "body_unread",
    "address_closed",
    "policy_over",
    "due",
    "member_asked",
    "member_gave",
    "meetings",
    "matters",
    "seats",
    "done",
    "changed",
    "routine",
    "undetermined",
  ],
  "follow-readings.why-nothing-read": [
    "unreachable",
    "refused",
    "leads_elsewhere",
    "shell_only",
    "held_from_use",
    "not_taken",
    "held_by_our_pacing",
    "stopped_here",
  ],
  operations: ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"],
} as const satisfies Elsewhere<Met>;

export const following = vocabulary<Met | Told, Record<never, never>, typeof ELSEWHERE>()(
  {
    made: "Followed",
    set_going: "Set going again",
    taken_over: "Taken over by another member",
    taken_up: "Taken up from a proposal",
    words_expunged: "Words were removed for good.",
    end_set: "Its last day was set.",
    not_read: "Not read",
    listings: "The pages that list its policies",
    under: "The addresses its policies lie under",
  },
  ELSEWHERE,
);

export const followingFollowEntryWhy = vocabulary<
  Codes<At<Following.FollowEntry, "why">>,
  Record<never, never>,
  {
    "follow-readings": readonly ["ended", "stopped", "act_required", "body_unread", "address_closed"];
    operations: readonly ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"];
  }
>()(
  {
    policy_over: "because the policy was replaced or withdrawn",
    last_day: "because its last day passed",
  },
  {
    "follow-readings": ["ended", "stopped", "act_required", "body_unread", "address_closed"],
    operations: ["member_gone", "browser_unread", "fetching_paused", "pause_unread", "project_deactivated"],
  },
);

export const followingPolicyWatchesNone = vocabulary<Codes<At<AnswerOf<typeof Following.policyWatches>, "none">>>()({
  no_public_address: "Its text came from no public address, so there is nothing to watch.",
  policy_over: "This policy was replaced or withdrawn, so it is watched no more.",
  not_yet_made: "The watch is still to be made, which takes a day at most.",
});
