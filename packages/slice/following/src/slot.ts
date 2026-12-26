// What `slice/follow-readings` asks of what is followed (`FollowedSource`): the slot this package fills. Each answer is
// read from the rows as it is asked, inside whatever transaction is open, and waits for nothing.

import { sql } from "@civicsmith/kernel-store";
import {
  type Followed,
  type FollowedId,
  type FollowedSource,
  registerFollowed,
} from "@civicsmith/slice-follow-readings";
import { policySeenBy } from "./policies.ts";
import { behindOf, enter, joins, type Kept, keptOf, type State, sees, standsNow } from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { accept } from "./values.ts";

const followedAs = (state: State, kept: Kept): Followed => ({
  followed: kept.id,
  reads: kept.reads,
  settings: kept.settings,
  stands: standsNow(state, kept),
  until: kept.until?.day ?? null,
  behind: behindOf(state, kept),
  project: kept.kind === "follow" ? kept.project : null,
  seenBy: projectsSeeing(state, kept),
});
/** The projects by which it is seen, `null` for the whole team. */
export function projectsSeeing(state: State, kept: Kept): Followed["seenBy"] {
  if (kept.kind === "policy") return policySeenBy(state, kept.reads.policy);
  return kept.project === null ? null : [kept.project];
}

const sourceOf = (state: State): FollowedSource => ({
  standing: (ids) => keptOf(state, ids).map((kept) => (kept === null ? null : followedAs(state, kept))),
  seen: (ctx, ids) => keptOf(state, ids).map((kept) => kept !== null && sees(state, ctx, kept)),
  joined: (ctx, followed) => {
    const [kept = null] = keptOf(state, [followed]);
    return kept !== null && joins(state, ctx, kept.kind === "follow" ? kept.project : null);
  },
  kept: (after, limit) =>
    state
      .rows(sql`SELECT id FROM ${FOLLOWED} WHERE id > ${after ?? ""} ORDER BY id LIMIT ${limit}`)
      .map(({ id }) => String(id) as FollowedId),
  passed: (tx, followed, { from, until, turns, why }) =>
    void enter(state, state.join(tx), followed, "not_read", null, { from, until, turns, why }),
});

/** Fills the slot, and keeps the hold by which each move is told. */
export function fillSlot(state: State) {
  const filled = registerFollowed(state.given.readings, sourceOf(state));
  if (!filled.ok) return filled;
  state.readings = filled.value;
  return accept(true);
}
