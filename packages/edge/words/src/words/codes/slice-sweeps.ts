// The words of `slice/sweeps`'s codes.

import type * as StandingActs from "@civicsmith/slice-standing-acts";
import type * as Sweeps from "@civicsmith/slice-sweeps";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Sweeps.StandingProposal, "of">
  | At<Sweeps.SweepFields, "cadence">
  | Sweeps.SweepState
  | At<Sweeps.SweepCondition, "condition">
  | At<Sweeps.RunEnded, "cut">
  | At<Sweeps.ListingRead, "read">
  | Sweeps.LinkSkipped
  | At<Sweeps.DueAct, "of">
  | At<Sweeps.StandingWork, "of">
  | StandingActs.FieldFault
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "standing-acts": [
    "daily",
    "weekly",
    "monthly",
    "fetching_paused",
    "pause_unread",
    "member_gone",
    "browser_unread",
    "stopped",
    "ended",
    "unwatchable",
    "meetings_unread",
    "done",
    "not_in_force",
    "project_closed",
    "project_deactivated",
    "project_unread",
    "backlog_full",
    "backlog_unread",
    "malformed",
    "blank_or_lines",
    "out_of_bounds",
    "repeated",
    "prefix_has_query",
    "out_of_scope",
    "term_unreadable",
    "term_construct",
    "term_too_large",
    "format_unknown",
    "budget_below_pages",
  ],
  operations: ["waiting", "held_from_use"],
  refusal: ["address_malformed", "address_not_https", "address_not_public", "address_closed"],
} as const satisfies Elsewhere<Met>;

export const sweeps = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    watch: "A watch",
    request: "A request",
    sweep: "A regular search of a site",
    unratified: "Not in force: an owner has not agreed to it",
    in_force: "In force",
    out_of_force: "No longer in force",
    held_at_ceiling: "It found as much as it may take, so there may be more.",
    yield_anomaly: "It found far more or far less than usual.",
    pages_unreachable: "Some of its pages could not be reached.",
    redirected_out: "Its pages lead somewhere else.",
    silent: "It has found nothing for a long time.",
    sweep_changed: "because it was changed meanwhile",
    next_turn_came: "because its next turn came",
    read: "Read",
    not_reached: "Not reached",
    no_links_readable: "No links could be read on it.",
    too_large: "Too large",
    already_filed: "It is in the record already.",
    already_held: "Your team already holds it.",
    later_held: "Your team already holds these figures in a later or more final state.",
    budget_spent: "It had taken as much as it may.",
    format_not_taken_before: "It was of another kind of file before.",
  },
  ELSEWHERE,
);
