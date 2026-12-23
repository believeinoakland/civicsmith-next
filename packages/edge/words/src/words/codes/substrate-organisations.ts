// The words of `substrate/organisations`'s codes.

import type * as Organisations from "@civicsmith/substrate-organisations";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Organisations.LineKind
  | Organisations.Capacity
  | Organisations.Attribution
  | Organisations.Sector
  | At<Organisations.HolderAt, "undetermined">
  | Organisations.RosterNotReadCode
  | Organisations.ClaimKind
  | At<Organisations.Binding, "as">
  | Organisations.ObligationsUnread
  | At<Organisations.CheckEnd, "side">
>;

export const organisations = vocabulary<Met>()({
  part_of: "Part of",
  post_in: "Position in",
  holds: "Holds",
  reports_to: "Reports to",
  oversees: "Oversees",
  appoints: "Appoints",
  seat_on: "Seat on",
  funds: "Funds",
  contracts_with: "Contracts with",
  acts_for: "Acts for",
  responsible_for: "Responsible for",
  custodian_of: "Keeps the records of",
  successor_of: "Successor of",
  belongs_to: "Belongs to",
  educated_at: "Educated at",
  credentialed_by: "Credentialed by",
  owns_interest_in: "Owns an interest in",
  related_to: "Related to",
  associate_of: "Associate of",
  party_to: "Party to",
  appeal_of: "Appeal of",
  consolidated_with: "Joined with",
  remanded_to: "Sent back to",
  arises_from: "Arises from",
  employee: "Employee",
  elected: "Elected",
  appointed: "Appointed",
  acting: "Acting",
  interim: "Interim",
  ex_officio: "By virtue of another office",
  board_member: "Board member",
  officer_or_director: "Officer or director",
  partner: "Partner",
  military_service: "Military service",
  volunteer: "Volunteer",
  contractor: "Contractor",
  other: "Other",
  team: "As a member of the team",
  project: "As a member of the project",
  cover: "By your cover name",
  name: "By your name",
  government: "Government",
  company: "Company",
  nonprofit: "Nonprofit",
  association: "Association",
  political: "Political",
  religious: "Religious",
  education: "Education",
  no_line_covers: "because no record covers that day",
  lines_overlap: "because two records overlap on that day",
  line_undetermined: "because the record of it has no certain dates",
  read_truncated: "because there was too much to read all of it",
  vintage_undetermined: "It can't be told whether the roster covers that day.",
  same_as: "Claimed the same person",
  not_same_as: "Claimed not the same person",
  unsure: "Unsure",
  obligor: "Owes it",
  obligee: "Is owed it",
  obligations_unread: "What binds this person can't be read just now.",
  payer: "Who paid",
  payee: "Who was paid",
});

export const organisationsPersonFactKind = vocabulary<Codes<Organisations.PersonFactKind>>()({
  name: "Name",
  contact: "Public contact",
  birth: "Birth",
  death: "Death",
  locality: "Town or area",
});
