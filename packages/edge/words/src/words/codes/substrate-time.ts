// The words of `substrate/time`'s codes.

import type * as Time from "@civicsmith/substrate-time";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Time.DatedFactKind
  | Time.Lane
  | Time.EventKind
  | Time.EventStatus
  | At<Time.Attestation, "directness">
  | Time.CascadeLimit
  | Time.EventRelationKind
  | At<Time.Sequence, "order">
>;

export const time = vocabulary<Met>()({
  meeting: "Meeting",
  adopted: "Adopted",
  effective: "Took effect",
  signed: "Signed",
  entered: "Entered",
  issued: "Issued",
  published: "Published",
  received: "Received",
  filed: "Filed",
  hearing: "Hearing",
  period_covered: "Period it covers",
  edited: "Last edited",
  what_they_did: "What they did",
  what_we_did: "What we did",
  vote: "Vote",
  adoption: "Adoption",
  enactment: "Enactment",
  signing: "Signing",
  award: "Award",
  payment: "Payment",
  transfer: "Transfer",
  filing: "Filing",
  order: "Order",
  issuance: "Issuance",
  publication: "Publication",
  statement: "Statement",
  communication: "Communication",
  appointment: "Appointment",
  departure: "Departure",
  inspection: "Inspection",
  discretion: "Use of discretion",
  waiver: "Waiver",
  assessment: "Assessment",
  renewal: "Renewal",
  termination: "Termination",
  expiry: "Expiry",
  other: "Other",
  scheduled: "Scheduled",
  canceled: "Canceled",
  postponed: "Postponed",
  rescheduled: "Rescheduled",
  moved_online: "Moved online",
  direct: "Seen or recorded at first hand",
  reported: "Reported by somebody else",
  other_scope: "Something in a project you can't see from here may rest on this too.",
  authorizes: "Authorizes",
  answers: "Answers",
  amends: "Amends",
  reverses: "Reverses",
  stated_cause: "Is given as the cause of",
  precedes: "Comes before",
  within: "Is part of",
  before: "Before",
  after: "After",
  undetermined: "Undetermined",
});

export const timeRole = vocabulary<Codes<Time.Role>>()({
  author: "Wrote it",
  recipient: "Received it",
  subject: "Whom or what it is about",
  present: "Was there",
  actor: "Acted",
  organizer: "Organized it",
  mover: "Moved it",
  seconder: "Seconded it",
  voted: "Voted",
  speaker: "Spoke",
  sender: "Sent it",
  copied: "Was copied",
  signatory: "Signed it",
  decider: "Decided it",
  implementer: "Carried it out",
  party: "Party",
});

export const timeSequenceBy = vocabulary<Codes<At<Time.Sequence, "by">>>()({
  dates: "by their dates",
  precedes: "because a member said which came first",
});
