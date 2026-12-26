// How a legal threat stands (rule: how a legal threat stands), for the To-do, the list and `sayNoHoldNeeded` alike.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { holdsHeld } from "./held.ts";
import { onAllowed } from "./sight.ts";
import type { State } from "./state.ts";
import { type Threat, threatAfter } from "./states.ts";
import { DEED } from "./tables.ts";

/** How the threat of this id stands to a call: a hold that it may not see counts for nothing. */
export function threatReads(state: State, ctx: CallContext, threat: string): Threat {
  const seen = new Set<string>([threat]);
  for (const { hold, on } of holdsHeld(state, { from: threat })) if (onAllowed(state, ctx, on, "look")) seen.add(hold);
  const deeds = state
    .rows(sql`SELECT thing, did FROM ${DEED} WHERE did IN ('placed', 'released', 'not_needed') ORDER BY write_order`)
    .map(({ thing, did }) => ({ thing: String(thing), did: String(did) as "placed" }))
    .filter(({ thing }) => seen.has(thing));
  return threatAfter(deeds);
}
