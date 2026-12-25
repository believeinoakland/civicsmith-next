// The rebuild of whens a purge left stale, on the one scheduler alarm. A single-bundle purge clears a document's dated
// facts outside any act of time's, so an event whose governing attestation cited one keeps a when no attestation gives
// any more; this consumer rebuilds each such when and sets off the cascade over the event, so the removal is not
// silent for what rested on the date.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, transact } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { type Moved, setOff } from "./cascade.ts";
import { PRODUCED_BY } from "./declare.ts";
import { rebuildWhen } from "./events.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT, WHEN } from "./tables.ts";

/** The rebuild's phase: before the overdue scan, which reads the whens. */
const PHASE = 40;

/** The events whose held when keeps a day given by an attestation whose dated fact is no longer held. */
export function staleByPurge(state: TimeState): readonly EventId[] {
  return state
    .rows(
      sql`SELECT DISTINCT w.event FROM ${ATTESTATION} a JOIN ${WHEN} w ON w.event = a.event LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.form = 'dated_fact' AND f.id IS NULL AND (a.id = w.governing OR instr(w.days, a.id) > 0) ORDER BY w.event`,
    )
    .map((row) => text(row.event) as EventId);
}

/** Rebuilds each when a purge left stale, in one transaction, and sets off the cascade over every event whose date
 *  moved. Run again, it finds nothing. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:tnxf4b — The removal of cited material is never silent
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function rebuildOnce(state: TimeState, ctx: CallContext): void {
  const stale = staleByPurge(state);
  if (stale.length === 0) return;
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      const moved: Moved[] = [];
      for (const event of stale)
        if (rebuildWhen(state, tx, event).moved) moved.push({ fact: event, event, cause: "date_moved" });
      if (moved.length > 0) setOff(state, tx, ctx, moved);
      return accept(true);
    }),
    "the rebuild of whens a purge left stale",
  );
}

/** The consumer `when-rebuild`: due, and waking at once, while a purge has left any when stale. */
export function whenRebuild(state: TimeState): ConsumerSpec {
  const due = (now: Instant): Instant | null => (staleByPurge(state).length > 0 ? now : null);
  return {
    name: "when-rebuild",
    phase: must(parsePhase(PHASE), "the rebuild's phase"),
    wake: due,
    due,
    run: async (ctx) => {
      rebuildOnce(state, ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
