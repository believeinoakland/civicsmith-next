// Which events a calculation rests on of which what the call saw was withdrawn, so that it says nothing any more of
// whether a duty was met, and no duty is overdue for that (`occurrenceEvidence`).
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { countedThrough } from "@civicsmith/substrate-datasets";
import { concernsWithdrawn } from "@civicsmith/substrate-money";
import { type EventId, eventLost, eventWithdrawn } from "@civicsmith/substrate-time";
import { heldAs, heldOrNone } from "./held.ts";
import { inputsHeld } from "./inputs.ts";
import { moneyUnder } from "./limits.ts";
import type { EvaluationRead } from "./settings.ts";
import { shaKey, text } from "./shapes.ts";
import type { AnalysisState } from "./state.ts";
import { CALCULATION } from "./tables.ts";

/** A calculation and each that it takes as an input, itself or through another. */
function andBeneath(state: AnalysisState, calculation: string): ReadonlySet<string> {
  const all = new Set([calculation]);
  // A set goes on over what is added to it as it is gone through.
  for (const id of all) for (const { ref } of inputsHeld(state, id)) if ("calculation" in ref) all.add(ref.calculation);
  return all;
}

/** The id by which the call knew an event of which it sees only what was withdrawn; none for any other. */
const withdrawnAs = (state: AnalysisState, ctx: CallContext, id: string): readonly EventId[] =>
  eventWithdrawn(state.time, ctx, id)
    .slice(0, 1)
    .map(({ event }) => event);

const madeAt = (state: AnalysisState, calculation: string): Instant => {
  const [row] = state.rows(sql`SELECT made_at FROM ${CALCULATION} WHERE id = ${calculation}`);
  return text(row?.made_at) as Instant;
};

/** The events of which what the call saw was withdrawn, and by which the norm that a calculation is measured by binds or
 *  stood, or that a table, a set or a draw it counts was made from, itself or through a calculation it takes as an input;
 *  one too that was withdrawn so as another was joined into it (`eventLost`), by the id that it was kept by. That is asked
 *  as of when the table was made, since a calculation may count it after the two were joined; of what its norm goes by, whose
 *  own instant isn't held, as of the calculation, as of before any joining, and as of each withdrawal, for an event that
 *  the call first saw once something was joined into it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function restsOnWithdrawn(state: AnalysisState, ctx: CallContext, calculation: string): readonly EventId[] {
  const found = new Set<EventId>();
  const asked = new Set<string>();
  const counted = new Set<string>();
  const take = (ids: readonly string[], at: Instant | null): void => {
    for (const id of ids) {
      if (shaKey(id) !== null) counted.add(id);
      if (!id.startsWith("EVT-") || asked.has(`${id} ${at}`)) continue;
      asked.add(`${id} ${at}`);
      for (const event of withdrawnAs(state, ctx, id)) found.add(event);
      if (eventLost(state.time, ctx, id as EventId, at) === "withdrawn") found.add(id as EventId);
    }
  };
  for (const id of andBeneath(state, calculation)) {
    const at = madeAt(state, id);
    for (const { ref } of inputsHeld(state, id)) {
      if ("table" in ref) take([ref.table], at);
      else if ("set" in ref) take([ref.set], at);
      else if ("draw" in ref) take([ref.draw], at);
    }
    const binding = heldOrNone<EvaluationRead>(state, heldAs.read(id))?.binding?.flat(2) ?? [];
    for (const one of binding)
      for (const when of [at, null, ...eventWithdrawn(state.time, ctx, one, true).map((each) => each.at)])
        take([one], when);
  }
  // A set goes on over what is added to it as it is gone through.
  for (const key of counted)
    for (const { ids, stated, at } of countedThrough(
      state.datasets,
      key as Parameters<typeof countedThrough>[1],
    ).flat())
      take([...ids, ...stated.flat(2)], at);
  return [...found];
}

/** The events withdrawn for the call since a calculation was made that a payment concerns which its figures, or those of
 *  one it takes as an input, are judged by, and by which alone two may have been told apart: that its figures read
 *  otherwise may be for these. One made since was made without it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function countsByWithdrawn(state: AnalysisState, ctx: CallContext, calculation: string): readonly EventId[] {
  const [row] = state.rows(sql`SELECT made_at FROM ${CALCULATION} WHERE id = ${calculation}`);
  if (row === undefined) return [];
  const made = Date.parse(text(row.made_at));
  const events = [...andBeneath(state, calculation)]
    .flatMap((one) => [...moneyUnder(state, ctx, one)])
    .flatMap((id) => concernsWithdrawn(state.money, ctx, id))
    .flatMap(({ event, at }) => (Date.parse(at) >= made ? [withdrawnAs(state, ctx, event)[0] ?? event] : []));
  return [...new Set(events)];
}
