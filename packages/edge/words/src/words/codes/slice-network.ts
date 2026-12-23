// The words of `slice/network`'s codes.

import type * as Network from "@civicsmith/slice-network";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Network.SealLate, "lacks">
  | Network.ProjectsUnread
  | Network.TeamUnrecorded
  | Network.FocusUnsaid
  | Network.TimestampUnusable
>;

export const network = vocabulary<Met>()({
  seal: "the seal",
  timestamp: "the timestamp",
  projects_unread: "Your team's projects can't be read just now.",
  team_unrecorded: "Nobody has recorded what your team is called.",
  focus_unsaid: "It isn't said which projects part of the record belongs to.",
  timestamp_unusable: "This timestamp can't be read, or belongs to something else.",
});
