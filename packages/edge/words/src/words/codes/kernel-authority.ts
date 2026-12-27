// The words of `kernel/authority`'s codes.

import type * as Authority from "@civicsmith/kernel-authority";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Authority.RosterEntry, "through">
  | Authority.Discoverable
  | Authority.Hidden
  | Authority.KindOfWork
  | At<Authority.CounselMatterEntry, "kind">
  | At<Authority.KindsOfWorkEntry, "kind">
  | At<Authority.StakeEntry, "kind">
  | Authority.Grant
  | Authority.Decline
  | At<Authority.JoinRequest, "state">
  | Authority.Position
  | At<Authority.SightSetEntry, "kind">
  | At<Authority.ParticipantRemovedEntry, "kind">
  | At<Authority.OwnershipChangedEntry, "kind">
  | At<Authority.RescuedEntry, "kind">
  | At<Authority.LifecycleEntry, "kind">
  | Authority.TeamKeptAway
  | Authority.KeepAwayUnreadable
  // Passed on from `kernel/members`.
  | At<Authority.InvitationEntry, "through">
  | At<Authority.InvitationEntry, "state">
  | Authority.Contribute
  | Authority.Publish
  | Authority.CreateProjects
  | Authority.Administer
  | Authority.HandleFree
  | Authority.HandleHeld
  | Authority.WatchPause
  | Authority.SweepPause
  | Authority.WordsExpunged
  | At<Authority.AdministratorProposed, "kind">
  | At<Authority.AdministratorRemoval, "kind">
  | At<Authority.MemberSettings, "pace">
  | At<Authority.MemberSettings, "theme">
>;

/** Codes of `kernel/members` among them, which has their words. */
const ELSEWHERE = {
  members: [
    "contribute",
    "publish",
    "create_projects",
    "administer",
    "administrator_proposed",
    "administrator_removal",
    "invitation",
    "website",
    "join_link",
    "claim",
    "open",
    "used",
    "withdrawn",
    "lapsed",
    "free",
    "taken",
    "watch",
    "sweep",
    "expunged",
    "promptly",
    "longer",
    "device",
    "light",
    "dark",
  ],
} as const satisfies Elsewhere<Met>;

export const authority = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    discoverable: "Listed: every member can see that this project exists and what it is called.",
    hidden:
      "Hidden: only members who are invited can see it. Administrators can see that it exists, what it is called and who owns it.",
    reporting: "Reporting",
    fixing: "Fixing a problem",
    legal: "Legal work",
    oversight: "Oversight",
    other: "Something else",
    counsel_matter: "Marked or unmarked as a counsel matter",
    kinds_of_work: "Kinds of work changed",
    stake: "Stake declared or changed",
    grant: "Invite them",
    decline: "Decline",
    granted: "Granted",
    declined: "Declined",
    uninvited: "Not in the project",
    invited: "Invited",
    joined: "Joined",
    owner: "Owner",
    sight_set: "Listed or hidden",
    participant_removed: "Member removed",
    owner_added: "Owner added",
    owner_removed: "Owner removed",
    owner_left: "Owner stepped down",
    rescued: "Taken over because no owner was left",
    abandoned: "Stood down",
    reopened: "Reopened",
    team_kept_away: "Your team keeps its material away from AI, so no assistant is used here.",
    keep_away_unreadable: "What is kept away from AI can't be read just now, so the assistant is not used.",
  },
  ELSEWHERE,
);
