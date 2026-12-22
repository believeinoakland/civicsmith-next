// What time does over its own tables once a team's copy is put back: each event's when is derived again from its
// attestations, so many events a call. Which stages are settled is judged by the overdue scan, which begins each day by
// forgetting them all, so that table is left to the next one.
import { type OwnerRebuild, parseActor, sql, transact } from "@civicsmith/kernel-store";
import type { EventId, Time } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { rebuildWhen } from "./events.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { runIn, TimeState } from "./state.ts";
import { EVENT, SETTLED, WHEN } from "./tables.ts";

/** How many events one call derives the when of. */
const BATCH = 200;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
export function timeRebuild(time: Time): OwnerRebuild {
  const state = TimeState.of(time);
  const actor = must(parseActor(PACKAGE_NAME), "time as an actor");
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([WHEN.name, SETTLED.name]),
    rebuild: (after: string | null): string | null =>
      must(
        transact(state.store, { producedBy: PRODUCED_BY, actor }, (tx) => {
          const events = runIn(
            tx,
            sql`SELECT id FROM ${EVENT} WHERE absorbed_into IS NULL AND id > ${after ?? ""} ORDER BY id LIMIT ${BATCH}`,
          ).map(({ id }) => text(id) as EventId);
          for (const event of events) rebuildWhen(state, tx, event);
          return accept(events.length < BATCH ? null : (events.at(-1) ?? null));
        }),
        "the whens of a copy put back",
      ),
  });
}
