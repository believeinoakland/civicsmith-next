// Setting off `kernel/record`'s cascade when an event's date moves or a participant is corrected: every bundle with an
// edge to the event, held where time's hold is, is flagged in the same commit; every such cascade is kept in a feed,
// so the package that opens holds on projects sets it off again in each project's scope, which time's commit cannot
// reach.
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CascadeReach, EventId, ParticipantId } from "../contract.ts";
import { must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { CASCADE } from "./tables.ts";

/** One fact whose dependents a cascade is set off over: a moved event, or a corrected participant with its event. */
export type Moved =
  | { readonly fact: EventId; readonly event: EventId; readonly cause: "date_moved" }
  | { readonly fact: ParticipantId; readonly event: EventId; readonly cause: "participant_corrected" };

/** Sets off the cascade over each fact, in the caller's transaction, and answers what it reached: a moved event's
 *  dependents; a corrected participant's, and its event's, which may rest on who took part without citing the
 *  participant. The dependents the record names in another team-wide scope, which this commit cannot flag, are
 *  answered beside the flagged ones. No project scope is read in time's commit, so every fact is also answered
 *  unreached in another scope, and the feed carries each to the package that opens holds on projects. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:tnxf4b — The removal of cited material is never silent
export function setOff(state: TimeState, tx: Transaction, ctx: CallContext, moved: readonly Moved[]): CascadeReach {
  const flagged = new Set<string>();
  const named = new Set<string>();
  const unreached: { fact: EventId | ParticipantId; why: "other_scope" }[] = [];
  for (const one of moved) {
    const sources = one.cause === "participant_corrected" ? [one.fact, one.event] : [one.event];
    for (const source of sources) {
      const reached = must(
        cascade(state.record, tx, ctx, { cause: one.cause, source: source as Id<string> }),
        "the cascade over a held event or participant",
      );
      for (const bundle of reached.flagged) flagged.add(bundle);
      for (const bundle of reached.unreached) named.add(bundle);
    }
    unreached.push({ fact: one.fact, why: "other_scope" });
    const participant = one.cause === "participant_corrected" ? one.fact : null;
    runIn(
      tx,
      sql`INSERT INTO ${CASCADE} (cause, event, participant, made_at) VALUES (${one.cause}, ${one.event}, ${participant}, ${state.now()})`,
    );
  }
  return {
    flagged: [...flagged].sort() as Id<string>[],
    named: [...named].filter((bundle) => !flagged.has(bundle)).sort() as Id<string>[],
    unreached,
  };
}

/** What nothing moved answers. */
export const NOTHING_MOVED: CascadeReach = { flagged: [], named: [], unreached: [] };

/** The cascades time set off after the position, oldest first, with the position to read after. */
export function cascadesAfterRun(
  state: TimeState,
  after: number | null,
  limit: number,
): {
  readonly items: readonly {
    readonly cause: "date_moved" | "participant_corrected";
    readonly event: EventId;
    readonly participant: ParticipantId | null;
    readonly at: Instant;
  }[];
  readonly next: number | null;
} {
  const bounded = Math.max(1, Math.min(Math.trunc(limit) || 1, 500));
  const rows = state.rows(
    sql`SELECT position, cause, event, participant, made_at FROM ${CASCADE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${bounded}`,
  );
  const last = rows[rows.length - 1];
  return {
    items: rows.map((row) => ({
      cause: text(row.cause) as "date_moved" | "participant_corrected",
      event: text(row.event) as EventId,
      participant: row.participant === null ? null : (text(row.participant) as ParticipantId),
      at: instantAt(Date.parse(text(row.made_at)), "millisecond"),
    })),
    next: last === undefined ? after : Number(last.position),
  };
}
