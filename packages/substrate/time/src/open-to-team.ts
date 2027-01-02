// Time read as the whole team may see it, whoever asks.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { TimeState } from "./state.ts";

/** Time's state with its sight narrowed to the documents open to the whole team, whichever call reads: one restricted to
 *  projects is unseen, though the caller sees them. One is made for each reading, and what it learns goes with it. */
// canon:m3nb22 — A count is a disclosure
export class OpenToTeam extends TimeState {
  readonly #open = new Map<string, boolean>();

  constructor(from: TimeState, countsWithdrawn = false, leftOut?: ReadonlySet<string>) {
    super(
      {
        store: from.store,
        ops: from.ops,
        dimension: from.dimension,
        record: from.record,
        scheduler: from.scheduler,
        work: from.work,
        entities: from.entities,
        jurisdiction: () => from.jurisdiction(),
        clock: { now: () => from.nowMs() },
      },
      countsWithdrawn,
      leftOut,
    );
  }

  override asBefore(but?: ReadonlySet<string>): OpenToTeam {
    return new OpenToTeam(this, true, but);
  }

  /** As one who shares no project, so that what was limited as it went was open to nobody here. */
  override askerOnce(ctx: CallContext): CallContext {
    return { ...ctx, sight: { ...ctx.sight, projects: [] } };
  }

  override sees(ctx: CallContext, id: string): boolean {
    const known = this.#open.get(id);
    if (known !== undefined) return known;
    const held = readBundle(this.record, ctx, id as Id<string>);
    const open = held.ok && held.value.restrictedTo === null;
    this.#open.set(id, open);
    return open;
  }
}
