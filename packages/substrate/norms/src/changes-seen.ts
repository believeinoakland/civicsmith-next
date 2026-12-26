// Who may be told of what the feed tells, each change by its position in it.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factSeen } from "./facts.ts";
import { seenOnce } from "./seen-once.ts";
import { json, text } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { CHANGE, NORM } from "./tables.ts";

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const normChangesSeen: typeof C.normChangesSeen = (norms, ctx, changes) => {
  const state = NormsState.of(norms).serve();
  const isSeen = (position: C.NormsPosition): boolean => {
    const [told] = state.rows(sql`SELECT * FROM ${CHANGE} WHERE position = ${position}`);
    if (told === undefined) return false;
    const subject = text(told.subject);
    if (told.fact_kind !== null)
      return (
        factSeen(state, ctx, subject, seenOnce(state, ctx, told.seen_by === null ? {} : json(told.seen_by))) !== null
      );
    if (state.normRow(ctx, subject) === null) return false;
    if (told.did !== "superseded") return true;
    // What superseded it is part of the change, and may be hidden where the older norm is not.
    return state
      .rows(sql`SELECT id FROM ${NORM} WHERE supersedes = ${subject}`)
      .every(({ id }) => state.normRow(ctx, id) !== null);
  };
  return changes.map((position) => (isSeen(position) ? "seen" : "withheld"));
};
