// The words of `kernel/authority`'s codes.

import type * as Authority from "@civicsmith/kernel-authority";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Authority.Contribute
  | Authority.Publish
  | Authority.CreateProjects
  | At<Authority.InvitationEntry, "through">
  | At<Authority.InvitationEntry, "state">
  | Authority.HandleFree
  | Authority.HandleHeld
  | Authority.WatchPause
  | Authority.SweepPause
  | Authority.Administer
  | At<Authority.AdministratorProposed, "kind">
  | At<Authority.AdministratorRemoval, "kind">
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
  | Authority.WordsExpunged
  | Authority.TeamKeptAway
  | Authority.KeepAwayUnreadable
  | At<Authority.MemberSettings, "pace">
  | At<Authority.MemberSettings, "theme">
>;

export const authority = vocabulary<Met>()({
  contribute: "Add to the record",
  publish: "Publish",
  create_projects: "Create projects",
  administer: "Administer the team",
  administrator_proposed: "Proposed as an administrator",
  administrator_removal: "Vote to remove an administrator",
  invitation: "by an invitation",
  website: "through the team's website",
  join_link: "by a link for joining",
  claim: "by setting up the team",
  open: "Open",
  used: "Used",
  withdrawn: "Withdrawn",
  lapsed: "Run out",
  free: "This handle is free.",
  taken: "This handle is taken.",
  watch: "A watch",
  sweep: "A regular search of a site",
  discoverable: "Listed: every member can see that this project exists and what it is called.",
  hidden: "Hidden: only members who are invited can see that this project exists.",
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
  expunged: "Removed for good",
  team_kept_away: "Your team keeps its material away from AI, so no assistant is used here.",
  keep_away_unreadable: "What is kept away from AI can't be read just now, so the assistant is not used.",
  promptly: "Explain promptly",
  longer: "Explain on a longer pause",
  device: "As this device is set",
  light: "Light",
  dark: "Dark",
});
