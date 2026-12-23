// The words of `substrate/policies`'s codes.

import type * as Policies from "@civicsmith/substrate-policies";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<At<Policies.ForceSource, "source"> | Policies.PoliciesDetailCode>;

export const policies = vocabulary<Met>()({
  delegation: "A delegation",
  resolution: "A resolution",
  oversight_approval: "Approval by an oversight body",
  court_order: "A court order",
  contract: "A contract",
  family_mismatched: "The kind of policy given does not fit its number.",
  force_source_malformed: "It isn't said clearly what gives this policy its force.",
  owner_unknown: "The owner named is not in your team's record.",
  target_malformed: "What the policy aims at is not cited in its own text.",
  force_not_a_policy_force: "A policy's words must be followed or leave the office discretion, and nothing else.",
  holder_missing: "It isn't said which office has the discretion.",
  heard_only:
    "The only source for this commitment is a member's account of what was heard. Name the body's own writing or public statement.",
  own_sending_only: "The only source for this commitment is your team's own letter. Name the body's own confirmation.",
  text_origin_unreadable: "Where the text of this commitment came from can't be read just now.",
  detail_malformed: "What is said about the policy is incomplete.",
});
