// What was raised before it was held which documents a day rests on, brought to the form of today's rows: each is told
// its documents while they stand, so that an expunging finds it by them as it finds any other.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { askHold, type Row, sql, transact } from "@civicsmith/kernel-store";
import { attestationSeen, datedFactOf, eventListed } from "@civicsmith/substrate-time";
import { PRODUCED_BY } from "./declare.ts";
import { type Anchor, documentsOf, foundFor, sameWhen, takeDays } from "./observed.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { type CalendarState, runIn } from "./state.ts";
import { RAISED } from "./tables.ts";

/** The stages with such a row. */
const stagesUntold = (state: CalendarState): readonly Row[] =>
  state.rows(
    sql`SELECT DISTINCT progression, entity, stage FROM ${RAISED} r WHERE observed IS NULL OR EXISTS (SELECT 1 FROM json_each(r.observed, '$.anchors') a WHERE json_type(a.value, '$.documents') IS NULL)`,
  );

/** The documents that such a day rests on: those of the attestation that gave it, or, where that isn't held, of whichever
 *  of its event's states the same day; `null` where none that the scheduler sees does. */
function restedOn(state: CalendarState, ctx: CallContext, { item, when, governing }: Anchor): readonly string[] | null {
  if (when === null) return [];
  const from = (eventListed(state.time, ctx, item)?.attestations ?? []).filter(({ id, by }) => {
    if (governing !== null) return id === governing;
    const fact = "datedFact" in by ? datedFactOf(state.time, ctx, by.datedFact) : null;
    return fact !== null && sameWhen(fact.value, when);
  });
  return from.length === 0 ? null : [...new Set(from.flatMap(({ by }) => documentsOf(state, ctx, by)))];
}

/** Tells each such row its documents. A day whose attestation nobody sees any more rested on a document that is gone,
 *  and which isn't known: it goes at once, and while any hold stands in the team a locked copy of it stays. Where the
 *  holds can't be read it waits. One given by nothing that is known stays as it is. Run again, it finds only what waits
 *  and what isn't known. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function settleUntold(state: CalendarState, ctx: CallContext): Promise<void> {
  const stages = stagesUntold(state);
  if (stages.length === 0) return;
  const by = { producedBy: PRODUCED_BY, actor: ctx.caller };
  const rows = stages.flatMap(({ progression, entity, stage }) =>
    foundFor(state, text(progression), text(entity), text(stage)),
  );
  must(
    transact(state.store, by, (tx) => {
      for (const { position, observed } of rows) {
        const anchors = observed.anchors.map((one) => {
          const documents = one.documents ?? restedOn(state, ctx, one);
          return documents === null ? one : { ...one, documents };
        });
        runIn(
          tx,
          sql`UPDATE ${RAISED} SET observed = ${canonicalJson({ ...observed, anchors } as unknown as JsonValue)} WHERE position = ${position}`,
        );
      }
      return accept(true);
    }),
    "the documents of what was raised before",
  );
  const gone = ({ documents, governing }: Anchor) =>
    documents === undefined && governing !== null && !attestationSeen(state.time, ctx, governing);
  if (!rows.some(({ observed }) => observed.anchors.some(gone))) return;
  await askHold(state.store, { form: "whole" }, (hold) => {
    if (hold.stands !== false) return;
    must(
      transact(state.store, by, (tx) => {
        takeDays(state, tx, ctx, stages, gone);
        return accept(true);
      }),
      "the days of what was raised before whose document is gone",
    );
  });
}
