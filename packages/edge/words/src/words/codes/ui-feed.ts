// The words of `ui/feed`'s codes. It is the one package of the edges worded here: it runs beside the record and answers
// codes as a slice does.

import type * as Feed from "@civicsmith/ui-feed";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Feed.Whose
  | Feed.CasesUnknown
  | At<Feed.SetAsideShown, "why">
  | Feed.NotUnderProject
  | Feed.NotMarkedDone
  | Feed.ItemDone
  | Feed.ItemWith
  | Feed.SetAsideAs
  | Feed.TaskKind
  | Feed.RoutedBy
  | At<Feed.TaskLine, "did">
  | Feed.CheckSays
  | Feed.ProjectState
>;

export const feed = vocabulary<Met, Record<never, never>, { refusal: ["capability_missing", "not_joined"] }>()(
  {
    mine: "Yours",
    shared: "Yours and others'",
    nobody_yet: "Nobody's yet",
    out_of_sight: "It takes part in something you can't see.",
    depth_reached: "It may bear on more, further up than was looked.",
    class_not_set_aside: "Only what was noticed can be set aside for a project.",
    kind_not_set_aside: "This kind is not set aside for a project. You can mute it for yourself.",
    told_to_one_member: "This was told to you alone. You can mute it for yourself.",
    no_project_home: "This bears on no project that could set it aside.",
    not_under_project: "This is not on that project's list, or no longer.",
    not_marked_done: "This isn't marked done by itself: it leaves the list by an act of its own.",
    item_done: "This was marked done already.",
    owners: "The project's owners",
    administrators: "The administrators",
    deferred: "Put off",
    dismissed: "Dismissed",
    authority_undetermined: "Say who issued a document",
    check_asked: "Check something",
    project_itself: "As an owner of the project",
    project_filed: "As an owner of the project it is recorded under",
    project_citing: "As an owner of a project that cites it",
    project_limited: "As an owner of a project it is kept to",
    administrator: "As an administrator, since no owner of a project was found",
    nobody: "Nobody was found who may see it and could take it",
    member: "By a member",
    made: "Made",
    raised_again: "The document came in again",
    routed: "Given out",
    forwarded: "Passed on",
    taken: "Taken",
    resolved: "Done",
    put_aside_undecided: "Put aside, with nothing decided",
    holds: "Checked, and it holds",
    concern: "Checked, with a concern",
    active: "Active",
    deactivated: "Closed",
    undisclosed: "You can see its name alone",
  },
  { refusal: ["capability_missing", "not_joined"] },
);

/** What a member may have their list ordered by. */
export const feedOrder = vocabulary<Codes<Feed.FeedOrder>>()({
  usual: "As it comes",
  raised: "Newest first",
  due: "Due soonest",
  case: "By question or project",
  kind: "By kind",
});

/** What a member did with an item, as their own list of it says. */
export const feedAnswered = vocabulary<Codes<At<Feed.AnsweredShown, "did">>>()({
  answered_request: "You answered a request to join",
  resolved: "You did this",
  forwarded: "You passed this on",
  snoozed: "You put this off",
  set_aside: "You set this aside for a project",
});
