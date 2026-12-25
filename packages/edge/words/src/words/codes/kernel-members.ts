// The words of `kernel/members`' codes.

import type * as Members from "@civicsmith/kernel-members";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Members.Contribute
  | Members.Publish
  | Members.CreateProjects
  | At<Members.InvitationEntry, "through">
  | At<Members.InvitationEntry, "state">
  | Members.HandleFree
  | Members.HandleHeld
  | Members.WatchPause
  | Members.SweepPause
  | Members.Administer
  | At<Members.AdministratorProposed, "kind">
  | At<Members.AdministratorRemoval, "kind">
  | Members.WordsExpunged
  | At<Members.MemberSettings, "pace">
  | At<Members.MemberSettings, "theme">
  | At<Members.MemberRostered, "through">
  | At<Members.Membership, "decidedBy">
>;

export const members = vocabulary<Met>()({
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
  expunged: "Removed for good",
  promptly: "Explain promptly",
  longer: "Explain on a longer pause",
  device: "As this device is set",
  light: "Light",
  dark: "Dark",
  member: "The member chose this",
  administrator: "An administrator chose this",
});
