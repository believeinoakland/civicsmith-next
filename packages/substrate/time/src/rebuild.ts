// The rebuild of whens a purge left stale, on the one scheduler alarm. A single-bundle purge clears a document's dated
// facts, and what says that a passage's document is held, outside any act of time's, so an event whose governing
// attestation cited one keeps a when no attestation gives any more; this consumer rebuilds each such when and sets off the cascade over the event, so the removal is not
// silent for what rested on the date.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { transact } from "@civicsmith/kernel-store";
import { PRODUCED_BY } from "./declare.ts";
import { settlePurged, takenByPurge } from "./moved.ts";
import { accept, must } from "./outcome.ts";
import type { TimeState } from "./state.ts";

/** The rebuild's phase: before the overdue scan, which reads the whens. */
const PHASE = 40;

/** Rebuilds each when a purge left stale, in one transaction, and sets off the cascade over every event whose date
 *  moved. Run again, it finds nothing. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function rebuildOnce(state: TimeState, ctx: CallContext): void {
  if (takenByPurge(state).length === 0) return;
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      settlePurged(state, tx, ctx, takenByPurge(state, tx));
      return accept(true);
    }),
    "the rebuild of whens a purge left stale",
  );
}

/** The consumer `when-rebuild`: due, and waking at once, while a purge has left any when stale. */
export function whenRebuild(state: TimeState): ConsumerSpec {
  const due = (now: Instant): Instant | null => (takenByPurge(state).length > 0 ? now : null);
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
