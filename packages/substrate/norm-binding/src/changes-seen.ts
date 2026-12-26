// Who may be told of what the feed tells, each change by its position in it.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { factSeen } from "./facts.ts";
import { seenOnce } from "./seen-once.ts";
import { json, text } from "./shapes.ts";
import { BindingState } from "./state.ts";
import { CHANGE } from "./tables.ts";

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export const bindingChangesSeen: typeof C.bindingChangesSeen = (bindings, ctx, changes) => {
  const state = BindingState.of(bindings).serve();
  return changes.map((position) => {
    const [told] = state.rows(sql`SELECT subject, seen_by FROM ${CHANGE} WHERE position = ${position}`);
    if (told === undefined) return "withheld";
    const sees = seenOnce(state, ctx, told.seen_by === null ? {} : json(told.seen_by));
    return factSeen(state, ctx, text(told.subject), sees) === null ? "withheld" : "seen";
  });
};
