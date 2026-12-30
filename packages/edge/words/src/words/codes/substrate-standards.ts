// The words of `substrate/standards`'s codes.

import type * as Standards from "@civicsmith/substrate-standards";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Standards.Access
  | At<Standards.EditionInForce, "answer">
  | At<Standards.EditionInForce, "why">
  | Standards.StandardsDetailCode
  | Standards.AdoptionMode
>;

export const standards = vocabulary<Met>()({
  free: "Free to read",
  reading_room: "Reading room only",
  paywalled: "Behind a paywall",
  edition: "This edition",
  undetermined: "Undetermined",
  none_decides: "because nothing records which edition was adopted",
  two_decide: "because two editions were adopted for the same time",
  part_undetermined: "because the record doesn't show whether this office was part of the body that adopted one",
  start_undetermined: "because it can't be told when an edition took effect",
  end_undetermined: "because it can't be told whether the last adoption had ended",
  detail_malformed: "What is said about the standard is incomplete.",
  designation_malformed: "The standard's number is missing or too long.",
  edition_missing: "The edition is missing or too long.",
  edition_date_malformed: "The edition's date can't be read, or is not in the standard's text.",
  edition_mismatched: "The edition named is not the one your team holds.",
  access_unknown: "It isn't said how the standard's text can be read.",
  target_malformed: "What the standard aims at is not in its own text.",
  force_not_a_clause_force: "A standard's words require, recommend or allow, and nothing else.",
  incorporation_without_edition: "It isn't said which edition the rule takes in.",
  mode_unknown: "It isn't said how the body adopted it.",
  amendment_not_in_act: "A local change named is not in the act that adopted the standard.",
  signing_not_adoption: "Signing a contract doesn't adopt a standard.",
  by_reference: "By a rule that names it",
  voluntary: "Of its own accord",
  by_accreditation: "To be accredited",
});
