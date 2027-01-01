// The words of `kernel/credentials`'s codes.

import type * as Credentials from "@civicsmith/kernel-credentials";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Credentials.SecurityLevel
  | Credentials.AttemptSignIn
  | Credentials.AttemptCredential
  | Credentials.AttemptRate
  | Credentials.AttemptHandOver
  | Credentials.AttemptThrough
  | keyof Credentials.AttemptFigures
  | Credentials.Computer
  | Credentials.Device
  | At<Credentials.KeyEntry, "kind">
  | Credentials.KeyStatus
  | Credentials.KeyUnaccepted
  | Credentials.ForSelf
  | Credentials.ForTeam
  | At<Credentials.QuestionContext, "kind">
  | At<Credentials.ProjectContext, "kind">
  | At<Credentials.RecordContext, "kind">
>;

export const credentials = vocabulary<Met>()({
  ordinary: "Ordinary",
  raised: "Raised",
  high: "High",
  signin: "Refused sign-ins and recoveries",
  credential: "Refused keys, links and invitations",
  rate: "Turned away for trying too often",
  handover: "Refused copies from a member's own browser",
  through: "Let in soon after a pause",
  total: "In all",
  own: "Your own device",
  shared: "A device others use too",
  phone: "Phone",
  tablet: "Tablet",
  computer: "Computer",
  personal: "A personal key",
  device: "A key held by a device or a security key",
  pending: "Waiting for an administrator to approve it",
  approved: "Approved",
  revoked: "Revoked",
  key_pending: "The key has not been approved yet.",
  key_revoked: "The key was revoked.",
  member_inactive: "The member is no longer active.",
  self: "For you alone",
  team: "For your team",
  question: "A question",
  project: "A project",
  record: "The team's record",
});
