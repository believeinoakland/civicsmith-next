// What time does over its own tables once a team's copy is put back: which attestations still have the document of their
// passage, and then each event's when, derived again from its attestations, so many events a call. A purge that the copy
// was taken too early to have told of leaves the when stale, as it did there, and `when-rebuild` tells of it.
import { type OwnerRebuild, parseActor, sql, transact } from "@civicsmith/kernel-store";
import type { EventId, Time } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { rebuildWhen } from "./events.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { NO_SIGHT, runIn, TimeState } from "./state.ts";
import { ATTESTATION, EVENT, PASSAGE_ON, WHEN } from "./tables.ts";

/** How many events one call derives the when of. */
const BATCH = 200;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
// canon:tnxf4b — The removal of cited material is never silent
export function timeRebuild(time: Time): OwnerRebuild {
  const state = TimeState.of(time);
  const actor = must(parseActor(PACKAGE_NAME), "time as an actor");
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([PASSAGE_ON.name, WHEN.name]),
    rebuild: (after: string | null): string | null =>
      must(
        transact(state.store, { producedBy: PRODUCED_BY, actor }, (tx) => {
          const events = runIn(
            tx,
            sql`SELECT id FROM ${EVENT} WHERE absorbed_into IS NULL AND id > ${after ?? ""} ORDER BY id LIMIT ${BATCH}`,
          ).map(({ id }) => text(id) as EventId);
          for (const event of events) {
            for (const { id, document } of runIn(
              tx,
              sql`SELECT id, json_extract(passage, '$.document') AS document FROM ${ATTESTATION} WHERE event = ${event} AND json_type(passage, '$.extent') IS NOT NULL`,
            ))
              if (state.sees(NO_SIGHT, text(document)))
                runIn(
                  tx,
                  sql`INSERT INTO ${PASSAGE_ON} (attestation, document) VALUES (${text(id)}, ${text(document)}) ON CONFLICT DO NOTHING`,
                );
            rebuildWhen(state, tx, event, true);
          }
          return accept(events.length < BATCH ? null : (events.at(-1) ?? null));
        }),
        "the whens of a copy put back",
      ),
  });
}
